import React from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Plus, Trash2 } from "lucide-react";
import type { FormField, Option } from "@/types/schema";

interface OptionSettingsProps {
    field: FormField;
    onUpdate: (key: keyof FormField, value: any) => void;
}

export const OptionSettings: React.FC<OptionSettingsProps> = ({ field, onUpdate }) => {
    const addOption = () => {
        const options = field.options || [];
        const nextId = options.length + 1;
        onUpdate("options", [...options, { label: `Option ${nextId}`, value: `value-${nextId}` }]);
    };

    const removeOption = (index: number) => {
        const options = [...(field.options || [])];
        options.splice(index, 1);
        onUpdate("options", options);
    };

    const updateOption = (index: number, updates: Partial<Option>) => {
        const options = [...(field.options || [])];
        options[index] = { ...options[index], ...updates };
        onUpdate("options", options);
    };

    return (
        <div className="space-y-4 pt-4 border-t">
            <div className="flex items-center justify-between">
                <Label>选项配置 (Options)</Label>
                <Button variant="outline" size="sm" onClick={addOption} className="h-7">
                    <Plus className="w-3 h-3 mr-1" /> 新增
                </Button>
            </div>
            <div className="space-y-2">
                {(field.options && field.options.length > 0) && (
                    <div className="grid grid-cols-[1fr_1fr_2rem] gap-2 px-1 mb-1 text-xs font-medium text-muted-foreground">
                        <span>显示标题 (Label)</span>
                        <span>对应值 (Value)</span>
                        <span></span>
                    </div>
                )}
                {field.options?.map((opt, idx) => (
                    <div key={idx} className="flex gap-2 items-center">
                        <Input
                            placeholder="显示标题"
                            value={opt.label}
                            onChange={(e) => updateOption(idx, { label: e.target.value })}
                            className="h-8"
                        />
                        <Input
                            placeholder="对应值"
                            value={opt.value}
                            onChange={(e) => updateOption(idx, { value: e.target.value })}
                            className="h-8 font-mono text-xs"
                        />
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => removeOption(idx)}
                            className="h-8 w-8 text-muted-foreground hover:text-red-500"
                        >
                            <Trash2 className="w-3 h-3" />
                        </Button>
                    </div>
                ))}
            </div>
        </div>
    );
};
