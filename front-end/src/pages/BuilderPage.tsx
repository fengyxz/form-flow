import React, { useState } from "react";
import type { FormSchema, FieldType, FormField } from "@/types/schema";
import { BuildView } from "@/components/builder/BuildView";
import { PreviewView } from "@/components/builder/PreviewView";
import { SchemaView } from "@/components/builder/SchemaView";
import { Button } from "@/components/ui/button";
import { Layout, Eye, Code } from "lucide-react";

export const BuilderPage: React.FC = () => {
    const [schema, setSchema] = useState<FormSchema>({
        title: "表单预览",
        fields: [],
    });
    const [selectedFieldId, setSelectedFieldId] = useState<string | null>(null);
    const [view, setView] = useState<"build" | "preview" | "schema">("build");
    const [jsonCode, setJsonCode] = useState(() => JSON.stringify(schema, null, 2));
    const [jsonError, setJsonError] = useState<string | null>(null);

    React.useEffect(() => {
        if (view !== "schema") {
            setJsonCode(JSON.stringify(schema, null, 2));
        }
    }, [schema, view]);

    const handleJsonChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        const val = e.target.value;
        setJsonCode(val);
        try {
            const parsed = JSON.parse(val);
            setSchema(parsed);
            setJsonError(null);
        } catch (err) {
            setJsonError((err as Error).message);
        }
    };

    const addField = (type: FieldType) => {
        const id = Math.random().toString(36).substr(2, 9);
        const newField: FormField = {
            id,
            type,
            name: `field_${id}`,
            label: `New ${type} field`,
            validation: [],
        };
        if (["select", "radio"].includes(type)) {
            newField.options = [
                { label: "Option 1", value: "option_1" },
                { label: "Option 2", value: "option_2" },
            ];
        }
        setSchema((prev) => ({
            ...prev,
            fields: [...prev.fields, newField],
        }));
        setSelectedFieldId(id);
    };

    const updateField = (id: string, updates: Partial<FormField>) => {
        setSchema((prev) => ({
            ...prev,
            fields: prev.fields.map((f) => (f.id === id ? { ...f, ...updates } : f)),
        }));
    };

    const deleteField = (id: string) => {
        setSchema((prev) => ({
            ...prev,
            fields: prev.fields.filter((f) => f.id !== id),
        }));
        if (selectedFieldId === id) setSelectedFieldId(null);
    };

    const reorderFields = (fields: FormField[]) => {
        setSchema((prev) => ({
            ...prev,
            fields,
        }));
    };

    return (
        <div className="flex-1 flex flex-col overflow-hidden">
            <div className="h-12 border-b bg-muted/20 flex items-center px-4 justify-between">
                <div className="flex items-center bg-muted/50 rounded-lg p-0.5 border">
                    <Button
                        variant={view === "build" ? "secondary" : "ghost"}
                        size="sm"
                        className="h-7 text-xs gap-1.5"
                        onClick={() => setView("build")}
                    >
                        <Layout className="w-3.5 h-3.5" /> Build
                    </Button>
                    <Button
                        variant={view === "preview" ? "secondary" : "ghost"}
                        size="sm"
                        className="h-7 text-xs gap-1.5"
                        onClick={() => setView("preview")}
                    >
                        <Eye className="w-3.5 h-3.5" /> Preview
                    </Button>
                    <Button
                        variant={view === "schema" ? "secondary" : "ghost"}
                        size="sm"
                        className="h-7 text-xs gap-1.5"
                        onClick={() => setView("schema")}
                    >
                        <Code className="w-3.5 h-3.5" /> schema rules
                    </Button>
                </div>
            </div>

            {view === "build" && (
                <BuildView
                    schema={schema}
                    selectedFieldId={selectedFieldId}
                    setSelectedFieldId={setSelectedFieldId}
                    addField={addField}
                    updateField={updateField}
                    deleteField={deleteField}
                    reorderFields={reorderFields}
                />
            )}
            {view === "preview" && <PreviewView schema={schema} />}
            {view === "schema" && (
                <SchemaView
                    schema={schema}
                    jsonCode={jsonCode}
                    handleJsonChange={handleJsonChange}
                    jsonError={jsonError}
                />
            )}
        </div>
    );
};
