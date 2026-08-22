"use client";

import { useRef, useState } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { APP_REGISTRY } from "@/components/os/app-registry";
import { useWindowManager } from "@/hooks/use-window-manager";
import { cn } from "@/lib/utils";

// Magic constants for the macOS magnification effect
const BASE_WIDTH = 48;
const MAX_WIDTH = 80;
const DISTANCE = 150; // Distance over which icons magnify

const DOCK_APPS = [
  "dashboard",
  "ai",
  "calendar",
  "settings",
];

function DockIcon({
  appId,
  mouseX,
}: {
  appId: string;
  mouseX: any;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  const { openApp, windows } = useWindowManager();
  const [isHovered, setIsHovered] = useState(false);

  // Is there at least one window of this app open?
  const isOpen = windows.some((w) => w.appId === appId && !w.isMinimized);
  const appDef = APP_REGISTRY[appId];

  const distance = useTransform(mouseX, (val: number) => {
    const bounds = ref.current?.getBoundingClientRect() ?? { x: 0, width: 0 };
    return val - bounds.x - bounds.width / 2;
  });

  const widthSync = useTransform(distance, [-DISTANCE, 0, DISTANCE], [BASE_WIDTH, MAX_WIDTH, BASE_WIDTH]);
  const width = useSpring(widthSync, { mass: 0.1, stiffness: 150, damping: 12 });

  if (!appDef) return null;
  const Icon = appDef.icon;

  return (
    <div className="relative flex flex-col items-center justify-end h-full">
      {/* Tooltip */}
      {isHovered && (
        <motion.div
          initial={{ opacity: 0, y: 10, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          className="absolute -top-12 z-50 rounded-md border border-white/10 bg-black/60 px-3 py-1.5 text-[12px] font-medium text-white backdrop-blur-md shadow-xl whitespace-nowrap"
        >
          {appDef.title}
        </motion.div>
      )}

      {/* Bounce animation container for when clicked */}
      <motion.button
        ref={ref}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onClick={() => openApp(appId)}
        style={{ width }}
        whileTap={{ scale: 0.85 }}
        className="group relative flex aspect-square items-center justify-center rounded-2xl bg-gradient-to-b from-white/10 to-white/5 border border-white/10 shadow-lg outline-none backdrop-blur-sm transition-colors hover:border-white/20 hover:bg-white/10"
      >
        <Icon className="size-1/2 text-white/90 drop-shadow-md transition-transform group-hover:scale-110" />
      </motion.button>

      {/* Running indicator dot */}
      <div className="h-1.5 flex items-end justify-center mt-1">
        {isOpen && (
          <motion.div layoutId={`dot-${appId}`} className="size-1 rounded-full bg-white/80 shadow-[0_0_4px_rgba(255,255,255,0.8)]" />
        )}
      </div>
    </div>
  );
}

export function Dock() {
  const mouseX = useMotionValue(Infinity);

  return (
    <div className="fixed bottom-4 left-1/2 z-[100] -translate-x-1/2">
      <div
        onMouseMove={(e) => mouseX.set(e.pageX)}
        onMouseLeave={() => mouseX.set(Infinity)}
        className="flex h-16 items-end gap-3 rounded-3xl border border-white/10 bg-black/20 px-4 pb-2 pt-2 backdrop-blur-2xl shadow-2xl"
      >
        {DOCK_APPS.map((appId) => (
          <DockIcon key={appId} appId={appId} mouseX={mouseX} />
        ))}
      </div>
    </div>
  );
}
