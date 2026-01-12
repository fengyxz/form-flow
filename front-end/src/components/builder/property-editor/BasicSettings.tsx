import React from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { FormField } from "@/types/schema";

interface BasicSettingsProps {
    field: FormField;
    onUpdate: (key: keyof FormField, value: any) => void;
}

export const BasicSettings: React.FC<BasicSettingsProps> = ({ field, onUpdate }) => {
    return (
        <div className="space-y-6">
            <div className="space-y-2">
                <Label htmlFor="label">字段标题 (Label)</Label>
                <Input
                    id="label"
                    value={field.label}
                    onChange={(e) => onUpdate("label", e.target.value)}
                />
            </div>

            <div className="space-y-2">
                <Label htmlFor="name">字段名称 (ID / Name)</Label>
                <Input
                    id="name"
                    value={field.name}
                    onChange={(e) => onUpdate("name", e.target.value)}
                />
            </div>

            <div className="space-y-2">
                <Label htmlFor="placeholder">占位提示 (Placeholder)</Label>
                <Input
                    id="placeholder"
                    value={field.placeholder || ""}
                    onChange={(e) => onUpdate("placeholder", e.target.value)}
                />
            </div>

            <div className="space-y-2">
                <Label htmlFor="description">辅助说明文字 (Description)</Label>
                <Input
                    id="description"
                    value={field.description || ""}
                    onChange={(e) => onUpdate("description", e.target.value)}
                />
            </div>

            {field.type === "date" && (
                <div className="space-y-2 pt-4 border-t">
                    <Label>选择模式 (Date Mode)</Label>
                    <Select
                        value={field.dateMode || "range"}
                        onValueChange={(val) => onUpdate("dateMode", val)}
                    >
                        <SelectTrigger className="w-full">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="single">单个日期 (Single)</SelectItem>
                            <SelectItem value="range">日期范围 (Range)</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            )}
        </div>
    );
};
