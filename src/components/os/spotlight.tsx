"use client";

import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Input } from "@/components/ui/input";
import { useWindowManager } from "@/hooks/use-window-manager";
import { APP_REGISTRY } from "@/components/os/app-registry";

export function Spotlight() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const { openApp } = useWindowManager();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Cmd+Space or Ctrl+K
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === " " && (e.metaKey || e.ctrlKey))) {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
      if (e.key === "Escape" && open) {
        setOpen(false);
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open]);

  // For now, simple app search in Spotlight.
  // Full-text search for tasks/notes can be wired back in via the backend API.
  const apps = Object.values(APP_REGISTRY);
  const filteredApps = apps.filter(app => app.title.toLowerCase().includes(query.toLowerCase()));

  const handleOpenApp = (appId: string) => {
    openApp(appId);
    setOpen(false);
    setQuery("");
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center">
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
                <div className="text-[11px] font-semibold tracking-wider text-white/40 uppercase mb-3 px-2">Applications</div>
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
                  {filteredApps.length === 0 && (
                    <div className="px-4 py-8 text-center text-white/40">No results found</div>
                  )}
                </div>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
