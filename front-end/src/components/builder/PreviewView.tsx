import React, { useRef } from "react";
import type { FormSchema } from "@/types/schema";
import { FormRenderer } from "../form-renderer/FormRenderer";
import type { FormRendererHandle } from "../form-renderer/FormRenderer";
import { toast } from "sonner";
import { ChatAgent } from "../agent/ChatAgent";
import { generateZodCode } from "@/lib/zod-codegen";

interface PreviewViewProps {
    schema: FormSchema;
}

export const PreviewView: React.FC<PreviewViewProps> = ({ schema }) => {
    const formRef = useRef<FormRendererHandle>(null);

    const handleSync = (extractedData: Record<string, any>) => {
        if (formRef.current) {
            const { setValue } = formRef.current.form;
            Object.entries(extractedData).forEach(([key, value]) => {
                // Ensure we only set values for fields that exist in the schema
                const fieldExists = schema.fields.some(f => f.name === key);
                if (fieldExists) {
                    setValue(key, value, {
                        shouldValidate: true,
                        shouldDirty: true
                    });
                }
            });
            toast.success("AI 提取结果已同步到表单！");
        }
    };

    return (
        <div className="flex-1 flex overflow-hidden">
            {/* Form Side */}
            <div className="flex-1 bg-slate-50 dark:bg-slate-950 overflow-y-auto p-12">
                <div className="max-w-2xl mx-auto bg-background p-8 rounded-xl shadow-xl border">
                    <h1 className="text-2xl font-bold mb-6">{schema.title}</h1>
                    <FormRenderer
                        ref={formRef}
                        schema={schema}
                        onSubmit={(data) => {
                            console.log("Form Data:", data);
                            toast.success("表单提交成功！", {
                                description: "请在控制台中查看提交的数据。"
                            });
                        }}
                    />
                </div>
            </div>

            {/* Agent Side */}
            <div className="w-[450px] border-l flex-shrink-0">
                <ChatAgent
                    zodSchema={generateZodCode(schema)}
                    onSync={handleSync}
                />
            </div>
        </div>
    );
};
