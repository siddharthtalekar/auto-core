"use client";

import { useState, useMemo } from "react";
import {
  Code2, GitBranch, Link2, BarChart3, Plus, Trash2, ExternalLink,
  ArrowRight, Sparkles, FileCode, Copy, Check, Search
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { useTasks } from "@/hooks/use-tasks";
import { useNotes } from "@/hooks/use-notes";
import { useWindowManager } from "@/hooks/use-window-manager";
import { Badge } from "@/components/ui/badge";

const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.07 } } };
const item = { hidden: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0 } };

type Tab = "sprint" | "snippets" | "links" | "metrics";

type Bookmark = { id: string; title: string; url: string; tag: string };

const DEFAULT_BOOKMARKS: Bookmark[] = [
  { id: "1", title: "MDN Web Docs", url: "https://developer.mozilla.org", tag: "docs" },
  { id: "2", title: "TypeScript Handbook", url: "https://www.typescriptlang.org/docs", tag: "docs" },
  { id: "3", title: "Next.js Docs", url: "https://nextjs.org/docs", tag: "framework" },
  { id: "4", title: "Tailwind CSS", url: "https://tailwindcss.com/docs", tag: "styling" },
];

const STATUS_COLORS: Record<string, string> = {
  Backlog: "text-muted-foreground",
  Todo: "text-blue-400",
  "In Progress": "text-amber-400",
  Done: "text-emerald-400",
};

// ── Sprint Tab ────────────────────────────────────────────────────────────────

function SprintTab() {
  const { tasks, isLoading } = useTasks();
  const { openApp } = useWindowManager();
  const devTasks = tasks.filter(t => t.hub === "Developer");
  const activeTasks = devTasks.filter(t => t.status !== "Done");
  const doneTasks = devTasks.filter(t => t.status === "Done");
  const completionPct = devTasks.length > 0 ? Math.round((doneTasks.length / devTasks.length) * 100) : 0;

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-5 p-5">
      {/* Sprint header */}
      <motion.div variants={item} className="rounded-xl border border-purple-500/20 bg-purple-500/5 p-4">
        <div className="flex items-center gap-2 mb-2">
          <GitBranch className="size-4 text-purple-400" />
          <span className="text-[13px] font-semibold">Current Sprint</span>
          <Badge className="ml-auto border-purple-500/20 bg-purple-500/10 text-purple-300 text-[10px]">
            {activeTasks.length} open
          </Badge>
        </div>
        <div className="mb-1 flex items-center justify-between text-[11px] text-muted-foreground">
          <span>Sprint completion</span>
          <span className="font-bold text-purple-400">{completionPct}%</span>
        </div>
        <div className="h-1.5 w-full rounded-full bg-white/[0.06]">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${completionPct}%` }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="h-full rounded-full bg-gradient-to-r from-purple-500 to-primary"
          />
        </div>
      </motion.div>

      {/* Stats row */}
      <motion.div variants={item} className="grid grid-cols-3 gap-3">
        {[
          { label: "In Progress", value: devTasks.filter(t => t.status === "In Progress").length, color: "text-amber-400" },
          { label: "Todo", value: devTasks.filter(t => t.status === "Todo").length, color: "text-blue-400" },
          { label: "Done", value: doneTasks.length, color: "text-emerald-400" },
        ].map(s => (
          <div key={s.label} className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3 text-center">
            <p className={cn("text-xl font-bold", s.color)}>{isLoading ? "…" : s.value}</p>
            <p className="text-[10px] text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </motion.div>

      {/* Active tasks */}
      <motion.div variants={item} className="space-y-2">
        <div className="flex items-center justify-between">
          <h3 className="text-[12px] font-semibold text-muted-foreground uppercase tracking-wider">Active Tasks</h3>
          <button onClick={() => openApp("tasks")} className="flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground">
            View all <ArrowRight className="size-3" />
          </button>
        </div>
        <div className="divide-y divide-white/[0.06] rounded-xl border border-white/[0.06] bg-white/[0.02]">
          {activeTasks.slice(0, 6).map(task => (
            <div key={task.id} className="flex items-center gap-3 px-4 py-2.5">
              <div className={cn("size-1.5 shrink-0 rounded-full", task.status === "In Progress" ? "bg-amber-400" : "bg-white/20")} />
              <span className="flex-1 truncate text-[13px]">{task.title}</span>
              <span className={cn("text-[11px]", STATUS_COLORS[task.status] || "text-muted-foreground")}>{task.status}</span>
            </div>
          ))}
          {activeTasks.length === 0 && (
            <div className="py-6 text-center text-[13px] text-muted-foreground">No active developer tasks 🚀</div>
          )}
        </div>
      </motion.div>

      <motion.div variants={item} className="flex gap-2">
        <button onClick={() => openApp("ai")} className="flex items-center gap-1.5 rounded-lg bg-purple-500/10 border border-purple-500/20 px-3 py-2 text-[12px] text-purple-400 hover:bg-purple-500/20 transition-colors">
          <Sparkles className="size-3.5" /> Dev AI
        </button>
      </motion.div>
    </motion.div>
  );
}

// ── Snippets Tab ──────────────────────────────────────────────────────────────

function SnippetsTab() {
  const { notes } = useNotes();
  const { openApp } = useWindowManager();
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  const snippets = useMemo(() =>
    notes.filter(n => n.type === "snippet" && (
      !search || n.title.toLowerCase().includes(search.toLowerCase()) || n.content.toLowerCase().includes(search.toLowerCase())
    )), [notes, search]);

  const handleCopy = (content: string, id: string) => {
    navigator.clipboard.writeText(content);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-4 p-5">
      <motion.div variants={item} className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search snippets…"
            className="w-full rounded-lg border border-white/[0.08] bg-white/[0.02] pl-8 pr-3 py-2 text-[13px] focus:outline-none focus:border-primary/40"
          />
        </div>
        <button onClick={() => openApp("notes")} className="flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.02] px-3 py-2 text-[12px] text-muted-foreground hover:text-foreground transition-colors">
          <Plus className="size-3.5" /> New
        </button>
      </motion.div>

      <div className="space-y-2">
        {snippets.map(note => (
          <motion.div
            key={note.id}
            variants={item}
            className="group rounded-xl border border-white/[0.06] bg-white/[0.02] p-3 hover:border-white/[0.1] transition-colors"
          >
            <div className="flex items-center gap-2 mb-2">
              <FileCode className="size-3.5 text-purple-400 shrink-0" />
              <span className="flex-1 truncate text-[13px] font-medium">{note.title}</span>
              <button
                onClick={() => handleCopy(note.content, note.id)}
                className="flex items-center gap-1 rounded-md border border-white/[0.08] px-2 py-0.5 text-[11px] text-muted-foreground hover:text-foreground opacity-0 group-hover:opacity-100 transition-all"
              >
                {copiedId === note.id ? <><Check className="size-3" />Copied</> : <><Copy className="size-3" />Copy</>}
              </button>
            </div>
            <pre className="overflow-hidden rounded-md bg-white/[0.03] p-2 text-[11px] text-muted-foreground font-mono leading-relaxed line-clamp-3">
              {note.content.slice(0, 200)}
            </pre>
          </motion.div>
        ))}
        {snippets.length === 0 && (
          <div className="rounded-xl border border-dashed border-white/[0.08] py-12 text-center text-[13px] text-muted-foreground">
            No code snippets yet. Create a note with type "Snippet".
          </div>
        )}
      </div>
    </motion.div>
  );
}

// ── Links Tab ─────────────────────────────────────────────────────────────────

function LinksTab() {
  const [bookmarks, setBookmarks] = useState<Bookmark[]>(DEFAULT_BOOKMARKS);
  const [showAdd, setShowAdd] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newUrl, setNewUrl] = useState("");
  const [newTag, setNewTag] = useState("docs");

  const addBookmark = () => {
    if (!newTitle || !newUrl) return;
    setBookmarks(prev => [...prev, { id: Date.now().toString(), title: newTitle, url: newUrl.startsWith("http") ? newUrl : `https://${newUrl}`, tag: newTag }]);
    setNewTitle(""); setNewUrl(""); setShowAdd(false);
  };

  const tags = Array.from(new Set(bookmarks.map(b => b.tag)));

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-4 p-5">
      <motion.div variants={item} className="flex items-center justify-between">
        <h3 className="text-[13px] font-semibold">Resource Links</h3>
        <button onClick={() => setShowAdd(true)} className="flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.02] px-3 py-1.5 text-[12px] text-muted-foreground hover:text-foreground transition-colors">
          <Plus className="size-3.5" /> Add Link
        </button>
      </motion.div>

      {showAdd && (
        <motion.div variants={item} className="rounded-xl border border-white/[0.08] bg-white/[0.02] p-4 space-y-2">
          <input value={newTitle} onChange={e => setNewTitle(e.target.value)} placeholder="Title…" className="w-full rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 py-2 text-[13px] focus:outline-none" />
          <input value={newUrl} onChange={e => setNewUrl(e.target.value)} placeholder="URL…" className="w-full rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 py-2 text-[13px] focus:outline-none" />
          <div className="flex gap-2">
            {["docs", "framework", "styling", "tool", "reference"].map(t => (
              <button key={t} onClick={() => setNewTag(t)} className={cn("rounded-md px-2 py-1 text-[11px] transition-colors", newTag === t ? "bg-primary/20 text-primary" : "text-muted-foreground hover:text-foreground")}>{t}</button>
            ))}
          </div>
          <div className="flex gap-2">
            <button onClick={addBookmark} className="rounded-lg bg-primary px-3 py-1.5 text-[12px] font-medium text-white">Save</button>
            <button onClick={() => setShowAdd(false)} className="rounded-lg border border-white/[0.08] px-3 py-1.5 text-[12px] text-muted-foreground">Cancel</button>
          </div>
        </motion.div>
      )}

      <div className="space-y-2">
        {bookmarks.map(bm => (
          <motion.div key={bm.id} variants={item} className="group flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] px-4 py-3 hover:border-white/[0.1] transition-colors">
            <Link2 className="size-4 shrink-0 text-purple-400" />
            <div className="flex-1 min-w-0">
              <p className="truncate text-[13px] font-medium">{bm.title}</p>
              <p className="truncate text-[11px] text-muted-foreground">{bm.url}</p>
            </div>
            <Badge className="shrink-0 border-white/[0.08] bg-white/[0.03] text-[10px] text-muted-foreground">{bm.tag}</Badge>
            <a href={bm.url} target="_blank" rel="noopener" className="shrink-0 text-muted-foreground hover:text-foreground opacity-0 group-hover:opacity-100 transition-all">
              <ExternalLink className="size-3.5" />
            </a>
            <button onClick={() => setBookmarks(prev => prev.filter(b => b.id !== bm.id))} className="shrink-0 text-muted-foreground hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all">
              <Trash2 className="size-3.5" />
            </button>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}

// ── Metrics Tab ───────────────────────────────────────────────────────────────

function MetricsTab() {
  const { tasks } = useTasks();
  const { notes } = useNotes();
  const devTasks = tasks.filter(t => t.hub === "Developer");
  const devNotes = notes.filter(n => n.type === "snippet");

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-5 p-5">
      <motion.div variants={item} className="grid grid-cols-2 gap-3">
        {[
          { label: "Total Dev Tasks", value: devTasks.length, sub: `${devTasks.filter(t => t.status === "Done").length} completed`, color: "text-purple-400" },
          { label: "Code Snippets", value: devNotes.length, sub: "In notes library", color: "text-blue-400" },
          { label: "In Progress", value: devTasks.filter(t => t.status === "In Progress").length, sub: "Currently active", color: "text-amber-400" },
          { label: "Backlog", value: devTasks.filter(t => t.status === "Backlog").length, sub: "Waiting to start", color: "text-muted-foreground" },
        ].map(s => (
          <div key={s.label} className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
            <p className={cn("text-2xl font-bold", s.color)}>{s.value}</p>
            <p className="text-[12px] font-medium">{s.label}</p>
            <p className="text-[11px] text-muted-foreground">{s.sub}</p>
          </div>
        ))}
      </motion.div>

      <motion.div variants={item} className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
        <h3 className="mb-3 text-[12px] font-semibold text-muted-foreground uppercase tracking-wider">Stack Overview</h3>
        <div className="flex flex-wrap gap-2">
          {["Next.js 16", "FastAPI", "SQLite", "Ollama", "Shadcn UI", "Framer Motion", "TanStack Query", "dnd-kit"].map(tech => (
            <span key={tech} className="rounded-lg border border-purple-500/20 bg-purple-500/10 px-2.5 py-1 text-[11px] text-purple-300">{tech}</span>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function DeveloperHubPage() {
  const [tab, setTab] = useState<Tab>("sprint");

  const tabs: { id: Tab; label: string; icon: React.ElementType }[] = [
    { id: "sprint", label: "Sprint", icon: GitBranch },
    { id: "snippets", label: "Snippets", icon: Code2 },
    { id: "links", label: "Links", icon: Link2 },
    { id: "metrics", label: "Metrics", icon: BarChart3 },
  ];

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-4 border-b border-white/[0.06] px-5 py-3">
        <div className="flex size-8 items-center justify-center rounded-lg bg-purple-500/10 ring-1 ring-purple-500/20">
          <Code2 className="size-4 text-purple-400" />
        </div>
        <div className="flex-1">
          <h2 className="text-[13px] font-semibold">Developer Hub</h2>
          <p className="text-[11px] text-muted-foreground">Software projects, code snippets, and resources</p>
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
                  ? "bg-purple-500/10 text-purple-400 border border-purple-500/20"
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
            {tab === "sprint" && <SprintTab />}
            {tab === "snippets" && <SnippetsTab />}
            {tab === "links" && <LinksTab />}
            {tab === "metrics" && <MetricsTab />}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
