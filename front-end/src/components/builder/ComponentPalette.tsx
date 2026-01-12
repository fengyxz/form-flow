import React from "react";
import type { FieldType } from "@/types/schema";
import {
    Type,
    Hash,
    ChevronDown,
    CheckSquare,
    ToggleRight,
    AlignLeft,
    Calendar,
    Radio
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface ComponentItem {
    type: FieldType;
    label: string;
    icon: React.ReactNode;
}

const COMPONENTS: ComponentItem[] = [
    { type: "text", label: "文本输入", icon: <Type className="w-4 h-4" /> },
    { type: "number", label: "数字输入", icon: <Hash className="w-4 h-4" /> },
    { type: "select", label: "选择器", icon: <ChevronDown className="w-4 h-4" /> },
    { type: "checkbox", label: "多选框", icon: <CheckSquare className="w-4 h-4" /> },
    { type: "switch", label: "开关", icon: <ToggleRight className="w-4 h-4" /> },
    { type: "textarea", label: "多行文本", icon: <AlignLeft className="w-4 h-4" /> },
    { type: "radio", label: "单选框", icon: <Radio className="w-4 h-4" /> },
    { type: "date", label: "日期选择", icon: <Calendar className="w-4 h-4" /> },
];

interface ComponentPaletteProps {
    onAdd: (type: FieldType) => void;
    className?: string;
}

export const ComponentPalette: React.FC<ComponentPaletteProps> = ({ onAdd, className }) => {
    return (
        <div className={cn("p-4 space-y-4", className)}>
            <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wider">
                组件库
            </h3>
            <div className="grid grid-cols-1 gap-2">
                {COMPONENTS.map((item) => (
                    <Card
                        key={item.type}
                        className="p-3 flex items-center gap-3 cursor-pointer hover:bg-accent transition-colors border-dashed"
                        onClick={() => onAdd(item.type)}
                    >
                        <div className="p-2 bg-primary/10 rounded text-primary">
                            {item.icon}
                        </div>
                        <span className="text-sm font-medium">{item.label}</span>
                    </Card>
                ))}
            </div>
        </div>
    );
};
