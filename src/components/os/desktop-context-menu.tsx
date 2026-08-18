"use client";

import { useEffect, useState } from "react";
import { FolderPlus, Settings, RefreshCw, LogOut } from "lucide-react";
import { useWindowManager } from "@/hooks/use-window-manager";

export function DesktopContextMenu() {
  const [position, setPosition] = useState<{ x: number; y: number } | null>(null);
  const { openApp } = useWindowManager();

  useEffect(() => {
    const handleContextMenu = (e: MouseEvent) => {
      // Only show context menu if clicking directly on the desktop background
      // Not on windows or dock
      if ((e.target as HTMLElement).closest(".pointer-events-auto")) {
        return;
      }
      e.preventDefault();
      setPosition({ x: e.clientX, y: e.clientY });
    };

    const handleClick = () => {
      setPosition(null);
    };

    document.addEventListener("contextmenu", handleContextMenu);
    document.addEventListener("click", handleClick);

    return () => {
      document.removeEventListener("contextmenu", handleContextMenu);
      document.removeEventListener("click", handleClick);
    };
  }, []);

  if (!position) return null;

  return (
    <div
      className="fixed z-[300] w-56 rounded-xl border border-white/[0.12] bg-[#1C1C1E]/90 p-1.5 shadow-2xl backdrop-blur-2xl"
      style={{ left: position.x, top: position.y }}
    >
      <div className="flex flex-col text-[13px] font-medium text-white/90">
        <button 
          className="flex items-center gap-2 rounded-md px-3 py-1.5 hover:bg-blue-500 hover:text-white transition-colors"
          onClick={() => {
             document.dispatchEvent(new CustomEvent("create-desktop-folder"));
             setPosition(null);
          }}
        >
          <FolderPlus className="size-4 opacity-70" />
          New Folder
        </button>
        <div className="my-1 h-px bg-white/10" />
        <button 
          className="flex items-center gap-2 rounded-md px-3 py-1.5 hover:bg-blue-500 hover:text-white transition-colors"
          onClick={() => { openApp("settings"); setPosition(null); }}
        >
          <Settings className="size-4 opacity-70" />
          Change Wallpaper...
        </button>
        <button 
          className="flex items-center gap-2 rounded-md px-3 py-1.5 hover:bg-blue-500 hover:text-white transition-colors"
          onClick={() => window.location.reload()}
        >
          <RefreshCw className="size-4 opacity-70" />
          Refresh UI
        </button>
        <div className="my-1 h-px bg-white/10" />
        <button 
          className="flex items-center gap-2 rounded-md px-3 py-1.5 text-red-400 hover:bg-red-500 hover:text-white transition-colors"
          onClick={() => {
            // Fake logout for now
            setPosition(null);
            alert("Logged out successfully");
          }}
        >
          <LogOut className="size-4 opacity-70" />
          Log Out
        </button>
      </div>
    </div>
  );
}
