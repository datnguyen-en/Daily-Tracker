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

// ─── LeetCode-specific types ──────────────────────────────────────────────────

export const LC_TOPICS = [
  "Array", "String", "Hash Map", "Two Pointers", "Sliding Window",
  "Binary Search", "Stack", "Queue", "Linked List", "Tree",
  "Graph", "BFS", "DFS", "Dynamic Programming", "Greedy",
  "Backtracking", "Heap", "Trie", "Math", "Bit Manipulation",
] as const;

export type LCTopic = typeof LC_TOPICS[number];

export interface LCDayEntry {
  count: number;        // problems solved
  topics: LCTopic[];   // topics practiced
  note: string;         // optional note
}

export interface LCTrackerData extends TrackerData {
  dailyGoal: number;                       // target problems per day
  entries: Record<string, LCDayEntry>;    // keyed by YYYY-MM-DD
  favoriteTopics: LCTopic[];              // pinned topics shown first
}

export interface AppData {
  plans: Record<string, DayPlan>;
  trackers: {
    gym: TrackerData;
    leetcode: LCTrackerData;
  };
}

// ─── Default data ─────────────────────────────────────────────────────────────

function defaultData(): AppData {
  return {
    plans: {},
    trackers: {
      gym: { checkedDays: [], monthlyGoal: 20 },
      leetcode: {
        checkedDays: [],
        monthlyGoal: 25,
        dailyGoal: 2,
        entries: {},
        favoriteTopics: ["Array", "Dynamic Programming", "Tree"],
      },
    },
  };
}

// Migrate old data that might not have LC-specific fields
function migrateData(raw: AppData): AppData {
  const lc = raw.trackers.leetcode as Partial<LCTrackerData>;
  return {
    ...raw,
    trackers: {
      ...raw.trackers,
      leetcode: {
        checkedDays: lc.checkedDays ?? [],
        monthlyGoal: lc.monthlyGoal ?? 25,
        dailyGoal: lc.dailyGoal ?? 2,
        entries: lc.entries ?? {},
        favoriteTopics: lc.favoriteTopics ?? ["Array", "Dynamic Programming", "Tree"],
      },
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
    return migrateData(JSON.parse(raw) as AppData);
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

// ─── LeetCode helpers ─────────────────────────────────────────────────────────

export function getLCEntry(data: AppData, date: string): LCDayEntry {
  return data.trackers.leetcode.entries[date] ?? { count: 0, topics: [], note: "" };
}

export function upsertLCEntry(
  data: AppData,
  date: string,
  patch: Partial<LCDayEntry>
): AppData {
  const existing = getLCEntry(data, date);
  const updated = { ...existing, ...patch };
  const lc = data.trackers.leetcode;

  // Auto-check the day if count > 0
  const checkedDays = updated.count > 0
    ? Array.from(new Set([...lc.checkedDays, date]))
    : lc.checkedDays.filter((d) => d !== date);

  return {
    ...data,
    trackers: {
      ...data.trackers,
      leetcode: {
        ...lc,
        checkedDays,
        entries: { ...lc.entries, [date]: updated },
      },
    },
  };
}

export function setLCDailyGoal(data: AppData, goal: number): AppData {
  return {
    ...data,
    trackers: {
      ...data.trackers,
      leetcode: { ...data.trackers.leetcode, dailyGoal: goal },
    },
  };
}

export function setFavoriteTopics(data: AppData, topics: LCTopic[]): AppData {
  return {
    ...data,
    trackers: {
      ...data.trackers,
      leetcode: { ...data.trackers.leetcode, favoriteTopics: topics },
    },
  };
}

// Total problems solved across all time
export function totalLCProblems(data: AppData): number {
  return Object.values(data.trackers.leetcode.entries).reduce(
    (sum, e) => sum + e.count,
    0
  );
}

// Topic frequency map
export function lcTopicFrequency(data: AppData): Record<string, number> {
  const freq: Record<string, number> = {};
  Object.values(data.trackers.leetcode.entries).forEach((entry) => {
    entry.topics.forEach((t) => {
      freq[t] = (freq[t] ?? 0) + 1;
    });
  });
  return freq;
}
