import React from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Trash2 } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { FormField, ValidationRule } from "@/types/schema";

interface ValidationSettingsProps {
    field: FormField;
    onUpdate: (key: keyof FormField, value: any) => void;
}

const VALIDATION_TYPES = [
    { value: "email", label: "电子邮箱" },
    { value: "url", label: "网址 (URL)" },
    { value: "uuid", label: "UUID" },
    { value: "cuid", label: "CUID" },
    { value: "datetime", label: "日期时间 (ISO)" },
    { value: "pattern", label: "正则匹配 (Regex)" },
    { value: "startsWith", label: "以此开始" },
    { value: "endsWith", label: "以此结束" },
    { value: "includes", label: "包含内容" },
];

const ALLOWED_RULES: Record<string, string[]> = {
    text: ["email", "url", "uuid", "cuid", "datetime", "pattern", "startsWith", "endsWith", "includes"],
    textarea: ["email", "url", "uuid", "cuid", "datetime", "pattern", "startsWith", "endsWith", "includes"],
    select: [],
    radio: [],
    checkbox: [],
    switch: [],
    date: [],
    number: [],
};

export const ValidationSettings: React.FC<ValidationSettingsProps> = ({ field, onUpdate }) => {
    const handleRuleUpdate = (rules: ValidationRule[]) => onUpdate("validation", rules);

    return (
        <div className="space-y-6">
            {["select", "radio"].includes(field.type) && (
                <div className="flex items-center justify-between pb-4 border-b">
                    <div className="space-y-0.5">
                        <Label>校验模式 (Validation Mode)</Label>
                        <p className="text-xs text-muted-foreground">字符串或枚举 (String or Enum)</p>
                    </div>
                    <Select
                        value={field.validationMode || "string"}
                        onValueChange={(val) => onUpdate("validationMode", val)}
                    >
                        <SelectTrigger className="w-[100px] h-8 text-xs">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="string">文本 (String)</SelectItem>
                            <SelectItem value="enum">枚举 (Enum)</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            )}

            <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                    <Label>是否必填 (Required)</Label>
                    <p className="text-xs text-muted-foreground">此字段是否必须填写？</p>
                </div>
                <Switch
                    checked={field.validation?.some(v => v.type === "required")}
                    onCheckedChange={(checked) => {
                        const rules = field.validation || [];
                        if (checked) {
                            handleRuleUpdate([...rules, { type: "required", message: `请填写${field.label}` }]);
                        } else {
                            handleRuleUpdate(rules.filter(r => r.type !== "required"));
                        }
                    }}
                />
            </div>

            {["text", "textarea", "number"].includes(field.type) && (
                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                        <Label className="text-xs">最小 {field.type === 'number' ? '数值' : '长度'}</Label>
                        <Input
                            className="h-8 text-xs"
                            type="number"
                            placeholder="最小值"
                            value={field.validation?.find(r => r.type === 'min')?.value || ""}
                            onChange={(e) => {
                                const val = e.target.value;
                                const rules = (field.validation || []).filter(r => r.type !== 'min');
                                if (val) rules.push({ type: 'min', value: val, message: `${field.label}${field.type === 'number' ? '最小值为' : '最小长度为'} ${val}` });
                                handleRuleUpdate(rules);
                            }}
                        />
                    </div>
                    <div className="space-y-1">
                        <Label className="text-xs">最大 {field.type === 'number' ? '数值' : '长度'}</Label>
                        <Input
                            className="h-8 text-xs"
                            type="number"
                            placeholder="最大值"
                            value={field.validation?.find(r => r.type === 'max')?.value || ""}
                            onChange={(e) => {
                                const val = e.target.value;
                                const rules = (field.validation || []).filter(r => r.type !== 'max');
                                if (val) rules.push({ type: 'max', value: val, message: `${field.label}${field.type === 'number' ? '最大值为' : '最大长度为'} ${val}` });
                                handleRuleUpdate(rules);
                            }}
                        />
                    </div>
                </div>
            )}

            {ALLOWED_RULES[field.type]?.length > 0 && (
                <div className="space-y-4 pt-4 border-t">
                    <div className="flex items-center justify-between">
                        <Label>附加校验规则</Label>
                        <Select
                            onValueChange={(val) => {
                                const rules = field.validation || [];
                                handleRuleUpdate([...rules, { type: val as any, message: "非法的输入格式", value: "" }]);
                            }}
                        >
                            <SelectTrigger className="w-[140px] h-8 text-xs">
                                <SelectValue placeholder="添加规则" />
                            </SelectTrigger>
                            <SelectContent>
                                {VALIDATION_TYPES
                                    .filter(t => ALLOWED_RULES[field.type]?.includes(t.value))
                                    .map(t => (
                                        <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                                    ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-3">
                        {field.validation?.map((rule, idx) => {
                            if (rule.type === "required" || rule.type === "min" || rule.type === "max") return null;
                            return (
                                <div key={idx} className="bg-muted/30 p-3 rounded-md border space-y-3">
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm font-medium capitalize">{rule.type}</span>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            onClick={() => {
                                                const rules = [...(field.validation || [])];
                                                rules.splice(idx, 1);
                                                handleRuleUpdate(rules);
                                            }}
                                            className="h-6 w-6 text-muted-foreground hover:text-red-500"
                                        >
                                            <Trash2 className="w-3 h-3" />
                                        </Button>
                                    </div>

                                    {["pattern", "startsWith", "endsWith", "includes"].includes(rule.type) && (
                                        <div className="space-y-1">
                                            <Label className="text-xs text-muted-foreground">匹配值 (Value)</Label>
                                            <Input
                                                value={rule.value || ""}
                                                onChange={(e) => {
                                                    const rules = [...(field.validation || [])];
                                                    rules[idx] = { ...rules[idx], value: e.target.value };
                                                    handleRuleUpdate(rules);
                                                }}
                                                className="h-7 text-xs"
                                            />
                                        </div>
                                    )}

                                    <div className="space-y-1">
                                        <Label className="text-xs text-muted-foreground">错误提示消息 (Error Message)</Label>
                                        <Input
                                            value={rule.message}
                                            onChange={(e) => {
                                                const rules = [...(field.validation || [])];
                                                rules[idx] = { ...rules[idx], message: e.target.value };
                                                handleRuleUpdate(rules);
                                            }}
                                            className="h-7 text-xs"
                                        />
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                </div>
            )}
        </div>
    );
};
