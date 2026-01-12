import type { FormSchema } from "@/types/schema";

export const SAMPLE_SCHEMA: FormSchema = {
    title: "Registration Form",
    description: "Please fill out the form below",
    fields: [
        {
            id: "1",
            name: "username",
            label: "Username",
            type: "text",
            placeholder: "Choose a unique username",
            validation: [
                { type: "required", message: "Username is required" },
                { type: "minLength", value: 3, message: "Username must be at least 3 characters" }
            ]
        },
        {
            id: "2",
            name: "hasCar",
            label: "Do you own a car?",
            type: "switch",
            defaultValue: false
        },
        {
            id: "3",
            name: "carBrand",
            label: "Car Brand",
            type: "select",
            options: [
                { label: "Tesla", value: "tesla" },
                { label: "BMW", value: "bmw" },
                { label: "Audi", value: "audi" }
            ],
            dependencies: [
                {
                    logic: "AND",
                    rules: [{ field: "hasCar", condition: "equals", value: true }],
                    action: "show"
                }
            ]
        },
        {
            id: "4",
            name: "subscription",
            label: "Subscription Type",
            type: "select",
            options: [
                { label: "Free", value: "free" },
                { label: "Pro", value: "pro" },
                { label: "Enterprise", value: "enterprise" }
            ]
        },
        {
            id: "5",
            name: "referralCode",
            label: "Referral Code",
            type: "text",
            dependencies: [
                {
                    logic: "OR",
                    rules: [
                        { field: "subscription", condition: "equals", value: "pro" },
                        { field: "subscription", condition: "equals", value: "enterprise" }
                    ],
                    action: "enable"
                }
            ]
        }
    ]
};
