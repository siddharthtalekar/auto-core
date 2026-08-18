"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { DesktopBackground } from "./desktop-background";
import { MenuBar } from "./menu-bar";
import { Dock } from "./dock";
import { Window } from "./window";
import { Spotlight } from "./spotlight";
import { useWindowManager } from "@/hooks/use-window-manager";
import { PATHNAME_TO_APP } from "./app-registry";
import { AppRenderer } from "./app-renderer";
import { DesktopIcons } from "./desktop-icons";
import { DesktopContextMenu } from "./desktop-context-menu";

interface DesktopProps {
  children: React.ReactNode; // The actual page content driven by Next.js router
}

export function Desktop({ children }: DesktopProps) {
  const { windows, focusWindow, openApp, focusedWindowId } = useWindowManager();
  const pathname = usePathname();
  const router = useRouter();
  
  // Track previous pathname to detect route changes
  const prevPathnameRef = useRef(pathname);

  // 1. Auto-open app based on URL deep link
  useEffect(() => {
    // We only want to auto-open if the pathname actually changed via URL bar or something,
    // not just re-renders.
    if (pathname !== prevPathnameRef.current || windows.length === 0) {
      const appIdToOpen = PATHNAME_TO_APP[pathname];
      if (appIdToOpen) {
        openApp(appIdToOpen);
      }
      prevPathnameRef.current = pathname;
    }
  }, [pathname, openApp, windows.length]);

  // 2. Sync URL to focused window (optional, makes browser back button sort of work)
  useEffect(() => {
    if (!focusedWindowId) return;
    const focusedWin = windows.find((w) => w.id === focusedWindowId);
    if (!focusedWin) return;
    
    // Reverse map appId to pathname
    const targetPath = Object.keys(PATHNAME_TO_APP).find(key => PATHNAME_TO_APP[key] === focusedWin.appId);
    if (targetPath && targetPath !== pathname) {
       // Use replace so we don't spam history when just clicking around windows
       window.history.replaceState(null, "", targetPath);
       prevPathnameRef.current = targetPath;
    }
  }, [focusedWindowId, windows, pathname]);


  return (
    <div 
      className="relative h-screen w-screen overflow-hidden select-none"
      onPointerDown={() => focusWindow("")} // Click desktop to unfocus
    >
      <DesktopBackground />
      <MenuBar />
      <DesktopIcons />
      <DesktopContextMenu />
      {/* Windows Layer */}
      <div className="absolute inset-0 z-10 pointer-events-none">
        {windows.map((win) => {
          return (
            <div key={win.id} className="pointer-events-auto">
              <Window windowState={win}>
                <AppRenderer appId={win.appId} />
              </Window>
            </div>
          );
        })}
      </div>

      <Dock />
      <Spotlight />
    </div>
  );
}
