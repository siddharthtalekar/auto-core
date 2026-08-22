"use client";

import { useEffect, useState, useMemo } from "react";
import { Search, FileText, CheckSquare } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Input } from "@/components/ui/input";
import { useWindowManager } from "@/hooks/use-window-manager";
import { APP_REGISTRY } from "@/components/os/app-registry";
import { useTasks } from "@/hooks/use-tasks";
import { useNotes } from "@/hooks/use-notes";
import { useChat } from "@/hooks/use-chat";
import { Sparkles, Loader2 } from "lucide-react";

export function Spotlight() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const { openApp } = useWindowManager();
  
  const { tasks } = useTasks();
  const { notes } = useNotes();
  const { messages, isStreaming, sendMessage, clearMessages } = useChat();

  const isAskingAi = messages.length > 0;

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Cmd+Space or Ctrl+K
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === " " && (e.metaKey || e.ctrlKey))) {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
      if (e.key === "Escape" && open) {
        setOpen(false);
        clearMessages();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open]);

  const apps = Object.values(APP_REGISTRY);
  
  const filteredApps = useMemo(() => {
    if (!query) return [];
    return apps.filter(app => app.title.toLowerCase().includes(query.toLowerCase()));
  }, [query, apps]);

  const filteredTasks = useMemo(() => {
    if (!query) return [];
    return tasks.filter(task => task.title.toLowerCase().includes(query.toLowerCase()));
  }, [query, tasks]);

  const filteredNotes = useMemo(() => {
    if (!query) return [];
    return notes.filter(note => note.title.toLowerCase().includes(query.toLowerCase()) || note.content.toLowerCase().includes(query.toLowerCase()));
  }, [query, notes]);

  const handleOpenApp = (appId: string) => {
    openApp(appId);
    setOpen(false);
    setQuery("");
  };

  const handleOpenTask = (taskId: string) => {
    openApp("tasks");
    // Eventually we could dispatch an event to select the specific task
    setOpen(false);
    setQuery("");
  };

  const handleOpenNote = (noteId: string) => {
    openApp("notes");
    // Eventually we could dispatch an event to open the specific note
    setOpen(false);
    setQuery("");
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center pointer-events-auto">
          {/* Backdrop blur */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/40 backdrop-blur-md"
            onClick={() => setOpen(false)}
          />

          {/* Search bar */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -20 }}
            transition={{ type: "spring", bounce: 0, duration: 0.2 }}
            className="relative w-full max-w-2xl overflow-hidden rounded-2xl border border-white/[0.12] bg-[#0A0512]/90 shadow-[0_0_100px_rgba(0,0,0,0.8)] backdrop-blur-3xl"
          >
            <div className="flex items-center px-6 py-4">
              <Search className="size-6 text-white/50 mr-4" />
              <Input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Spotlight Search"
                className="flex-1 border-0 bg-transparent text-3xl font-light text-white outline-none ring-0 placeholder:text-white/20 focus-visible:ring-0"
              />
            </div>

            {query && (
              <div className="border-t border-white/[0.08] p-4 max-h-[60vh] overflow-y-auto">
                
                {filteredApps.length > 0 && (
                  <div className="mb-4">
                    <div className="text-[11px] font-semibold tracking-wider text-white/40 uppercase mb-2 px-2">Applications</div>
                    <div className="space-y-1">
                      {filteredApps.map(app => (
                        <button
                          key={app.id}
                          onClick={() => handleOpenApp(app.id)}
                          className="w-full flex items-center gap-4 rounded-xl px-4 py-3 hover:bg-white/[0.08] transition-colors focus:bg-white/[0.08] outline-none"
                        >
                          <div className="flex size-10 items-center justify-center rounded-lg bg-white/[0.05] border border-white/10">
                            <app.icon className="size-5 text-white/80" />
                          </div>
                          <span className="text-lg text-white/90">{app.title}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {filteredTasks.length > 0 && (
                  <div className="mb-4">
                    <div className="text-[11px] font-semibold tracking-wider text-white/40 uppercase mb-2 px-2">Tasks</div>
                    <div className="space-y-1">
                      {filteredTasks.map(task => (
                        <button
                          key={task.id}
                          onClick={() => handleOpenTask(task.id)}
                          className="w-full flex items-center gap-4 rounded-xl px-4 py-2 hover:bg-white/[0.08] transition-colors focus:bg-white/[0.08] outline-none"
                        >
                          <div className="flex size-8 items-center justify-center rounded-lg bg-blue-500/10 border border-blue-500/20">
                            <CheckSquare className="size-4 text-blue-400" />
                          </div>
                          <div className="flex flex-col items-start">
                            <span className="text-[14px] text-white/90">{task.title}</span>
                            <span className="text-[11px] text-white/50">{task.hub} • {task.status}</span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {filteredNotes.length > 0 && (
                  <div className="mb-4">
                    <div className="text-[11px] font-semibold tracking-wider text-white/40 uppercase mb-2 px-2">Notes</div>
                    <div className="space-y-1">
                      {filteredNotes.map(note => (
                        <button
                          key={note.id}
                          onClick={() => handleOpenNote(note.id)}
                          className="w-full flex items-center gap-4 rounded-xl px-4 py-2 hover:bg-white/[0.08] transition-colors focus:bg-white/[0.08] outline-none"
                        >
                          <div className="flex size-8 items-center justify-center rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                            <FileText className="size-4 text-emerald-400" />
                          </div>
                          <div className="flex flex-col items-start text-left">
                            <span className="text-[14px] text-white/90">{note.title}</span>
                            <span className="text-[11px] text-white/50 truncate w-[400px]">{note.content.substring(0, 80)}...</span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {filteredApps.length === 0 && filteredTasks.length === 0 && filteredNotes.length === 0 && !isAskingAi && (
                  <button 
                    onClick={() => sendMessage(query)}
                    className="w-full flex items-center gap-4 rounded-xl px-4 py-6 hover:bg-white/[0.08] transition-colors focus:bg-white/[0.08] outline-none border border-white/10 border-dashed"
                  >
                    <div className="flex size-10 items-center justify-center rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                      <Sparkles className="size-5 text-emerald-400" />
                    </div>
                    <div className="flex flex-col items-start text-left">
                      <span className="text-lg text-white/90">Ask AI to "{query}"</span>
                      <span className="text-[13px] text-white/50">Execute command, schedule task, or answer question</span>
                    </div>
                  </button>
                )}

                {isAskingAi && (
                  <div className="p-4 space-y-4">
                    {messages.map((m, i) => (
                      <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`px-4 py-3 rounded-2xl max-w-[85%] text-[14px] leading-relaxed ${
                          m.role === 'user' 
                            ? 'bg-blue-500/20 text-blue-100 border border-blue-500/30' 
                            : 'bg-white/5 text-white/90 border border-white/10'
                        }`}>
                          {m.content}
                          {m.isStreaming && <span className="inline-block w-1.5 h-3 ml-1 bg-white/50 animate-pulse" />}
                        </div>
                      </div>
                    ))}
                    {isStreaming && messages[messages.length - 1]?.role === "user" && (
                      <div className="flex justify-start">
                        <div className="px-4 py-3 rounded-2xl bg-white/5 text-white/50 border border-white/10 flex items-center gap-2">
                          <Loader2 className="size-4 animate-spin" /> Thinking...
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
