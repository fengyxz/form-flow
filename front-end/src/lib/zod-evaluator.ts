import { z } from "zod";

export function evaluateZodSchema(code: string) {
    try {
        // Basic safety check to prevent obvious non-zod code execution if needed,
        // but for a dev tool playground, we largely trust the input.
        // We wrap the code in a function that receives 'z' and returns the result.
        const func = new Function('z', `return ${code};`);
        return func(z);
    } catch (error) {
        console.error("Zod evaluation error:", error);
        throw error;
    }
}
