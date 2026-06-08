"use client";

import { useMemo } from "react";
import { getLast365Days, today } from "@/lib/utils";

interface HeatMapProps {
  checkedDays: string[];
  color: string;
  entries?: Record<string, { count: number; topics: string[] }>;
}

const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

export default function HeatMap({ checkedDays, color, entries }: HeatMapProps) {
  const { weeks, monthLabels } = useMemo(() => {
    const days = getLast365Days();
    const checked = new Set(checkedDays);

    // Pad so first day aligns to its day-of-week (0=Sun)
    const firstDay = new Date(days[0] + "T12:00:00");
    const startDow = firstDay.getDay(); // 0 Sun … 6 Sat
    const padded: (string | null)[] = [
      ...Array(startDow).fill(null),
      ...days,
    ];

    // Split into weeks (columns of 7)
    const weeks: (string | null)[][] = [];
    for (let i = 0; i < padded.length; i += 7) {
      weeks.push(padded.slice(i, i + 7));
    }

    // Month labels: find first day of each month in the grid
    const labels: { label: string; col: number }[] = [];
    let lastMonth = -1;
    weeks.forEach((week, col) => {
      week.forEach((d) => {
        if (!d) return;
        const month = new Date(d + "T12:00:00").getMonth();
        if (month !== lastMonth) {
          labels.push({ label: MONTHS[month], col });
          lastMonth = month;
        }
      });
    });

    return {
      weeks: weeks.map((w) => w.map((d) => ({ date: d, checked: d ? checked.has(d) : false }))),
      monthLabels: labels,
    };
  }, [checkedDays]);

  const todayStr = today();

  return (
    <div className="overflow-x-auto pb-1">
      {/* Month labels */}
      <div className="flex mb-1" style={{ paddingLeft: "20px" }}>
        {weeks.map((_, col) => {
          const label = monthLabels.find((l) => l.col === col);
          return (
            <div key={col} className="w-[13px] mr-[2px] text-[10px] text-[#444] select-none shrink-0">
              {label?.label ?? ""}
            </div>
          );
        })}
      </div>

      <div className="flex gap-0">
        {/* Day labels */}
        <div className="flex flex-col gap-[2px] mr-1 justify-around">
          {["S","M","T","W","T","F","S"].map((d, i) => (
            <div key={i} className="h-[13px] text-[10px] text-[#444] w-[14px] flex items-center">
              {i % 2 === 1 ? d : ""}
            </div>
          ))}
        </div>

        {/* Grid */}
        <div className="flex gap-[2px]">
          {weeks.map((week, col) => (
            <div key={col} className="flex flex-col gap-[2px]">
              {week.map((cell, row) => {
                if (!cell.date) {
                  return <div key={row} className="w-[13px] h-[13px]" />;
                }
                const isToday = cell.date === todayStr;
                const entry = entries?.[cell.date];
                const tooltipParts = [cell.date];
                if (entry?.count) tooltipParts.push(`${entry.count} solved`);
                if (entry?.topics?.length) tooltipParts.push(entry.topics.join(", "));
                return (
                  <div
                    key={row}
                    title={tooltipParts.join(" · ")}
                    className={`w-[13px] h-[13px] rounded-[3px] transition-all duration-150 ${
                      isToday ? "ring-1 ring-white/30" : ""
                    }`}
                    style={{
                      background: cell.checked ? color : "rgba(255,255,255,0.04)",
                    }}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
