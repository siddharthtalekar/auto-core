"use client";

import Link from "next/link";
import { useMemo } from "react";
import { ArrowRight, Code2, GitBranch, Sparkles, Plus } from "lucide-react";
import { motion } from "framer-motion";

import { Badge } from "@/components/ui/badge";
import { useTasks } from "@/hooks/use-tasks";
import { useNotes } from "@/hooks/use-notes";
import { cn } from "@/lib/utils";
import { useWindowManager } from "@/hooks/use-window-manager";

const STATUS_COLORS: Record<string, string> = {
  Backlog: "text-muted-foreground",
  Todo: "text-blue-400",
  "In Progress": "text-amber-400",
  Done: "text-emerald-400",
};

const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.07 } } };
const item = { hidden: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0 } };

export default function DeveloperHubPage() {
  const { tasks, isLoading } = useTasks();
  const { notes } = useNotes();
  const { openApp } = useWindowManager();

  const hubTasks = useMemo(() => tasks.filter((t) => t.hub === "Developer"), [tasks]);
  const hubNotes = useMemo(() => notes.slice(0, 3), [notes]);
  const activeTasks = hubTasks.filter((t) => t.status !== "Done");
  const inProgressCount = hubTasks.filter((t) => t.status === "In Progress").length;
  const doneTasks = hubTasks.filter((t) => t.status === "Done").length;

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-6">
      <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
        {/* Header */}
        <motion.div variants={item} className="flex items-start gap-4">
          <div className="flex size-10 items-center justify-center rounded-lg bg-purple-500/10 ring-1 ring-purple-500/20">
            <Code2 className="size-5 text-purple-400" />
          </div>
          <div className="flex-1">
            <h2 className="text-lg font-semibold tracking-tight">Developer Hub</h2>
            <p className="mt-0.5 text-[13px] text-muted-foreground">
              Software projects, architecture decisions, and sprint planning.
            </p>
          </div>
          <div className="flex gap-3">
            <div className="rounded-lg border border-white/[0.06] bg-white/[0.02] px-3 py-2 text-center">
              <p className="text-lg font-bold text-amber-400">{isLoading ? "…" : inProgressCount}</p>
              <p className="text-[10px] text-muted-foreground">In Progress</p>
            </div>
            <div className="rounded-lg border border-white/[0.06] bg-white/[0.02] px-3 py-2 text-center">
              <p className="text-lg font-bold text-emerald-400">{isLoading ? "…" : doneTasks}</p>
              <p className="text-[10px] text-muted-foreground">Done</p>
            </div>
          </div>
        </motion.div>

        {/* Sprint info */}
        <motion.section variants={item} className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-lg border border-white/[0.06] bg-white/[0.02] p-4">
            <GitBranch className="size-4 text-muted-foreground" />
            <h4 className="mt-2 text-[13px] font-medium">Current sprint</h4>
            <p className="mt-1 text-[12px] text-muted-foreground">
              Phases 3–8 — AI chat, live data, markdown notes, search.
            </p>
          </div>
          <div className="rounded-lg border border-white/[0.06] bg-white/[0.02] p-4">
            <Code2 className="size-4 text-muted-foreground" />
            <h4 className="mt-2 text-[13px] font-medium">Stack</h4>
            <p className="mt-1 text-[12px] text-muted-foreground">
              Next.js 16 · FastAPI · SQLite · Ollama · Framer Motion
            </p>
          </div>
        </motion.section>

        {/* Tasks */}
        <motion.section variants={item} className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-[13px] font-medium">Active tasks</h3>
            <button onClick={() => openApp("tasks")} className="inline-flex items-center gap-1 text-[12px] text-muted-foreground hover:text-foreground">
              View all <ArrowRight className="size-3" />
            </button>
          </div>
          <div className="divide-y divide-white/[0.06] rounded-lg border border-white/[0.06] bg-white/[0.02]">
            {isLoading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="flex items-center gap-3 px-4 py-3">
                  <div className="h-3 w-3 animate-pulse rounded bg-white/[0.06]" />
                  <div className="h-3 flex-1 animate-pulse rounded bg-white/[0.06]" />
                </div>
              ))
            ) : activeTasks.length > 0 ? (
              activeTasks.map((task) => (
                <div key={task.id} className="flex items-center gap-3 px-4 py-3">
                  <div className={cn("size-1.5 shrink-0 rounded-full", task.status === "In Progress" ? "bg-amber-400" : "bg-white/20")} />
                  <span className="flex-1 truncate text-[13px]">{task.title}</span>
                  <span className={cn("text-[11px]", STATUS_COLORS[task.status] || "text-muted-foreground")}>
                    {task.status}
                  </span>
                  <Badge variant="outline" className="text-[10px] border-purple-500/20 bg-purple-500/10 text-purple-300">Developer</Badge>
                </div>
              ))
            ) : (
              <div className="px-4 py-6 text-center text-[13px] text-muted-foreground">
                No developer tasks yet
              </div>
            )}
          </div>
        </motion.section>

        {/* Recent notes */}
        {hubNotes.length > 0 && (
          <motion.section variants={item} className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-[13px] font-medium">Recent notes</h3>
              <button onClick={() => openApp("notes")} className="inline-flex items-center gap-1 text-[12px] text-muted-foreground hover:text-foreground">
                All notes <ArrowRight className="size-3" />
              </button>
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              {hubNotes.map((note) => (
                <button key={note.id} onClick={() => openApp("notes")}
                  className="rounded-lg border border-white/[0.06] bg-white/[0.02] px-3 py-2.5 transition-colors hover:bg-white/[0.04] text-left">
                  <p className="truncate text-[13px] font-medium">{note.title}</p>
                  <p className="mt-0.5 truncate text-[11px] text-muted-foreground">{note.content.slice(0, 50) || "Empty note"}</p>
                </button>
              ))}
            </div>
          </motion.section>
        )}

        {/* Actions */}
        <motion.div variants={item} className="flex flex-wrap gap-3">
          <button onClick={() => openApp("tasks")}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-primary px-3 text-[12px] font-medium text-primary-foreground hover:bg-primary/80">
            View all tasks <ArrowRight className="size-3" />
          </button>
          <button onClick={() => openApp("ai")}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/[0.06] bg-white/[0.02] px-3 text-[12px] text-muted-foreground hover:bg-white/[0.04] hover:text-foreground">
            <Sparkles className="size-3.5 text-primary" />
            Ask AI about Developer
          </button>
          <button onClick={() => openApp("notes")}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/[0.06] bg-white/[0.02] px-3 text-[12px] text-muted-foreground hover:bg-white/[0.04] hover:text-foreground">
            <Plus className="size-3.5" />
            New note
          </button>
        </motion.div>
      </motion.div>
    </div>
  );
}
