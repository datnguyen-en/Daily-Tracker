"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Circle, Dumbbell, Code2, Flame, ArrowRight } from "lucide-react";
import { loadData, getPlan, AppData } from "@/lib/store";
import { today, calcStreak, getMonthDays } from "@/lib/utils";
import { Progress } from "@/components/ui/progress";

interface DashboardProps {
  onNavigate: (tab: "planner" | "streaks") => void;
}

export default function Dashboard({ onNavigate }: DashboardProps) {
  const [data, setData] = useState<AppData | null>(null);

  useEffect(() => {
    setData(loadData());
  }, []);

  if (!data) return null;

  const todayStr = today();
  const plan = getPlan(data, todayStr);
  const doneTasks = plan.tasks.filter((t) => t.done).length;
  const totalTasks = plan.tasks.length;
  const taskProgress = totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0;

  const gymStreak = calcStreak(data.trackers.gym.checkedDays);
  const lcStreak = calcStreak(data.trackers.leetcode.checkedDays);

  const now = new Date();
  const monthDays = getMonthDays(now.getFullYear(), now.getMonth());
  const gymMonth = monthDays.filter((d) => data.trackers.gym.checkedDays.includes(d)).length;
  const lcMonth = monthDays.filter((d) => data.trackers.leetcode.checkedDays.includes(d)).length;
  const gymGoal = data.trackers.gym.monthlyGoal;
  const lcGoal = data.trackers.leetcode.monthlyGoal;

  const gymCheckedToday = data.trackers.gym.checkedDays.includes(todayStr);
  const lcCheckedToday = data.trackers.leetcode.checkedDays.includes(todayStr);

  return (
    <div className="flex flex-col gap-4 animate-fade-in">
      {/* Today's tasks summary */}
      <button
        onClick={() => onNavigate("planner")}
        className="group w-full text-left rounded-xl border border-[#2a2a2a] bg-[#1a1a1a] p-5 hover:border-[#333] transition-all"
      >
        <div className="flex items-center justify-between mb-3">
          <p className="font-semibold text-[#e8e8e8]">Today&apos;s Plan</p>
          <ArrowRight size={14} className="text-[#555] group-hover:text-[#888] transition-colors" />
        </div>
        {totalTasks === 0 ? (
          <p className="text-sm text-[#555]">No tasks yet — tap to add some</p>
        ) : (
          <>
            <div className="flex items-center gap-3 mb-3">
              <span className="text-2xl font-bold text-[#e8e8e8]">{doneTasks}</span>
              <span className="text-[#555]">/</span>
              <span className="text-lg text-[#666]">{totalTasks}</span>
              <span className="text-sm text-[#555]">tasks done</span>
            </div>
            <Progress value={taskProgress} color="#7c6fe0" />
            <div className="mt-3 flex flex-col gap-1.5">
              {plan.tasks.slice(0, 4).map((task) => (
                <div key={task.id} className="flex items-center gap-2 text-sm">
                  {task.done ? (
                    <CheckCircle2 size={13} className="text-[#4ade80] shrink-0" />
                  ) : (
                    <Circle size={13} className="text-[#444] shrink-0" />
                  )}
                  <span className={task.done ? "line-through text-[#555]" : "text-[#aaa]"}>
                    {task.text}
                  </span>
                </div>
              ))}
              {totalTasks > 4 && (
                <p className="text-xs text-[#555] pl-[21px]">+{totalTasks - 4} more</p>
              )}
            </div>
          </>
        )}
      </button>

      {/* Streak cards */}
      <button
        onClick={() => onNavigate("streaks")}
        className="group w-full text-left"
      >
        <div className="grid grid-cols-2 gap-3">
          {/* Gym */}
          <div className="rounded-xl border border-[#4ade80]/20 bg-[#4ade80]/5 p-4 hover:border-[#4ade80]/40 transition-all">
            <div className="flex items-center gap-2 mb-2">
              <Dumbbell size={14} className="text-[#4ade80]" />
              <span className="text-xs text-[#4ade80] font-medium">Gym</span>
              {gymCheckedToday && (
                <span className="ml-auto text-xs text-[#4ade80]/70">✓ today</span>
              )}
            </div>
            <div className="flex items-center gap-1.5 mb-2">
              <span className="text-xl">🔥</span>
              <span className="text-2xl font-bold text-[#4ade80]">{gymStreak}</span>
            </div>
            <p className="text-xs text-[#555] mb-1">{gymMonth}/{gymGoal} this month</p>
            <Progress value={Math.round((gymMonth / gymGoal) * 100)} color="#4ade80" />
          </div>

          {/* LeetCode */}
          <div className="rounded-xl border border-[#60a5fa]/20 bg-[#60a5fa]/5 p-4 hover:border-[#60a5fa]/40 transition-all">
            <div className="flex items-center gap-2 mb-2">
              <Code2 size={14} className="text-[#60a5fa]" />
              <span className="text-xs text-[#60a5fa] font-medium">LeetCode</span>
              {lcCheckedToday && (
                <span className="ml-auto text-xs text-[#60a5fa]/70">✓ today</span>
              )}
            </div>
            <div className="flex items-center gap-1.5 mb-2">
              <span className="text-xl">🔥</span>
              <span className="text-2xl font-bold text-[#60a5fa]">{lcStreak}</span>
            </div>
            <p className="text-xs text-[#555] mb-1">{lcMonth}/{lcGoal} this month</p>
            <Progress value={Math.round((lcMonth / lcGoal) * 100)} color="#60a5fa" />
          </div>
        </div>
      </button>

      {/* Combined streak vibe */}
      {(gymStreak > 0 || lcStreak > 0) && (
        <div className="rounded-xl border border-[#fb923c]/20 bg-[#fb923c]/5 p-4 flex items-center gap-3">
          <Flame size={20} className="text-[#fb923c]" />
          <div>
            <p className="text-sm font-medium text-[#e8e8e8]">You&apos;re on a roll!</p>
            <p className="text-xs text-[#666]">
              {[gymStreak > 0 && `${gymStreak}d gym`, lcStreak > 0 && `${lcStreak}d leetcode`]
                .filter(Boolean)
                .join(" · ")} streak active
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
