import React, { useState } from "react";
import { PlaygroundContainer } from "@/components/playground/PlaygroundContainer";
import { ChatAgent } from "@/components/agent/ChatAgent";

export const PlaygroundPage: React.FC = () => {
    const [zodCode, setZodCode] = useState(`z.object({
  username: z.string().min(3, "Username must be at least 3 chars"),
  age: z.number().min(18, "Must be 18+"),
  tags: z.array(z.string()).min(1, "At least one tag required"),
  contact: z.object({
    email: z.string().email(),
    phone: z.string().optional()
  })
})`);
    const [testData, setTestData] = useState(`{
  "username": "jo",
  "age": 16,
  "tags": [],
  "contact": {
    "email": "invalid-email"
  }
}`);

    const handleSync = (extractedData: Record<string, any>) => {
        try {
            // Parse existing data
            const currentData = JSON.parse(testData);
            // Merge with extracted data
            const mergedData = { ...currentData, ...extractedData };
            // Update state
            setTestData(JSON.stringify(mergedData, null, 2));
        } catch (e) {
            // Fallback: just use extracted data if parsing fails
            setTestData(JSON.stringify(extractedData, null, 2));
        }
    };

    return (
        <div className="flex-1 flex flex-col overflow-hidden">
            <div className="h-12 border-b bg-muted/20 flex items-center px-4">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Zod 校验器 Playground
                </h3>
            </div>
            <div className="flex flex-row h-full min-h-0 divide-x divide-slate-200 dark:divide-slate-800">
                <PlaygroundContainer
                    zodCode={zodCode}
                    setZodCode={setZodCode}
                    testData={testData}
                    setTestData={setTestData}

                />
                <ChatAgent
                    zodSchema={zodCode}
                    onSync={handleSync}
                    className="w-120"
                />
            </div>
        </div>
    );
};
