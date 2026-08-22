"use client";

import { useEffect, useRef, useState, memo } from "react";
import { motion, useDragControls } from "framer-motion";
import { X, Minus, Maximize2 } from "lucide-react";
import { APP_REGISTRY, OS_METRICS } from "@/components/os/app-registry";
import { useWindowManager, type WindowState } from "@/hooks/use-window-manager";
import { cn } from "@/lib/utils";
import { ErrorBoundary } from "@/components/error-boundary";

import { AppRenderer } from "./app-renderer";

interface WindowProps {
  windowState: WindowState;
}

export const Window = memo(function Window({ windowState }: WindowProps) {
  const { id, appId, position, size, isMinimized, isMaximized, zIndex } = windowState;
  const { closeWindow, minimizeWindow, maximizeWindow, focusWindow, moveWindow, resizeWindow, focusedWindowId } = useWindowManager();
  
  const appDef = APP_REGISTRY[appId];
  const isFocused = focusedWindowId === id;
  const dragControls = useDragControls();
  const windowRef = useRef<HTMLDivElement>(null);

  // --- Resize Logic ---
  const [isResizing, setIsResizing] = useState(false);
  const resizeStartRef = useRef<{ startX: number; startY: number; startW: number; startH: number } | null>(null);

  const handleResizeStart = (e: React.PointerEvent) => {
    e.stopPropagation();
    setIsResizing(true);
    focusWindow(id);
    resizeStartRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      startW: size.w,
      startH: size.h,
    };
    
    // Add event listeners to document for smooth dragging outside the handle
    document.addEventListener("pointermove", handleResizeMove);
    document.addEventListener("pointerup", handleResizeEnd);
  };

  const handleResizeMove = (e: PointerEvent) => {
    if (!resizeStartRef.current) return;
    const { startX, startY, startW, startH } = resizeStartRef.current;
    
    const newW = Math.max(appDef.minSize.w, startW + (e.clientX - startX));
    const newH = Math.max(appDef.minSize.h, startH + (e.clientY - startY));
    
    resizeWindow(id, { w: newW, h: newH });
  };

  const handleResizeEnd = () => {
    setIsResizing(false);
    resizeStartRef.current = null;
    document.removeEventListener("pointermove", handleResizeMove);
    document.removeEventListener("pointerup", handleResizeEnd);
  };

  // --- Render ---
  if (!appDef) return null;

  // Render minimized state (hidden offscreen or scaled down)
  // We'll actually let the parent orchestrator handle hiding it, or we animate to 0 opacity.
  if (isMinimized) return null;

  return (
    <motion.div
      ref={windowRef}
      onPointerDown={(e) => {
        e.stopPropagation();
        focusWindow(id);
      }}
      drag={!isMaximized}
      dragControls={dragControls}
      dragListener={false}
      dragMomentum={false}
      onDragEnd={(_, info) => {
        const node = windowRef.current;
        if (node) {
           const rect = node.getBoundingClientRect();
           const SNAP_THRESHOLD = 20;
           
           if (rect.x <= SNAP_THRESHOLD) {
             // Snap Left
             moveWindow(id, { x: 0, y: OS_METRICS.MENU_BAR_HEIGHT });
             resizeWindow(id, { w: window.innerWidth / 2, h: window.innerHeight - OS_METRICS.MENU_BAR_HEIGHT });
           } else if (rect.x + rect.width >= window.innerWidth - SNAP_THRESHOLD) {
             // Snap Right
             moveWindow(id, { x: window.innerWidth / 2, y: OS_METRICS.MENU_BAR_HEIGHT });
             resizeWindow(id, { w: window.innerWidth / 2, h: window.innerHeight - OS_METRICS.MENU_BAR_HEIGHT });
           } else if (rect.y <= OS_METRICS.MENU_BAR_HEIGHT + SNAP_THRESHOLD && !isMaximized) {
             // Snap Top (Maximize)
             maximizeWindow(id);
           } else {
             // Normal
             moveWindow(id, { x: rect.x, y: Math.max(rect.y, OS_METRICS.MENU_BAR_HEIGHT) });
           }
        }
      }}
      initial={{ opacity: 0, scale: 0.95, y: 10 }}
      animate={{
        opacity: 1,
        scale: 1,
        y: 0,
        x: isMaximized ? 0 : position.x,
        top: isMaximized ? OS_METRICS.MENU_BAR_HEIGHT : position.y,
        width: isMaximized ? "100vw" : size.w,
        height: isMaximized ? `calc(100vh - ${OS_METRICS.MENU_BAR_HEIGHT}px)` : size.h,
        zIndex,
      }}
      transition={{ type: "spring", bounce: 0.1, duration: 0.4 }}
      className={cn(
        "absolute flex flex-col overflow-hidden rounded-xl border border-white/[0.12] bg-[#0A0512]/90 backdrop-blur-2xl shadow-2xl",
        isFocused ? "ring-1 ring-white/[0.05]" : "opacity-95"
      )}
      style={{
        // Ensure bounds if needed
        minWidth: appDef.minSize.w,
        minHeight: appDef.minSize.h,
      }}
    >
      {/* Title Bar */}
      <div
        className="group/titlebar flex h-10 shrink-0 items-center justify-between border-b border-white/[0.08] bg-white/[0.02] px-3"
        onPointerDown={(e) => {
          focusWindow(id);
          dragControls.start(e);
        }}
        onDoubleClick={() => maximizeWindow(id)}
      >
        {/* Traffic Lights */}
        <div className="flex items-center gap-2 w-20">
          <button
            onClick={(e) => { e.stopPropagation(); closeWindow(id); }}
            className="group/btn flex size-3 items-center justify-center rounded-full bg-[#FF5F57] border border-black/10 hover:bg-[#FF5F57]/90"
          >
            <X className="size-2 text-black/60 opacity-0 group-hover/btn:opacity-100 transition-opacity" />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); minimizeWindow(id); }}
            className="group/btn flex size-3 items-center justify-center rounded-full bg-[#FFBD2E] border border-black/10 hover:bg-[#FFBD2E]/90"
          >
            <Minus className="size-2 text-black/60 opacity-0 group-hover/btn:opacity-100 transition-opacity" />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); maximizeWindow(id); }}
            className="group/btn flex size-3 items-center justify-center rounded-full bg-[#28C840] border border-black/10 hover:bg-[#28C840]/90"
          >
            <Maximize2 className="size-2 text-black/60 opacity-0 group-hover/btn:opacity-100 transition-opacity" />
          </button>
        </div>

        {/* Title */}
        <div className="flex items-center gap-2 pointer-events-none text-muted-foreground transition-colors group-hover/titlebar:text-foreground">
           <appDef.icon className="size-3.5" />
           <span className="text-[12px] font-semibold tracking-wide">{appDef.title}</span>
        </div>

        <div className="w-20" /> {/* Balance spacer */}
      </div>

      {/* Window Content Area */}
      <div className="flex-1 relative overflow-hidden bg-background/50">
        {/* An overlay that absorbs clicks when window is not focused to prevent accidental interaction in the app content */}
        {!isFocused && (
          <div className="absolute inset-0 z-50 bg-black/5" />
        )}
        
        <ErrorBoundary>
          <AppRenderer appId={appId} />
        </ErrorBoundary>
      </div>

      {/* Resize Handle (bottom-right) */}
      {!isMaximized && (
        <div
          className="absolute bottom-0 right-0 z-50 h-4 w-4 cursor-nwse-resize"
          onPointerDown={handleResizeStart}
        />
      )}
    </motion.div>
  );
});
