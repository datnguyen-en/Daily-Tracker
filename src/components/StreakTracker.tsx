"use client";

import { useState, useEffect } from "react";
import { Flame, Dumbbell, Code2, Target, TrendingUp, CheckCircle, Circle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import HeatMap from "@/components/HeatMap";
import MonthlyChart from "@/components/MonthlyChart";
import LeetCodeLog from "@/components/LeetCodeLog";
import {
  loadData, saveData, toggleTrackerDay, setMonthlyGoal,
  totalLCProblems,
  AppData, TrackerType,
} from "@/lib/store";
import { today, calcStreak, getMonthDays } from "@/lib/utils";

const TRACKER_META = {
  gym: {
    label: "Gym",
    icon: Dumbbell,
    color: "#4ade80",
    bgColor: "rgba(74, 222, 128, 0.1)",
    borderColor: "rgba(74, 222, 128, 0.2)",
    description: "Track your gym sessions",
  },
  leetcode: {
    label: "LeetCode",
    icon: Code2,
    color: "#60a5fa",
    bgColor: "rgba(96, 165, 250, 0.1)",
    borderColor: "rgba(96, 165, 250, 0.2)",
    description: "Track your coding practice",
  },
};

// ─── Gym card (simple check-in) ───────────────────────────────────────────────
function GymCard({
  data,
  onToggle,
  onGoalChange,
}: {
  data: AppData;
  onToggle: (type: TrackerType, date: string) => void;
  onGoalChange: (type: TrackerType, goal: number) => void;
}) {
  const meta = TRACKER_META.gym;
  const tracker = data.trackers.gym;
  const todayStr = today();
  const checkedToday = tracker.checkedDays.includes(todayStr);
  const streak = calcStreak(tracker.checkedDays);

  const now = new Date();
  const monthDays = getMonthDays(now.getFullYear(), now.getMonth());
  const monthChecked = monthDays.filter((d) => tracker.checkedDays.includes(d)).length;
  const monthProgress = Math.round((monthChecked / tracker.monthlyGoal) * 100);
  const daysLeftInMonth = monthDays.filter((d) => d >= todayStr).length;

  const [editGoal, setEditGoal] = useState(false);
  const [goalInput, setGoalInput] = useState(String(tracker.monthlyGoal));

  return (
    <div
      className="rounded-xl border p-5 flex flex-col gap-4"
      style={{ borderColor: meta.borderColor, background: meta.bgColor }}
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg" style={{ background: `${meta.color}20` }}>
            <Dumbbell size={18} style={{ color: meta.color }} />
          </div>
          <div>
            <p className="font-semibold text-[#e8e8e8]">{meta.label}</p>
            <p className="text-xs text-[#666]">{meta.description}</p>
          </div>
        </div>
        <button
          onClick={() => onToggle("gym", todayStr)}
          className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-150 border"
          style={
            checkedToday
              ? { background: `${meta.color}15`, borderColor: `${meta.color}40`, color: meta.color }
              : { background: "transparent", borderColor: "#2a2a2a", color: "#666" }
          }
        >
          {checkedToday ? <CheckCircle size={15} /> : <Circle size={15} />}
          {checkedToday ? "Done today" : "Mark today"}
        </button>
      </div>

      {/* Stats */}
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2">
          <span className="flame text-2xl">🔥</span>
          <div>
            <p className="text-2xl font-bold leading-none" style={{ color: meta.color }}>{streak}</p>
            <p className="text-xs text-[#666] mt-0.5">day streak</p>
          </div>
        </div>
        <div className="h-8 w-px bg-[#2a2a2a]" />
        <div>
          <p className="text-lg font-bold text-[#e8e8e8] leading-none">{tracker.checkedDays.length}</p>
          <p className="text-xs text-[#666] mt-0.5">total days</p>
        </div>
        <div className="h-8 w-px bg-[#2a2a2a]" />
        <div>
          <p className="text-lg font-bold text-[#e8e8e8] leading-none">{monthChecked}</p>
          <p className="text-xs text-[#666] mt-0.5">this month</p>
        </div>
      </div>

      {/* Monthly goal */}
      <div className="rounded-lg border border-[#2a2a2a] bg-[#111]/50 p-3">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-1.5">
            <Target size={13} className="text-[#666]" />
            <span className="text-xs text-[#666] font-medium">Monthly Goal</span>
          </div>
          <div className="flex items-center gap-2">
            {editGoal ? (
              <>
                <input
                  type="number"
                  value={goalInput}
                  min={1}
                  max={31}
                  onChange={(e) => setGoalInput(e.target.value)}
                  className="w-14 rounded bg-[#1a1a1a] border border-[#333] px-2 py-0.5 text-xs text-[#e8e8e8] focus:outline-none focus:border-[#7c6fe0]"
                />
                <Button size="sm" onClick={() => {
                  const g = Math.min(31, Math.max(1, parseInt(goalInput) || 1));
                  onGoalChange("gym", g);
                  setEditGoal(false);
                }}>Save</Button>
              </>
            ) : (
              <button onClick={() => setEditGoal(true)} className="text-xs text-[#555] hover:text-[#888] transition-colors">
                {monthChecked}/{tracker.monthlyGoal} days · {daysLeftInMonth}d left
              </button>
            )}
          </div>
        </div>
        <Progress value={monthProgress} color={meta.color} />
        <p className="text-xs text-[#555] mt-1.5">
          {monthProgress >= 100 ? "🎉 Goal achieved!" : `${monthProgress}% — ${tracker.monthlyGoal - monthChecked} more to go`}
        </p>
      </div>

      {/* Heatmap */}
      <div>
        <div className="flex items-center gap-1.5 mb-2">
          <TrendingUp size={12} className="text-[#666]" />
          <p className="text-xs text-[#666] font-medium uppercase tracking-wider">Last 365 days</p>
        </div>
        <HeatMap checkedDays={tracker.checkedDays} color={meta.color} />
      </div>
    </div>
  );
}

// ─── LeetCode card ────────────────────────────────────────────────────────────
function LeetCodeCard({
  data,
  onMutate,
  onGoalChange,
}: {
  data: AppData;
  onMutate: (next: AppData) => void;
  onGoalChange: (type: TrackerType, goal: number) => void;
}) {
  const meta = TRACKER_META.leetcode;
  const tracker = data.trackers.leetcode;
  const todayStr = today();
  const streak = calcStreak(tracker.checkedDays);
  const total = totalLCProblems(data);

  const now = new Date();
  const monthDays = getMonthDays(now.getFullYear(), now.getMonth());
  const monthChecked = monthDays.filter((d) => tracker.checkedDays.includes(d)).length;
  const monthProgress = Math.round((monthChecked / tracker.monthlyGoal) * 100);
  const daysLeftInMonth = monthDays.filter((d) => d >= todayStr).length;

  const [editGoal, setEditGoal] = useState(false);
  const [goalInput, setGoalInput] = useState(String(tracker.monthlyGoal));

  return (
    <div
      className="rounded-xl border p-5 flex flex-col gap-4"
      style={{ borderColor: meta.borderColor, background: meta.bgColor }}
    >
      {/* Header */}
      <div className="flex items-center gap-2.5">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg" style={{ background: `${meta.color}20` }}>
          <Code2 size={18} style={{ color: meta.color }} />
        </div>
        <div>
          <p className="font-semibold text-[#e8e8e8]">{meta.label}</p>
          <p className="text-xs text-[#666]">{meta.description}</p>
        </div>
      </div>

      {/* Stats */}
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2">
          <span className="flame text-2xl">🔥</span>
          <div>
            <p className="text-2xl font-bold leading-none" style={{ color: meta.color }}>{streak}</p>
            <p className="text-xs text-[#666] mt-0.5">day streak</p>
          </div>
        </div>
        <div className="h-8 w-px bg-[#2a2a2a]" />
        <div>
          <p className="text-lg font-bold text-[#e8e8e8] leading-none">{tracker.checkedDays.length}</p>
          <p className="text-xs text-[#666] mt-0.5">active days</p>
        </div>
        <div className="h-8 w-px bg-[#2a2a2a]" />
        <div>
          <p className="text-lg font-bold text-[#e8e8e8] leading-none">{total}</p>
          <p className="text-xs text-[#666] mt-0.5">total solved</p>
        </div>
      </div>

      {/* Today's session log */}
      <LeetCodeLog data={data} onMutate={onMutate} />

      {/* Monthly goal */}
      <div className="rounded-lg border border-[#2a2a2a] bg-[#111]/50 p-3">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-1.5">
            <Target size={13} className="text-[#666]" />
            <span className="text-xs text-[#666] font-medium">Monthly Active Days Goal</span>
          </div>
          <div className="flex items-center gap-2">
            {editGoal ? (
              <>
                <input
                  type="number"
                  value={goalInput}
                  min={1}
                  max={31}
                  onChange={(e) => setGoalInput(e.target.value)}
                  className="w-14 rounded bg-[#1a1a1a] border border-[#333] px-2 py-0.5 text-xs text-[#e8e8e8] focus:outline-none focus:border-[#7c6fe0]"
                />
                <Button size="sm" onClick={() => {
                  const g = Math.min(31, Math.max(1, parseInt(goalInput) || 1));
                  onGoalChange("leetcode", g);
                  setEditGoal(false);
                }}>Save</Button>
              </>
            ) : (
              <button onClick={() => setEditGoal(true)} className="text-xs text-[#555] hover:text-[#888] transition-colors">
                {monthChecked}/{tracker.monthlyGoal} days · {daysLeftInMonth}d left
              </button>
            )}
          </div>
        </div>
        <Progress value={monthProgress} color={meta.color} />
        <p className="text-xs text-[#555] mt-1.5">
          {monthProgress >= 100 ? "🎉 Goal achieved!" : `${monthProgress}% — ${tracker.monthlyGoal - monthChecked} more to go`}
        </p>
      </div>

      {/* Heatmap */}
      <div>
        <div className="flex items-center gap-1.5 mb-2">
          <TrendingUp size={12} className="text-[#666]" />
          <p className="text-xs text-[#666] font-medium uppercase tracking-wider">Last 365 days</p>
        </div>
        <HeatMap checkedDays={tracker.checkedDays} color={meta.color} entries={tracker.entries} />
      </div>
    </div>
  );
}

// ─── Main ─────────────────────────────────────────────────────────────────────
export default function StreakTracker() {
  const [data, setData] = useState<AppData | null>(null);

  useEffect(() => {
    setData(loadData());
  }, []);

  const mutate = (next: AppData) => {
    setData(next);
    saveData(next);
  };

  const handleToggle = (type: TrackerType, date: string) => {
    if (!data) return;
    mutate(toggleTrackerDay(data, type, date));
  };

  const handleGoalChange = (type: TrackerType, goal: number) => {
    if (!data) return;
    mutate(setMonthlyGoal(data, type, goal));
  };

  if (!data) return null;

  return (
    <div className="flex flex-col gap-4">
      <GymCard data={data} onToggle={handleToggle} onGoalChange={handleGoalChange} />
      <LeetCodeCard data={data} onMutate={mutate} onGoalChange={handleGoalChange} />
      <MonthlyChart data={data} />
    </div>
  );
}
