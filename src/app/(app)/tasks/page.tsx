"use client";

import { useState, useMemo } from "react";
import { LayoutGrid, List, Plus, Calendar, Flag, ChevronDown, X, Check, Trash2, Clock } from "lucide-react";
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragStartEvent,
  DragEndEvent,
  useDraggable,
  useDroppable,
} from "@dnd-kit/core";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useTasks } from "@/hooks/use-tasks";
import { Task, TaskHub, TaskStatus, SubTask } from "@/lib/api/types";
import { CreateTaskModal } from "@/components/tasks/create-task-modal";
import { motion, AnimatePresence } from "framer-motion";

const hubColors: Record<string, string> = {
  Study: "border-blue-500/20 bg-blue-500/10 text-blue-300",
  Developer: "border-purple-500/20 bg-purple-500/10 text-purple-300",
  Business: "border-amber-500/20 bg-amber-500/10 text-amber-300",
};

const priorityColors: Record<string, string> = {
  Low: "text-slate-400",
  Medium: "text-blue-400",
  High: "text-amber-400",
  Critical: "text-red-400",
};

const priorityDot: Record<string, string> = {
  Low: "bg-slate-400",
  Medium: "bg-blue-400",
  High: "bg-amber-400",
  Critical: "bg-red-400",
};

const columnTitles: TaskStatus[] = ["Backlog", "Todo", "In Progress", "Done"];

function getDueDateLabel(due: string | null | undefined): { label: string; color: string } | null {
  if (!due) return null;
  const today = new Date().toISOString().split("T")[0];
  const tomorrow = new Date(Date.now() + 86400000).toISOString().split("T")[0];
  if (due < today) return { label: "Overdue", color: "text-red-400 bg-red-500/10 border-red-500/20" };
  if (due === today) return { label: "Due today", color: "text-amber-400 bg-amber-500/10 border-amber-500/20" };
  if (due === tomorrow) return { label: "Tomorrow", color: "text-blue-400 bg-blue-500/10 border-blue-500/20" };
  return { label: due, color: "text-muted-foreground border-white/[0.08] bg-white/[0.02]" };
}

// ── Task Detail Panel ─────────────────────────────────────────────────────────

function TaskDetailPanel({ task, onClose }: { task: Task; onClose: () => void }) {
  const { updateTask, deleteTask } = useTasks();
  const [localTitle, setLocalTitle] = useState(task.title);
  const [localDesc, setLocalDesc] = useState(task.description ?? "");
  const [localDue, setLocalDue] = useState(task.due_date ?? "");
  const [localPriority, setLocalPriority] = useState<string>(task.priority);
  const [localStatus, setLocalStatus] = useState(task.status);
  const [subTasks, setSubTasks] = useState<SubTask[]>(() => {
    try { return JSON.parse(task.sub_tasks ?? "[]"); } catch { return []; }
  });
  const [newSubTask, setNewSubTask] = useState("");
  const [saved, setSaved] = useState(false);

  const save = async () => {
    await updateTask({
      id: task.id,
      data: {
        title: localTitle,
        description: localDesc,
        due_date: localDue || null,
        priority: localPriority as any,
        status: localStatus as TaskStatus,
        sub_tasks: JSON.stringify(subTasks),
      },
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const addSubTask = () => {
    if (!newSubTask.trim()) return;
    const updated = [...subTasks, { id: Date.now().toString(), title: newSubTask, done: false }];
    setSubTasks(updated);
    setNewSubTask("");
  };

  const toggleSubTask = (id: string) => {
    setSubTasks(prev => prev.map(st => st.id === id ? { ...st, done: !st.done } : st));
  };

  const removeSubTask = (id: string) => setSubTasks(prev => prev.filter(st => st.id !== id));

  const handleDelete = async () => {
    if (confirm(`Delete "${task.title}"?`)) {
      await deleteTask(task.id);
      onClose();
    }
  };

  const doneCount = subTasks.filter(st => st.done).length;

  return (
    <motion.div
      initial={{ x: "100%", opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: "100%", opacity: 0 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      className="flex h-full w-80 shrink-0 flex-col border-l border-white/[0.06] bg-background/50"
    >
      {/* Panel header */}
      <div className="flex items-center justify-between border-b border-white/[0.06] px-4 py-3">
        <span className="text-[12px] font-semibold text-muted-foreground uppercase tracking-wider">Task Details</span>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon-sm" onClick={handleDelete} className="text-muted-foreground hover:text-red-400">
            <Trash2 className="size-3.5" />
          </Button>
          <Button variant="ghost" size="icon-sm" onClick={onClose} className="text-muted-foreground hover:text-foreground">
            <X className="size-3.5" />
          </Button>
        </div>
      </div>

      <div className="flex-1 overflow-auto space-y-4 p-4">
        {/* Title */}
        <input
          value={localTitle}
          onChange={e => setLocalTitle(e.target.value)}
          className="w-full bg-transparent text-[14px] font-semibold focus:outline-none resize-none leading-snug"
          placeholder="Task title…"
        />

        {/* Status + Priority */}
        <div className="flex gap-2">
          <select
            value={localStatus}
            onChange={e => setLocalStatus(e.target.value as TaskStatus)}
            className="flex-1 rounded-lg border border-white/[0.08] bg-white/[0.02] px-2 py-1.5 text-[12px] focus:outline-none"
          >
            {columnTitles.map(s => <option key={s} value={s} className="bg-background">{s}</option>)}
          </select>
          <select
            value={localPriority}
            onChange={e => setLocalPriority(e.target.value)}
            className="flex-1 rounded-lg border border-white/[0.08] bg-white/[0.02] px-2 py-1.5 text-[12px] focus:outline-none"
          >
            {["Low", "Medium", "High", "Critical"].map(p => <option key={p} value={p} className="bg-background">{p}</option>)}
          </select>
        </div>

        {/* Due date */}
        <div className="space-y-1">
          <label className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <Calendar className="size-3" /> Due date
          </label>
          <input
            type="date"
            value={localDue}
            onChange={e => setLocalDue(e.target.value)}
            className="w-full rounded-lg border border-white/[0.08] bg-white/[0.02] px-3 py-1.5 text-[12px] focus:outline-none"
          />
        </div>

        {/* Description */}
        <div className="space-y-1">
          <label className="text-[11px] text-muted-foreground">Description</label>
          <textarea
            value={localDesc}
            onChange={e => setLocalDesc(e.target.value)}
            rows={4}
            placeholder="Add a description…"
            className="w-full resize-none rounded-lg border border-white/[0.08] bg-white/[0.02] px-3 py-2 text-[12px] leading-relaxed focus:outline-none"
          />
        </div>

        {/* Sub-tasks */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-[11px] text-muted-foreground">Sub-tasks</label>
            {subTasks.length > 0 && (
              <span className="text-[10px] text-muted-foreground">{doneCount}/{subTasks.length}</span>
            )}
          </div>
          {subTasks.length > 0 && (
            <div className="h-1 w-full rounded-full bg-white/[0.06]">
              <div
                className="h-full rounded-full bg-emerald-400 transition-all"
                style={{ width: `${(doneCount / subTasks.length) * 100}%` }}
              />
            </div>
          )}
          <div className="space-y-1">
            {subTasks.map(st => (
              <div key={st.id} className="group flex items-center gap-2">
                <button
                  onClick={() => toggleSubTask(st.id)}
                  className={cn(
                    "flex size-4 shrink-0 items-center justify-center rounded border transition-all",
                    st.done ? "border-emerald-400 bg-emerald-400/20 text-emerald-400" : "border-white/20"
                  )}
                >
                  {st.done && <Check className="size-2.5" />}
                </button>
                <span className={cn("flex-1 text-[12px]", st.done && "line-through text-muted-foreground")}>{st.title}</span>
                <button onClick={() => removeSubTask(st.id)} className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-red-400 transition-all">
                  <X className="size-3" />
                </button>
              </div>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              value={newSubTask}
              onChange={e => setNewSubTask(e.target.value)}
              onKeyDown={e => e.key === "Enter" && addSubTask()}
              placeholder="Add sub-task…"
              className="flex-1 rounded-lg border border-white/[0.08] bg-white/[0.02] px-2 py-1 text-[12px] focus:outline-none"
            />
            <button onClick={addSubTask} className="rounded-lg border border-white/[0.08] px-2 py-1 text-[11px] text-muted-foreground hover:text-foreground">
              <Plus className="size-3" />
            </button>
          </div>
        </div>

        {/* Meta */}
        <div className="rounded-lg border border-white/[0.06] bg-white/[0.02] p-3 space-y-1.5">
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-muted-foreground">Hub</span>
            <Badge className={cn("text-[10px] border", hubColors[task.hub])}>{task.hub}</Badge>
          </div>
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-muted-foreground">Priority</span>
            <span className={cn("font-medium", priorityColors[localPriority])}>{localPriority}</span>
          </div>
        </div>
      </div>

      {/* Save */}
      <div className="border-t border-white/[0.06] p-3">
        <Button onClick={save} className="w-full h-8 text-[12px] gap-1.5" size="sm" variant={saved ? "outline" : "default"}>
          {saved ? <><Check className="size-3" /> Saved!</> : "Save Changes"}
        </Button>
      </div>
    </motion.div>
  );
}

// ── Draggable Card ────────────────────────────────────────────────────────────

function DraggableTaskCard({ task, onClick }: { task: Task; onClick: (t: Task) => void }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({ id: task.id, data: task });
  const style = transform ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` } : undefined;
  const dueInfo = getDueDateLabel(task.due_date);
  const subTasks: SubTask[] = (() => { try { return JSON.parse(task.sub_tasks ?? "[]"); } catch { return []; } })();
  const doneSubTasks = subTasks.filter(s => s.done).length;

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      onClick={e => { e.stopPropagation(); onClick(task); }}
      className={cn(
        "cursor-pointer rounded-lg border border-white/[0.06] bg-white/[0.02] p-3 transition-colors hover:border-white/[0.12] hover:bg-white/[0.04]",
        isDragging && "opacity-50"
      )}
    >
      <p className="text-[13px] leading-snug break-words overflow-hidden">{task.title}</p>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <Badge variant="outline" className={cn("border text-[10px] font-normal shrink-0", hubColors[task.hub])}>
          {task.hub}
        </Badge>
        <div className={cn("flex items-center gap-1 text-[10px] shrink-0", priorityColors[task.priority])}>
          <div className={cn("size-1.5 rounded-full", priorityDot[task.priority])} />
          {task.priority}
        </div>
      </div>
      {dueInfo && (
        <div className={cn("mt-2 inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[10px]", dueInfo.color)}>
          <Clock className="size-2.5" />
          {dueInfo.label}
        </div>
      )}
      {subTasks.length > 0 && (
        <div className="mt-2 space-y-1">
          <div className="h-1 w-full rounded-full bg-white/[0.06]">
            <div className="h-full rounded-full bg-emerald-400 transition-all" style={{ width: `${(doneSubTasks / subTasks.length) * 100}%` }} />
          </div>
          <span className="text-[10px] text-muted-foreground">{doneSubTasks}/{subTasks.length} sub-tasks</span>
        </div>
      )}
    </div>
  );
}

// ── Droppable Column ──────────────────────────────────────────────────────────

function DroppableColumn({ id, title, tasks, onTaskClick }: { id: TaskStatus; title: string; tasks: Task[]; onTaskClick: (t: Task) => void }) {
  const { isOver, setNodeRef } = useDroppable({ id });
  const done = tasks.filter(t => t.status === "Done").length;

  return (
    <div className="flex w-[280px] sm:flex-1 sm:min-w-[250px] shrink-0 flex-col h-full max-h-full bg-white/[0.01] rounded-xl border border-white/[0.04] overflow-hidden">
      <div className="flex items-center justify-between px-3 pt-3 pb-2 shrink-0">
        <h3 className="text-[12px] font-semibold text-muted-foreground">{title}</h3>
        <span className="rounded-md bg-white/[0.06] px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">{tasks.length}</span>
      </div>
      {id === "Done" && tasks.length > 0 && (
        <div className="mx-3 mb-2 h-1 rounded-full bg-emerald-500/20">
          <div className="h-full rounded-full bg-emerald-400" style={{ width: "100%" }} />
        </div>
      )}
      <div
        ref={setNodeRef}
        className={cn("flex flex-1 flex-col gap-2 p-2 overflow-y-auto min-h-[100px] transition-colors", isOver && "bg-white/[0.03]")}
      >
        {tasks.map(task => (
          <DraggableTaskCard key={task.id} task={task} onClick={onTaskClick} />
        ))}
      </div>
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────

export default function TasksPage() {
  const [view, setView] = useState<"kanban" | "list">("kanban");
  const { tasks, isLoading, updateTask } = useTasks();
  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [isCreatingTask, setIsCreatingTask] = useState(false);
  const [filterHub, setFilterHub] = useState<string>("all");
  const [filterPriority, setFilterPriority] = useState<string>("all");

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor)
  );

  const filteredTasks = useMemo(() => tasks.filter(t => {
    if (filterHub !== "all" && t.hub !== filterHub) return false;
    if (filterPriority !== "all" && t.priority !== filterPriority) return false;
    return true;
  }), [tasks, filterHub, filterPriority]);

  const handleDragStart = (event: DragStartEvent) => setActiveTask(event.active.data.current as Task);

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveTask(null);
    if (over && active.id !== over.id) {
      const task = active.data.current as Task;
      const newStatus = over.id as TaskStatus;
      if (task.status !== newStatus) updateTask({ id: task.id, data: { status: newStatus } });
    }
  };

  const handleTaskClick = (task: Task) => {
    setSelectedTask(prev => prev?.id === task.id ? null : task);
  };

  // Keep selected task in sync with updates
  const syncedSelectedTask = selectedTask ? tasks.find(t => t.id === selectedTask.id) ?? null : null;

  if (isLoading) return <div className="flex h-full items-center justify-center text-[13px] text-muted-foreground">Loading tasks…</div>;

  return (
    <div className="flex h-full flex-col">
      {/* Toolbar */}
      <div className="flex items-center gap-2 border-b border-white/[0.06] px-4 py-2">
        <div className="flex items-center gap-1">
          <Button variant={view === "kanban" ? "secondary" : "ghost"} size="sm" className="h-7 gap-1.5 text-[12px]" onClick={() => setView("kanban")}>
            <LayoutGrid className="size-3.5" /> Board
          </Button>
          <Button variant={view === "list" ? "secondary" : "ghost"} size="sm" className="h-7 gap-1.5 text-[12px]" onClick={() => setView("list")}>
            <List className="size-3.5" /> List
          </Button>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-1.5 ml-2">
          <select
            value={filterHub}
            onChange={e => setFilterHub(e.target.value)}
            className="h-7 rounded-lg border border-white/[0.08] bg-white/[0.02] px-2 text-[12px] focus:outline-none"
          >
            <option value="all">All hubs</option>
            <option value="Study">Study</option>
            <option value="Developer">Developer</option>
            <option value="Business">Business</option>
          </select>
          <select
            value={filterPriority}
            onChange={e => setFilterPriority(e.target.value)}
            className="h-7 rounded-lg border border-white/[0.08] bg-white/[0.02] px-2 text-[12px] focus:outline-none"
          >
            <option value="all">All priorities</option>
            <option value="Critical">Critical</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
        </div>

        {/* Active filter chips */}
        {filterHub !== "all" && (
          <button onClick={() => setFilterHub("all")} className="flex items-center gap-1 rounded-full border border-blue-500/20 bg-blue-500/10 px-2 py-0.5 text-[11px] text-blue-300">
            {filterHub} <X className="size-2.5" />
          </button>
        )}
        {filterPriority !== "all" && (
          <button onClick={() => setFilterPriority("all")} className="flex items-center gap-1 rounded-full border border-amber-500/20 bg-amber-500/10 px-2 py-0.5 text-[11px] text-amber-300">
            {filterPriority} <X className="size-2.5" />
          </button>
        )}

        <div className="flex-1" />

        <span className="text-[11px] text-muted-foreground">{filteredTasks.length} tasks</span>
        <Button onClick={() => setIsCreatingTask(true)} size="sm" className="h-7 gap-1.5 text-[12px]">
          <Plus className="size-3.5" /> New task
        </Button>
      </div>

      {/* Main layout */}
      <div className="flex flex-1 min-h-0">
        {/* Content */}
        <div className="flex-1 min-w-0">
          {view === "kanban" ? (
            <div className="flex flex-1 min-h-0 overflow-hidden h-full">
              <DndContext sensors={sensors} collisionDetection={closestCorners} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
                <div className="flex flex-1 gap-3 overflow-x-auto p-4 h-full items-start">
                  {columnTitles.map(title => (
                    <DroppableColumn
                      key={title}
                      id={title}
                      title={title}
                      tasks={filteredTasks.filter(t => t.status === title)}
                      onTaskClick={handleTaskClick}
                    />
                  ))}
                </div>
                <DragOverlay>
                  {activeTask ? (
                    <div className="cursor-grabbing rounded-lg border border-white/[0.1] bg-white/[0.04] p-3 shadow-2xl">
                      <p className="text-[13px]">{activeTask.title}</p>
                    </div>
                  ) : null}
                </DragOverlay>
              </DndContext>
            </div>
          ) : (
            <div className="flex-1 overflow-auto p-4">
              <div className="divide-y divide-white/[0.06] rounded-xl border border-white/[0.06] bg-white/[0.02]">
                {filteredTasks.map(task => {
                  const dueInfo = getDueDateLabel(task.due_date);
                  return (
                    <div
                      key={task.id}
                      onClick={() => handleTaskClick(task)}
                      className={cn(
                        "flex items-center gap-4 px-4 py-3 cursor-pointer transition-colors",
                        syncedSelectedTask?.id === task.id ? "bg-white/[0.05]" : "hover:bg-white/[0.03]"
                      )}
                    >
                      <div className={cn("size-1.5 shrink-0 rounded-full", priorityDot[task.priority])} />
                      <span className="flex-1 truncate text-[13px]">{task.title}</span>
                      {dueInfo && <span className={cn("text-[10px] shrink-0", dueInfo.color.split(" ")[0])}>{dueInfo.label}</span>}
                      <Badge variant="outline" className={cn("border text-[10px] font-normal shrink-0", hubColors[task.hub])}>{task.hub}</Badge>
                      <span className="text-[11px] text-muted-foreground shrink-0">{task.status}</span>
                    </div>
                  );
                })}
                {filteredTasks.length === 0 && (
                  <div className="py-8 text-center text-[13px] text-muted-foreground">No tasks match your filters</div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Detail Panel */}
        <AnimatePresence>
          {syncedSelectedTask && (
            <TaskDetailPanel
              key={syncedSelectedTask.id}
              task={syncedSelectedTask}
              onClose={() => setSelectedTask(null)}
            />
          )}
        </AnimatePresence>
      </div>

      <CreateTaskModal
        open={!!editingTask || isCreatingTask}
        onClose={() => { setEditingTask(null); setIsCreatingTask(false); }}
        initialTask={editingTask}
      />
    </div>
  );
}
