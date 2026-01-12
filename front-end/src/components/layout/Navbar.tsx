import React from "react";
import { Link, useLocation } from "react-router-dom";
import { Layout, Braces } from "lucide-react";
import { Button } from "@/components/ui/button";

export const Navbar: React.FC = () => {
    const location = useLocation();

    return (
        <header className="h-14 border-b flex items-center justify-between px-6 bg-white/50 dark:bg-slate-900/50 backdrop-blur-md z-10 w-full">
            <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-primary-foreground">
                    <Layout className="w-5 h-5" />
                </div>
                <h2 className="font-bold text-lg tracking-tight">FormFlow</h2>
            </div>

            <div className="flex items-center bg-muted/50 rounded-lg p-1">
                <Link to="/">
                    <Button
                        variant={location.pathname === "/" ? "secondary" : "ghost"}
                        size="sm"
                        className="h-8 gap-2"
                    >
                        <Layout className="w-4 h-4" /> Builder
                    </Button>
                </Link>
                <Link to="/playground">
                    <Button
                        variant={location.pathname === "/playground" ? "secondary" : "ghost"}
                        size="sm"
                        className="h-8 gap-2"
                    >
                        <Braces className="w-4 h-4" /> Playground
                    </Button>
                </Link>
            </div>
        </header>
    );
};
