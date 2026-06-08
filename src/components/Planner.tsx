"use client";

import { useState, useEffect } from "react";
import { Plus, Trash2, ChevronLeft, ChevronRight, CheckCircle2, Circle, StickyNote } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  loadData, saveData, getPlan, upsertTask, toggleTask,
  deleteTask, updateNote, AppData, TaskCategory,
} from "@/lib/store";
import { today, formatDate } from "@/lib/utils";

const CATEGORIES: TaskCategory[] = ["work", "personal", "gym", "study", "other"];

function dateLabel(dateStr: string): string {
  const t = today();
  if (dateStr === t) return "Today";
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  if (dateStr === formatDate(yesterday)) return "Yesterday";
  const d = new Date(dateStr + "T12:00:00");
  return d.toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" });
}

export default function Planner() {
  const [data, setData] = useState<AppData | null>(null);
  const [selectedDate, setSelectedDate] = useState(today());
  const [newTask, setNewTask] = useState("");
  const [newCat, setNewCat] = useState<TaskCategory>("personal");
  const [noteText, setNoteText] = useState("");
  const [showHistory, setShowHistory] = useState(false);

  useEffect(() => {
    const d = loadData();
    setData(d);
    setNoteText(getPlan(d, selectedDate).note);
  }, []);

  useEffect(() => {
    if (data) setNoteText(getPlan(data, selectedDate).note);
  }, [selectedDate, data]);

  const mutate = (next: AppData) => {
    setData(next);
    saveData(next);
  };

  const addTask = () => {
    if (!newTask.trim() || !data) return;
    mutate(upsertTask(data, selectedDate, { text: newTask.trim(), category: newCat, done: false }));
    setNewTask("");
  };

  const plan = data ? getPlan(data, selectedDate) : { date: selectedDate, tasks: [], note: "" };
  const done = plan.tasks.filter((t) => t.done).length;
  const total = plan.tasks.length;

  // History: all dates that have at least one task
  const historyDates = data
    ? Object.keys(data.plans)
        .filter((d) => data.plans[d].tasks.length > 0 || data.plans[d].note)
        .sort((a, b) => b.localeCompare(a))
    : [];

  const shiftDate = (days: number) => {
    const d = new Date(selectedDate + "T12:00:00");
    d.setDate(d.getDate() + days);
    setSelectedDate(formatDate(d));
  };

  const saveNote = () => {
    if (!data) return;
    mutate(updateNote(data, selectedDate, noteText));
  };

  if (!data) return null;

  return (
    <div className="flex flex-col gap-4">
      {/* Date nav */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" onClick={() => shiftDate(-1)}>
            <ChevronLeft size={16} />
          </Button>
          <div className="text-center min-w-[160px]">
            <p className="font-semibold text-[#e8e8e8]">{dateLabel(selectedDate)}</p>
            <p className="text-xs text-[#666]">{selectedDate}</p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => shiftDate(1)}
            disabled={selectedDate >= today()}
          >
            <ChevronRight size={16} />
          </Button>
        </div>
        <div className="flex items-center gap-2">
          {total > 0 && (
            <span className="text-xs text-[#888]">
              {done}/{total} done
            </span>
          )}
          <Button variant="ghost" size="sm" onClick={() => setShowHistory(!showHistory)}>
            {showHistory ? "Hide history" : "History"}
          </Button>
          {selectedDate !== today() && (
            <Button variant="ghost" size="sm" onClick={() => setSelectedDate(today())}>
              Go to today
            </Button>
          )}
        </div>
      </div>

      {/* History sidebar */}
      {showHistory && (
        <div className="rounded-xl border border-[#2a2a2a] bg-[#151515] p-4 animate-fade-in">
          <p className="text-xs text-[#666] font-medium uppercase tracking-wider mb-3">Past Days</p>
          {historyDates.length === 0 ? (
            <p className="text-xs text-[#555]">No history yet.</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {historyDates.map((d) => {
                const p = getPlan(data, d);
                const doneCount = p.tasks.filter((t) => t.done).length;
                return (
                  <button
                    key={d}
                    onClick={() => { setSelectedDate(d); setShowHistory(false); }}
                    className={`px-3 py-1.5 rounded-lg text-xs border transition-colors ${
                      d === selectedDate
                        ? "border-[#7c6fe0] bg-[#7c6fe0]/10 text-[#7c6fe0]"
                        : "border-[#2a2a2a] text-[#888] hover:border-[#444] hover:text-[#e8e8e8]"
                    }`}
                  >
                    <span>{dateLabel(d)}</span>
                    <span className="ml-1.5 text-[#555]">{doneCount}/{p.tasks.length}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Add task */}
      <div className="rounded-xl border border-[#2a2a2a] bg-[#1a1a1a] p-4">
        <div className="flex gap-2 mb-3">
          <input
            type="text"
            value={newTask}
            onChange={(e) => setNewTask(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addTask()}
            placeholder="Add a task..."
            className="flex-1 rounded-lg bg-[#111] border border-[#2a2a2a] px-3 py-2 text-sm text-[#e8e8e8] placeholder:text-[#444] focus:outline-none focus:border-[#7c6fe0] transition-colors"
          />
          <Button onClick={addTask} size="icon">
            <Plus size={16} />
          </Button>
        </div>
        <div className="flex gap-1.5 flex-wrap">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setNewCat(cat)}
              className={`px-2.5 py-1 rounded-md text-xs border transition-colors capitalize ${
                newCat === cat
                  ? "border-[#7c6fe0]/50 bg-[#7c6fe0]/10 text-[#7c6fe0]"
                  : "border-[#2a2a2a] text-[#666] hover:text-[#888]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Task list */}
      <div className="flex flex-col gap-2">
        {plan.tasks.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#2a2a2a] p-8 text-center">
            <p className="text-sm text-[#555]">No tasks for this day.</p>
            <p className="text-xs text-[#444] mt-1">Add something above ↑</p>
          </div>
        ) : (
          plan.tasks.map((task) => (
            <div
              key={task.id}
              className={`group flex items-center gap-3 rounded-xl border p-3.5 transition-all duration-150 ${
                task.done
                  ? "border-[#2a2a2a]/50 bg-[#161616] opacity-60"
                  : "border-[#2a2a2a] bg-[#1a1a1a] hover:border-[#333]"
              }`}
            >
              <button
                onClick={() => mutate(toggleTask(data, selectedDate, task.id))}
                className="shrink-0 text-[#666] hover:text-[#7c6fe0] transition-colors"
              >
                {task.done ? (
                  <CheckCircle2 size={18} className="text-[#4ade80]" />
                ) : (
                  <Circle size={18} />
                )}
              </button>
              <span
                className={`flex-1 text-sm ${
                  task.done ? "line-through text-[#555]" : "text-[#e8e8e8]"
                }`}
              >
                {task.text}
              </span>
              <Badge variant={task.category}>{task.category}</Badge>
              <button
                onClick={() => mutate(deleteTask(data, selectedDate, task.id))}
                className="shrink-0 text-[#333] hover:text-[#f87171] transition-colors opacity-0 group-hover:opacity-100"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))
        )}
      </div>

      {/* Note */}
      <div className="rounded-xl border border-[#2a2a2a] bg-[#1a1a1a] p-4">
        <div className="flex items-center gap-2 mb-2">
          <StickyNote size={13} className="text-[#666]" />
          <span className="text-xs text-[#666] font-medium uppercase tracking-wider">Daily Note</span>
        </div>
        <textarea
          value={noteText}
          onChange={(e) => setNoteText(e.target.value)}
          onBlur={saveNote}
          placeholder="Jot down anything for this day..."
          rows={3}
          className="w-full rounded-lg bg-[#111] border border-[#2a2a2a] px-3 py-2 text-sm text-[#e8e8e8] placeholder:text-[#444] focus:outline-none focus:border-[#7c6fe0] transition-colors resize-none"
        />
      </div>
    </div>
  );
}
