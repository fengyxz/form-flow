import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { runAgentIteration } from "./agent";
import { BaseMessage, HumanMessage, AIMessage } from "@langchain/core/messages";

dotenv.config();

const app = express();
const port = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// In-memory session store (for demo purposes)
const sessions: Record<string, {
    messages: BaseMessage[];
    formData: Record<string, any>;
    zodSchema: string;
}> = {};

// 1. One-shot extraction (compatible with previous frontend)
app.post("/api/extract", async (req, res) => {
    console.log("\n>>> POST /api/extract");
    try {
        const { text, schema } = req.body;
        console.log("Text snippet length:", text?.length || 0);

        // In the one-shot extraction, schema is expected to be a Zod code string
        if (!text || !schema) return res.status(400).json({ error: "Text and Schema are required" });

        const result = await runAgentIteration([new HumanMessage(text)], schema);
        console.log("Extraction complete.");
        res.json({
            formData: result.formData,
            validationErrors: result.validationErrors
        });
    } catch (error: any) {
        console.error("Extraction failed:", error);
        res.status(500).json({ error: "Failed to extract data", details: error.message });
    }
});

// 2. Stateful chat for multi-turn form filling
app.post("/api/chat", async (req, res) => {
    console.log("\n>>> POST /api/chat");
    try {
        const { sessionId, message, schema, enableReasoning } = req.body;
        console.log(`Session ID: ${sessionId} | Message: "${message || '(init)'}" | Reasoning: ${!!enableReasoning}`);

        if (!sessionId || !schema) {
            return res.status(400).json({ error: "sessionId and schema are required" });
        }

        // Initialize session if not exists
        if (!sessions[sessionId]) {
            sessions[sessionId] = {
                messages: [],
                formData: {},
                zodSchema: schema // Expecting Zod code string
            };
        }

        const session = sessions[sessionId];

        // Sync the latest schema from the editor
        session.zodSchema = schema;

        // Add user message if provided
        if (message) {
            session.messages.push(new HumanMessage(message));
        }

        // Run agent iteration with the LATEST schema and reasoning option
        const result = await runAgentIteration(
            session.messages,
            session.zodSchema,
            session.formData,
            !!enableReasoning
        );

        // Update session state
        session.messages = result.messages;
        session.formData = result.formData;

        console.log("Agent responded. isComplete:", result.isComplete);

        res.json({
            message: session.messages[session.messages.length - 1].content,
            formData: session.formData,
            validationErrors: result.validationErrors,
            isComplete: result.isComplete
        });
    } catch (error: any) {
        console.error("Chat error:", error);
        res.status(500).json({ error: "Chat failed", details: error.message });
    }
});

app.get("/health", (req, res) => {
    res.json({ status: "ok" });
});

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});
