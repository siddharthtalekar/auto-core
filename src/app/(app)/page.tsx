"use client";

import Link from "next/link";
import { useMemo, useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  Code2,
  ListTodo,
  Sparkles,
  TrendingUp,
  CheckCircle2,
  Clock,
  FileText,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { useTasks } from "@/hooks/use-tasks";
import { useNotes } from "@/hooks/use-notes";
import { cn } from "@/lib/utils";
import { useWindowManager } from "@/hooks/use-window-manager";
import { Calendar } from "lucide-react";

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 5) return "Working late";
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  if (hour < 21) return "Good evening";
  return "Good night";
}

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.06 } },
};
const item = { hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0 } };

export default function DashboardPage() {
  const { tasks, isLoading: tasksLoading } = useTasks();
  const { notes, isLoading: notesLoading } = useNotes();
  const { openApp } = useWindowManager();
  const [time, setTime] = useState(new Date());
  const [nextBlock, setNextBlock] = useState<any>(null);

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const fetchCalendar = async () => {
      try {
        const res = await fetch("http://localhost:8000/api/v1/calendar/blocks");
        const blocks = await res.json();
        
        if (Array.isArray(blocks)) {
          // Find the next block for today
          const now = new Date();
          const todayBlocks = blocks.filter((b: any) => {
            const start = new Date(b.start_time);
            return start.toDateString() === now.toDateString() && start > now;
          });

          // Sort by start time just in case
          todayBlocks.sort((a: any, b: any) => new Date(a.start_time).getTime() - new Date(b.start_time).getTime());

          if (todayBlocks.length > 0) {
            setNextBlock(todayBlocks[0]);
          }
        }
      } catch (e) {
        console.error("Failed to fetch calendar blocks");
      }
    };
    fetchCalendar();
  }, []);

  const stats = useMemo(() => {
    const activeTasks = tasks.filter((t) => t.status !== "Done").length;
    const inProgress = tasks.filter((t) => t.status === "In Progress").length;
    const done = tasks.filter((t) => t.status === "Done").length;
    return [
      { label: "Active tasks", value: activeTasks, icon: ListTodo, color: "text-primary" },
      { label: "In progress", value: inProgress, icon: Clock, color: "text-amber-400" },
      { label: "Completed", value: done, icon: CheckCircle2, color: "text-emerald-400" },
      { label: "Notes", value: notes.length, icon: FileText, color: "text-blue-400" },
    ];
  }, [tasks, notes]);

  const recentTasks = useMemo(
    () => tasks.slice(0, 5),
    [tasks]
  );

  const hubStats = useMemo(() => [
    {
      title: "Study Hub",
      description: "Academic workflows, lecture notes, and exam prep.",
      appId: "study",
      icon: BookOpen,
      color: "bg-blue-500/10 text-blue-400 ring-blue-500/20",
      tasks: tasks.filter((t) => t.hub === "Study").length,
    },
    {
      title: "Developer Hub",
      description: "Code reviews, architecture, and sprint planning.",
      appId: "developer",
      icon: Code2,
      color: "bg-purple-500/10 text-purple-400 ring-purple-500/20",
      tasks: tasks.filter((t) => t.hub === "Developer").length,
    },
    {
      title: "Business Hub",
      description: "Product ideas, pitch decks, and growth experiments.",
      appId: "business",
      icon: Briefcase,
      color: "bg-amber-500/10 text-amber-400 ring-amber-500/20",
      tasks: tasks.filter((t) => t.hub === "Business").length,
    },
  ], [tasks]);

  const isLoading = tasksLoading || notesLoading;

  return (
    <div className="mx-auto max-w-6xl space-y-8 p-6">
      {/* Greeting */}
      <motion.section
        variants={container}
        initial="hidden"
        animate="show"
        className="space-y-1"
      >
        <motion.div variants={item} className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-semibold tracking-tight text-foreground">
              {getGreeting()} 👋
            </h2>
            {!isLoading && tasks.length === 0 && notes.length === 0 && (
              <span className="text-[12px] text-muted-foreground">— Start by creating your first task or note!</span>
            )}
          </div>
          <div className="text-right">
            <div className="text-lg font-bold text-foreground">
              {time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </div>
            <div className="text-[11px] text-muted-foreground">
              {time.toLocaleDateString([], { weekday: 'long', month: 'short', day: 'numeric' })}
            </div>
          </div>
        </motion.div>
        <motion.p variants={item} className="text-[13px] text-muted-foreground">
          Your unified workspace for study, development, and business.{" "}
          {!isLoading && (
            <span className="text-foreground/70">
              {tasks.length} task{tasks.length !== 1 ? "s" : ""} across {notes.length} note{notes.length !== 1 ? "s" : ""}.
            </span>
          )}
        </motion.p>
      </motion.section>

      {/* Stats */}
      <motion.section
        variants={container}
        initial="hidden"
        animate="show"
        className="grid grid-cols-2 gap-3 sm:grid-cols-4"
      >
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.label}
              variants={item}
              className="rounded-lg border border-white/[0.06] bg-white/[0.02] px-4 py-3 transition-colors hover:bg-white/[0.03]"
            >
              <div className="flex items-center justify-between mb-2">
                <p className="text-[11px] text-muted-foreground">{stat.label}</p>
                <Icon className={cn("size-3.5", stat.color)} />
              </div>
              <p className="text-xl font-semibold tracking-tight">
                {isLoading ? (
                  <span className="inline-block h-6 w-8 animate-pulse rounded bg-white/[0.06]" />
                ) : (
                  stat.value
                )}
              </p>
            </motion.div>
          );
        })}
      </motion.section>

      {/* Hub cards */}
      <motion.section
        variants={container}
        initial="hidden"
        animate="show"
        className="space-y-3"
      >
        <motion.div variants={item} className="flex items-center justify-between">
          <h3 className="text-[13px] font-medium text-foreground">Hubs</h3>
          <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
            <TrendingUp className="size-3" />
            Live data
          </div>
        </motion.div>
        <div className="grid gap-3 md:grid-cols-3">
          {hubStats.map((hub) => (
            <motion.div key={hub.appId} variants={item}>
              <button
                onClick={() => openApp(hub.appId)}
                className="group block rounded-lg border border-white/[0.06] bg-white/[0.02] p-4 transition-colors hover:border-white/[0.1] hover:bg-white/[0.04] text-left w-full"
              >
                <div className="flex items-start justify-between">
                  <div className={cn("flex size-8 items-center justify-center rounded-md ring-1", hub.color)}>
                    <hub.icon className="size-4" />
                  </div>
                  <Badge variant="secondary" className="text-[10px]">
                    {isLoading ? "…" : `${hub.tasks} task${hub.tasks !== 1 ? "s" : ""}`}
                  </Badge>
                </div>
                <h4 className="mt-3 text-[13px] font-medium text-foreground">{hub.title}</h4>
                <p className="mt-1 text-[12px] leading-relaxed text-muted-foreground">
                  {hub.description}
                </p>
                <span className="mt-3 inline-flex items-center gap-1 text-[12px] text-primary opacity-0 transition-opacity group-hover:opacity-100">
                  Open hub <ArrowRight className="size-3" />
                </span>
              </button>
            </motion.div>
          ))}
        </div>
      </motion.section>

      {/* Recent tasks */}
      <motion.section
        variants={container}
        initial="hidden"
        animate="show"
        className="space-y-3"
      >
        <motion.div variants={item} className="flex items-center justify-between">
          <h3 className="text-[13px] font-medium text-foreground">Recent tasks</h3>
          <button
            onClick={() => openApp("tasks")}
            className="inline-flex h-7 items-center gap-1 rounded-lg px-2.5 text-[12px] text-muted-foreground transition-colors hover:bg-white/[0.04] hover:text-foreground"
          >
            View all <ArrowRight className="size-3" />
          </button>
        </motion.div>

        <motion.div
          variants={item}
          className="divide-y divide-white/[0.06] rounded-lg border border-white/[0.06] bg-white/[0.02]"
        >
          {isLoading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="flex items-center gap-4 px-4 py-3">
                <div className="h-3 w-3 animate-pulse rounded bg-white/[0.06]" />
                <div className="h-3 flex-1 animate-pulse rounded bg-white/[0.06]" />
                <div className="h-3 w-16 animate-pulse rounded bg-white/[0.06]" />
              </div>
            ))
          ) : recentTasks.length > 0 ? (
            recentTasks.map((task) => (
              <button
                key={task.id}
                onClick={() => openApp("tasks")}
                className="flex items-center justify-between gap-4 px-4 py-3 transition-colors hover:bg-white/[0.02] w-full text-left"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <ListTodo className="size-3.5 shrink-0 text-muted-foreground" />
                  <span className="truncate text-[13px]">{task.title}</span>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <Badge variant="outline" className="text-[10px] font-normal">
                    {task.hub}
                  </Badge>
                  <span className="text-[11px] text-muted-foreground">{task.status}</span>
                </div>
              </button>
            ))
          ) : (
            <div className="px-4 py-8 text-center text-[13px] text-muted-foreground">
              No tasks yet — press <kbd className="rounded border border-white/[0.1] bg-white/[0.05] px-1.5 py-0.5 font-mono text-[11px]">N</kbd> to create one
            </div>
          )}
        </motion.div>
      </motion.section>

      {/* Calendar Widget */}
      <motion.section
        variants={item}
        initial="hidden"
        animate="show"
        className="rounded-lg border border-blue-500/20 bg-blue-500/5 p-4"
      >
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-3">
            <div className="flex size-8 shrink-0 items-center justify-center rounded-md bg-blue-500/15">
              <Calendar className="size-4 text-blue-500" />
            </div>
            <div className="flex-1">
              <h4 className="text-[13px] font-medium">Upcoming Schedule</h4>
              {nextBlock ? (
                <div className="mt-2">
                  <div className="font-semibold text-sm">{nextBlock.title}</div>
                  <div className="text-xs text-muted-foreground">
                    {new Date(nextBlock.start_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - {new Date(nextBlock.end_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
              ) : (
                <p className="mt-1 text-[12px] text-muted-foreground">
                  You have no scheduled events for today.
                </p>
              )}
            </div>
          </div>
          <button
            onClick={() => openApp("calendar")}
            className="inline-flex h-7 shrink-0 items-center rounded-lg bg-blue-600 px-3 text-[12px] font-medium text-white hover:bg-blue-700"
          >
            Open Calendar
          </button>
        </div>
      </motion.section>
    </div>
  );
}
