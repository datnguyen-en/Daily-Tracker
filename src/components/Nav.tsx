"use client";

import { CalendarDays, Flame, LayoutDashboard } from "lucide-react";

type Tab = "dashboard" | "planner" | "streaks";

interface NavProps {
  active: Tab;
  onChange: (tab: Tab) => void;
}

const TABS: { id: Tab; label: string; icon: React.ElementType }[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "planner",   label: "Planner",   icon: CalendarDays },
  { id: "streaks",   label: "Streaks",   icon: Flame },
];

export default function Nav({ active, onChange }: NavProps) {
  return (
    <nav className="flex items-center gap-1 rounded-xl border border-[#2a2a2a] bg-[#151515] p-1">
      {TABS.map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          onClick={() => onChange(id)}
          className={`flex-1 flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all duration-150 ${
            active === id
              ? "bg-[#7c6fe0] text-white shadow-lg shadow-[#7c6fe0]/20"
              : "text-[#666] hover:text-[#999] hover:bg-white/5"
          }`}
        >
          <Icon size={15} />
          <span className="hidden sm:inline">{label}</span>
        </button>
      ))}
    </nav>
  );
}
