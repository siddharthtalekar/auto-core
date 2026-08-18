"use client";

import { useEffect, useState } from "react";
import { useOllamaStatus } from "@/hooks/use-ollama-status";
import { BatteryMedium, Wifi, Search, Menu as MenuIcon } from "lucide-react";
import { useWindowManager } from "@/hooks/use-window-manager";
import { APP_REGISTRY } from "@/components/os/app-registry";

export function MenuBar() {
  const [time, setTime] = useState<string>("");
  const { isAvailable } = useOllamaStatus();
  const { focusedWindowId, windows } = useWindowManager();

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTime(
        now.toLocaleTimeString("en-US", {
          weekday: "short",
          month: "short",
          day: "numeric",
          hour: "numeric",
          minute: "2-digit",
        })
      );
    };
    updateTime();
    const timer = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, []);

  const focusedWindow = windows.find((w) => w.id === focusedWindowId);
  const focusedAppName = focusedWindow ? APP_REGISTRY[focusedWindow.appId]?.title : "Personal OS";

  return (
    <div className="fixed top-0 left-0 right-0 z-[100] flex h-7 items-center justify-between bg-black/20 px-3 text-[12px] font-medium tracking-wide text-white/90 backdrop-blur-xl border-b border-white/[0.08]">
      {/* Left side: Logo & Menus */}
      <div className="flex items-center gap-4">
        {/* Apple-style Logo replacement */}
        <div className="flex items-center justify-center font-bold text-primary px-1 hover:text-white cursor-default transition-colors">
          <MenuIcon className="size-3.5" />
        </div>
        
        {/* Focused App Name (Bold) */}
        <div className="font-bold cursor-default hover:text-white transition-colors">
          {focusedAppName}
        </div>

        {/* Fake menus (visual only for now) */}
        <div className="hidden sm:flex items-center gap-4 text-white/70">
          <span className="cursor-default hover:text-white transition-colors">File</span>
          <span className="cursor-default hover:text-white transition-colors">Edit</span>
          <span className="cursor-default hover:text-white transition-colors">View</span>
          <span className="cursor-default hover:text-white transition-colors">Window</span>
          <span className="cursor-default hover:text-white transition-colors">Help</span>
        </div>
      </div>

      {/* Right side: System Tray */}
      <div className="flex items-center gap-3.5 text-white/80">
        {/* Ollama Status */}
        <div
          className="flex items-center gap-1.5 cursor-default group"
          title={isAvailable ? "Ollama Connected" : "Ollama Offline"}
        >
          <div className="relative flex size-2 items-center justify-center">
            {isAvailable && (
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            )}
            <span
              className={`relative inline-flex size-1.5 rounded-full ${
                isAvailable ? "bg-emerald-500" : "bg-white/20"
              }`}
            />
          </div>
          <span className="hidden sm:inline-block text-[11px] font-semibold tracking-wider text-white/50 group-hover:text-white/80 transition-colors">
            AI
          </span>
        </div>

        {/* Spotlight Trigger */}
        <button
          onClick={() => document.dispatchEvent(new KeyboardEvent("keydown", { key: "k", metaKey: true }))}
          className="hover:text-white transition-colors focus:outline-none"
        >
          <Search className="size-3.5" />
        </button>

        <Wifi className="size-3.5" />
        <BatteryMedium className="size-4" />
        <span className="cursor-default tabular-nums">{time}</span>
      </div>
    </div>
  );
}
