"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import {
  FileCode,
  Lightbulb,
  Plus,
  Eye,
  Edit3,
  Search,
  BookOpen,
  Trash2,
  Check,
  X,
  Pin,
  PinOff,
  Download,
  Columns2,
  FileText,
  ChevronDown,
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { motion, AnimatePresence } from "framer-motion";

import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { useNotes } from "@/hooks/use-notes";
import { NoteType, NoteHub } from "@/lib/api/types";
import { CodeEditor } from "@/components/notes/code-editor";

const TYPE_CONFIG: Record<NoteType, { icon: React.ElementType; label: string; color: string }> = {
  snippet: { icon: FileCode, label: "Snippet", color: "text-purple-400 bg-purple-500/10 border-purple-500/20" },
  idea: { icon: Lightbulb, label: "Idea", color: "text-amber-400 bg-amber-500/10 border-amber-500/20" },
  study: { icon: BookOpen, label: "Study", color: "text-blue-400 bg-blue-500/10 border-blue-500/20" },
};

const HUB_CONFIG: Record<string, { color: string }> = {
  Study: { color: "bg-blue-500/10 text-blue-300 border-blue-500/20" },
  Developer: { color: "bg-purple-500/10 text-purple-300 border-purple-500/20" },
  Business: { color: "bg-amber-500/10 text-amber-300 border-amber-500/20" },
  Personal: { color: "bg-emerald-500/10 text-emerald-300 border-emerald-500/20" },
};

const TEMPLATES: { name: string; icon: string; content: string; type: NoteType }[] = [
  {
    name: "Study Session",
    icon: "📚",
    type: "study",
    content: `# Study Session — ${new Date().toLocaleDateString()}

## Objective
> What do you want to learn today?

## Notes


## Key Concepts


## Questions
- 

## Summary
`,
  },
  {
    name: "Meeting Notes",
    icon: "📅",
    type: "idea",
    content: `# Meeting Notes — ${new Date().toLocaleDateString()}

**Attendees:** 
**Duration:** 

## Agenda


## Discussion


## Action Items
- [ ] 
- [ ] 

## Next Steps
`,
  },
  {
    name: "Architecture Decision",
    icon: "🏗️",
    type: "snippet",
    content: `# ADR: [Title]

## Status
Proposed

## Context
> What is the issue motivating this decision?

## Decision
> What is the change being proposed?

## Consequences
**Positive:**
- 

**Negative:**
- 
`,
  },
  {
    name: "Weekly Review",
    icon: "🗓️",
    type: "idea",
    content: `# Weekly Review — Week of ${new Date().toLocaleDateString()}

## ✅ Wins This Week


## 😤 Struggles & Blockers


## 📈 Key Metrics


## 🎯 Next Week Goals
1. 
2. 
3. 

## 💡 Ideas & Insights
`,
  },
];

type FilterType = "all" | NoteType;

function wordCount(text: string): number {
  return text.trim() ? text.trim().split(/\s+/).length : 0;
}

function readingTime(text: string): string {
  const wpm = 200;
  const mins = Math.ceil(wordCount(text) / wpm);
  return mins < 1 ? "< 1 min read" : `${mins} min read`;
}

export default function NotesPage() {
  const { notes, isLoading, createNote, updateNote, deleteNote } = useNotes();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [localContent, setLocalContent] = useState<string>("");
  const [viewMode, setViewMode] = useState<"edit" | "preview" | "split">("edit");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<FilterType>("all");
  const [filterHub, setFilterHub] = useState<string>("all");
  const [editingTitle, setEditingTitle] = useState(false);
  const [localTitle, setLocalTitle] = useState("");
  const [savedAt, setSavedAt] = useState<Date | null>(null);
  const [showTemplates, setShowTemplates] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const titleInputRef = useRef<HTMLInputElement>(null);

  const selected = notes.find((n) => n.id === selectedId) ?? notes[0];

  // Sort: pinned first, then by update time
  const sortedNotes = useMemo(() => {
    return [...notes].sort((a, b) => {
      if ((a.is_pinned ? 1 : 0) !== (b.is_pinned ? 1 : 0)) return (b.is_pinned ? 1 : 0) - (a.is_pinned ? 1 : 0);
      return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime();
    });
  }, [notes]);

  const filteredNotes = useMemo(() => {
    return sortedNotes.filter((note) => {
      const matchesSearch =
        !search ||
        note.title.toLowerCase().includes(search.toLowerCase()) ||
        note.content.toLowerCase().includes(search.toLowerCase());
      const matchesFilter = filter === "all" || note.type === filter;
      const matchesHub = filterHub === "all" || note.hub === filterHub;
      return matchesSearch && matchesFilter && matchesHub;
    });
  }, [sortedNotes, search, filter, filterHub]);

  useEffect(() => {
    if (selected) {
      setLocalContent(selected.content);
      setLocalTitle(selected.title);
      setSelectedId(selected.id);
    }
  }, [selected?.id]);

  useEffect(() => {
    if (editingTitle && titleInputRef.current) {
      titleInputRef.current.focus();
      titleInputRef.current.select();
    }
  }, [editingTitle]);

  const handleCreateNote = async () => {
    const newNote = await createNote({ title: `Note ${new Date().toLocaleDateString()}`, type: "idea", content: "" });
    if (newNote?.id) setSelectedId(newNote.id);
    setShowTemplates(false);
  };

  const handleCreateFromTemplate = async (tmpl: typeof TEMPLATES[0]) => {
    const newNote = await createNote({ title: tmpl.name, type: tmpl.type, content: tmpl.content });
    if (newNote?.id) setSelectedId(newNote.id);
    setShowTemplates(false);
  };

  const handleContentChange = (val: string) => {
    setLocalContent(val);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      if (selected) {
        updateNote({ id: selected.id, data: { content: val } });
        setSavedAt(new Date());
      }
    }, 500);
  };

  const handleTitleSave = () => {
    if (selected && localTitle.trim()) {
      updateNote({ id: selected.id, data: { title: localTitle.trim() } });
      setSavedAt(new Date());
    }
    setEditingTitle(false);
  };

  const handleTypeChange = (type: NoteType) => {
    if (selected) updateNote({ id: selected.id, data: { type } });
  };

  const handleHubChange = (hub: string) => {
    if (selected) updateNote({ id: selected.id, data: { hub: hub === "none" ? null : hub as NoteHub } });
  };

  const handlePinToggle = () => {
    if (selected) updateNote({ id: selected.id, data: { is_pinned: !selected.is_pinned } });
  };

  const handleDelete = () => {
    if (selected && confirm(`Delete "${selected.title}"?`)) {
      deleteNote(selected.id);
      setSelectedId(null);
    }
  };

  const handleExport = () => {
    if (!selected) return;
    const blob = new Blob([localContent], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${selected.title.replace(/[^a-z0-9]/gi, "-").toLowerCase()}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center text-[13px] text-muted-foreground">
        Loading notes…
      </div>
    );
  }

  return (
    <div className="flex h-full">
      {/* Sidebar */}
      <aside className="flex w-60 shrink-0 flex-col border-r border-white/[0.06]">
        {/* Header */}
        <div className="space-y-2 border-b border-white/[0.06] p-3">
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-semibold text-muted-foreground">Notes</span>
            <div className="relative flex items-center gap-1">
              <Button onClick={handleCreateNote} variant="ghost" size="icon-sm" title="New blank note">
                <Plus className="size-3.5" />
              </Button>
              <Button
                variant="ghost"
                size="icon-sm"
                title="From template"
                onClick={() => setShowTemplates(v => !v)}
                className={showTemplates ? "text-primary" : ""}
              >
                <FileText className="size-3.5" />
              </Button>

              {/* Templates dropdown */}
              <AnimatePresence>
                {showTemplates && (
                  <motion.div
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    className="absolute top-full right-0 z-50 mt-1 w-48 rounded-xl border border-white/[0.08] bg-background shadow-xl"
                  >
                    <div className="border-b border-white/[0.06] px-3 py-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                      Templates
                    </div>
                    {TEMPLATES.map(tmpl => (
                      <button
                        key={tmpl.name}
                        onClick={() => handleCreateFromTemplate(tmpl)}
                        className="flex w-full items-center gap-2 px-3 py-2 text-left text-[12px] hover:bg-white/[0.04] transition-colors"
                      >
                        <span>{tmpl.icon}</span>
                        <span>{tmpl.name}</span>
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Search */}
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-3 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search notes…"
              className="h-7 pl-7 text-[12px] border-white/[0.06] bg-white/[0.02]"
            />
          </div>

          {/* Type Filter */}
          <div className="flex gap-1">
            {(["all", "snippet", "idea", "study"] as FilterType[]).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={cn(
                  "flex-1 rounded-md py-1 text-[10px] font-medium capitalize transition-colors",
                  filter === f ? "bg-primary/15 text-primary" : "text-muted-foreground hover:text-foreground"
                )}
              >
                {f}
              </button>
            ))}
          </div>

          {/* Hub Filter */}
          <select
            value={filterHub}
            onChange={e => setFilterHub(e.target.value)}
            className="w-full rounded-lg border border-white/[0.06] bg-white/[0.02] px-2 py-1 text-[11px] focus:outline-none"
          >
            <option value="all">All hubs</option>
            <option value="Study">Study</option>
            <option value="Developer">Developer</option>
            <option value="Business">Business</option>
            <option value="Personal">Personal</option>
          </select>
        </div>

        <ScrollArea className="flex-1">
          <div className="space-y-0.5 p-2">
            {filteredNotes.map((note) => {
              const config = TYPE_CONFIG[note.type] || TYPE_CONFIG.idea;
              const Icon = config.icon;
              const isActive = selectedId === note.id || (!selectedId && selected?.id === note.id);
              return (
                <button
                  key={note.id}
                  type="button"
                  onClick={() => setSelectedId(note.id)}
                  className={cn(
                    "w-full rounded-md px-3 py-2.5 text-left transition-colors",
                    isActive
                      ? "bg-white/[0.06] text-foreground"
                      : "text-muted-foreground hover:bg-white/[0.04] hover:text-foreground"
                  )}
                >
                  <div className="flex items-center gap-2">
                    {note.is_pinned && <Pin className="size-2.5 shrink-0 text-primary" />}
                    <Icon className="size-3.5 shrink-0" />
                    <span className="truncate text-[13px] font-medium">{note.title}</span>
                  </div>
                  {note.hub && (
                    <span className={cn("mt-1 inline-flex rounded-sm px-1.5 py-0.5 text-[9px] font-medium border", HUB_CONFIG[note.hub]?.color ?? "text-muted-foreground")}>
                      {note.hub}
                    </span>
                  )}
                  <p className="mt-0.5 truncate pl-5 text-[11px] text-muted-foreground">
                    {note.content.slice(0, 40) || "Empty note…"}
                  </p>
                </button>
              );
            })}
            {filteredNotes.length === 0 && (
              <div className="p-4 text-center text-[13px] text-muted-foreground">
                {search ? "No notes match your search" : "No notes yet"}
              </div>
            )}
          </div>
        </ScrollArea>
      </aside>

      {/* Editor */}
      <div className="flex min-w-0 flex-1 flex-col">
        {selected ? (
          <>
            {/* Topbar */}
            <div className="flex items-center gap-2 border-b border-white/[0.06] px-4 py-2 flex-wrap">
              <div className="flex-1 min-w-0">
                {editingTitle ? (
                  <div className="flex items-center gap-2">
                    <Input
                      ref={titleInputRef}
                      value={localTitle}
                      onChange={(e) => setLocalTitle(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleTitleSave();
                        if (e.key === "Escape") { setLocalTitle(selected.title); setEditingTitle(false); }
                      }}
                      className="h-7 max-w-sm border-primary/30 bg-primary/5 text-[13px] font-medium"
                    />
                    <Button size="icon-sm" variant="ghost" onClick={handleTitleSave}><Check className="size-3.5 text-emerald-400" /></Button>
                    <Button size="icon-sm" variant="ghost" onClick={() => { setLocalTitle(selected.title); setEditingTitle(false); }}><X className="size-3.5" /></Button>
                  </div>
                ) : (
                  <button
                    onClick={() => setEditingTitle(true)}
                    className="group flex items-center gap-1.5 rounded-md px-1 py-0.5 transition-colors hover:bg-white/[0.04]"
                  >
                    <h2 className="text-[13px] font-semibold">{selected.title}</h2>
                    <Edit3 className="size-3 text-muted-foreground/0 transition-opacity group-hover:text-muted-foreground/70" />
                  </button>
                )}
                <p className="text-[11px] text-muted-foreground pl-1">
                  {savedAt ? `Saved ${savedAt.toLocaleTimeString()}` : `Updated ${new Date(selected.updated_at).toLocaleString()}`}
                  {" · "}{wordCount(localContent)} words
                  {" · "}{readingTime(localContent)}
                </p>
              </div>

              {/* Hub picker */}
              <select
                value={selected.hub ?? "none"}
                onChange={e => handleHubChange(e.target.value)}
                className="h-7 rounded-lg border border-white/[0.06] bg-white/[0.02] px-2 text-[11px] focus:outline-none"
              >
                <option value="none">No hub</option>
                <option value="Study">Study</option>
                <option value="Developer">Developer</option>
                <option value="Business">Business</option>
                <option value="Personal">Personal</option>
              </select>

              {/* Type picker */}
              <div className="flex items-center gap-1 rounded-lg border border-white/[0.06] bg-white/[0.02] p-1">
                {(Object.entries(TYPE_CONFIG) as [NoteType, typeof TYPE_CONFIG[NoteType]][]).map(([type, cfg]) => {
                  const Icon = cfg.icon;
                  return (
                    <button
                      key={type}
                      onClick={() => handleTypeChange(type)}
                      title={cfg.label}
                      className={cn(
                        "flex items-center gap-1.5 rounded-md px-2 py-1 text-[11px] font-medium transition-all",
                        selected.type === type ? `border ${cfg.color}` : "text-muted-foreground hover:text-foreground"
                      )}
                    >
                      <Icon className="size-3" />
                      {cfg.label}
                    </button>
                  );
                })}
              </div>

              {/* View toggle */}
              {selected.type !== "snippet" && (
                <div className="flex items-center gap-1 rounded-lg border border-white/[0.06] bg-white/[0.02] p-1">
                  {[
                    { mode: "edit" as const, icon: Edit3, label: "Edit" },
                    { mode: "split" as const, icon: Columns2, label: "Split" },
                    { mode: "preview" as const, icon: Eye, label: "Preview" },
                  ].map(({ mode, icon: Icon, label }) => (
                    <button
                      key={mode}
                      onClick={() => setViewMode(mode)}
                      className={cn(
                        "flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium transition-all",
                        viewMode === mode ? "bg-primary/15 text-primary" : "text-muted-foreground hover:text-foreground"
                      )}
                    >
                      <Icon className="size-3" />
                      {label}
                    </button>
                  ))}
                </div>
              )}

              {/* Actions */}
              <Button variant="ghost" size="icon-sm" onClick={handlePinToggle} title={selected.is_pinned ? "Unpin" : "Pin"} className="text-muted-foreground hover:text-primary">
                {selected.is_pinned ? <PinOff className="size-3.5" /> : <Pin className="size-3.5" />}
              </Button>
              <Button variant="ghost" size="icon-sm" onClick={handleExport} title="Export as .md" className="text-muted-foreground hover:text-foreground">
                <Download className="size-3.5" />
              </Button>
              <Button variant="ghost" size="icon-sm" onClick={handleDelete} className="text-muted-foreground hover:text-red-400" title="Delete note">
                <Trash2 className="size-3.5" />
              </Button>
            </div>

            {/* Content area */}
            <div className="flex flex-1 overflow-auto min-h-0">
              {selected.type === "snippet" ? (
                <CodeEditor key={selected.id} initialContent={localContent} title={selected.title} onChange={handleContentChange} />
              ) : viewMode === "split" ? (
                // Split view
                <div className="flex flex-1 min-h-0 divide-x divide-white/[0.06]">
                  <div className="flex-1 overflow-auto p-4">
                    <Textarea
                      value={localContent}
                      onChange={(e) => handleContentChange(e.target.value)}
                      className="h-full min-h-[400px] resize-none border-white/[0.06] bg-white/[0.02] font-mono text-[13px] leading-relaxed"
                      placeholder="Start writing in markdown…"
                    />
                  </div>
                  <div className="flex-1 overflow-auto px-6 py-4">
                    <div className="prose prose-invert prose-sm max-w-none prose-p:leading-relaxed prose-headings:text-foreground prose-code:bg-white/[0.08] prose-code:text-primary prose-code:rounded prose-code:px-1.5 prose-code:py-0.5 prose-code:text-[12px] prose-code:font-mono prose-code:before:content-none prose-code:after:content-none prose-a:text-primary">
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>{localContent || "*Nothing yet…*"}</ReactMarkdown>
                    </div>
                  </div>
                </div>
              ) : (
                <AnimatePresence mode="wait">
                  {viewMode === "edit" ? (
                    <motion.div key="edit" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }} className="flex-1 p-4">
                      <Textarea
                        value={localContent}
                        onChange={(e) => handleContentChange(e.target.value)}
                        className="h-full min-h-[400px] resize-none border-white/[0.06] bg-white/[0.02] font-mono text-[13px] leading-relaxed"
                        placeholder="Start writing in markdown…"
                      />
                    </motion.div>
                  ) : (
                    <motion.div key="preview" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }} className="mx-auto max-w-3xl px-6 py-6">
                      {localContent ? (
                        <div className="prose prose-invert prose-sm max-w-none prose-p:leading-relaxed prose-headings:text-foreground prose-code:bg-white/[0.08] prose-code:text-primary prose-code:rounded prose-code:px-1.5 prose-code:py-0.5 prose-code:text-[12px] prose-code:font-mono prose-code:before:content-none prose-code:after:content-none prose-a:text-primary prose-li:my-1 prose-blockquote:border-l-2 prose-blockquote:border-primary/40 prose-blockquote:text-muted-foreground">
                          <ReactMarkdown remarkPlugins={[remarkGfm]}>{localContent}</ReactMarkdown>
                        </div>
                      ) : (
                        <div className="flex items-center justify-center py-20 text-[13px] text-muted-foreground">
                          Nothing to preview yet — switch to Edit to add content
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              )}
            </div>
          </>
        ) : (
          <div className="flex flex-1 items-center justify-center text-[13px] text-muted-foreground">
            Select or create a note to start editing
          </div>
        )}
      </div>
    </div>
  );
}
