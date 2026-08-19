"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Loader2, Plus, Edit2, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useTasks } from "@/hooks/use-tasks";
import { Task, TaskHub, TaskPriority, TaskStatus } from "@/lib/api/types";
import { cn } from "@/lib/utils";

const HUBS: TaskHub[] = ["Study", "Developer", "Business"];
const PRIORITIES: TaskPriority[] = ["Low", "Medium", "High", "Critical"];
const STATUSES: TaskStatus[] = ["Backlog", "Todo", "In Progress", "Done"];

export interface TaskModalProps {
  open: boolean;
  onClose: () => void;
  defaultHub?: TaskHub;
  initialTask?: Task | null;
}

export function CreateTaskModal({ open, onClose, defaultHub = "Developer", initialTask }: TaskModalProps) {
  const { createTask, updateTask, deleteTask } = useTasks();
  const [title, setTitle] = useState("");
  const [hub, setHub] = useState<TaskHub>(defaultHub);
  const [priority, setPriority] = useState<TaskPriority>("Medium");
  const [status, setStatus] = useState<TaskStatus>("Backlog");
  const [dueDate, setDueDate] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) {
      if (initialTask) {
        setTitle(initialTask.title);
        setHub(initialTask.hub);
        setPriority(initialTask.priority);
        setStatus(initialTask.status);
        setDueDate(initialTask.due_date ?? "");
        setDescription(initialTask.description ?? "");
      } else {
        setTitle("");
        setHub(defaultHub);
        setPriority("Medium");
        setStatus("Backlog");
        setDueDate("");
        setDescription("");
      }
    }
  }, [open, initialTask, defaultHub]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setLoading(true);
    try {
      if (initialTask) {
        await updateTask({ id: initialTask.id, data: { title: title.trim(), hub, priority, status, due_date: dueDate || null, description } });
      } else {
        await createTask({ title: title.trim(), hub, priority, status, due_date: dueDate || undefined, description });
      }
      onClose();
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!initialTask) return;
    if (!confirm("Are you sure you want to delete this task?")) return;
    setLoading(true);
    try {
      await deleteTask(initialTask.id);
      onClose();
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[400] bg-black/60 backdrop-blur-sm"
            onClick={onClose}
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -8 }}
            transition={{ type: "spring", bounce: 0.1, duration: 0.3 }}
            className="fixed left-1/2 top-1/2 z-[500] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-xl border border-white/[0.08] bg-[#1C1C1E] p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2">
                <div className="flex size-7 items-center justify-center rounded-md bg-primary/15 ring-1 ring-primary/25">
                  {initialTask ? <Edit2 className="size-3.5 text-primary" /> : <Plus className="size-3.5 text-primary" />}
                </div>
                <h2 className="text-[14px] font-semibold text-white/90">
                  {initialTask ? "Edit Task" : "New Task"}
                </h2>
              </div>
              <Button variant="ghost" size="icon-sm" onClick={onClose} className="text-white/70 hover:text-white">
                <X className="size-4" />
              </Button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Title */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-medium text-white/50 uppercase tracking-wider">
                  Title
                </label>
                <Input
                  autoFocus
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="What needs to be done?"
                  className="h-9 border-white/[0.06] bg-black/20 text-[13px] text-white/90"
                />
              </div>

              {/* Hub */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-medium text-white/50 uppercase tracking-wider">
                  Hub
                </label>
                <div className="flex gap-2">
                  {HUBS.map((h) => (
                    <button
                      key={h}
                      type="button"
                      onClick={() => setHub(h)}
                      className={cn(
                        "flex-1 rounded-lg border py-2 text-[12px] font-medium transition-all",
                        hub === h
                          ? "border-primary/40 bg-primary/20 text-primary"
                          : "border-white/[0.06] bg-black/20 text-white/50 hover:border-white/[0.1] hover:text-white/90"
                      )}
                    >
                      {h}
                    </button>
                  ))}
                </div>
              </div>

              {/* Priority & Status */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-[11px] font-medium text-white/50 uppercase tracking-wider">
                    Priority
                  </label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as TaskPriority)}
                    className="w-full rounded-lg border border-white/[0.06] bg-black/20 px-3 py-2 text-[13px] text-white/90 focus:outline-none focus:ring-1 focus:ring-primary/20"
                  >
                    {PRIORITIES.map((p) => (
                      <option key={p} value={p} className="bg-[#1C1C1E]">{p}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[11px] font-medium text-white/50 uppercase tracking-wider">
                    Status
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as TaskStatus)}
                    className="w-full rounded-lg border border-white/[0.06] bg-black/20 px-3 py-2 text-[13px] text-white/90 focus:outline-none focus:ring-1 focus:ring-primary/20"
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s} className="bg-[#1C1C1E]">{s}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Due date + Description */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-[11px] font-medium text-white/50 uppercase tracking-wider">Due Date</label>
                  <input
                    type="date"
                    value={dueDate}
                    onChange={e => setDueDate(e.target.value)}
                    className="w-full rounded-lg border border-white/[0.06] bg-black/20 px-3 py-2 text-[13px] text-white/90 focus:outline-none focus:ring-1 focus:ring-primary/20"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[11px] font-medium text-white/50 uppercase tracking-wider">Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as TaskStatus)}
                    className="w-full rounded-lg border border-white/[0.06] bg-black/20 px-3 py-2 text-[13px] text-white/90 focus:outline-none focus:ring-1 focus:ring-primary/20"
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s} className="bg-[#1C1C1E]">{s}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Description */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-medium text-white/50 uppercase tracking-wider">Description</label>
                <textarea
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  placeholder="Optional description…"
                  rows={2}
                  className="w-full resize-none rounded-lg border border-white/[0.06] bg-black/20 px-3 py-2 text-[13px] text-white/90 leading-relaxed focus:outline-none focus:ring-1 focus:ring-primary/20"
                />
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2 pt-2">
                {initialTask && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="text-red-400 hover:text-red-300 hover:bg-red-500/10 shrink-0 border border-white/5"
                    onClick={handleDelete}
                    disabled={loading}
                    title="Delete task"
                  >
                    <Trash2 className="size-4" />
                  </Button>
                )}
                <Button
                  type="button"
                  variant="outline"
                  className="flex-1 border-white/[0.06] bg-black/20 text-white/80 text-[13px] hover:bg-white/5 hover:text-white"
                  onClick={onClose}
                  disabled={loading}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="flex-1 text-[13px]"
                  disabled={!title.trim() || loading}
                >
                  {loading ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : initialTask ? (
                    "Save Changes"
                  ) : (
                    "Create Task"
                  )}
                </Button>
              </div>
            </form>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
