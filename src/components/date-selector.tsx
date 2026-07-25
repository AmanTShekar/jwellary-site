"use client";

import { useState, useMemo } from "react";
import { cn } from "@/lib/utils";

interface DateSelectorProps {
  value: string;
  onChange: (date: string) => void;
  min?: string;
  className?: string;
}

const MONTHS_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function monthName(ym: { year: number; month: number }): string {
  return `${MONTHS_SHORT[ym.month]} ${ym.year}`;
}

export default function DateSelector({ value, onChange, min, className }: DateSelectorProps) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const minDate = min ? new Date(min + "T00:00:00") : today;

  const startYear = minDate.getFullYear();
  const years = Array.from({ length: 4 }, (_, i) => startYear + i);
  const months = MONTHS_SHORT.map((m, i) => ({ value: i, label: m }));

  const init = value ? new Date(value + "T00:00:00") : today;
  const [viewYear, setViewYear] = useState(init.getFullYear());
  const [viewMonth, setViewMonth] = useState(init.getMonth());

  const firstDay = new Date(viewYear, viewMonth, 1);
  const lastDay = new Date(viewYear, viewMonth + 1, 0);
  const startPad = firstDay.getDay();
  const monthSelected = new Date(viewYear, viewMonth, 1) < minDate ? false : true;

  const selected = value ? new Date(value + "T00:00:00") : null;

  const display = useMemo(() => {
    if (!value) return null;
    const d = new Date(value + "T00:00:00");
    return { formatted: d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" }) };
  }, [value]);

  const jump = (y: number, m: number) => {
    const target = new Date(y, m, 1);
    if (target < minDate) {
      setViewYear(minDate.getFullYear());
      setViewMonth(minDate.getMonth());
    } else {
      setViewYear(y);
      setViewMonth(m);
    }
  };

  return (
    <div className={cn("border border-border/40 bg-surface/10 p-4", className)}>
      <div className="flex items-center justify-between mb-3">
        <span className="text-[9px] uppercase tracking-[0.32em] text-muted">Date</span>
        {display && (
          <span className="text-[11px] text-accent/80 font-serif italic border-l border-border pl-3">{display.formatted}</span>
        )}
      </div>

      {/* Month / Year quick selects */}
      <div className="flex items-center gap-2 mb-3">
        <select
          value={viewMonth}
          onChange={(e) => jump(viewYear, Number(e.target.value))}
          disabled={!monthSelected}
          className="flex-1 border border-border/60 bg-background px-3 py-2 text-[11px] uppercase tracking-[0.18em] text-foreground outline-none focus:border-accent appearance-none cursor-pointer [color-scheme:dark] disabled:opacity-40"
        >
          {MONTHS_SHORT.map((m, i) => {
            const target = new Date(viewYear, i, 1);
            const blocked = target < minDate;
            return (
              <option key={i} value={i} disabled={blocked} className="bg-surface">
                {m}{blocked ? " —" : ""}
              </option>
            );
          })}
        </select>
        <select
          value={viewYear}
          onChange={(e) => jump(Number(e.target.value), viewMonth)}
          className="flex-1 border border-border/60 bg-background px-3 py-2 text-[11px] uppercase tracking-[0.18em] text-foreground outline-none focus:border-accent appearance-none cursor-pointer [color-scheme:dark]"
        >
          {years.map((y) => (
            <option key={y} value={y} className="bg-surface">{y}</option>
          ))}
        </select>
      </div>

      {/* Day columns */}
      <div className="grid grid-cols-7 gap-[3px]">
        {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d) => (
          <div key={d} className="text-center text-[8px] text-muted/60 py-1 tracking-[0.12em] uppercase">{d}</div>
        ))}
        {Array.from({ length: Math.ceil((startPad + lastDay.getDate()) / 7) * 7 }).map((_, idx) => {
          const day = idx - startPad + 1;
          const inMonth = day >= 1 && day <= lastDay.getDate();
          const date = inMonth ? new Date(viewYear, viewMonth, day) : null;
          date?.setHours(0, 0, 0, 0);
          const disabled = !!(date && date < minDate);
          const isSelected = !!(selected && date && date.getTime() === selected.getTime());
          const isToday = !!(date && date.toDateString() === today.toDateString());

          if (!inMonth) return <div key={idx} className="h-7" />;

          return (
            <button
              key={idx}
              type="button"
              disabled={disabled}
              onClick={() => onChange(new Date(viewYear, viewMonth, day).toISOString().slice(0, 10))}
              className={cn(
                "h-7 w-full text-center text-[11px] transition-colors",
                isSelected
                  ? "bg-accent text-background shadow-[0_0_6px_rgba(201,169,97,0.25)]"
                  : isToday
                    ? "border border-accent/30 text-accent"
                    : disabled
                      ? "text-muted/20 cursor-not-allowed"
                      : "text-foreground hover:bg-surface/60 hover:text-accent"
              )}
            >
              {day}
            </button>
          );
        })}
      </div>
    </div>
  );
}