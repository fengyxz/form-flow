import React from "react";
import { cn } from "@/lib/utils";

interface ValidationTreeProps {
    data: any;
    errors: Record<string, string>; // path -> error message
    path?: string;
    level?: number;
}

export const RecursiveTree: React.FC<ValidationTreeProps> = ({ data, errors, path = "", level = 0 }) => {
    const renderContent = () => {
        if (typeof data !== "object" || data === null) {
            const error = errors[path];
            return (
                <div className="flex items-center group hover:bg-white/5 rounded">
                    <span className={cn(
                        error ? "text-red-400 font-bold bg-red-500/10 px-1 rounded ring-1 ring-red-500/20" : "text-green-400"
                    )}>
                        {JSON.stringify(data)}
                    </span>
                    {error && <span className="text-red-500 text-xs ml-3 font-medium">← {error}</span>}
                </div>
            )
        }

        const isArr = Array.isArray(data);
        const isEmpty = isArr ? data.length === 0 : Object.keys(data).length === 0;
        const open = isArr ? "[" : "{";
        const close = isArr ? "]" : "}";
        const error = errors[path]; // Error on the container itself (e.g. array length)

        return (
            <div className="font-mono text-sm leading-relaxed cursor-default text-slate-300">
                <div>
                    <span>{open}</span>
                    {error && <span className="text-red-500 text-xs ml-3 font-medium">← {error}</span>}
                </div>
                {!isEmpty && (
                    <div className="pl-4">
                        {Object.entries(data).map(([key, value], i, arr) => {
                            const isLast = i === arr.length - 1;
                            const currentPath = path
                                ? (isArr ? `${path}[${key}]` : `${path}.${key}`)
                                : key;

                            return (
                                <div key={key} className="flex flex-col">
                                    <div className="flex">
                                        <span className="text-purple-400">{!isArr && `"${key}": `}</span>
                                        <RecursiveTree data={value} errors={errors} path={currentPath} level={level + 1} />
                                        {!isLast && <span>,</span>}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
                <div>{close}</div>
            </div>
        );
    }

    return renderContent();
};
