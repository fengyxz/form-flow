import type { FormSchema } from "@/types/schema";

export function generateZodCode(schema: FormSchema): string {
    const lines: string[] = ["z.object({"];

    schema.fields.forEach((field) => {
        let fieldCode = `  ${field.name}: z`;

        switch (field.type) {
            case "number":
                fieldCode += ".number()";
                break;
            case "checkbox":
                if (field.options && field.options.length > 0) {
                    fieldCode += ".array(z.string())";
                } else {
                    fieldCode += ".boolean()";
                }
                break;
            case "switch":
                fieldCode += ".boolean()";
                break;
            case "date":
                if (field.dateMode === "single") {
                    fieldCode += ".number().nullable()";
                } else {
                    fieldCode += ".object({ from: z.number(), to: z.number().optional() }).nullable()";
                }
                break;
            default:
                if ((field.type === "select" || field.type === "radio") && field.validationMode === "enum" && field.options?.length) {
                    const values = field.options.map(o => `"${o.value}"`).join(", ");
                    const labels = field.options.map(o => `${o.value}: ${o.label}`).join(", ");
                    fieldCode += `.enum([${values}]).describe("Select one of: ${labels}")`;
                } else {
                    fieldCode += ".string()";
                }
        }

        if (field.validation) {
            field.validation.forEach((rule) => {
                switch (rule.type) {
                    case "email":
                        fieldCode += `.email("${rule.message}")`;
                        break;
                    case "url":
                        fieldCode += `.url("${rule.message}")`;
                        break;
                    case "uuid":
                        fieldCode += `.uuid("${rule.message}")`;
                        break;
                    case "cuid":
                        fieldCode += `.cuid("${rule.message}")`;
                        break;
                    case "datetime":
                        fieldCode += `.datetime({ message: "${rule.message}" })`;
                        break;
                    case "includes":
                        fieldCode += `.includes("${rule.value}", { message: "${rule.message}" })`;
                        break;
                    case "startsWith":
                        fieldCode += `.startsWith("${rule.value}", { message: "${rule.message}" })`;
                        break;
                    case "endsWith":
                        fieldCode += `.endsWith("${rule.value}", { message: "${rule.message}" })`;
                        break;
                    case "pattern":
                        fieldCode += `.regex(new RegExp("${rule.value}"), "${rule.message}")`;
                        break;
                    case "minLength":
                    case "min":
                        fieldCode += `.min(${rule.value}, "${rule.message}")`;
                        break;
                    case "maxLength":
                    case "max":
                        fieldCode += `.max(${rule.value}, "${rule.message}")`;
                        break;
                }
            });
        }

        const isRequired = field.validation?.some((r) => r.type === "required");
        if (!isRequired && field.type !== "checkbox" && field.type !== "switch") {
            fieldCode += `.optional()`;
        }

        lines.push(fieldCode + ",");
    });

    lines.push("})");
    return lines.join("\n");
}
