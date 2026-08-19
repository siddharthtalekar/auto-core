"use client";

import { useRef, useState } from "react";
import { motion, useDragControls } from "framer-motion";
import { APP_REGISTRY } from "./app-registry";
import { cn } from "@/lib/utils";

interface DesktopIconProps {
  appId: string;
  initialX: number;
  initialY: number;
  onOpen: (appId: string) => void;
  onMove: (appId: string, x: number, y: number) => void;
}

export function DesktopIcon({ appId, initialX, initialY, onOpen, onMove }: DesktopIconProps) {
  const appDef = APP_REGISTRY[appId];
  const dragControls = useDragControls();
  const iconRef = useRef<HTMLDivElement>(null);
  
  // Track if we're dragging so we don't trigger a click
  const [isDragging, setIsDragging] = useState(false);

  if (!appDef) return null;

  return (
    <motion.div
      ref={iconRef}
      className={cn(
        "absolute flex flex-col items-center gap-1.5 w-[80px] p-2 rounded-xl cursor-default group",
        "hover:bg-white/[0.08] transition-colors duration-200"
      )}
      initial={{ x: initialX, y: initialY }}
      animate={{ x: initialX, y: initialY }} // controlled mostly by initial, drag handles rest
      drag
      dragControls={dragControls}
      dragMomentum={false}
      onDragStart={() => setIsDragging(true)}
      onDragEnd={(_, info) => {
        setTimeout(() => setIsDragging(false), 100);
        const node = iconRef.current;
        if (node) {
          // Framer motion uses translation, we want to save absolute position relative to parent
          const rect = node.getBoundingClientRect();
          onMove(appId, rect.x, rect.y);
        }
      }}
      onPointerDown={(e) => {
        e.stopPropagation();
      }}
      onClick={(e) => {
        e.stopPropagation();
        if (!isDragging) {
          onOpen(appId);
        }
      }}
      onDoubleClick={(e) => {
        e.stopPropagation();
        if (!isDragging) {
          onOpen(appId);
        }
      }}
    >
      <div className="flex items-center justify-center size-12 rounded-2xl bg-white/[0.05] shadow-lg border border-white/[0.1] backdrop-blur-md group-hover:bg-white/[0.1] group-hover:scale-105 transition-all">
        <appDef.icon className="size-6 text-white/90 drop-shadow-md" />
      </div>
      <span className="text-[11px] font-medium text-white shadow-black drop-shadow-md text-center leading-tight">
        {appDef.title}
      </span>
    </motion.div>
  );
}
