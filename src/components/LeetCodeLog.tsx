"use client";

import { useState } from "react";
import { Minus, Plus, X, Pin, BarChart2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  AppData, LC_TOPICS, LCTopic,
  getLCEntry, upsertLCEntry, setLCDailyGoal, setFavoriteTopics,
  lcTopicFrequency, totalLCProblems,
} from "@/lib/store";
import { today } from "@/lib/utils";
import { Progress } from "@/components/ui/progress";

interface Props {
  data: AppData;
  onMutate: (next: AppData) => void;
}

export default function LeetCodeLog({ data, onMutate }: Props) {
  const lc = data.trackers.leetcode;
  const todayStr = today();
  const entry = getLCEntry(data, todayStr);
  const [showAllTopics, setShowAllTopics] = useState(false);
  const [editDailyGoal, setEditDailyGoal] = useState(false);
  const [goalInput, setGoalInput] = useState(String(lc.dailyGoal));

  // Ordered topics: favorites first, then rest alphabetically
  const orderedTopics: LCTopic[] = [
    ...lc.favoriteTopics,
    ...LC_TOPICS.filter((t) => !lc.favoriteTopics.includes(t)),
  ];
  const visibleTopics = showAllTopics ? orderedTopics : orderedTopics.slice(0, 12);

  const topicFreq = lcTopicFrequency(data);
  const topTopics = Object.entries(topicFreq)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  const dailyProgress = Math.round((entry.count / lc.dailyGoal) * 100);
  const total = totalLCProblems(data);

  const setCount = (n: number) => {
    onMutate(upsertLCEntry(data, todayStr, { count: Math.max(0, n) }));
  };

  const toggleTopic = (topic: LCTopic) => {
    const topics = entry.topics.includes(topic)
      ? entry.topics.filter((t) => t !== topic)
      : [...entry.topics, topic];
    onMutate(upsertLCEntry(data, todayStr, { topics }));
  };

  const toggleFavorite = (topic: LCTopic) => {
    const favs = lc.favoriteTopics.includes(topic)
      ? lc.favoriteTopics.filter((t) => t !== topic)
      : [...lc.favoriteTopics, topic];
    onMutate(setFavoriteTopics(data, favs));
  };

  return (
    <div className="flex flex-col gap-4 rounded-xl border border-[#60a5fa]/20 bg-[#60a5fa]/5 p-5">
      {/* Header row */}
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold text-[#e8e8e8]">Today&apos;s Session</p>
        <div className="flex items-center gap-2 text-xs text-[#555]">
          <BarChart2 size={12} className="text-[#60a5fa]" />
          <span className="text-[#60a5fa] font-medium">{total}</span>
          <span>total solved</span>
        </div>
      </div>

      {/* Problem count */}
      <div className="rounded-lg border border-[#2a2a2a] bg-[#111]/60 p-4">
        <div className="flex items-center justify-between mb-3">
          <div>
            <p className="text-xs text-[#666] mb-1">Problems solved today</p>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setCount(entry.count - 1)}
                className="h-8 w-8 rounded-lg border border-[#2a2a2a] bg-[#1a1a1a] flex items-center justify-center text-[#888] hover:text-[#e8e8e8] hover:border-[#444] transition-all"
              >
                <Minus size={14} />
              </button>
              <span className="text-3xl font-bold text-[#60a5fa] w-10 text-center tabular-nums">
                {entry.count}
              </span>
              <button
                onClick={() => setCount(entry.count + 1)}
                className="h-8 w-8 rounded-lg border border-[#2a2a2a] bg-[#1a1a1a] flex items-center justify-center text-[#888] hover:text-[#e8e8e8] hover:border-[#444] transition-all"
              >
                <Plus size={14} />
              </button>
            </div>
          </div>

          {/* Daily goal */}
          <div className="text-right">
            <p className="text-xs text-[#666] mb-1">Daily goal</p>
            {editDailyGoal ? (
              <div className="flex items-center gap-1.5">
                <input
                  type="number"
                  value={goalInput}
                  min={1}
                  max={20}
                  onChange={(e) => setGoalInput(e.target.value)}
                  className="w-12 rounded bg-[#1a1a1a] border border-[#333] px-2 py-0.5 text-xs text-[#e8e8e8] focus:outline-none focus:border-[#7c6fe0] text-center"
                />
                <Button
                  size="sm"
                  onClick={() => {
                    const g = Math.min(20, Math.max(1, parseInt(goalInput) || 1));
                    onMutate(setLCDailyGoal(data, g));
                    setEditDailyGoal(false);
                  }}
                >
                  Save
                </Button>
              </div>
            ) : (
              <button
                onClick={() => setEditDailyGoal(true)}
                className="text-lg font-bold text-[#e8e8e8] hover:text-[#60a5fa] transition-colors tabular-nums"
              >
                {lc.dailyGoal}
                <span className="text-xs text-[#555] font-normal ml-1">/ day</span>
              </button>
            )}
          </div>
        </div>

        {/* Daily progress bar */}
        <Progress value={dailyProgress} color="#60a5fa" />
        <p className="text-xs text-[#555] mt-1.5">
          {entry.count >= lc.dailyGoal
            ? `🎉 Daily goal hit! (${entry.count}/${lc.dailyGoal})`
            : `${lc.dailyGoal - entry.count} more to reach today's goal`}
        </p>
      </div>

      {/* Topic picker */}
      <div className="rounded-lg border border-[#2a2a2a] bg-[#111]/60 p-4">
        <div className="flex items-center justify-between mb-3">
          <p className="text-xs text-[#666] font-medium uppercase tracking-wider">Topics today</p>
          <button
            onClick={() => setShowAllTopics(!showAllTopics)}
            className="text-xs text-[#555] hover:text-[#888] transition-colors"
          >
            {showAllTopics ? "Show less" : `+${LC_TOPICS.length - 12} more`}
          </button>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {visibleTopics.map((topic) => {
            const isSelected = entry.topics.includes(topic);
            const isFav = lc.favoriteTopics.includes(topic);
            return (
              <div key={topic} className="relative group/topic">
                <button
                  onClick={() => toggleTopic(topic)}
                  className={`flex items-center gap-1 rounded-md px-2.5 py-1 text-xs border transition-all duration-150 ${
                    isSelected
                      ? "border-[#60a5fa]/50 bg-[#60a5fa]/15 text-[#60a5fa]"
                      : "border-[#2a2a2a] text-[#666] hover:border-[#444] hover:text-[#999]"
                  }`}
                >
                  {isFav && <Pin size={9} className="opacity-60" />}
                  {topic}
                  {isSelected && (
                    <X size={10} className="opacity-60" />
                  )}
                </button>
                {/* Pin/unpin on hover */}
                <button
                  onClick={(e) => { e.stopPropagation(); toggleFavorite(topic); }}
                  className="absolute -top-1.5 -right-1.5 h-4 w-4 rounded-full bg-[#1a1a1a] border border-[#333] flex items-center justify-center opacity-0 group-hover/topic:opacity-100 transition-opacity hover:border-[#60a5fa]/50"
                  title={isFav ? "Unpin" : "Pin to top"}
                >
                  <Pin size={8} className={isFav ? "text-[#60a5fa]" : "text-[#555]"} />
                </button>
              </div>
            );
          })}
        </div>
        {entry.topics.length > 0 && (
          <p className="text-xs text-[#555] mt-2">
            {entry.topics.length} topic{entry.topics.length > 1 ? "s" : ""} selected
          </p>
        )}
      </div>

      {/* Top topics breakdown */}
      {topTopics.length > 0 && (
        <div className="rounded-lg border border-[#2a2a2a] bg-[#111]/60 p-4">
          <p className="text-xs text-[#666] font-medium uppercase tracking-wider mb-3">Most practiced</p>
          <div className="flex flex-col gap-2">
            {topTopics.map(([topic, count]) => {
              const maxCount = topTopics[0][1];
              return (
                <div key={topic} className="flex items-center gap-2">
                  <span className="text-xs text-[#888] w-28 shrink-0 truncate">{topic}</span>
                  <div className="flex-1 h-1.5 rounded-full bg-white/5 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${(count / maxCount) * 100}%`,
                        background: "#60a5fa",
                        opacity: 0.6 + (count / maxCount) * 0.4,
                      }}
                    />
                  </div>
                  <span className="text-xs text-[#555] w-6 text-right tabular-nums">{count}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Session note */}
      <textarea
        value={entry.note}
        onChange={(e) => onMutate(upsertLCEntry(data, todayStr, { note: e.target.value }))}
        placeholder="Session notes... (what was hard, what clicked)"
        rows={2}
        className="w-full rounded-lg bg-[#111]/60 border border-[#2a2a2a] px-3 py-2 text-sm text-[#e8e8e8] placeholder:text-[#333] focus:outline-none focus:border-[#60a5fa]/50 transition-colors resize-none"
      />
    </div>
  );
}
