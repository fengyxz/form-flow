import React from "react";
import type { FormSchema, FormField } from "@/types/schema";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Trash2, GripVertical, Settings } from "lucide-react";
import { cn } from "@/lib/utils";
import {
    DndContext,
    closestCenter,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
    type DragEndEvent,
} from "@dnd-kit/core";
import {
    arrayMove,
    SortableContext,
    sortableKeyboardCoordinates,
    verticalListSortingStrategy,
    useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

interface SortableFieldProps {
    field: FormField;
    isSelected: boolean;
    onSelect: (id: string) => void;
    onDelete: (id: string) => void;
}

const SortableField: React.FC<SortableFieldProps> = ({ field, isSelected, onSelect, onDelete }) => {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({ id: field.id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        zIndex: isDragging ? 50 : undefined,
    };

    return (
        <Card
            ref={setNodeRef}
            style={style}
            className={cn(
                "p-4 relative group transition-all border-l-4",
                isSelected
                    ? "border-l-primary ring-2 ring-primary/20 shadow-md"
                    : "border-l-transparent hover:border-l-muted-foreground/30",
                isDragging && "opacity-50 cursor-grabbing"
            )}
            onClick={(e) => {
                e.stopPropagation();
                onSelect(field.id);
            }}
        >
            <div className="flex items-start justify-between">
                <div className="flex gap-4">
                    <div
                        {...attributes}
                        {...listeners}
                        className="mt-1 text-muted-foreground cursor-grab active:cursor-grabbing hover:text-primary transition-colors"
                    >
                        <GripVertical className="w-4 h-4" />
                    </div>
                    <div className="space-y-1">
                        <p className="text-sm font-semibold">{field.label}</p>
                        <p className="text-xs text-muted-foreground">
                            名称: <code className="bg-muted px-1 rounded">{field.name}</code> | 类型: {field.type}
                        </p>
                    </div>
                </div>

                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-muted-foreground hover:text-primary"
                        onClick={(e) => {
                            e.stopPropagation();
                            onSelect(field.id);
                        }}
                    >
                        <Settings className="w-4 h-4" />
                    </Button>
                    <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-muted-foreground hover:text-destructive"
                        onClick={(e) => {
                            e.stopPropagation();
                            onDelete(field.id);
                        }}
                    >
                        <Trash2 className="w-4 h-4" />
                    </Button>
                </div>
            </div>
        </Card>
    );
};

interface FormCanvasProps {
    schema: FormSchema;
    selectedFieldId: string | null;
    onSelectField: (id: string) => void;
    onDeleteField: (id: string) => void;
    onReorderFields: (fields: FormField[]) => void;
    className?: string;
}

export const FormCanvas: React.FC<FormCanvasProps> = ({
    schema,
    selectedFieldId,
    onSelectField,
    onDeleteField,
    onReorderFields,
    className,
}) => {
    const sensors = useSensors(
        useSensor(PointerSensor),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    );

    const handleDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;

        if (over && active.id !== over.id) {
            const oldIndex = schema.fields.findIndex((f) => f.id === active.id);
            const newIndex = schema.fields.findIndex((f) => f.id === over.id);
            onReorderFields(arrayMove(schema.fields, oldIndex, newIndex));
        }
    };

    return (
        <div className={cn("p-8 min-h-full flex flex-col gap-4", className)}>
            {schema.fields.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center border-2 border-dashed rounded-xl border-muted-foreground/20 text-muted-foreground bg-muted/50 p-12">
                    <p className="text-lg font-medium">您的表单还是空的</p>
                    <p className="text-sm text-balance text-center">点击左侧组件库中的组件即可将其添加到此处。</p>
                </div>
            ) : (
                <DndContext
                    sensors={sensors}
                    collisionDetection={closestCenter}
                    onDragEnd={handleDragEnd}
                >
                    <SortableContext
                        items={schema.fields.map((f) => f.id)}
                        strategy={verticalListSortingStrategy}
                    >
                        {schema.fields.map((field) => (
                            <SortableField
                                key={field.id}
                                field={field}
                                isSelected={selectedFieldId === field.id}
                                onSelect={onSelectField}
                                onDelete={onDeleteField}
                            />
                        ))}
                    </SortableContext>
                </DndContext>
            )}
        </div>
    );
};
