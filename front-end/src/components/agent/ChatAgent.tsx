import React, { useState, useRef, useEffect } from "react";
import { Send, User, Bot, Sparkles, Loader2, CheckCircle2, AlertCircle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Brain } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

interface Message {
    id: string;
    role: "user" | "assistant";
    content: string;
    timestamp: Date;
    extractedData?: Record<string, any>;
    errors?: Record<string, string[]>;
}

interface ChatAgentProps {
    zodSchema: string;
    onSync: (data: Record<string, any>) => void;
    className?: string
}

export const ChatAgent: React.FC<ChatAgentProps> = ({ zodSchema, onSync, className }) => {
    const [messages, setMessages] = useState<Message[]>([
        {
            id: "1",
            role: "assistant",
            content: "你好！我是你的 AI 助手。我可以根据 schema rules 帮你填写表单。你可以直接在这里输入信息，我会为你自动提取数据！",
            timestamp: new Date(),
        },
    ]);
    const [input, setInput] = useState("");
    const [isTyping, setIsTyping] = useState(false);
    const [isReasoning, setIsReasoning] = useState(true);
    const [sessionId] = useState(() => Math.random().toString(36).substr(2, 9));
    const scrollRef = useRef<HTMLDivElement>(null);

    // Auto-scroll to bottom
    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages, isTyping]);

    const handleSend = async () => {
        if (!input.trim() || isTyping) return;

        const userMsg: Message = {
            id: Math.random().toString(36).substr(2, 9),
            role: "user",
            content: input,
            timestamp: new Date(),
        };

        setMessages((prev) => [...prev, userMsg]);
        setInput("");
        setIsTyping(true);

        try {
            const response = await fetch("http://localhost:3001/api/chat", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    sessionId,
                    message: input,
                    schema: zodSchema,
                    enableReasoning: isReasoning
                }),
            });

            if (!response.ok) throw new Error("Failed to chat with agent");

            const data = await response.json();

            const assistantMsg: Message = {
                id: Math.random().toString(36).substr(2, 9),
                role: "assistant",
                content: data.message,
                timestamp: new Date(),
                extractedData: data.formData,
                errors: data.validationErrors
            };

            setMessages((prev) => [...prev, assistantMsg]);
        } catch (error) {
            setMessages((prev) => [...prev, {
                id: "error",
                role: "assistant",
                content: "Sorry, I'm having trouble connecting to the server. Please make sure the backend is running.",
                timestamp: new Date(),
            }]);
        } finally {
            setIsTyping(false);
        }
    };

    return (
        <div className={cn("flex flex-col h-full bg-slate-50 dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800", className)}>
            {/* Header */}
            <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <div className="p-1.5 bg-primary/10 rounded-lg text-primary">
                        <Sparkles className="w-4 h-4" />
                    </div>
                    <span className="font-semibold text-sm">AI 助手</span>
                </div>
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2 pr-3 border-r border-slate-200 dark:border-slate-800">
                        <Label htmlFor="reasoning-mode" className="cursor-pointer">
                            <Brain className={cn("w-3.5 h-3.5 transition-colors", isReasoning ? "text-primary" : "text-slate-400")} />
                        </Label>
                        <Switch
                            id="reasoning-mode"
                            checked={isReasoning}
                            onCheckedChange={setIsReasoning}
                            className="scale-75 origin-left"
                        />
                    </div>
                    <Badge variant="outline" className="text-[10px] font-mono text-slate-400">
                        ID: {sessionId}
                    </Badge>
                </div>
            </div>

            {/* Messages Area */}
            <ScrollArea className="flex-1 p-4" ref={scrollRef}>
                <div className="space-y-6 pr-4">
                    {messages.map((msg) => (
                        <div
                            key={msg.id}
                            className={cn(
                                "flex gap-3 max-w-[95%]",
                                msg.role === "user" ? "ml-auto flex-row-reverse" : "mr-auto"
                            )}
                        >
                            <div className={cn(
                                "w-8 h-8 rounded-full flex items-center justify-center shrink-0 border",
                                msg.role === "user"
                                    ? "bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700"
                                    : "bg-primary/10 border-primary/20 text-primary"
                            )}>
                                {msg.role === "user" ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                            </div>
                            <div className="flex flex-col gap-2">
                                <div className={cn(
                                    "px-4 py-2.5 rounded-2xl text-sm leading-relaxed shadow-sm prose dark:prose-invert max-w-none",
                                    msg.role === "user"
                                        ? "bg-primary text-primary-foreground rounded-tr-none"
                                        : "bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-tl-none text-slate-700 dark:text-slate-300"
                                )}>
                                    {msg.role === 'assistant' ? (
                                        <ReactMarkdown
                                            remarkPlugins={[remarkGfm]}
                                            components={{
                                                p: ({ children }) => <p className="mb-2 last:mb-0">{children}</p>,
                                                a: ({ href, children }) => {
                                                    if (href === '#slot') {
                                                        const fieldName = children?.toString() || '';
                                                        const hasError = msg.errors && msg.errors[fieldName];
                                                        return (
                                                            <Badge
                                                                variant="outline"
                                                                className={cn(
                                                                    "mx-1 px-1.5 py-0 h-5 text-[10px] font-mono border-dashed cursor-default transition-all",
                                                                    hasError
                                                                        ? "bg-red-50 text-red-600 border-red-200 dark:bg-red-950/30 dark:text-red-400 dark:border-red-900"
                                                                        : "bg-slate-50 text-slate-600 border-slate-200 dark:bg-slate-900 dark:text-slate-400 dark:border-slate-800"
                                                                )}
                                                            >
                                                                {fieldName}
                                                            </Badge>
                                                        );
                                                    }
                                                    return <a href={href} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">{children}</a>;
                                                },
                                            }}
                                        >
                                            {msg.content.replace(/\{\{([^}]+)\}\}/g, '[$1](#slot)')}
                                        </ReactMarkdown>
                                    ) : (
                                        msg.content
                                    )}
                                </div>

                                {/* Structured Data Extraction Preview */}
                                {msg.role === 'assistant' && msg.extractedData && Object.keys(msg.extractedData).length > 0 && (
                                    <div className="p-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-sm animate-in fade-in zoom-in-95 duration-300">
                                        <div className="flex items-center justify-between mb-2">
                                            <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                                                <RefreshCw className="w-3 h-3" />
                                                提取结果
                                            </div>
                                            <Button
                                                variant="secondary"
                                                size="sm"
                                                className="h-7 text-[10px] px-2 gap-1.5 bg-primary/5 hover:bg-primary/10 text-primary border border-primary/10"
                                                onClick={() => onSync(msg.extractedData!)}
                                            >
                                                <CheckCircle2 className="w-3 h-3" />
                                                同步到表单
                                            </Button>
                                        </div>

                                        <div className="space-y-1.5">
                                            {Object.entries(msg.extractedData).map(([key, value]) => {
                                                const hasError = msg.errors && msg.errors[key];
                                                return (
                                                    <div key={key} className="flex flex-col gap-1 text-[12px] p-2 bg-slate-50 dark:bg-slate-900/50 rounded-lg">
                                                        <div className="flex items-center justify-between">
                                                            <span className="font-mono text-slate-400 font-medium">{key}:</span>
                                                            <span className="font-semibold">{JSON.stringify(value)}</span>
                                                        </div>
                                                        {hasError && (
                                                            <div className="flex items-start gap-1 text-red-500 mt-0.5 text-[11px]">
                                                                <AlertCircle className="w-3 h-3 shrink-0 mt-0.5" />
                                                                <span>{msg.errors![key].join(", ")}</span>
                                                            </div>
                                                        )}
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                    {isTyping && (
                        <div className="flex gap-3 max-w-[85%] mr-auto animate-in fade-in slide-in-from-bottom-2">
                            <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 border bg-primary/10 border-primary/20 text-primary">
                                <Bot className="w-4 h-4" />
                            </div>
                            <div className="px-4 py-2.5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-tl-none flex items-center gap-1">
                                <Loader2 className="w-3 h-3 animate-spin text-muted-foreground" />
                                <span className="text-xs text-muted-foreground font-medium">正在思考...</span>
                            </div>
                        </div>
                    )}
                </div>
            </ScrollArea>

            {/* Input Area */}
            <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm">
                <form
                    onSubmit={(e) => { e.preventDefault(); handleSend(); }}
                    className="relative flex items-center gap-2"
                >
                    <Input
                        placeholder="输入文本或提问..."
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        className="pr-12 h-11 rounded-xl bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-700 focus:ring-primary/20 backdrop-blur-none"
                    />
                    <Button
                        type="submit"
                        size="icon"
                        disabled={!input.trim() || isTyping}
                        className="absolute right-1 text-primary-foreground rounded-lg h-9 w-9 bg-primary hover:bg-primary/90 transition-all active:scale-95"
                    >
                        <Send className="w-4 h-4" />
                    </Button>
                </form>
            </div>
        </div>
    );
};
