"use client";

import { useState } from "react";
import { Plus, Trash2, Flame, Check, Star } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { useHabits } from "@/hooks/use-habits";
import { HabitCreate } from "@/lib/api/types";

const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.07 } } };
const item = { hidden: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0 } };

const COLORS = ["#7c3aed", "#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#ec4899"];
const HUBS = ["Study", "Developer", "Business", "Personal"];

// 90-day heatmap grid
function HeatmapGrid({ habitId, logs }: { habitId: string; logs: { habit_id: string; date: string; done: boolean }[] }) {
  const days = 90;
  const today = new Date();
  const cells = Array.from({ length: days }, (_, i) => {
    const d = new Date(today);
    d.setDate(d.getDate() - (days - 1 - i));
    const date = d.toISOString().split("T")[0];
    const done = logs.some(l => l.habit_id === habitId && l.date === date && l.done);
    return { date, done };
  });

  return (
    <div className="flex flex-wrap gap-0.5 mt-2">
      {cells.map((cell, i) => (
        <div
          key={i}
          title={cell.date}
          className={cn(
            "size-2.5 rounded-sm transition-colors",
            cell.done ? "bg-primary" : "bg-white/[0.06]"
          )}
        />
      ))}
    </div>
  );
}

export default function HabitsPage() {
  const { habits, allLogs, isLoading, createHabit, deleteHabit, toggleHabit, isCheckedToday, getStreak } = useHabits();
  const [showAdd, setShowAdd] = useState(false);
  const [newName, setNewName] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [newColor, setNewColor] = useState(COLORS[0]);
  const [newHub, setNewHub] = useState("");
  const [newFreq, setNewFreq] = useState<"daily" | "weekly">("daily");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const handleCreate = async () => {
    if (!newName.trim()) return;
    const data: HabitCreate = { name: newName, description: newDesc, frequency: newFreq, color: newColor };
    if (newHub) data.hub = newHub;
    await createHabit(data);
    setNewName(""); setNewDesc(""); setShowAdd(false);
  };

  const todayChecked = habits.filter(h => isCheckedToday(h.id)).length;
  const totalStreak = habits.reduce((sum, h) => sum + getStreak(h.id), 0);

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="flex items-center gap-4 border-b border-white/[0.06] px-5 py-3">
        <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10 ring-1 ring-primary/20">
          <Flame className="size-4 text-primary" />
        </div>
        <div className="flex-1">
          <h2 className="text-[13px] font-semibold">Habit Tracker</h2>
          <p className="text-[11px] text-muted-foreground">Build daily routines and track streaks</p>
        </div>
        <button
          onClick={() => setShowAdd(true)}
          className="flex items-center gap-1.5 rounded-lg bg-primary/10 border border-primary/20 px-3 py-1.5 text-[12px] text-primary hover:bg-primary/20 transition-colors"
        >
          <Plus className="size-3.5" /> New Habit
        </button>
      </div>

      <div className="flex-1 overflow-auto">
        <motion.div variants={container} initial="hidden" animate="show" className="space-y-4 p-5">
          {/* Today's summary */}
          <motion.div variants={item} className="grid grid-cols-3 gap-3">
            <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3 text-center">
              <p className="text-xl font-bold text-primary">{todayChecked}/{habits.length}</p>
              <p className="text-[10px] text-muted-foreground">Done Today</p>
            </div>
            <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3 text-center">
              <p className="text-xl font-bold text-amber-400">{totalStreak}</p>
              <p className="text-[10px] text-muted-foreground">Total Streak Days</p>
            </div>
            <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3 text-center">
              <p className="text-xl font-bold text-emerald-400">{habits.length}</p>
              <p className="text-[10px] text-muted-foreground">Active Habits</p>
            </div>
          </motion.div>

          {/* Add habit form */}
          <AnimatePresence>
            {showAdd && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="space-y-3 rounded-xl border border-white/[0.08] bg-white/[0.02] p-4">
                  <input
                    autoFocus
                    value={newName}
                    onChange={e => setNewName(e.target.value)}
                    onKeyDown={e => e.key === "Enter" && handleCreate()}
                    placeholder="Habit name (e.g. Read for 30 mins)…"
                    className="w-full rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 py-2 text-[13px] focus:outline-none focus:border-primary/40"
                  />
                  <input
                    value={newDesc}
                    onChange={e => setNewDesc(e.target.value)}
                    placeholder="Description (optional)…"
                    className="w-full rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 py-2 text-[13px] focus:outline-none"
                  />
                  <div className="flex items-center gap-4">
                    <div className="flex gap-1.5">
                      {COLORS.map(c => (
                        <button
                          key={c}
                          onClick={() => setNewColor(c)}
                          className={cn("size-5 rounded-full transition-all", newColor === c && "ring-2 ring-white/40 scale-110")}
                          style={{ backgroundColor: c }}
                        />
                      ))}
                    </div>
                    <select
                      value={newFreq}
                      onChange={e => setNewFreq(e.target.value as "daily" | "weekly")}
                      className="rounded-lg border border-white/[0.08] bg-white/[0.03] px-2 py-1 text-[12px] focus:outline-none"
                    >
                      <option value="daily">Daily</option>
                      <option value="weekly">Weekly</option>
                    </select>
                    <select
                      value={newHub}
                      onChange={e => setNewHub(e.target.value)}
                      className="rounded-lg border border-white/[0.08] bg-white/[0.03] px-2 py-1 text-[12px] focus:outline-none"
                    >
                      <option value="">No hub</option>
                      {HUBS.map(h => <option key={h} value={h}>{h}</option>)}
                    </select>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={handleCreate} className="rounded-lg bg-primary px-3 py-1.5 text-[12px] font-medium text-white hover:bg-primary/90">Create</button>
                    <button onClick={() => setShowAdd(false)} className="rounded-lg border border-white/[0.08] px-3 py-1.5 text-[12px] text-muted-foreground">Cancel</button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Habits list */}
          {isLoading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-16 rounded-xl border border-white/[0.06] bg-white/[0.02] animate-pulse" />
            ))
          ) : habits.length === 0 ? (
            <motion.div variants={item} className="rounded-xl border border-dashed border-white/[0.08] py-16 text-center text-muted-foreground">
              <Flame className="size-10 mx-auto mb-3 opacity-20" />
              <p className="text-[13px]">No habits yet. Create your first one above!</p>
            </motion.div>
          ) : (
            habits.map(habit => {
              const checked = isCheckedToday(habit.id);
              const streak = getStreak(habit.id);
              const isExpanded = expandedId === habit.id;

              return (
                <motion.div
                  key={habit.id}
                  variants={item}
                  className={cn(
                    "rounded-xl border bg-white/[0.02] transition-colors",
                    checked ? "border-primary/20 bg-primary/5" : "border-white/[0.06]"
                  )}
                >
                  <div className="flex items-center gap-4 px-4 py-3">
                    {/* Color dot */}
                    <div className="size-3 shrink-0 rounded-full" style={{ backgroundColor: habit.color ?? "#7c3aed" }} />

                    {/* Check button */}
                    <button
                      onClick={() => toggleHabit(habit.id)}
                      className={cn(
                        "flex size-7 shrink-0 items-center justify-center rounded-full border-2 transition-all",
                        checked
                          ? "border-emerald-400 bg-emerald-400/20 text-emerald-400"
                          : "border-white/20 hover:border-white/40"
                      )}
                    >
                      {checked && <Check className="size-3.5" />}
                    </button>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className={cn("text-[13px] font-medium", checked && "line-through text-muted-foreground")}>
                          {habit.name}
                        </p>
                        {habit.hub && (
                          <span className="rounded-md border border-white/[0.08] px-1.5 py-0.5 text-[9px] text-muted-foreground">{habit.hub}</span>
                        )}
                      </div>
                      {habit.description && (
                        <p className="text-[11px] text-muted-foreground truncate">{habit.description}</p>
                      )}
                    </div>

                    {/* Streak */}
                    {streak > 0 && (
                      <div className="flex items-center gap-1 shrink-0">
                        <Flame className="size-3.5 text-amber-400" />
                        <span className="text-[12px] font-bold text-amber-400">{streak}</span>
                      </div>
                    )}

                    {/* Expand heatmap */}
                    <button
                      onClick={() => setExpandedId(isExpanded ? null : habit.id)}
                      className="text-[11px] text-muted-foreground hover:text-foreground shrink-0"
                    >
                      {isExpanded ? "Hide" : "History"}
                    </button>

                    {/* Delete */}
                    <button
                      onClick={() => deleteHabit(habit.id)}
                      className="shrink-0 text-muted-foreground hover:text-red-400 transition-colors"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>

                  {/* Heatmap */}
                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden border-t border-white/[0.06] px-4 pb-3"
                      >
                        <p className="mb-1 mt-2 text-[10px] text-muted-foreground uppercase tracking-wider">Last 90 days</p>
                        <HeatmapGrid habitId={habit.id} logs={allLogs} />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })
          )}
        </motion.div>
      </div>
    </div>
  );
}
