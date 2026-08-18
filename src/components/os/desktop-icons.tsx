"use client";

import { useState, useEffect } from "react";
import { APP_REGISTRY } from "./app-registry";
import { useWindowManager } from "@/hooks/use-window-manager";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { Folder } from "lucide-react";

// Choose a few apps to feature on the desktop
const DESKTOP_APPS = ["dashboard", "notes", "tasks", "ai"];

export function DesktopIcons() {
  const { openApp } = useWindowManager();
  const [selectedApp, setSelectedApp] = useState<string | null>(null);

  // Load saved positions from local storage or default
  const [positions, setPositions] = useState<Record<string, { x: number; y: number }>>({});
  const [folders, setFolders] = useState<string[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem("os_desktop_icons");
    if (saved) {
      try {
        setPositions(JSON.parse(saved));
      } catch (e) {}
    } else {
      // Set initial defaults
      const initial: Record<string, { x: number; y: number }> = {};
      DESKTOP_APPS.forEach((appId, i) => {
        initial[appId] = { x: 0, y: i * 100 };
      });
      setPositions(initial);
    }

    const savedFolders = localStorage.getItem("os_desktop_folders");
    if (savedFolders) {
      try {
        setFolders(JSON.parse(savedFolders));
      } catch (e) {}
    }

    const handleCreateFolder = () => {
      setFolders((prev) => {
        const newFolders = [...prev, `New Folder ${prev.length > 0 ? prev.length : ""}`.trim()];
        localStorage.setItem("os_desktop_folders", JSON.stringify(newFolders));
        return newFolders;
      });
    };

    document.addEventListener("create-desktop-folder", handleCreateFolder);
    return () => {
      document.removeEventListener("create-desktop-folder", handleCreateFolder);
    };
  }, []);

  const handlePointerDown = (e: React.PointerEvent, appId: string) => {
    e.stopPropagation();
    setSelectedApp(appId);
  };

  const handleDoubleClick = (e: React.MouseEvent, appId: string) => {
    e.stopPropagation();
    if (APP_REGISTRY[appId]) {
      openApp(appId);
    } else {
      alert(`Opening ${appId} folder...`);
    }
    setSelectedApp(null);
  };

  const handleDragEnd = (event: any, info: any, appId: string) => {
    setPositions((prev) => {
      const newPos = {
        ...prev,
        [appId]: {
          x: (prev[appId]?.x || 0) + info.offset.x,
          y: (prev[appId]?.y || 0) + info.offset.y,
        },
      };
      localStorage.setItem("os_desktop_icons", JSON.stringify(newPos));
      return newPos;
    });
  };

  // Combine apps and folders
  const allIcons = [...DESKTOP_APPS, ...folders];

  return (
    <div 
      className="absolute right-6 top-16 bottom-24 w-24 p-2 pointer-events-auto"
      onClick={() => setSelectedApp(null)}
    >
      {allIcons.map((itemId) => {
        const isApp = DESKTOP_APPS.includes(itemId);
        const app = isApp ? APP_REGISTRY[itemId] : null;
        if (isApp && !app) return null;
        
        const isSelected = selectedApp === itemId;
        const pos = positions[itemId] || { x: 0, y: 0 };
        
        return (
          <motion.div
            key={itemId}
            drag
            dragMomentum={false}
            onDragEnd={(e, info) => handleDragEnd(e, info, itemId)}
            initial={false}
            animate={pos}
            onPointerDown={(e) => handlePointerDown(e, itemId)}
            onDoubleClick={(e) => handleDoubleClick(e, itemId)}
            className="absolute flex flex-col items-center gap-1.5 cursor-pointer group"
          >
            <div 
              className={cn(
                "flex size-14 items-center justify-center rounded-2xl shadow-sm transition-all",
                "bg-white/10 backdrop-blur-md border border-white/20",
                isSelected ? "ring-2 ring-blue-500/80 bg-white/20" : "group-hover:bg-white/15"
              )}
            >
              {isApp && app ? (
                <app.icon className="size-7 text-white drop-shadow-md" />
              ) : (
                <Folder className="size-7 text-blue-400 drop-shadow-md" fill="currentColor" />
              )}
            </div>
            <span 
              className={cn(
                "text-[11px] font-medium tracking-wide text-white drop-shadow-md px-1.5 py-0.5 rounded pointer-events-none select-none max-w-[80px] text-center truncate",
                isSelected ? "bg-blue-600/80" : ""
              )}
            >
              {isApp && app ? app.title : itemId}
            </span>
          </motion.div>
        );
      })}
    </div>
  );
}
