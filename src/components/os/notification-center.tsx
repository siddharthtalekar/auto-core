"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Bell, Check, X } from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

export interface Notification {
  id: string;
  title: string;
  message: string;
  time: string;
  type?: "info" | "success" | "warning" | "error";
}

interface NotificationCenterProps {
  open: boolean;
  onClose: () => void;
}

export function NotificationCenter({ open, onClose }: NotificationCenterProps) {
  const [notifications, setNotifications] = useState<Notification[]>([
    {
      id: "1",
      title: "System Update",
      message: "Personal OS has been updated with new features.",
      time: "Just now",
      type: "info",
    },
    {
      id: "2",
      title: "Task Reminder",
      message: "Review project proposal.",
      time: "10 mins ago",
      type: "warning",
    },
  ]);

  // Close on click outside
  useEffect(() => {
    if (!open) return;
    const handleOutsideClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest("#notification-center") && !target.closest("#notification-trigger")) {
        onClose();
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [open, onClose]);

  const clearAll = () => setNotifications([]);

  const removeNotification = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          id="notification-center"
          initial={{ x: 400, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: 400, opacity: 0 }}
          transition={{ type: "spring", bounce: 0, duration: 0.4 }}
          className="fixed top-8 right-2 bottom-2 z-[90] w-80 rounded-2xl border border-white/[0.12] bg-[#0A0512]/90 backdrop-blur-3xl shadow-2xl overflow-hidden flex flex-col"
        >
          <div className="flex items-center justify-between px-4 py-3 border-b border-white/[0.08] bg-white/[0.02]">
            <div className="flex items-center gap-2 text-white/90">
              <Bell className="size-4" />
              <span className="font-semibold text-sm">Notifications</span>
            </div>
            {notifications.length > 0 && (
              <button
                onClick={clearAll}
                className="text-xs text-white/50 hover:text-white transition-colors"
              >
                Clear All
              </button>
            )}
          </div>

          <div className="flex-1 overflow-y-auto p-2 space-y-2">
            {notifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-white/40 space-y-2">
                <Check className="size-8 opacity-50" />
                <span className="text-sm">You're all caught up</span>
              </div>
            ) : (
               notifications.map((n) => (
                <motion.div
                  key={n.id}
                  layout
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className={cn(
                    "relative group p-3 rounded-xl border border-white/[0.05] bg-white/[0.03] hover:bg-white/[0.06] transition-colors",
                    n.type === "warning" && "border-amber-500/20 bg-amber-500/5",
                    n.type === "error" && "border-red-500/20 bg-red-500/5"
                  )}
                >
                  <button 
                    onClick={() => removeNotification(n.id)}
                    className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 p-1 hover:bg-white/10 rounded-full transition-all"
                  >
                    <X className="size-3 text-white/60" />
                  </button>
                  <div className="font-medium text-sm text-white/90 mb-0.5 pr-6">{n.title}</div>
                  <div className="text-xs text-white/60 leading-relaxed mb-2">{n.message}</div>
                  <div className="text-[10px] text-white/40">{n.time}</div>
                </motion.div>
              ))
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
