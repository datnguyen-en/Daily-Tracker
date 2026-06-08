"use client";

import { useState } from "react";
import DailyQuote from "@/components/DailyQuote";
import Nav from "@/components/Nav";
import Dashboard from "@/components/Dashboard";
import Planner from "@/components/Planner";
import StreakTracker from "@/components/StreakTracker";

type Tab = "dashboard" | "planner" | "streaks";

export default function Home() {
  const [tab, setTab] = useState<Tab>("dashboard");

  return (
    <main className="min-h-screen bg-[#0f0f0f]">
      <div className="mx-auto max-w-2xl px-4 py-6 flex flex-col gap-5">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-[#e8e8e8] tracking-tight">Daily Tracker</h1>
            <p className="text-xs text-[#555] mt-0.5">
              {new Date().toLocaleDateString("en-US", {
                weekday: "long",
                month: "long",
                day: "numeric",
                year: "numeric",
              })}
            </p>
          </div>
          <div className="h-8 w-8 rounded-full bg-[#7c6fe0]/20 border border-[#7c6fe0]/30 flex items-center justify-center text-sm">
            🎯
          </div>
        </div>

        {/* Daily quote */}
        <DailyQuote />

        {/* Nav */}
        <Nav active={tab} onChange={setTab} />

        {/* Content */}
        <div className="animate-fade-in" key={tab}>
          {tab === "dashboard" && (
            <Dashboard onNavigate={(t) => setTab(t)} />
          )}
          {tab === "planner" && <Planner />}
          {tab === "streaks" && <StreakTracker />}
        </div>
      </div>
    </main>
  );
}
