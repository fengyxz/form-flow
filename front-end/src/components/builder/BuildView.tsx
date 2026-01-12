import React from "react";
import type { FormSchema, FieldType, FormField } from "@/types/schema";
import { ComponentPalette } from "./ComponentPalette";
import { FormCanvas } from "./FormCanvas";
import { PropertyEditor } from "./PropertyEditor";

interface BuildViewProps {
    schema: FormSchema;
    selectedFieldId: string | null;
    setSelectedFieldId: (id: string | null) => void;
    addField: (type: FieldType) => void;
    updateField: (id: string, updates: Partial<FormField>) => void;
    deleteField: (id: string) => void;
    reorderFields: (fields: FormField[]) => void;
}

export const BuildView: React.FC<BuildViewProps> = ({
    schema,
    selectedFieldId,
    setSelectedFieldId,
    addField,
    updateField,
    deleteField,
    reorderFields,
}) => {
    const selectedField = schema.fields.find((f) => f.id === selectedFieldId) || null;

    return (
        <div className="flex-1 flex overflow-hidden">
            <ComponentPalette onAdd={addField} className="w-64 border-r hidden md:block overflow-y-auto" />
            <div className="flex-1 bg-slate-50 dark:bg-slate-950 overflow-y-auto">
                <FormCanvas
                    schema={schema}
                    selectedFieldId={selectedFieldId}
                    onSelectField={setSelectedFieldId}
                    onDeleteField={deleteField}
                    onReorderFields={reorderFields}
                />
            </div>
            <PropertyEditor
                field={selectedField}
                onUpdate={updateField}
                onClose={() => setSelectedFieldId(null)}
                className="w-80 shadow-2xl z-20"
            />
        </div>
    );
};
