import React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import type { FormSchema, FormField as FieldDef } from "@/types/schema";
import { generateZodSchema } from "@/lib/schema-utils";
import { useFormLinkage } from "@/hooks/useFormLinkage";
import { cn } from "@/lib/utils";
import { DatePickerWithRange } from "@/components/ui/date-picker-with-range";
import { toast } from "sonner";

interface FormRendererProps {
    schema: FormSchema;
    onSubmit: (data: any) => void;
    className?: string;
    submitLabel?: string;
    customResolver?: any; // Allow passing a custom Zod resolver
}

export interface FormRendererHandle {
    form: ReturnType<typeof useForm>;
}

export const FormRenderer = React.forwardRef<FormRendererHandle, FormRendererProps>(({
    schema,
    onSubmit,
    className,
    submitLabel = "Submit",
    customResolver
}, ref) => {
    const zodSchema = React.useMemo(() => generateZodSchema(schema), [schema]);
    const form = useForm({
        resolver: customResolver || zodResolver(zodSchema),
        defaultValues: schema.fields.reduce((acc, field) => {
            acc[field.name] = field.defaultValue ?? "";
            if (field.type === "checkbox" || field.type === "switch") {
                acc[field.name] = field.defaultValue ?? false;
            }
            if (field.type === "date") {
                acc[field.name] = field.defaultValue ?? null;
            }
            return acc;
        }, {} as any),
    });

    React.useImperativeHandle(ref, () => ({
        form
    }));

    const fieldStates = useFormLinkage(schema, form);

    const renderField = (field: FieldDef) => {
        const state = fieldStates[field.name];
        if (state?.hidden) return null;

        return (
            <FormField
                key={field.name}
                control={form.control}
                name={field.name}
                render={({ field: formField }) => (
                    <FormItem className={field.className}>
                        {field.type !== "checkbox" && field.type !== "switch" && (
                            <FormLabel>{field.label}</FormLabel>
                        )}
                        <FormControl>
                            {(() => {
                                switch (field.type) {
                                    case "text":
                                    case "number":
                                        return (
                                            <Input
                                                {...formField}
                                                type={field.type}
                                                placeholder={field.placeholder}
                                                disabled={state?.disabled}
                                                onChange={(e) => {
                                                    const val = field.type === "number" ? (e.target.value === "" ? "" : Number(e.target.value)) : e.target.value;
                                                    formField.onChange(val);
                                                }}
                                            />
                                        );
                                    case "select":
                                        return (
                                            <Select
                                                onValueChange={formField.onChange}
                                                value={formField.value || ""}
                                                disabled={state?.disabled}
                                            >
                                                <SelectTrigger>
                                                    <SelectValue placeholder={field.placeholder || "请选择选项"} />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {state?.options?.map((opt) => (
                                                        <SelectItem key={opt.value} value={opt.value.toString()}>
                                                            {opt.label}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        );
                                    case "checkbox":
                                        if (state?.options && state.options.length > 0) {
                                            return (
                                                <div className="flex flex-col space-y-2">
                                                    {/* Render top label for group */}
                                                    <FormLabel className="font-normal">{field.label}</FormLabel>
                                                    {state.options.map(option => (
                                                        <div key={option.value} className="flex items-center space-x-2">
                                                            <Checkbox
                                                                id={`${field.name}-${option.value}`}
                                                                checked={(formField.value || []).includes(option.value)}
                                                                onCheckedChange={(checked) => {
                                                                    const current = formField.value || [];
                                                                    if (checked) {
                                                                        formField.onChange([...current, option.value]);
                                                                    } else {
                                                                        formField.onChange(current.filter((v: any) => v !== option.value));
                                                                    }
                                                                }}
                                                                disabled={state?.disabled}
                                                            />
                                                            <label
                                                                htmlFor={`${field.name}-${option.value}`}
                                                                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                                                            >
                                                                {option.label}
                                                            </label>
                                                        </div>
                                                    ))}
                                                </div>
                                            );
                                        }

                                        // Fallback to single boolean
                                        return (
                                            <div className="flex items-center space-x-2">
                                                <Checkbox
                                                    id={field.name}
                                                    checked={formField.value}
                                                    onCheckedChange={formField.onChange}
                                                    disabled={state?.disabled}
                                                />
                                                <label
                                                    htmlFor={field.name}
                                                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                                                >
                                                    {field.label}
                                                </label>
                                            </div>
                                        );
                                    case "switch":
                                        return (
                                            <div className="flex items-center space-x-2">
                                                <Switch
                                                    id={field.name}
                                                    checked={formField.value}
                                                    onCheckedChange={formField.onChange}
                                                    disabled={state?.disabled}
                                                />
                                                <label
                                                    htmlFor={field.name}
                                                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                                                >
                                                    {field.label}
                                                </label>
                                            </div>
                                        );
                                    case "radio":
                                        return (
                                            <RadioGroup
                                                onValueChange={formField.onChange}
                                                value={formField.value || ""}
                                                disabled={state?.disabled}
                                                className="flex flex-col space-y-1"
                                            >
                                                {state?.options?.map((opt) => (
                                                    <FormItem key={opt.value} className="flex items-center space-x-3 space-y-0">
                                                        <FormControl>
                                                            <RadioGroupItem value={opt.value.toString()} />
                                                        </FormControl>
                                                        <FormLabel className="font-normal">
                                                            {opt.label}
                                                        </FormLabel>
                                                    </FormItem>
                                                ))}
                                            </RadioGroup>
                                        );
                                    case "date":
                                        return (
                                            <DatePickerWithRange
                                                date={formField.value}
                                                setDate={formField.onChange}
                                                mode={field.dateMode}
                                                className={cn(state?.disabled && "opacity-50 pointer-events-none")}
                                            />
                                        );
                                    // Add more cases for textarea, radio, etc.
                                    default:
                                        return <Input {...formField} disabled={state?.disabled} />;
                                }
                            })()}
                        </FormControl>
                        {field.description && (
                            <FormDescription>{field.description}</FormDescription>
                        )}
                        <FormMessage />
                    </FormItem>
                )}
            />
        );
    };

    return (
        <Form {...form}>
            <form
                onSubmit={form.handleSubmit(
                    onSubmit,
                    () => {
                        toast.error("表单校验失败", {
                            description: "请检查红框标记的字段并重试。"
                        });
                    }
                )}
                className={cn("space-y-6", className)}
            >
                {schema.fields.map((field) => renderField(field))}
                <Button type="submit" className="w-full">
                    {submitLabel || "提交表单"}
                </Button>
            </form>
        </Form>
    );
});
