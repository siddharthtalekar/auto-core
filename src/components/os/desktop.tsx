"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { DesktopBackground } from "./desktop-background";
import { MenuBar } from "./menu-bar";
import { Dock } from "./dock";
import { Window } from "./window";
import { Spotlight } from "./spotlight";
import { useWindowManager } from "@/hooks/use-window-manager";
import { PATHNAME_TO_APP } from "./app-registry";
import { AppRenderer } from "./app-renderer";
import { DesktopContextMenu } from "./desktop-context-menu";

import { CommandPalette } from "@/components/layout/command-palette";
import { CreateTaskModal } from "@/components/tasks/create-task-modal";
import { ShortcutsOverlay } from "@/components/shortcuts-overlay";
import { useKeyboardShortcut } from "@/hooks/use-keyboard-shortcut";
import { useNotes } from "@/hooks/use-notes";

interface DesktopProps {
  children: React.ReactNode; // The actual page content driven by Next.js router
}

export function Desktop({ children }: DesktopProps) {
  const { windows, focusWindow, openApp, focusedWindowId } = useWindowManager();
  const pathname = usePathname();
  const router = useRouter();
  const { createNote } = useNotes();
  
  const [createTaskOpen, setCreateTaskOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);

  // Track previous pathname to detect route changes
  const prevPathnameRef = useRef(pathname);

  // --- Keyboard Shortcuts ---
  // N — new task (from anywhere, not in inputs)
  useKeyboardShortcut("n", useCallback(() => setCreateTaskOpen(true), []), { ignoreInputs: true });

  // M — new note
  useKeyboardShortcut(
    "m",
    useCallback(async () => {
      await createNote({ title: "New Note", type: "idea", content: "" });
      openApp("notes"); // Changed from router.push
    }, [createNote, openApp]),
    { ignoreInputs: true }
  );

  // ? — shortcuts overlay
  useKeyboardShortcut("?", useCallback(() => setShortcutsOpen((v) => !v), []), { ignoreInputs: true });

  // 1–8 — navigation shortcuts mapped to OS apps
  useKeyboardShortcut("1", useCallback(() => openApp("dashboard"), [openApp]), { ignoreInputs: true });
  useKeyboardShortcut("2", useCallback(() => openApp("tasks"), [openApp]), { ignoreInputs: true });
  useKeyboardShortcut("3", useCallback(() => openApp("notes"), [openApp]), { ignoreInputs: true });
  useKeyboardShortcut("4", useCallback(() => openApp("ai"), [openApp]), { ignoreInputs: true });
  useKeyboardShortcut("5", useCallback(() => openApp("study"), [openApp]), { ignoreInputs: true });
  useKeyboardShortcut("6", useCallback(() => openApp("developer"), [openApp]), { ignoreInputs: true });
  useKeyboardShortcut("7", useCallback(() => openApp("business"), [openApp]), { ignoreInputs: true });
  useKeyboardShortcut("8", useCallback(() => openApp("habits"), [openApp]), { ignoreInputs: true });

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

      {/* Global overlays */}
      <CommandPalette onNewTask={() => setCreateTaskOpen(true)} />
      <CreateTaskModal open={createTaskOpen} onClose={() => setCreateTaskOpen(false)} />
      <ShortcutsOverlay open={shortcutsOpen} onClose={() => setShortcutsOpen(false)} />
    </div>
  );
}
