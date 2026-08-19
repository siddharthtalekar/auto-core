"use client";

import { useState, useEffect, useCallback } from "react";
import { APP_REGISTRY } from "@/components/os/app-registry";

export interface DesktopIconState {
  appId: string;
  x: number;
  y: number;
}

const DEFAULT_DESKTOP_APPS = [
  "tasks",
  "notes",
  "study",
  "developer",
  "business",
  "habits",
  "calculator",
  "files",
];

const STORAGE_KEY = "os_desktop_icons";

export function useDesktopIcons() {
  const [icons, setIcons] = useState<DesktopIconState[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setIcons(parsed);
          setIsLoaded(true);
          return;
        }
      }
      
      // Auto arrange default layout on left side
      const initialIcons = DEFAULT_DESKTOP_APPS.map((appId, index) => {
        const col = Math.floor(index / 6);
        const row = index % 6;
        return {
          appId,
          x: 20 + col * 100, // 100px grid spacing
          y: 40 + row * 100,
        };
      });
      setIcons(initialIcons);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(initialIcons));
    } catch (e) {
      console.error("Failed to load desktop icons", e);
    }
    setIsLoaded(true);
  }, []);

  const moveIcon = useCallback((appId: string, x: number, y: number) => {
    setIcons((prev) => {
      const updated = prev.map((icon) =>
        icon.appId === appId ? { ...icon, x, y } : icon
      );
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  return { icons, moveIcon, isLoaded };
}
