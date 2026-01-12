import { z } from "zod";
import type { FormSchema } from "@/types/schema";

export function generateZodSchema(schema: FormSchema) {
    const shape: Record<string, z.ZodTypeAny> = {};

    schema.fields.forEach((field) => {
        let validator: z.ZodTypeAny;

        switch (field.type) {
            case "number":
                validator = z.number();
                break;
            case "checkbox":
                if (field.options && field.options.length > 0) {
                    validator = z.array(z.string());
                } else {
                    validator = z.boolean();
                }
                break;
            case "switch":
                validator = z.boolean();
                break;
            case "date":
                if (field.dateMode === "single") {
                    validator = z.number().describe("Unix timestamp in milliseconds").nullable();
                } else {
                    validator = z.object({
                        from: z.number(),
                        to: z.number().optional(),
                    }).describe("Date range with from and to as Unix timestamps in milliseconds").nullable();
                }
                break;
            default:
                if ((field.type === "select" || field.type === "radio") && field.validationMode === "enum" && field.options?.length) {
                    const values = field.options.map(o => String(o.value)) as [string, ...string[]];
                    const labels = field.options.map(o => `${o.value}: ${o.label}`).join(", ");
                    if (values.length > 0) {
                        validator = z.enum(values).describe(`Select one of: ${labels}`);
                    } else {
                        validator = z.string();
                    }
                } else {
                    validator = z.string();
                }
        }

        if (field.validation) {
            field.validation.forEach((rule) => {
                switch (rule.type) {
                    case "required":
                        break;
                    case "email":
                        if (validator instanceof z.ZodString) validator = validator.email(rule.message);
                        break;
                    case "url":
                        if (validator instanceof z.ZodString) validator = validator.url(rule.message);
                        break;
                    case "uuid":
                        if (validator instanceof z.ZodString) validator = validator.uuid(rule.message);
                        break;
                    case "cuid":
                        if (validator instanceof z.ZodString) validator = validator.cuid(rule.message);
                        break;
                    case "datetime":
                        if (validator instanceof z.ZodString) validator = validator.datetime({ message: rule.message });
                        break;
                    case "pattern":
                        if (validator instanceof z.ZodString) validator = validator.regex(new RegExp(rule.value), rule.message);
                        break;
                    case "minLength":
                    case "min":
                        if (validator instanceof z.ZodString) validator = validator.min(Number(rule.value), rule.message);
                        if (validator instanceof z.ZodNumber) validator = validator.min(Number(rule.value), rule.message);
                        break;
                    case "maxLength":
                    case "max":
                        if (validator instanceof z.ZodString) validator = validator.max(Number(rule.value), rule.message);
                        if (validator instanceof z.ZodNumber) validator = validator.max(Number(rule.value), rule.message);
                        break;
                    case "includes":
                        if (validator instanceof z.ZodString) validator = validator.includes(rule.value, { message: rule.message });
                        break;
                    case "startsWith":
                        if (validator instanceof z.ZodString) validator = validator.startsWith(rule.value, { message: rule.message });
                        break;
                    case "endsWith":
                        if (validator instanceof z.ZodString) validator = validator.endsWith(rule.value, { message: rule.message });
                        break;
                }
            });
        }

        // If not required, make it optional
        const isRequired = field.validation?.some((r) => r.type === "required");
        if (!isRequired && field.type !== "checkbox" && field.type !== "switch") {
            validator = validator.optional();
        }

        shape[field.name] = validator;
    });

    return z.object(shape);
}
