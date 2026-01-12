import React from "react";
import type { FormField } from "@/types/schema";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { X, Settings } from "lucide-react";
import { cn } from "@/lib/utils";

import { BasicSettings } from "./property-editor/BasicSettings";
import { OptionSettings } from "./property-editor/OptionSettings";
import { ValidationSettings } from "./property-editor/ValidationSettings";

interface PropertyEditorProps {
    field: FormField | null;
    onUpdate: (id: string, updates: Partial<FormField>) => void;
    onClose: () => void;
    className?: string;
}

export const PropertyEditor: React.FC<PropertyEditorProps> = ({
    field,
    onUpdate,
    onClose,
    className,
}) => {
    if (!field) {
        return (
            <div className="h-full flex flex-col items-center justify-center p-8 text-center text-muted-foreground">
                <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mb-4">
                    <Settings className="w-6 h-6" />
                </div>
                <p>选择一个字段以编辑其属性</p>
            </div>
        );
    }

    const handleUpdate = (key: keyof FormField, value: any) => {
        onUpdate(field.id, { [key]: value });
    };

    return (
        <div className={cn("flex flex-col h-full bg-background border-l", className)}>
            <div className="p-4 border-b flex items-center justify-between bg-muted/30">
                <h3 className="font-semibold capitalize text-sm">编辑 {field.type} 字段</h3>
                <Button variant="ghost" size="icon" onClick={onClose} className="h-8 w-8">
                    <X className="w-4 h-4" />
                </Button>
            </div>

            <ScrollArea className="flex-1">
                <Tabs defaultValue="basic" className="w-full">
                    <div className="px-4 pt-4">
                        <TabsList className="grid w-full grid-cols-2">
                            <TabsTrigger value="basic">基础设置</TabsTrigger>
                            <TabsTrigger value="rules">schema rules</TabsTrigger>
                        </TabsList>
                    </div>

                    <TabsContent value="basic" className="p-4 space-y-6">
                        <BasicSettings field={field} onUpdate={handleUpdate} />
                        {["select", "radio", "checkbox"].includes(field.type) && (
                            <OptionSettings field={field} onUpdate={handleUpdate} />
                        )}
                    </TabsContent>

                    <TabsContent value="rules" className="p-4 space-y-6">
                        <ValidationSettings field={field} onUpdate={handleUpdate} />
                    </TabsContent>
                </Tabs>
            </ScrollArea>
        </div >
    );
};
