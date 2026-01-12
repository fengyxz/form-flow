import { useEffect, useState } from "react";
import type { UseFormReturn } from "react-hook-form";
import type { FormSchema, DependencyRule, Dependency } from "@/types/schema";

export interface FieldState {
    hidden: boolean;
    disabled: boolean;
    options?: { label: string; value: any }[];
}

export function useFormLinkage(schema: FormSchema, form: UseFormReturn<any>) {
    const [fieldStates, setFieldStates] = useState<Record<string, FieldState>>(() => {
        const initial: Record<string, FieldState> = {};
        schema.fields.forEach((f) => {
            initial[f.name] = {
                hidden: false,
                disabled: false,
                options: f.options,
            };
        });
        return initial;
    });

    const watchAllFields = form.watch();

    const checkRule = (rule: DependencyRule, values: any) => {
        const watchValue = values[rule.field];

        switch (rule.condition) {
            case "equals":
                return watchValue === rule.value;
            case "notEquals":
                return watchValue !== rule.value;
            case "contains":
                return Array.isArray(watchValue) ? watchValue.includes(rule.value) : watchValue?.toString().includes(rule.value);
            case "greaterThan":
                return Number(watchValue) > Number(rule.value);
            case "lessThan":
                return Number(watchValue) < Number(rule.value);
            case "empty":
                return !watchValue || watchValue === "" || (Array.isArray(watchValue) && watchValue.length === 0);
            case "notEmpty":
                return watchValue && watchValue !== "" && (!Array.isArray(watchValue) || watchValue.length > 0);
            default:
                return false;
        }
    };

    const evaluateDependency = (dependency: Dependency, values: any) => {
        if (dependency.logic === "AND") {
            return dependency.rules.every((rule) => checkRule(rule, values));
        } else {
            return dependency.rules.some((rule) => checkRule(rule, values));
        }
    };

    useEffect(() => {
        const nextStates: Record<string, FieldState> = {};

        schema.fields.forEach((field) => {
            let state: FieldState = {
                hidden: false,
                disabled: false,
                options: field.options,
            };

            if (field.dependencies) {
                field.dependencies.forEach((dep) => {
                    const isMet = evaluateDependency(dep, watchAllFields);

                    if (isMet) {
                        switch (dep.action) {
                            case "hide":
                                state.hidden = true;
                                break;
                            case "show":
                                state.hidden = false;
                                break;
                            case "disable":
                                state.disabled = true;
                                break;
                            case "enable":
                                state.disabled = false;
                                break;
                            case "setValue":
                                // Set value is tricky in a loop, should be handled carefully to avoid infinite loops
                                // form.setValue(field.name, dep.actionConfig);
                                break;
                            case "setOptions":
                                state.options = dep.actionConfig;
                                break;
                        }
                    } else {
                        // Reverse default actions if needed, or handle exclusively
                        if (dep.action === "show") state.hidden = true;
                        if (dep.action === "enable") state.disabled = true;
                    }
                });
            }

            nextStates[field.name] = state;
        });

        // Check if states changed to avoid unnecessary re-renders
        const hasChanged = JSON.stringify(nextStates) !== JSON.stringify(fieldStates);
        if (hasChanged) {
            setFieldStates(nextStates);
        }
    }, [watchAllFields, schema.fields]);

    return fieldStates;
}
