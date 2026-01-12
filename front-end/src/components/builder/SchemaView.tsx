import React from "react";
import { Textarea } from "@/components/ui/textarea";
import { FileJson, Braces } from "lucide-react";
import { generateZodCode } from "@/lib/zod-codegen";
import type { FormSchema } from "@/types/schema";

interface SchemaViewProps {
    schema: FormSchema;
    jsonCode: string;
    handleJsonChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
    jsonError: string | null;
}

export const SchemaView: React.FC<SchemaViewProps> = ({
    schema,
    jsonCode,
    handleJsonChange,
    jsonError,
}) => {
    return (
        <div className="flex-1 bg-slate-950 p-6 overflow-hidden flex gap-4 text-white">
            <div className="flex-1 flex flex-col min-h-0">
                <div className="flex items-center justify-between mb-2 text-slate-400">
                    <div className="flex items-center gap-2">
                        <FileJson className="w-4 h-4" />
                        <span className="text-sm font-medium">JSON Schema (Editable)</span>
                    </div>
                    {jsonError && <span className="text-xs text-red-400">{jsonError}</span>}
                </div>
                <Textarea
                    className="flex-1 font-mono text-sm bg-slate-900 border-slate-800 text-slate-300 resize-none focus-visible:ring-slate-700 p-4"
                    value={jsonCode}
                    onChange={handleJsonChange}
                    spellCheck={false}
                />
            </div>
            <div className="flex-1 flex flex-col min-h-0">
                <div className="flex items-center gap-2 mb-2 text-slate-400">
                    <Braces className="w-4 h-4" />
                    <span className="text-sm font-medium">Generated Zod Rules</span>
                </div>
                <div className="flex-1 bg-slate-900 border border-slate-800 rounded-md p-4 overflow-auto">
                    <pre className="font-mono text-sm text-blue-400 leading-relaxed font-bold">
                        {generateZodCode(schema)}
                    </pre>
                </div>
            </div>
        </div>
    );
};
