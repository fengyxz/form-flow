import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Braces, FileJson } from "lucide-react";
import { evaluateZodSchema } from "@/lib/zod-evaluator";
import { RecursiveTree } from "../builder/ValidationTree";
import { cn } from "@/lib/utils";
import ReactJson from 'react-json-view';

interface PlaygroundContainerProps {
    zodCode: string;
    setZodCode: (code: string) => void;
    testData: string;
    setTestData: (data: string) => void;
}

export const PlaygroundContainer: React.FC<PlaygroundContainerProps> = ({
    zodCode,
    setZodCode,
    testData,
    setTestData
}) => {
    const [validationResult, setValidationResult] = useState<any>(null);
    const [validatedData, setValidatedData] = useState<any>(null);

    const runValidation = () => {
        try {
            const zSchema = evaluateZodSchema(zodCode);
            const data = JSON.parse(testData);
            const result = zSchema.safeParse(data);
            setValidationResult(result);
            setValidatedData(data);
        } catch (e) {
            setValidationResult(null);
            setValidatedData(null);
        }
    };

    return (
        <div className="flex-1 bg-slate-950 p-4 overflow-hidden flex flex-col gap-4">
            <div className="flex-1 flex gap-4 min-h-0">
                <div className="w-1/2 flex flex-col min-h-0 bg-slate-900 border border-slate-800 rounded-lg overflow-hidden text-white">
                    <div className="px-4 py-2 bg-slate-800 border-b border-slate-700 flex items-center justify-between text-slate-300">
                        <div className="flex items-center gap-2">
                            <Braces className="w-4 h-4" />
                            <span className="text-xs font-semibold uppercase tracking-wider">校验 Schema (Zod)</span>
                        </div>
                    </div>
                    <Textarea
                        className="flex-1 rounded-none font-mono text-xs bg-slate-900 border-0 text-blue-400 resize-none focus-visible:ring-0 p-4 leading-relaxed"
                        value={zodCode}
                        onChange={(e) => setZodCode(e.target.value)}
                        spellCheck={false}
                    />
                </div>

                <div className="w-1/2 flex flex-col min-h-0 bg-slate-900 border border-slate-800 rounded-lg overflow-hidden text-white">
                    <div className="px-4 py-2 bg-slate-800 border-b border-slate-700 flex items-center justify-between text-slate-300">
                        <div className="flex items-center gap-2">
                            <FileJson className="w-4 h-4" />
                            <span className="text-xs font-semibold uppercase tracking-wider">测试数据 (JSON)</span>
                        </div>
                    </div>
                    <Textarea
                        className="flex-1 rounded-none font-mono text-xs bg-slate-900 border-0 text-yellow-400 resize-none focus-visible:ring-0 p-4 leading-relaxed"
                        value={testData}
                        onChange={(e) => setTestData(e.target.value)}
                        spellCheck={false}
                    />
                </div>
            </div>

            <div className="h-1/3 flex flex-col min-h-0 bg-slate-900 border border-slate-800 rounded-lg overflow-hidden text-white">
                <div className="px-4 py-2 bg-slate-800 border-b border-slate-700 flex items-center justify-between text-slate-300">
                    <div className="flex items-center gap-2">
                        <div className={cn("w-2 h-2 rounded-full", validationResult?.success ? "bg-green-500" : (validationResult ? "bg-red-500" : "bg-slate-500"))} />
                        <span className="text-xs font-semibold uppercase tracking-wider">
                            校验结果 (Validation Result)
                        </span>
                    </div>
                    <Button size="sm" onClick={runValidation} className="h-7 text-xs bg-blue-600 hover:bg-blue-500 text-white border-0">
                        运行校验
                    </Button>
                </div>
                <div className="flex-1 flex min-h-0 divide-x divide-slate-800">
                    <div className="w-1/2 overflow-auto p-4 bg-slate-900/50">
                        {validationResult && (
                            <ReactJson
                                src={validationResult.success
                                    ? { success: true, data: validationResult.data }
                                    : { success: false, issues: validationResult.error.issues }
                                }
                                theme="monokai"
                                style={{ backgroundColor: 'transparent' }}
                                name={false}
                                displayDataTypes={false}
                                enableClipboard={false}
                            />
                        )}
                    </div>
                    <div className="w-1/2 overflow-auto p-4">
                        {validationResult && validatedData ? (
                            <RecursiveTree
                                data={validatedData}
                                errors={validationResult.success ? {} : validationResult.error.issues.reduce((acc: any, issue: any) => {
                                    const path = issue.path.reduce((p: string, curr: string | number) => {
                                        if (typeof curr === 'number') return `${p}[${curr}]`;
                                        return p ? `${p}.${curr}` : curr;
                                    }, "");
                                    acc[path] = issue.message;
                                    return acc;
                                }, {})}
                            />
                        ) : (
                            <div className="text-slate-500 text-xs italic">运行校验以查看结果树。</div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};
