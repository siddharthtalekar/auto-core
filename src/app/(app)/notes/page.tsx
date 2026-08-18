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
import { NoteType } from "@/lib/api/types";
import { CodeEditor } from "@/components/notes/code-editor";

const TYPE_CONFIG: Record<NoteType, { icon: React.ElementType; label: string; color: string }> = {
  snippet: { icon: FileCode, label: "Snippet", color: "text-purple-400 bg-purple-500/10 border-purple-500/20" },
  idea: { icon: Lightbulb, label: "Idea", color: "text-amber-400 bg-amber-500/10 border-amber-500/20" },
  study: { icon: BookOpen, label: "Study", color: "text-blue-400 bg-blue-500/10 border-blue-500/20" },
};

type FilterType = "all" | NoteType;

function wordCount(text: string): number {
  return text.trim() ? text.trim().split(/\s+/).length : 0;
}

export default function NotesPage() {
  const { notes, isLoading, createNote, updateNote, deleteNote } = useNotes();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [localContent, setLocalContent] = useState<string>("");
  const [viewMode, setViewMode] = useState<"edit" | "preview">("edit");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<FilterType>("all");
  const [editingTitle, setEditingTitle] = useState(false);
  const [localTitle, setLocalTitle] = useState("");
  const [savedAt, setSavedAt] = useState<Date | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const titleInputRef = useRef<HTMLInputElement>(null);

  const selected = notes.find((n) => n.id === selectedId) ?? notes[0];

  const filteredNotes = useMemo(() => {
    return notes.filter((note) => {
      const matchesSearch =
        !search ||
        note.title.toLowerCase().includes(search.toLowerCase()) ||
        note.content.toLowerCase().includes(search.toLowerCase());
      const matchesFilter = filter === "all" || note.type === filter;
      return matchesSearch && matchesFilter;
    });
  }, [notes, search, filter]);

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
    if (newNote && newNote.id) {
      setSelectedId(newNote.id);
    }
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
    if (selected) {
      updateNote({ id: selected.id, data: { type } });
    }
  };

  const handleDelete = () => {
    if (selected && confirm(`Delete "${selected.title}"?`)) {
      deleteNote(selected.id);
      setSelectedId(null);
    }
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
      <aside className="flex w-64 shrink-0 flex-col border-r border-white/[0.06]">
        {/* Header */}
        <div className="space-y-2 border-b border-white/[0.06] p-3">
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-medium text-muted-foreground">Notes</span>
            <Button onClick={handleCreateNote} variant="ghost" size="icon-sm">
              <Plus className="size-3.5" />
            </Button>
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

          {/* Filter tabs */}
          <div className="flex gap-1">
            {(["all", "snippet", "idea", "study"] as FilterType[]).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={cn(
                  "flex-1 rounded-md py-1 text-[10px] font-medium capitalize transition-colors",
                  filter === f
                    ? "bg-primary/15 text-primary"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {f}
              </button>
            ))}
          </div>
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
                    <Icon className="size-3.5 shrink-0" />
                    <span className="truncate text-[13px] font-medium">{note.title}</span>
                  </div>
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
            <div className="flex items-center gap-3 border-b border-white/[0.06] px-6 py-3">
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
                    <Button size="icon-sm" variant="ghost" onClick={handleTitleSave}>
                      <Check className="size-3.5 text-emerald-400" />
                    </Button>
                    <Button size="icon-sm" variant="ghost" onClick={() => { setLocalTitle(selected.title); setEditingTitle(false); }}>
                      <X className="size-3.5" />
                    </Button>
                  </div>
                ) : (
                  <button
                    onClick={() => setEditingTitle(true)}
                    className="group flex items-center gap-1.5 rounded-md px-1 py-0.5 transition-colors hover:bg-white/[0.04]"
                    title="Click to rename"
                  >
                    <h2 className="text-[13px] font-medium">{selected.title}</h2>
                    <Edit3 className="size-3 text-muted-foreground/0 transition-opacity group-hover:text-muted-foreground/70" />
                  </button>
                )}

                <p className="text-[11px] text-muted-foreground">
                  {savedAt
                    ? `Saved at ${savedAt.toLocaleTimeString()}`
                    : `Updated ${new Date(selected.updated_at).toLocaleString()}`}
                  {" · "}{wordCount(localContent)} words
                </p>
              </div>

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
                        "flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-medium transition-all",
                        selected.type === type
                          ? `border ${cfg.color}`
                          : "text-muted-foreground hover:text-foreground"
                      )}
                    >
                      <Icon className="size-3" />
                      {cfg.label}
                    </button>
                  );
                })}
              </div>

              {/* Edit / Preview toggle */}
              {selected.type !== "snippet" && (
                <div className="flex items-center gap-1 rounded-lg border border-white/[0.06] bg-white/[0.02] p-1">
                  <button
                  onClick={() => setViewMode("edit")}
                  className={cn(
                    "flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-medium transition-all",
                    viewMode === "edit"
                      ? "bg-primary/15 text-primary"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <Edit3 className="size-3" />
                  Edit
                </button>
                <button
                  onClick={() => setViewMode("preview")}
                  className={cn(
                    "flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-medium transition-all",
                    viewMode === "preview"
                      ? "bg-primary/15 text-primary"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <Eye className="size-3" />
                  Preview
                </button>
              </div>
              )}

              {/* Delete */}
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={handleDelete}
                className="text-muted-foreground hover:text-red-400"
                title="Delete note"
              >
                <Trash2 className="size-3.5" />
              </Button>
            </div>

            {/* Content area */}
            <div className="flex-1 overflow-auto">
              {selected.type === "snippet" ? (
                <CodeEditor
                  key={selected.id}
                  initialContent={localContent}
                  title={selected.title}
                  onChange={handleContentChange}
                />
              ) : (
                <AnimatePresence mode="wait">
                  {viewMode === "edit" ? (
                  <motion.div
                    key="edit"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.15 }}
                    className="h-full p-6"
                  >
                    <Textarea
                      value={localContent}
                      onChange={(e) => handleContentChange(e.target.value)}
                      className="h-full min-h-[400px] resize-none border-white/[0.06] bg-white/[0.02] font-mono text-[13px] leading-relaxed"
                      placeholder="Start writing in markdown…"
                    />
                  </motion.div>
                ) : (
                  <motion.div
                    key="preview"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.15 }}
                    className="mx-auto max-w-3xl px-6 py-6"
                  >
                    {localContent ? (
                      <div className="prose prose-invert prose-sm max-w-none
                        prose-p:leading-relaxed prose-p:my-3
                        prose-headings:text-foreground prose-headings:font-semibold prose-h1:text-xl prose-h2:text-lg prose-h3:text-base
                        prose-code:bg-white/[0.08] prose-code:text-primary prose-code:rounded prose-code:px-1.5 prose-code:py-0.5 prose-code:text-[12px] prose-code:font-mono prose-code:before:content-none prose-code:after:content-none
                        prose-pre:bg-white/[0.05] prose-pre:border prose-pre:border-white/[0.08] prose-pre:rounded-lg prose-pre:p-4
                        prose-a:text-primary prose-a:no-underline hover:prose-a:underline
                        prose-li:my-1 prose-ul:my-3 prose-ol:my-3
                        prose-blockquote:border-l-2 prose-blockquote:border-primary/40 prose-blockquote:text-muted-foreground prose-blockquote:italic
                        prose-strong:text-foreground prose-strong:font-semibold
                        prose-table:text-[13px] prose-th:text-foreground prose-th:font-semibold prose-td:border-white/[0.06] prose-th:border-white/[0.06]
                        prose-hr:border-white/[0.08]
                      ">
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>
                          {localContent}
                        </ReactMarkdown>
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
