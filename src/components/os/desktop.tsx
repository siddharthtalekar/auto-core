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
      
      {/* Windows Layer */}
      <div className="absolute inset-0 z-10 pointer-events-none">
        {windows.map((win) => {
          // IMPORTANT: If this window's app is the currently active route,
          // render the Next.js `children` inside it.
          // Otherwise, render nothing (or a frozen snapshot if we had one).
          // For a true OS feel without iframes, we can only render the ACTIVE route's DOM.
          // So non-active windows will just show a placeholder, or we force the router to sync.
          
          const isRouteActive = PATHNAME_TO_APP[pathname] === win.appId;

          return (
            <div key={win.id} className="pointer-events-auto">
              <Window windowState={win}>
                {isRouteActive ? (
                  <div className="h-full w-full overflow-auto text-foreground select-text">
                    {children}
                  </div>
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-black/40 text-white/50 backdrop-blur-sm cursor-pointer" onClick={() => router.push(Object.keys(PATHNAME_TO_APP).find(k => PATHNAME_TO_APP[k] === win.appId) || "/")}>
                    Click to load {win.appId}...
                  </div>
                )}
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
