"use client"

import * as React from "react"
import { format } from "date-fns"
import { Calendar as CalendarIcon } from "lucide-react"
import { type DateRange } from "react-day-picker"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover"

interface DatePickerWithRangeProps extends React.HTMLAttributes<HTMLDivElement> {
    date?: any // Can be number or { from: number; to?: number }
    setDate?: (date: any) => void
    mode?: "single" | "range"
}

export function DatePickerWithRange({
    className,
    date,
    setDate,
    mode = "range",
    ...props
}: DatePickerWithRangeProps) {
    const isRange = mode === "range";

    // Convert numeric timestamps to Dates for the calendar
    const calendarValue = React.useMemo(() => {
        if (!date) return undefined;
        if (isRange) {
            return {
                from: date.from ? new Date(date.from) : undefined,
                to: date.to ? new Date(date.to) : undefined
            };
        }
        return new Date(date);
    }, [date, isRange]);

    const handleSelect = (val: any) => {
        if (!setDate) return;
        if (!val) {
            setDate(undefined);
            return;
        }

        if (isRange) {
            setDate({
                from: val.from ? val.from.getTime() : undefined,
                to: val.to ? val.to.getTime() : undefined
            });
        } else {
            setDate(val.getTime());
        }
    }

    const displayText = React.useMemo(() => {
        if (!calendarValue) return "请选择日期";
        if (isRange) {
            const range = calendarValue as DateRange;
            if (range.from) {
                if (range.to) {
                    return `${format(range.from, "yyyy-MM-dd")} - ${format(range.to, "yyyy-MM-dd")}`;
                }
                return format(range.from, "yyyy-MM-dd");
            }
            return "请选择日期";
        } else {
            return format(calendarValue as Date, "yyyy-MM-dd");
        }
    }, [calendarValue, isRange]);

    return (
        <div className={cn("grid gap-2", className)} {...props}>
            <Popover>
                <PopoverTrigger asChild>
                    <Button
                        id="date"
                        variant={"outline"}
                        className={cn(
                            "w-full justify-start text-left font-normal",
                            !calendarValue && "text-muted-foreground"
                        )}
                    >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        <span>{displayText}</span>
                    </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                        initialFocus
                        mode={mode as any}
                        defaultMonth={isRange ? (calendarValue as DateRange)?.from : (calendarValue as Date)}
                        selected={calendarValue as any}
                        onSelect={handleSelect}
                        numberOfMonths={isRange ? 2 : 1}
                    />
                </PopoverContent>
            </Popover>
        </div>
    )
}
