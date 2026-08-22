"use client";

import React, { useState, useEffect, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { useTasks } from "@/hooks/use-tasks";
import { Clock, Calendar, CheckSquare } from "lucide-react";

type TimeBlock = {
  id: string;
  title: string;
  description: string;
  start_time: string; // ISO string
  end_time: string;   // ISO string
  color: string;
  task_id: string | null;
};

const HOURS = Array.from({ length: 15 }, (_, i) => i + 8); // 8 AM to 10 PM
const COLORS = ["bg-blue-500", "bg-purple-500", "bg-emerald-500", "bg-amber-500", "bg-rose-500"];

export default function CalendarPage() {
  const { tasks } = useTasks();
  const [blocks, setBlocks] = useState<TimeBlock[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Form State
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("10:00");
  const [color, setColor] = useState(COLORS[0]);
  const [taskId, setTaskId] = useState<string | null>(null);

  useEffect(() => {
    fetchBlocks();
  }, []);

  const fetchBlocks = async () => {
    try {
      const res = await fetch("http://localhost:8000/api/v1/calendar/blocks");
      const data = await res.json();
      if (Array.isArray(data)) {
        setBlocks(data);
      } else {
        setBlocks([]);
      }
    } catch (e) {
      console.error("Failed to fetch blocks:", e);
    }
    setLoading(false);
  };

  const addBlock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title) return;
    
    try {
      // Create today's date with the selected times
      const today = new Date();
      const start = new Date(today.toDateString() + " " + startTime);
      const end = new Date(today.toDateString() + " " + endTime);

      const res = await fetch("http://localhost:8000/api/v1/calendar/blocks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          start_time: start.toISOString(),
          end_time: end.toISOString(),
          color,
          task_id: taskId
        })
      });
      const newBlock = await res.json();
      setBlocks([...blocks, newBlock]);
      
      // Reset form
      setTitle("");
      setDescription("");
      setTaskId(null);
    } catch (e) {
      alert("Failed to add time block");
    }
  };

  const deleteBlock = async (id: string) => {
    try {
      await fetch(`http://localhost:8000/api/v1/calendar/blocks/${id}`, { method: "DELETE" });
      setBlocks(blocks.filter(b => b.id !== id));
    } catch (e) {
      alert("Failed to delete block");
    }
  };

  // Helper to pre-fill form from task
  const scheduleTask = (task: any) => {
    setTitle(task.title);
    setTaskId(task.id);
  };

  return (
    <div className="flex h-full p-6 gap-6 max-w-7xl mx-auto">
      {/* Left Sidebar: Form & Tasks */}
      <div className="w-80 flex flex-col space-y-6">
        <div className="bg-card border rounded-xl p-5 shadow-sm">
          <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
            <Clock className="w-5 h-5 text-blue-500" />
            Schedule Time
          </h3>
          <form onSubmit={addBlock} className="space-y-4">
            <div>
              <label className="text-xs font-medium mb-1 block text-muted-foreground">Title</label>
              <Input 
                value={title} 
                onChange={(e) => setTitle(e.target.value)} 
                placeholder="Deep Work, Meeting, etc." 
                required 
              />
            </div>
            
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs font-medium mb-1 block text-muted-foreground">Start</label>
                <Input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} required />
              </div>
              <div>
                <label className="text-xs font-medium mb-1 block text-muted-foreground">End</label>
                <Input type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} required />
              </div>
            </div>

            <div>
              <label className="text-xs font-medium mb-2 block text-muted-foreground">Color</label>
              <div className="flex gap-2">
                {COLORS.map(c => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setColor(c)}
                    className={`w-6 h-6 rounded-full ${c} ${color === c ? 'ring-2 ring-white ring-offset-2 ring-offset-background' : ''}`}
                  />
                ))}
              </div>
            </div>

            <Button type="submit" className="w-full">Add to Schedule</Button>
            {taskId && (
              <p className="text-xs text-muted-foreground text-center mt-2 flex items-center justify-center gap-1">
                <CheckSquare className="w-3 h-3" /> Linked to Task
              </p>
            )}
          </form>
        </div>

        <div className="flex-1 bg-card border rounded-xl p-5 shadow-sm flex flex-col min-h-0">
          <h3 className="font-semibold text-sm mb-4">Pending Tasks</h3>
          <ScrollArea className="flex-1 -mx-5 px-5">
            <div className="space-y-2">
              {tasks.filter(t => t.status !== "Done").map(task => (
                <div 
                  key={task.id} 
                  className="p-3 border rounded-lg bg-background hover:bg-accent cursor-pointer transition-colors"
                  onClick={() => scheduleTask(task)}
                >
                  <div className="text-sm font-medium leading-tight mb-1">{task.title}</div>
                  <Badge variant="secondary" className="text-[10px]">{task.hub}</Badge>
                </div>
              ))}
              {tasks.filter(t => t.status !== "Done").length === 0 && (
                <p className="text-center text-xs text-muted-foreground mt-4">No pending tasks.</p>
              )}
            </div>
          </ScrollArea>
        </div>
      </div>

      {/* Right Column: Daily Grid */}
      <div className="flex-1 bg-card border rounded-xl shadow-sm flex flex-col overflow-hidden relative">
        <div className="p-4 border-b flex items-center justify-between bg-background z-10">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <Calendar className="w-5 h-5" />
            Today's Schedule
          </h2>
          <div className="text-sm text-muted-foreground">
            {new Date().toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })}
          </div>
        </div>

        <ScrollArea className="flex-1 relative">
          <div className="relative min-h-[800px] w-full pb-10">
            {/* Grid Background */}
            {HOURS.map(hour => (
              <div key={hour} className="flex border-b border-white/[0.05] h-[60px] relative">
                <div className="w-16 flex-shrink-0 text-right pr-4 py-2 text-xs text-muted-foreground font-medium select-none">
                  {hour > 12 ? `${hour - 12} PM` : hour === 12 ? '12 PM' : `${hour} AM`}
                </div>
                <div className="flex-1 border-l border-white/[0.05]" />
              </div>
            ))}

            {/* Blocks */}
            {!loading && blocks.map(block => {
              const start = new Date(block.start_time);
              const end = new Date(block.end_time);
              
              // Only show today's blocks
              if (start.toDateString() !== new Date().toDateString()) return null;

              const startHour = start.getHours();
              const startMin = start.getMinutes();
              const endHour = end.getHours();
              const endMin = end.getMinutes();

              // If block is completely outside our grid (8am - 10pm), don't render it properly for now
              if (startHour < 8 || startHour >= 23) return null;

              // Calculate positions (60px per hour)
              const topOffset = ((startHour - 8) * 60) + startMin;
              const durationMins = ((endHour * 60) + endMin) - ((startHour * 60) + startMin);
              const height = Math.max(durationMins, 20); // Min height of 20px

              return (
                <div 
                  key={block.id}
                  className={`absolute left-16 right-4 rounded-md p-2 shadow-sm text-white overflow-hidden group hover:z-20 transition-all ${block.color || 'bg-blue-500'}`}
                  style={{ top: `${topOffset}px`, height: `${height}px` }}
                >
                  <div className="flex justify-between items-start h-full">
                    <div className="flex flex-col min-h-0">
                      <span className="text-xs font-bold leading-tight truncate">{block.title}</span>
                      {height >= 45 && (
                        <span className="text-[10px] opacity-80 mt-1 truncate">
                          {start.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})} - {end.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                        </span>
                      )}
                      {block.task_id && height >= 60 && (
                        <div className="mt-2 text-[10px] bg-black/20 self-start px-2 py-0.5 rounded flex items-center gap-1">
                          <CheckSquare className="w-3 h-3" /> Linked Task
                        </div>
                      )}
                    </div>
                    <button 
                      onClick={() => deleteBlock(block.id)}
                      className="opacity-0 group-hover:opacity-100 p-1 hover:bg-black/20 rounded transition-all"
                    >
                      ✕
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </ScrollArea>
      </div>
    </div>
  );
}
