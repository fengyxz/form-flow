export type FieldType =
    | "text"
    | "number"
    | "select"
    | "checkbox"
    | "switch"
    | "textarea"
    | "radio"
    | "date";

export interface ValidationRule {
    type:
    | "required"
    | "pattern"
    | "minLength" | "maxLength" | "min" | "max"
    | "email" | "url" | "uuid" | "cuid" | "datetime"
    | "startsWith" | "endsWith" | "includes";
    value?: any;
    message: string;
}

export interface Option {
    label: string;
    value: string | number;
}

export type DependencyCondition =
    | "equals"
    | "notEquals"
    | "contains"
    | "greaterThan"
    | "lessThan"
    | "empty"
    | "notEmpty";

export type DependencyAction =
    | "show"
    | "hide"
    | "enable"
    | "disable"
    | "setValue"
    | "setOptions";

export interface DependencyRule {
    field: string; // The field to watch
    condition: DependencyCondition;
    value?: any; // The value to compare against
}

export interface Dependency {
    logic: "AND" | "OR";
    rules: DependencyRule[];
    action: DependencyAction;
    actionConfig?: any; // e.g., the new value or new options
}

export interface FormField {
    id: string; // Internal unique ID for the builder
    name: string; // The key in the form data
    label: string;
    type: FieldType;
    placeholder?: string;
    defaultValue?: any;
    options?: Option[]; // For select, radio, etc.
    validationMode?: "string" | "enum"; // For select/radio: default is "string", "enum" creates z.enum()
    validation?: ValidationRule[];
    dependencies?: Dependency[]; // List of effects this field undergoes based on other fields
    dateMode?: "single" | "range"; // For date fields: default is range if unspecified, but can be single
    description?: string;
    className?: string; // For layout control
}

export interface FormSchema {
    title: string;
    description?: string;
    fields: FormField[];
}
