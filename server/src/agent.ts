import { Annotation, StateGraph, START, END, messagesStateReducer } from "@langchain/langgraph";
import { ChatOpenAI } from "@langchain/openai";
import { BaseMessage, AIMessage, SystemMessage } from "@langchain/core/messages";
import { z } from "zod";
import dotenv from "dotenv";

dotenv.config();

// 1. Define the State
const AgentState = Annotation.Root({
    messages: Annotation<BaseMessage[]>({
        reducer: messagesStateReducer,
        default: () => [],
    }),
    zodSchema: Annotation<string>({
        reducer: (a, b) => b ?? a,
    }),
    formData: Annotation<Record<string, any>>({
        reducer: (a, b) => ({ ...a, ...b }),
        default: () => ({}),
    }),
    validationErrors: Annotation<Record<string, string[]>>({
        reducer: (a, b) => b,
        default: () => ({}),
    }),
    isComplete: Annotation<boolean>({
        reducer: (a, b) => b,
        default: () => false,
    }),
    enableReasoning: Annotation<boolean>({
        reducer: (a, b) => b ?? a,
        default: () => true,
    }),
});

type AgentStateType = typeof AgentState.State;

// Helper to evaluate Zod code string into a Zod object
function evaluateToZod(code: string): z.ZodObject<any> {
    console.log("--- DEBUG: Evaluating Zod Schema ---");
    console.log("--- SCHEMA CODE ---\n", code, "\n------------------");
    try {
        // Create a robust proxy for z that intercepts date and coerce.date
        // to prevent "Date cannot be represented in JSON Schema" errors
        const createZProxy = (base: any): any => {
            return new Proxy(base, {
                get(target, prop) {
                    if (prop === 'date') {
                        return () => {
                            console.log("--- DEBUG: [!] Intercepted date() call, replacing with number() ---");
                            return z.number().describe("Unix timestamp in milliseconds");
                        };
                    }
                    const val = target[prop];
                    if (val && typeof val === 'object' && !Array.isArray(val) && prop !== '_def') {
                        return createZProxy(val);
                    }
                    return val;
                },
                apply(target, thisArg, argumentsList) {
                    return Reflect.apply(target, thisArg, argumentsList);
                }
            });
        };

        const zProxy = createZProxy(z);
        const func = new Function('z', `return ${code};`);
        const result = func(zProxy);

        // Debug: list fields and their types
        const shape = result.shape;
        console.log("--- DEBUG: Evaluated Schema Shape ---");
        Object.entries(shape).forEach(([key, val]: [string, any]) => {
            console.log(`  - ${key}: ${val._def.typeName}${val._def.description ? ` (${val._def.description})` : ''}`);
        });

        console.log("--- DEBUG: Zod Schema Evaluated Successfully ---");
        return result;
    } catch (error) {
        console.error("!!! ERROR: Zod evaluation failed:", error);
        throw new Error("Invalid Zod schema code provided");
    }
}

// 2. Factory to get a configured LLM instance
// Using a factory avoids issues with .bind() if there are version/peer-dep mismatches
function getModel(enableReasoning: boolean) {
    return new ChatOpenAI({
        modelName: process.env.LLM_MODEL || "google/gemini-3-flash-preview",
        temperature: 0,
        apiKey: process.env.LLM_API_KEY,
        configuration: {
            baseURL: process.env.LLM_BASE_URL || "https://openrouter.ai/api/v1",
        },
        modelKwargs: {
            reasoning: { enabled: enableReasoning }
        }
    } as any);
}

/**
 * Helper to prepare messages for the AI, preserving OpenRouter's reasoning_details
 */
function prepareMessagesForAI(messages: BaseMessage[]): any[] {
    return messages.map(msg => {
        const role = msg._getType() === "human" ? "user" : (msg._getType() === "system" ? "system" : "assistant");
        const base: any = {
            role,
            content: msg.content,
        };

        // Echo back reasoning_details for assistant messages if present (OpenRouter specific)
        if (role === "assistant" && msg.additional_kwargs?.reasoning_details) {
            base.reasoning_details = msg.additional_kwargs.reasoning_details;
        }

        return base;
    });
}

// 3. Define the Nodes

// Node: Extract information from the message history using the native Zod schema
const extractor = async (state: AgentStateType) => {
    const { messages, zodSchema, formData, enableReasoning } = state;

    console.log(`--- STAGE: Extractor (Reasoning: ${enableReasoning}) ---`);

    // Evaluate and make fields optional for partial extraction
    // Use an explicit object structure to force _reasoning to be the first field
    const baseZod = evaluateToZod(zodSchema);
    const extractionSchema = z.object({
        _reasoning: z.string().describe("分析对话历史，解释你是如何计算或提取每个字段的。"),
    }).merge(baseZod).partial();

    // Get a fresh model instance with the desired reasoning setting
    const runtimeModel = getModel(enableReasoning);
    const structuredModel = runtimeModel.withStructuredOutput(extractionSchema);

    const now = new Date();
    const currentDateTimeStr = now.toISOString();
    const systemPrompt = `你是一个精准的数据提取助手。
当前时间 (Today's Date): ${currentDateTimeStr} (${now.toDateString()}).

任务 (TASK):
从对话历史中提取尽可能多的信息来填充提供的表单字段。

任务优先级 (MISSION CRITICAL):
1. **严禁瞎猜 (STRICTLY FORBID GUESSING)**：如果对话中没有提供足够的信息来推断某个字段，**绝不要**将其包含在 JSON 中。例如，如果用户只说了姓名，绝对不要随便编造一个年龄。
2. **逻辑派生 (DERIVE ONLY WITH EVIDENCE)**：只有在存在确凿关联证据时才进行计算。例如：有出生日期 -> 计算年龄；有相对时间（如“明天”） -> 计算绝对时间戳。
3. **推理领先**：首先在 _reasoning 字段中记录你的思考过程。如果没有足够证据，请在这里记录“缺乏信息，无法提取 [字段名]”。
4. **JSON 同步**：确保所有经过逻辑验证或从文中提取的信息都完整地包含在 JSON 对象中。

派生与时间提取规则 (RULES FOR EXTRACTION):
1. 仅当存在出生日期、身份证号或明确的年龄说明时，才填充 age。
2. 根据当前时间解析相对词汇，严禁在没有基准时间信息的情况下编造日期。
3. 保持极高的精准度，宁可空缺也不要提供错误或猜测的数据。

示例 (EXAMPLES):
- 对话: "我是小明。" -> 提取结果: { "_reasoning": "用户只提供了姓名。没有年龄或出生日期信息，因此保持 age 字段为空。", "name": "小明" }
- 对话: "我2001年7月生的。" -> 提取结果: { "_reasoning": "用户出生于2001-07，当前是2026-01，通过逻辑计算得出年龄为24岁。", "age": 24, "birthday": 993916800000 }

当前已提取的数据: ${JSON.stringify(formData)}
利用对话历史和你强大的推理能力，但务必保持诚实。只输出有据可查的信息。`;

    // Use the helper to ensure reasoning_details are preserved and echoed
    const formattedMessages = prepareMessagesForAI(messages);

    const result = await structuredModel.invoke([
        new SystemMessage(systemPrompt),
        ...formattedMessages
    ]);

    console.log("Extracted raw result:", result);

    // Filter out nulls/undefined AND internal underscore fields
    const cleanedResult = Object.fromEntries(
        Object.entries(result as any).filter(([k, v]) => !k.startsWith('_') && v !== null && v !== undefined)
    );

    console.log("Extracted cleaned result:", cleanedResult);
    return { formData: cleanedResult };
};

// Node: Check for missing or invalid fields using Zod issues
const checker = async (state: AgentStateType) => {
    console.log("--- STAGE: Checker ---");
    const { formData, zodSchema } = state;

    const validationSchema = evaluateToZod(zodSchema);
    const result = validationSchema.safeParse(formData);

    const validationErrors: Record<string, string[]> = {};

    if (!result.success) {
        console.log("Validation Issues Found:", result.error.issues.length);
        result.error.issues.forEach(issue => {
            const fieldName = issue.path[0] as string;

            // Map issues to error messages
            if (!validationErrors[fieldName]) validationErrors[fieldName] = [];
            validationErrors[fieldName].push(issue.message);
        });
    } else {
        console.log("Validation Passed Successfully");
    }

    return {
        validationErrors,
        isComplete: result.success
    };
};

// Node: Generate a final confirmation message
const finalizer = async (state: AgentStateType) => {
    return {
        messages: [new AIMessage("太棒了！我已经收集了所有需要的信息。表单现在可以提交了。")]
    };
};

// Node: Generate a clarification question for missing/invalid data
const clarifier = async (state: AgentStateType) => {
    const { messages, validationErrors, zodSchema, formData, enableReasoning } = state;

    // Prepare instructions based on Zod issues
    const issuesList = Object.entries(validationErrors)
        .map(([field, errors]) => `- ${field}: ${errors.join(", ")}`)
        .join("\n");

    let instructions = `我已经成功提取了一些数据，但仍存在以下问题或缺失信息：\n${issuesList}\n
        重要：你的语气应该是协作的。告诉用户你已经填好了哪些内容，并提到他们可以告诉我缺失的细节，或者直接在界面中编辑表单字段。`;

    const now = new Date();
    const prompt = [
        new SystemMessage(`你是一个专业的 AI 表单助手。
当前时间 (Today's Date): ${now.toISOString()} (${now.toDateString()}).

你的目标是协助用户根据以下 schema rules 填写表单：
${zodSchema}

当前状态:
${instructions}

当前已提取的真实数据 (ACTUAL EXTRACTED DATA):
${JSON.stringify(formData, null, 2)}
(只有在这个对象中存在的值才代表真正被填写的字段。不要根据对话内容虚假地宣称你已经填好了某个字段，除非它出现在上面的对象中。)

指南 (GUIDELINES):
1. 简要总结你已经填写的内容。
2. 对于缺失或验证失败的字段，在回复中使用 {{field_name}} 语法。例如：“我还缺您的 {{email}} 地址” 或 “{{age}} 字段的值不符合规则”。
3. 你的 Markdown 回复会被渲染，你可以使用加粗、列表等格式来让信息更清晰。
4. 务必提醒用户他们也可以在 UI 界面中手动编辑表单。
5. 保持简洁和对话感。`),
        ...prepareMessagesForAI(messages)
    ];

    const runtimeModel = getModel(enableReasoning);
    const response = await runtimeModel.invoke(prompt);

    return { messages: [response] };
};

// 4. Build the Graph
const workflow = new StateGraph(AgentState)
    .addNode("extractor", extractor)
    .addNode("checker", checker)
    .addNode("clarifier", clarifier)
    .addNode("finalizer", finalizer)
    .addEdge(START, "extractor")
    .addEdge("extractor", "checker")
    .addConditionalEdges(
        "checker",
        (state) => (state.isComplete ? "finalizer" : "clarifier"),
        {
            finalizer: "finalizer",
            clarifier: "clarifier",
        }
    )
    .addEdge("clarifier", END)
    .addEdge("finalizer", END);

export const agentExecutor = workflow.compile();

/**
 * Main function to run the agent
 */
export async function runAgentIteration(
    messages: BaseMessage[],
    zodSchema: string,
    currentFormData: Record<string, any> = {},
    enableReasoning: boolean = true
) {
    const initialState = {
        messages,
        zodSchema,
        formData: currentFormData,
        enableReasoning,
    };

    const result = await agentExecutor.invoke(initialState);

    return {
        messages: result.messages,
        formData: result.formData,
        validationErrors: result.validationErrors,
        isComplete: result.isComplete
    };
}
