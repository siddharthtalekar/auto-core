"use client";

import { useState } from "react";
import { APP_REGISTRY } from "./app-registry";
import { useWindowManager } from "@/hooks/use-window-manager";
import { cn } from "@/lib/utils";

// Choose a few apps to feature on the desktop
const DESKTOP_APPS = ["dashboard", "notes", "tasks", "ai"];

export function DesktopIcons() {
  const { openApp } = useWindowManager();
  const [selectedApp, setSelectedApp] = useState<string | null>(null);

  const handlePointerDown = (e: React.PointerEvent, appId: string) => {
    e.stopPropagation();
    setSelectedApp(appId);
  };

  const handleDoubleClick = (e: React.MouseEvent, appId: string) => {
    e.stopPropagation();
    openApp(appId);
    setSelectedApp(null);
  };

  return (
    <div 
      className="absolute right-6 top-16 bottom-24 w-24 flex flex-col items-center gap-6 p-2 pointer-events-auto"
      onClick={() => setSelectedApp(null)}
    >
      {DESKTOP_APPS.map((appId) => {
        const app = APP_REGISTRY[appId];
        if (!app) return null;
        
        const isSelected = selectedApp === appId;
        
        return (
          <div
            key={appId}
            onPointerDown={(e) => handlePointerDown(e, appId)}
            onDoubleClick={(e) => handleDoubleClick(e, appId)}
            className="flex flex-col items-center gap-1.5 cursor-pointer group"
          >
            <div 
              className={cn(
                "flex size-14 items-center justify-center rounded-2xl shadow-sm transition-all",
                "bg-white/10 backdrop-blur-md border border-white/20",
                isSelected ? "ring-2 ring-blue-500/80 bg-white/20" : "group-hover:bg-white/15"
              )}
            >
              <app.icon className="size-7 text-white drop-shadow-md" />
            </div>
            <span 
              className={cn(
                "text-[11px] font-medium tracking-wide text-white drop-shadow-md px-1.5 py-0.5 rounded",
                isSelected ? "bg-blue-600/80" : ""
              )}
            >
              {app.title}
            </span>
          </div>
        );
      })}
    </div>
  );
}
