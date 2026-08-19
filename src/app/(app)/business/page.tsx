"use client";

import { useState, useMemo } from "react";
import {
  Briefcase, Lightbulb, Target, BarChart3, Plus, Trash2,
  ArrowRight, Sparkles, TrendingUp, Check, ChevronDown, ChevronUp
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { useTasks } from "@/hooks/use-tasks";
import { useNotes } from "@/hooks/use-notes";
import { useWindowManager } from "@/hooks/use-window-manager";
import { Badge } from "@/components/ui/badge";

const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.07 } } };
const item = { hidden: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0 } };

type Tab = "overview" | "ideas" | "okrs" | "metrics";

type IdeaStatus = "concept" | "validating" | "building" | "shipped" | "abandoned";

interface Idea {
  id: string;
  title: string;
  description: string;
  status: IdeaStatus;
  starred: boolean;
}

interface OKR {
  id: string;
  objective: string;
  keyResults: { id: string; title: string; progress: number }[];
}

const STATUS_CONFIG: Record<IdeaStatus, { color: string; label: string }> = {
  concept:    { color: "border-white/[0.08] text-muted-foreground", label: "Concept" },
  validating: { color: "border-blue-500/20 bg-blue-500/10 text-blue-300", label: "Validating" },
  building:   { color: "border-amber-500/20 bg-amber-500/10 text-amber-300", label: "Building" },
  shipped:    { color: "border-emerald-500/20 bg-emerald-500/10 text-emerald-300", label: "Shipped" },
  abandoned:  { color: "border-red-500/20 bg-red-500/10 text-red-300", label: "Abandoned" },
};

const DEFAULT_IDEAS: Idea[] = [
  { id: "1", title: "Freemium tier with local AI as premium differentiator", description: "Offer basic features free, local AI requires premium subscription.", status: "concept", starred: true },
  { id: "2", title: "Tauri v2 desktop build for offline-first users", description: "Package the app as a native desktop app with Tauri v2.", status: "validating", starred: false },
  { id: "3", title: "Hub-specific templates for all workflows", description: "Pre-built markdown templates for study, dev, and business.", status: "building", starred: true },
];

const DEFAULT_OKRS: OKR[] = [
  { id: "1", objective: "Ship Personal OS v1.0", keyResults: [
    { id: "kr1", title: "All 10 planned features implemented", progress: 70 },
    { id: "kr2", title: "Zero critical bugs in production", progress: 85 },
    { id: "kr3", title: "Page load time < 2s", progress: 90 },
  ]},
];

// ── Overview Tab ──────────────────────────────────────────────────────────────

function BusinessOverview() {
  const { tasks, isLoading } = useTasks();
  const { openApp } = useWindowManager();
  const bizTasks = useMemo(() => tasks.filter(t => t.hub === "Business"), [tasks]);
  const activeTasks = bizTasks.filter(t => t.status !== "Done");
  const doneTasks = bizTasks.filter(t => t.status === "Done").length;
  const completionPct = bizTasks.length > 0 ? Math.round((doneTasks / bizTasks.length) * 100) : 0;

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-5 p-5">
      <motion.div variants={item} className="grid grid-cols-3 gap-3">
        {[
          { label: "Active", value: activeTasks.length, color: "text-amber-400" },
          { label: "Done", value: doneTasks, color: "text-emerald-400" },
          { label: "Total", value: bizTasks.length, color: "text-foreground" },
        ].map(s => (
          <div key={s.label} className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3 text-center">
            <p className={cn("text-xl font-bold", s.color)}>{isLoading ? "…" : s.value}</p>
            <p className="text-[10px] text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </motion.div>

      <motion.div variants={item} className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-4">
        <div className="mb-2 flex items-center justify-between">
          <span className="flex items-center gap-2 text-[12px] font-semibold"><TrendingUp className="size-3.5 text-amber-400" /> Business Progress</span>
          <span className="text-[12px] font-bold text-amber-400">{completionPct}%</span>
        </div>
        <div className="h-1.5 w-full rounded-full bg-white/[0.06]">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${completionPct}%` }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="h-full rounded-full bg-gradient-to-r from-amber-500 to-orange-400"
          />
        </div>
      </motion.div>

      <motion.div variants={item} className="space-y-2">
        <div className="flex items-center justify-between">
          <h3 className="text-[12px] font-semibold text-muted-foreground uppercase tracking-wider">Active Tasks</h3>
          <button onClick={() => openApp("tasks")} className="flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground">
            View all <ArrowRight className="size-3" />
          </button>
        </div>
        <div className="divide-y divide-white/[0.06] rounded-xl border border-white/[0.06] bg-white/[0.02]">
          {activeTasks.slice(0, 5).map(task => (
            <div key={task.id} className="flex items-center gap-3 px-4 py-2.5">
              <div className={cn("size-1.5 shrink-0 rounded-full", task.status === "In Progress" ? "bg-amber-400" : "bg-white/20")} />
              <span className="flex-1 truncate text-[13px]">{task.title}</span>
              <span className="text-[11px] text-muted-foreground">{task.status}</span>
            </div>
          ))}
          {activeTasks.length === 0 && (
            <div className="py-6 text-center text-[13px] text-muted-foreground">No active business tasks 💼</div>
          )}
        </div>
      </motion.div>

      <motion.div variants={item} className="flex gap-2">
        <button onClick={() => openApp("ai")} className="flex items-center gap-1.5 rounded-lg bg-amber-500/10 border border-amber-500/20 px-3 py-2 text-[12px] text-amber-400 hover:bg-amber-500/20 transition-colors">
          <Sparkles className="size-3.5" /> Business AI
        </button>
        <button onClick={() => openApp("notes")} className="flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.02] px-3 py-2 text-[12px] text-muted-foreground hover:text-foreground transition-colors">
          <Plus className="size-3.5" /> New Note
        </button>
      </motion.div>
    </motion.div>
  );
}

// ── Ideas Tab ─────────────────────────────────────────────────────────────────

function IdeasTab() {
  const [ideas, setIdeas] = useState<Idea[]>(DEFAULT_IDEAS);
  const [showAdd, setShowAdd] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newDesc, setNewDesc] = useState("");

  const addIdea = () => {
    if (!newTitle.trim()) return;
    setIdeas(prev => [...prev, { id: Date.now().toString(), title: newTitle, description: newDesc, status: "concept", starred: false }]);
    setNewTitle(""); setNewDesc(""); setShowAdd(false);
  };

  const cycleStatus = (id: string) => {
    const statuses: IdeaStatus[] = ["concept", "validating", "building", "shipped", "abandoned"];
    setIdeas(prev => prev.map(i => i.id === id ? { ...i, status: statuses[(statuses.indexOf(i.status) + 1) % statuses.length] } : i));
  };

  const toggleStar = (id: string) => setIdeas(prev => prev.map(i => i.id === id ? { ...i, starred: !i.starred } : i));
  const deleteIdea = (id: string) => setIdeas(prev => prev.filter(i => i.id !== id));

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-4 p-5">
      <motion.div variants={item} className="flex items-center justify-between">
        <h3 className="text-[13px] font-semibold">Ideas Pipeline</h3>
        <button onClick={() => setShowAdd(true)} className="flex items-center gap-1.5 rounded-lg bg-amber-500/10 border border-amber-500/20 px-3 py-1.5 text-[12px] text-amber-400 hover:bg-amber-500/20 transition-colors">
          <Plus className="size-3" /> New Idea
        </button>
      </motion.div>

      {showAdd && (
        <motion.div variants={item} className="space-y-2 rounded-xl border border-white/[0.08] bg-white/[0.02] p-4">
          <input value={newTitle} onChange={e => setNewTitle(e.target.value)} placeholder="Idea title…" className="w-full rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 py-2 text-[13px] focus:outline-none" autoFocus />
          <textarea value={newDesc} onChange={e => setNewDesc(e.target.value)} placeholder="Description (optional)…" rows={2} className="w-full resize-none rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 py-2 text-[13px] focus:outline-none" />
          <div className="flex gap-2">
            <button onClick={addIdea} className="rounded-lg bg-amber-500 px-3 py-1.5 text-[12px] font-medium text-black">Add</button>
            <button onClick={() => setShowAdd(false)} className="rounded-lg border border-white/[0.08] px-3 py-1.5 text-[12px] text-muted-foreground">Cancel</button>
          </div>
        </motion.div>
      )}

      <div className="space-y-2">
        {ideas.sort((a, b) => (b.starred ? 1 : 0) - (a.starred ? 1 : 0)).map(idea => (
          <motion.div key={idea.id} variants={item} className="group rounded-xl border border-white/[0.06] bg-white/[0.02] p-4 hover:border-white/[0.1] transition-colors">
            <div className="flex items-start gap-3">
              <button onClick={() => toggleStar(idea.id)} className={cn("mt-0.5 shrink-0", idea.starred ? "text-amber-400" : "text-muted-foreground hover:text-amber-400")} >
                <Lightbulb className="size-4" />
              </button>
              <div className="flex-1 min-w-0">
                <p className="text-[13px] font-medium leading-snug">{idea.title}</p>
                {idea.description && <p className="mt-1 text-[11px] text-muted-foreground">{idea.description}</p>}
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button onClick={() => cycleStatus(idea.id)}>
                  <Badge className={cn("text-[10px] cursor-pointer border", STATUS_CONFIG[idea.status].color)}>
                    {STATUS_CONFIG[idea.status].label}
                  </Badge>
                </button>
                <button onClick={() => deleteIdea(idea.id)} className="text-muted-foreground hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all">
                  <Trash2 className="size-3.5" />
                </button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}

// ── OKRs Tab ──────────────────────────────────────────────────────────────────

function OKRsTab() {
  const [okrs, setOkrs] = useState<OKR[]>(DEFAULT_OKRS);
  const [showAdd, setShowAdd] = useState(false);
  const [newObjective, setNewObjective] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(okrs[0]?.id ?? null);

  const updateProgress = (okrId: string, krId: string, value: number) => {
    setOkrs(prev => prev.map(o => o.id === okrId
      ? { ...o, keyResults: o.keyResults.map(kr => kr.id === krId ? { ...kr, progress: value } : kr) }
      : o
    ));
  };

  const addOkr = () => {
    if (!newObjective.trim()) return;
    const id = Date.now().toString();
    setOkrs(prev => [...prev, { id, objective: newObjective, keyResults: [{ id: `${id}-kr1`, title: "Key Result 1", progress: 0 }] }]);
    setNewObjective(""); setShowAdd(false); setExpandedId(id);
  };

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-4 p-5">
      <motion.div variants={item} className="flex items-center justify-between">
        <h3 className="text-[13px] font-semibold">OKRs & Goals</h3>
        <button onClick={() => setShowAdd(true)} className="flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.02] px-3 py-1.5 text-[12px] text-muted-foreground hover:text-foreground transition-colors">
          <Plus className="size-3" /> New Objective
        </button>
      </motion.div>

      {showAdd && (
        <motion.div variants={item} className="space-y-2 rounded-xl border border-white/[0.08] bg-white/[0.02] p-4">
          <input value={newObjective} onChange={e => setNewObjective(e.target.value)} placeholder="Objective…" className="w-full rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 py-2 text-[13px] focus:outline-none" autoFocus />
          <div className="flex gap-2">
            <button onClick={addOkr} className="rounded-lg bg-primary px-3 py-1.5 text-[12px] font-medium text-white">Add</button>
            <button onClick={() => setShowAdd(false)} className="rounded-lg border border-white/[0.08] px-3 py-1.5 text-[12px] text-muted-foreground">Cancel</button>
          </div>
        </motion.div>
      )}

      <div className="space-y-3">
        {okrs.map(okr => {
          const avgProgress = okr.keyResults.reduce((sum, kr) => sum + kr.progress, 0) / (okr.keyResults.length || 1);
          const isExpanded = expandedId === okr.id;
          return (
            <motion.div key={okr.id} variants={item} className="rounded-xl border border-white/[0.06] bg-white/[0.02]">
              <button
                onClick={() => setExpandedId(isExpanded ? null : okr.id)}
                className="flex w-full items-center gap-3 p-4 text-left"
              >
                <Target className="size-4 shrink-0 text-amber-400" />
                <div className="flex-1 min-w-0">
                  <p className="truncate text-[13px] font-medium">{okr.objective}</p>
                  <div className="mt-1.5 h-1.5 w-full rounded-full bg-white/[0.06]">
                    <div className="h-full rounded-full bg-gradient-to-r from-amber-500 to-orange-400" style={{ width: `${avgProgress}%` }} />
                  </div>
                </div>
                <span className="shrink-0 text-[12px] font-bold text-amber-400">{Math.round(avgProgress)}%</span>
                {isExpanded ? <ChevronUp className="size-4 text-muted-foreground" /> : <ChevronDown className="size-4 text-muted-foreground" />}
              </button>

              <AnimatePresence>
                {isExpanded && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden border-t border-white/[0.06]"
                  >
                    <div className="space-y-3 p-4">
                      {okr.keyResults.map(kr => (
                        <div key={kr.id} className="space-y-1.5">
                          <div className="flex items-center justify-between">
                            <span className="text-[12px] text-muted-foreground">{kr.title}</span>
                            <span className="text-[12px] font-bold text-foreground">{kr.progress}%</span>
                          </div>
                          <input
                            type="range"
                            min={0} max={100} step={5}
                            value={kr.progress}
                            onChange={e => updateProgress(okr.id, kr.id, Number(e.target.value))}
                            className="w-full accent-amber-400"
                          />
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}

// ── Metrics Tab ───────────────────────────────────────────────────────────────

function MetricsTab() {
  const { tasks } = useTasks();
  const bizTasks = tasks.filter(t => t.hub === "Business");

  const [metrics, setMetrics] = useState([
    { id: "1", label: "MRR", value: "0", unit: "$", icon: "💰" },
    { id: "2", label: "Users", value: "0", unit: "", icon: "👥" },
    { id: "3", label: "Churn", value: "0", unit: "%", icon: "📉" },
  ]);

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-5 p-5">
      <motion.div variants={item} className="grid grid-cols-3 gap-3">
        {metrics.map(m => (
          <div key={m.id} className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-4 text-center">
            <div className="text-2xl">{m.icon}</div>
            <div className="mt-1 flex items-baseline justify-center gap-0.5">
              <span className="text-[11px] text-muted-foreground">{m.unit}</span>
              <input
                value={m.value}
                onChange={e => setMetrics(prev => prev.map(mm => mm.id === m.id ? { ...mm, value: e.target.value } : mm))}
                className="w-16 bg-transparent text-center text-xl font-bold focus:outline-none"
              />
            </div>
            <p className="text-[10px] text-muted-foreground">{m.label}</p>
          </div>
        ))}
      </motion.div>

      <motion.div variants={item} className="grid grid-cols-2 gap-3">
        {[
          { label: "Total Biz Tasks", value: bizTasks.length, color: "text-amber-400" },
          { label: "Completed", value: bizTasks.filter(t => t.status === "Done").length, color: "text-emerald-400" },
        ].map(s => (
          <div key={s.label} className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
            <p className={cn("text-2xl font-bold", s.color)}>{s.value}</p>
            <p className="text-[12px] text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </motion.div>
    </motion.div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function BusinessHubPage() {
  const [tab, setTab] = useState<Tab>("overview");

  const tabs: { id: Tab; label: string; icon: React.ElementType }[] = [
    { id: "overview", label: "Overview", icon: Briefcase },
    { id: "ideas", label: "Ideas", icon: Lightbulb },
    { id: "okrs", label: "OKRs", icon: Target },
    { id: "metrics", label: "Metrics", icon: BarChart3 },
  ];

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-4 border-b border-white/[0.06] px-5 py-3">
        <div className="flex size-8 items-center justify-center rounded-lg bg-amber-500/10 ring-1 ring-amber-500/20">
          <Briefcase className="size-4 text-amber-400" />
        </div>
        <div className="flex-1">
          <h2 className="text-[13px] font-semibold">Business Hub</h2>
          <p className="text-[11px] text-muted-foreground">Ideas pipeline, OKRs, and business metrics</p>
        </div>
      </div>

      <div className="flex items-center gap-1 border-b border-white/[0.06] px-3 py-2">
        {tabs.map(t => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={cn(
                "flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[12px] font-medium transition-all",
                tab === t.id
                  ? "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                  : "text-muted-foreground hover:text-foreground hover:bg-white/[0.04]"
              )}
            >
              <Icon className="size-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      <div className="flex-1 overflow-auto">
        <AnimatePresence mode="wait">
          <motion.div
            key={tab}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.15 }}
          >
            {tab === "overview" && <BusinessOverview />}
            {tab === "ideas" && <IdeasTab />}
            {tab === "okrs" && <OKRsTab />}
            {tab === "metrics" && <MetricsTab />}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
