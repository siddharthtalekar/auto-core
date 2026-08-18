"use client";

import { useState } from "react";
import { LayoutGrid, List, Plus } from "lucide-react";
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
import { Task, TaskHub, TaskStatus } from "@/lib/api/types";
import { CreateTaskModal } from "@/components/tasks/create-task-modal";

const hubColors: Record<string, string> = {
  Study: "border-blue-500/20 bg-blue-500/10 text-blue-300",
  Developer: "border-purple-500/20 bg-purple-500/10 text-purple-300",
  Business: "border-amber-500/20 bg-amber-500/10 text-amber-300",
};

const columnTitles: TaskStatus[] = ["Backlog", "Todo", "In Progress", "Done"];

function DraggableTaskCard({ task, onClick }: { task: Task; onClick: (t: Task) => void }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({
      id: task.id,
      data: task,
    });

  const style = transform
    ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
      }
    : undefined;

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      onPointerDown={(e) => {
        // Allow the drag to start, but also we might want to track clicks
        // A full click is handled by a standard onClick (dnd-kit usually absorbs it though)
      }}
      onClick={(e) => {
        // Stop propagation just in case
        e.stopPropagation();
        onClick(task);
      }}
      className={cn(
        "cursor-pointer rounded-md border border-white/[0.06] bg-white/[0.02] p-3 transition-colors hover:border-white/[0.1] hover:bg-white/[0.04]",
        isDragging && "opacity-50"
      )}
    >
      <p className="text-[13px] leading-snug text-foreground break-words overflow-hidden">{task.title}</p>
      <div className="mt-2.5 flex items-center gap-2">
        <Badge
          variant="outline"
          className={cn("border text-[10px] font-normal shrink-0", hubColors[task.hub])}
        >
          {task.hub}
        </Badge>
        <span className="text-[10px] text-muted-foreground shrink-0">
          {task.priority}
        </span>
      </div>
    </div>
  );
}

function DroppableColumn({
  id,
  title,
  tasks,
  onTaskClick,
}: {
  id: TaskStatus;
  title: string;
  tasks: Task[];
  onTaskClick: (t: Task) => void;
}) {
  const { isOver, setNodeRef } = useDroppable({
    id,
  });

  return (
    <div className="flex w-[280px] sm:flex-1 sm:min-w-[250px] shrink-0 flex-col h-full max-h-full bg-white/[0.01] rounded-lg border border-white/[0.03] overflow-hidden">
      <div className="mb-3 flex items-center justify-between px-3 pt-3 shrink-0">
        <h3 className="text-[12px] font-medium text-muted-foreground">
          {title}
        </h3>
        <span className="text-[11px] text-muted-foreground/70">
          {tasks.length}
        </span>
      </div>
      <div
        ref={setNodeRef}
        className={cn(
          "flex flex-1 flex-col gap-2 p-2 transition-colors overflow-y-auto min-h-[100px]",
          isOver && "bg-white/[0.03]"
        )}
      >
        {tasks.map((task) => (
          <DraggableTaskCard key={task.id} task={task} onClick={onTaskClick} />
        ))}
      </div>
    </div>
  );
}

export default function TasksPage() {
  const [view, setView] = useState<"kanban" | "list">("kanban");
  const { tasks, isLoading, updateTask } = useTasks();
  const [activeTask, setActiveTask] = useState<Task | null>(null);
  
  // Local state for editing/creating tasks
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [isCreatingTask, setIsCreatingTask] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    }),
    useSensor(KeyboardSensor)
  );

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    setActiveTask(active.data.current as Task);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveTask(null);

    if (over && active.id !== over.id) {
      const task = active.data.current as Task;
      const newStatus = over.id as TaskStatus;

      if (task.status !== newStatus) {
        updateTask({ id: task.id, data: { status: newStatus } });
      }
    }
  };

  if (isLoading) {
    return <div className="p-6">Loading tasks...</div>;
  }

  return (
    <div className="flex h-full flex-col relative">
      <div className="flex items-center justify-between border-b border-white/[0.06] px-6 py-3">
        <div className="flex items-center gap-2">
          <Button
            variant={view === "kanban" ? "secondary" : "ghost"}
            size="sm"
            className="h-7 gap-1.5 text-[12px]"
            onClick={() => setView("kanban")}
          >
            <LayoutGrid className="size-3.5" />
            Board
          </Button>
          <Button
            variant={view === "list" ? "secondary" : "ghost"}
            size="sm"
            className="h-7 gap-1.5 text-[12px]"
            onClick={() => setView("list")}
          >
            <List className="size-3.5" />
            List
          </Button>
        </div>
        <Button onClick={() => setIsCreatingTask(true)} size="sm" className="h-7 gap-1.5 text-[12px]">
          <Plus className="size-3.5" />
          New task
        </Button>
      </div>

      {view === "kanban" ? (
        <div className="flex flex-1 min-h-0 overflow-hidden">
          <DndContext
            sensors={sensors}
            collisionDetection={closestCorners}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
          >
            <div className="flex flex-1 gap-4 overflow-x-auto p-6 h-full items-start">
              {columnTitles.map((title) => (
                <DroppableColumn
                  key={title}
                  id={title}
                  title={title}
                  tasks={tasks.filter((t) => t.status === title)}
                  onTaskClick={setEditingTask}
                />
              ))}
            </div>
            <DragOverlay>
            {activeTask ? (
              <div className="cursor-grabbing rounded-md border border-white/[0.1] bg-white/[0.04] p-3 shadow-xl">
                <p className="text-[13px] leading-snug text-foreground">
                  {activeTask.title}
                </p>
                <div className="mt-2.5 flex items-center gap-2">
                  <Badge
                    variant="outline"
                    className={cn(
                      "border text-[10px] font-normal",
                      hubColors[activeTask.hub]
                    )}
                  >
                    {activeTask.hub}
                  </Badge>
                  <span className="text-[10px] text-muted-foreground">
                    {activeTask.priority}
                  </span>
                </div>
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>
        </div>
      ) : (
        <div className="flex-1 overflow-auto p-6">
          <div className="divide-y divide-white/[0.06] rounded-lg border border-white/[0.06] bg-white/[0.02]">
            {tasks.map((task) => (
              <div
                key={task.id}
                onClick={() => setEditingTask(task)}
                className="flex items-center justify-between gap-4 px-4 py-3 hover:bg-white/[0.04] cursor-pointer transition-colors"
              >
                <span className="text-[13px] truncate min-w-0">{task.title}</span>
                <div className="flex items-center gap-2 shrink-0">
                  <Badge
                    variant="outline"
                    className={cn(
                      "border text-[10px] font-normal",
                      hubColors[task.hub]
                    )}
                  >
                    {task.hub}
                  </Badge>
                  <span className="text-[11px] text-muted-foreground shrink-0">
                    {task.status}
                  </span>
                </div>
              </div>
            ))}
            {tasks.length === 0 && (
              <div className="p-4 text-[13px] text-muted-foreground">
                No tasks yet. Create one!
              </div>
            )}
          </div>
        </div>
      )}

      {/* Editor Modal Instance for updating tasks */}
      <CreateTaskModal 
        open={!!editingTask || isCreatingTask} 
        onClose={() => { setEditingTask(null); setIsCreatingTask(false); }} 
        initialTask={editingTask} 
      />
    </div>
  );
}
