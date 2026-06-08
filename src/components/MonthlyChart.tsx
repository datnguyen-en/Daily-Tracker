"use client";

import { useMemo } from "react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend,
} from "recharts";
import { AppData } from "@/lib/store";

interface Props {
  data: AppData;
}

const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

export default function MonthlyChart({ data }: Props) {
  const chartData = useMemo(() => {
    const now = new Date();
    const result = [];
    // Last 6 months
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const year = d.getFullYear();
      const month = d.getMonth();
      const mm = String(month + 1).padStart(2, "0");
      const prefix = `${year}-${mm}`;

      const gymDays = data.trackers.gym.checkedDays.filter((day) =>
        day.startsWith(prefix)
      ).length;
      const lcDays = data.trackers.leetcode.checkedDays.filter((day) =>
        day.startsWith(prefix)
      ).length;
      const lcProblems = Object.entries(data.trackers.leetcode.entries)
        .filter(([day]) => day.startsWith(prefix))
        .reduce((sum, [, e]) => sum + e.count, 0);

      result.push({
        month: MONTHS[month],
        Gym: gymDays,
        "LC Days": lcDays,
        "LC Problems": lcProblems,
      });
    }
    return result;
  }, [data]);

  // Custom tooltip
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="rounded-lg border border-[#2a2a2a] bg-[#1a1a1a] px-3 py-2 text-xs shadow-xl">
          <p className="font-medium text-[#e8e8e8] mb-1">{label}</p>
          {payload.map((p: any) => (
            <p key={p.name} style={{ color: p.fill }}>
              {p.name}: {p.value} days
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="rounded-xl border border-[#2a2a2a] bg-[#1a1a1a] p-5">
      <p className="text-sm font-semibold text-[#e8e8e8] mb-4">Monthly Progress</p>
      <ResponsiveContainer width="100%" height={180}>
        <BarChart data={chartData} barGap={4} barCategoryGap={24}>
          <XAxis
            dataKey="month"
            tick={{ fill: "#666", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: "#555", fontSize: 10 }}
            axisLine={false}
            tickLine={false}
            width={24}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(255,255,255,0.03)" }} />
          <Legend
            wrapperStyle={{ fontSize: 11, color: "#666", paddingTop: 8 }}
            iconType="circle"
            iconSize={8}
          />
          <Bar dataKey="Gym" fill="#4ade80" radius={[4, 4, 0, 0]} maxBarSize={28} />
          <Bar dataKey="LC Days" fill="#60a5fa" radius={[4, 4, 0, 0]} maxBarSize={28} />
          <Bar dataKey="LC Problems" fill="#a78bfa" radius={[4, 4, 0, 0]} maxBarSize={28} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
