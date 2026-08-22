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
import { DesktopIcon } from "./desktop-icon";
import { useDesktopIcons } from "@/hooks/use-desktop-icons";
import { NotificationCenter } from "./notification-center";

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
  const { icons, moveIcon, isLoaded } = useDesktopIcons();
  const pathname = usePathname();
  const router = useRouter();
  const { createNote } = useNotes();
  
  const [createTaskOpen, setCreateTaskOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  useEffect(() => {
    const handleToggle = () => setNotificationsOpen((v) => !v);
    document.addEventListener("toggle-notifications", handleToggle);
    return () => document.removeEventListener("toggle-notifications", handleToggle);
  }, []);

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
  const initialLoadDone = useRef(false);
  useEffect(() => {
    // If it's the very first render on page load
    if (!initialLoadDone.current) {
      initialLoadDone.current = true;
      const appIdToOpen = PATHNAME_TO_APP[pathname];
      if (appIdToOpen) {
        openApp(appIdToOpen);
      }
      return;
    }
    
    // Auto-open only if the pathname actually changed via URL bar or something,
    // not just re-renders, and not just because windows are empty.
    if (pathname !== prevPathnameRef.current) {
      const appIdToOpen = PATHNAME_TO_APP[pathname];
      if (appIdToOpen) {
        openApp(appIdToOpen);
      }
      prevPathnameRef.current = pathname;
    }
  }, [pathname, openApp]);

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

      {/* Desktop Icons Layer */}
      {isLoaded && (
        <div className="absolute inset-0 z-0 pointer-events-none">
          <div className="relative w-full h-full pointer-events-auto">
            {icons.map((icon) => (
              <DesktopIcon
                key={icon.appId}
                appId={icon.appId}
                initialX={icon.x}
                initialY={icon.y}
                onOpen={openApp}
                onMove={moveIcon}
              />
            ))}
          </div>
        </div>
      )}

      {/* Windows Layer */}
      <div className="absolute inset-0 z-10 pointer-events-none">
        {windows.map((win) => {
          return (
            <div key={win.id} className="pointer-events-auto">
              <Window windowState={win} />
            </div>
          );
        })}
      </div>

      <Dock />
      <Spotlight />

      {/* Global overlays */}
      <NotificationCenter open={notificationsOpen} onClose={() => setNotificationsOpen(false)} />
      <CommandPalette onNewTask={() => setCreateTaskOpen(true)} />
      <CreateTaskModal open={createTaskOpen} onClose={() => setCreateTaskOpen(false)} />
      <ShortcutsOverlay open={shortcutsOpen} onClose={() => setShortcutsOpen(false)} />
    </div>
  );
}
