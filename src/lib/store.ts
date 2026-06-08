"use client";

// ─── Types ────────────────────────────────────────────────────────────────────

export type TaskCategory = "work" | "personal" | "gym" | "study" | "other";

export interface Task {
  id: string;
  text: string;
  category: TaskCategory;
  done: boolean;
  createdAt: string; // ISO date YYYY-MM-DD
}

export interface DayPlan {
  date: string; // YYYY-MM-DD
  tasks: Task[];
  note: string;
}

export type TrackerType = "gym" | "leetcode";

export interface TrackerData {
  checkedDays: string[]; // YYYY-MM-DD list
  monthlyGoal: number;   // target days per month
}

export interface AppData {
  plans: Record<string, DayPlan>;   // keyed by YYYY-MM-DD
  trackers: Record<TrackerType, TrackerData>;
}

// ─── Default data ─────────────────────────────────────────────────────────────

function defaultData(): AppData {
  return {
    plans: {},
    trackers: {
      gym: { checkedDays: [], monthlyGoal: 20 },
      leetcode: { checkedDays: [], monthlyGoal: 25 },
    },
  };
}

// ─── Storage helpers ──────────────────────────────────────────────────────────

const KEY = "daily-tracker-data";

export function loadData(): AppData {
  if (typeof window === "undefined") return defaultData();
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaultData();
    return JSON.parse(raw) as AppData;
  } catch {
    return defaultData();
  }
}

export function saveData(data: AppData): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEY, JSON.stringify(data));
}

// ─── Plan helpers ─────────────────────────────────────────────────────────────

export function getPlan(data: AppData, date: string): DayPlan {
  return data.plans[date] ?? { date, tasks: [], note: "" };
}

export function upsertTask(
  data: AppData,
  date: string,
  task: Omit<Task, "id" | "createdAt">
): AppData {
  const plan = getPlan(data, date);
  const newTask: Task = {
    ...task,
    id: crypto.randomUUID(),
    createdAt: date,
  };
  return {
    ...data,
    plans: {
      ...data.plans,
      [date]: { ...plan, tasks: [...plan.tasks, newTask] },
    },
  };
}

export function toggleTask(
  data: AppData,
  date: string,
  taskId: string
): AppData {
  const plan = getPlan(data, date);
  return {
    ...data,
    plans: {
      ...data.plans,
      [date]: {
        ...plan,
        tasks: plan.tasks.map((t) =>
          t.id === taskId ? { ...t, done: !t.done } : t
        ),
      },
    },
  };
}

export function deleteTask(
  data: AppData,
  date: string,
  taskId: string
): AppData {
  const plan = getPlan(data, date);
  return {
    ...data,
    plans: {
      ...data.plans,
      [date]: {
        ...plan,
        tasks: plan.tasks.filter((t) => t.id !== taskId),
      },
    },
  };
}

export function updateNote(
  data: AppData,
  date: string,
  note: string
): AppData {
  const plan = getPlan(data, date);
  return {
    ...data,
    plans: {
      ...data.plans,
      [date]: { ...plan, note },
    },
  };
}

// ─── Tracker helpers ──────────────────────────────────────────────────────────

export function toggleTrackerDay(
  data: AppData,
  tracker: TrackerType,
  date: string
): AppData {
  const t = data.trackers[tracker];
  const checked = t.checkedDays.includes(date);
  return {
    ...data,
    trackers: {
      ...data.trackers,
      [tracker]: {
        ...t,
        checkedDays: checked
          ? t.checkedDays.filter((d) => d !== date)
          : [...t.checkedDays, date],
      },
    },
  };
}

export function setMonthlyGoal(
  data: AppData,
  tracker: TrackerType,
  goal: number
): AppData {
  return {
    ...data,
    trackers: {
      ...data.trackers,
      [tracker]: { ...data.trackers[tracker], monthlyGoal: goal },
    },
  };
}
