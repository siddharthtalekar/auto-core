"use client";

import {
  createContext,
  useContext,
  useState,
  useCallback,
  type ReactNode,
} from "react";
import { APP_REGISTRY, OS_METRICS } from "@/components/os/app-registry";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface WindowState {
  id: string;
  appId: string;
  position: { x: number; y: number };
  size: { w: number; h: number };
  isMinimized: boolean;
  isMaximized: boolean;
  savedPosition?: { x: number; y: number };
  savedSize?: { w: number; h: number };
  zIndex: number;
}

interface WindowManagerContextType {
  windows: WindowState[];
  focusedWindowId: string | null;
  openApp: (appId: string) => void;
  closeWindow: (id: string) => void;
  minimizeWindow: (id: string) => void;
  maximizeWindow: (id: string) => void;
  focusWindow: (id: string) => void;
  moveWindow: (id: string, pos: { x: number; y: number }) => void;
  resizeWindow: (id: string, size: { w: number; h: number }) => void;
}

// ─── Context ──────────────────────────────────────────────────────────────────

export const WindowManagerContext =
  createContext<WindowManagerContextType | null>(null);

export function useWindowManager() {
  const ctx = useContext(WindowManagerContext);
  if (!ctx)
    throw new Error("useWindowManager must be used inside WindowManagerProvider");
  return ctx;
}

// ─── Z-index counter (module-level, always incrementing) ──────────────────────

let _z = 20;
const nextZ = () => ++_z;

// ─── Provider ─────────────────────────────────────────────────────────────────

export function WindowManagerProvider({ children }: { children: ReactNode }) {
  const [windows, setWindows] = useState<WindowState[]>([]);
  const [focusedWindowId, setFocusedWindowId] = useState<string | null>(null);

  // ── openApp ────────────────────────────────────────────────────────────────
  const openApp = useCallback((appId: string) => {
    setWindows((prev) => {
      const existing = prev.find((w) => w.appId === appId);

      if (existing) {
        // Restore if minimized, then focus
        setTimeout(() => setFocusedWindowId(existing.id), 0);
        return prev.map((w) =>
          w.id === existing.id
            ? { ...w, isMinimized: false, zIndex: nextZ() }
            : w
        );
      }

      const appDef = APP_REGISTRY[appId];
      if (!appDef) return prev;

      const vw =
        typeof window !== "undefined" ? window.innerWidth : 1280;
      const vh =
        typeof window !== "undefined" ? window.innerHeight : 800;

      const openCount = prev.filter((w) => !w.isMinimized).length;
      const cascade = (openCount % 8) * 22;

      const x = Math.max(
        8,
        (vw - appDef.defaultSize.w) / 2 + cascade
      );
      const y = Math.max(
        OS_METRICS.MENU_BAR_HEIGHT + 8,
        (vh -
          OS_METRICS.MENU_BAR_HEIGHT -
          OS_METRICS.DOCK_TOTAL_HEIGHT -
          appDef.defaultSize.h) /
          2 +
          OS_METRICS.MENU_BAR_HEIGHT +
          cascade
      );

      const newWin: WindowState = {
        id: `${appId}-${Date.now()}`,
        appId,
        position: { x, y },
        size: appDef.defaultSize,
        isMinimized: false,
        isMaximized: false,
        zIndex: nextZ(),
      };

      setTimeout(() => setFocusedWindowId(newWin.id), 0);
      return [...prev, newWin];
    });
  }, []);

  // ── closeWindow ────────────────────────────────────────────────────────────
  const closeWindow = useCallback((id: string) => {
    setWindows((prev) => prev.filter((w) => w.id !== id));
    setFocusedWindowId((prev) => (prev === id ? null : prev));
  }, []);

  // ── minimizeWindow ─────────────────────────────────────────────────────────
  const minimizeWindow = useCallback((id: string) => {
    setWindows((prev) =>
      prev.map((w) => (w.id === id ? { ...w, isMinimized: true } : w))
    );
    setFocusedWindowId((prev) => (prev === id ? null : prev));
  }, []);

  // ── maximizeWindow (toggle) ────────────────────────────────────────────────
  const maximizeWindow = useCallback((id: string) => {
    setWindows((prev) =>
      prev.map((w) => {
        if (w.id !== id) return w;
        if (w.isMaximized) {
          return {
            ...w,
            isMaximized: false,
            position: w.savedPosition ?? w.position,
            size: w.savedSize ?? w.size,
            savedPosition: undefined,
            savedSize: undefined,
          };
        }
        return {
          ...w,
          isMaximized: true,
          savedPosition: w.position,
          savedSize: w.size,
        };
      })
    );
  }, []);

  // ── focusWindow ────────────────────────────────────────────────────────────
  const focusWindow = useCallback((id: string) => {
    setFocusedWindowId(id);
    setWindows((prev) =>
      prev.map((w) => (w.id === id ? { ...w, zIndex: nextZ() } : w))
    );
  }, []);

  // ── moveWindow ─────────────────────────────────────────────────────────────
  const moveWindow = useCallback(
    (id: string, pos: { x: number; y: number }) => {
      setWindows((prev) =>
        prev.map((w) => (w.id === id ? { ...w, position: pos } : w))
      );
    },
    []
  );

  // ── resizeWindow ───────────────────────────────────────────────────────────
  const resizeWindow = useCallback(
    (id: string, size: { w: number; h: number }) => {
      setWindows((prev) =>
        prev.map((w) => (w.id === id ? { ...w, size } : w))
      );
    },
    []
  );

  return (
    <WindowManagerContext.Provider
      value={{
        windows,
        focusedWindowId,
        openApp,
        closeWindow,
        minimizeWindow,
        maximizeWindow,
        focusWindow,
        moveWindow,
        resizeWindow,
      }}
    >
      {children}
    </WindowManagerContext.Provider>
  );
}

