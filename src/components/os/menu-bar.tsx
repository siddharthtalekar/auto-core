"use client";

import { useEffect, useState } from "react";
import { useOllamaStatus } from "@/hooks/use-ollama-status";
import { Battery, BatteryCharging, BatteryFull, BatteryLow, BatteryMedium, BatteryWarning, Wifi, WifiOff, Search, Menu as MenuIcon } from "lucide-react";
import { useWindowManager } from "@/hooks/use-window-manager";
import { APP_REGISTRY } from "@/components/os/app-registry";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function MenuBar() {
  const [time, setTime] = useState<string>("");
  const { isAvailable } = useOllamaStatus();
  const { focusedWindowId, windows, closeWindow } = useWindowManager();

  const [batteryLevel, setBatteryLevel] = useState<number | null>(null);
  const [isCharging, setIsCharging] = useState(false);
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    setIsOnline(navigator.onLine);
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    // Try to get battery API
    if ('getBattery' in navigator) {
      // @ts-ignore
      navigator.getBattery().then((battery: any) => {
        setBatteryLevel(battery.level);
        setIsCharging(battery.charging);

        battery.addEventListener('levelchange', () => setBatteryLevel(battery.level));
        battery.addEventListener('chargingchange', () => setIsCharging(battery.charging));
      });
    }

    const updateTime = () => {
      const now = new Date();
      setTime(
        now.toLocaleTimeString("en-US", {
          weekday: "short",
          month: "short",
          day: "numeric",
          hour: "numeric",
          minute: "2-digit",
        })
      );
    };
    updateTime();
    const timer = setInterval(updateTime, 1000);
    return () => {
      clearInterval(timer);
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  const focusedWindow = windows.find((w) => w.id === focusedWindowId);
  const focusedAppName = focusedWindow ? APP_REGISTRY[focusedWindow.appId]?.title : "Auto-Core";

  const renderBatteryIcon = () => {
    if (batteryLevel === null) return <BatteryMedium className="size-4" />;
    if (isCharging) return <BatteryCharging className="size-4 text-emerald-400" />;
    if (batteryLevel > 0.9) return <BatteryFull className="size-4" />;
    if (batteryLevel > 0.5) return <BatteryMedium className="size-4" />;
    if (batteryLevel > 0.2) return <BatteryLow className="size-4" />;
    return <BatteryWarning className="size-4 text-red-500" />;
  };

  return (
    <div className="fixed top-0 left-0 right-0 z-[100] flex h-7 items-center justify-between bg-black/20 px-3 text-[12px] font-medium tracking-wide text-white/90 backdrop-blur-xl border-b border-white/[0.08]">
      {/* Left side: Logo & Menus */}
      <div className="flex items-center gap-4">
        {/* Apple-style Logo replacement */}
        <DropdownMenu>
          <DropdownMenuTrigger className="flex items-center justify-center font-bold text-primary px-1 hover:text-white transition-colors outline-none">
            <MenuIcon className="size-3.5" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-48 bg-black/50 backdrop-blur-2xl border-white/10 text-white/90">
            <DropdownMenuItem onClick={() => window.location.reload()}>Restart System...</DropdownMenuItem>
            <DropdownMenuSeparator className="bg-white/10" />
            <DropdownMenuItem>Lock Screen</DropdownMenuItem>
            <DropdownMenuItem className="text-red-400 focus:text-red-300">Log Out</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        
        {/* Focused App Name (Bold) */}
        <div className="font-bold cursor-default hover:text-white transition-colors">
          {focusedAppName}
        </div>

        {/* Real menus */}
        <div className="hidden sm:flex items-center gap-4 text-white/70">
          <DropdownMenu>
            <DropdownMenuTrigger className="cursor-default hover:text-white transition-colors outline-none">File</DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-48 bg-black/50 backdrop-blur-2xl border-white/10 text-white/90">
              <DropdownMenuItem onClick={() => document.dispatchEvent(new KeyboardEvent("keydown", { key: "n" }))}>New Task</DropdownMenuItem>
              <DropdownMenuItem onClick={() => document.dispatchEvent(new KeyboardEvent("keydown", { key: "m" }))}>New Note</DropdownMenuItem>
              <DropdownMenuSeparator className="bg-white/10" />
              <DropdownMenuItem disabled>Save</DropdownMenuItem>
              <DropdownMenuItem disabled>Print...</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger className="cursor-default hover:text-white transition-colors outline-none">Window</DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-48 bg-black/50 backdrop-blur-2xl border-white/10 text-white/90">
              <DropdownMenuItem onClick={() => focusedWindowId && closeWindow(focusedWindowId)}>Close Window</DropdownMenuItem>
              <DropdownMenuSeparator className="bg-white/10" />
              {windows.map(w => (
                <DropdownMenuItem key={w.id}>{APP_REGISTRY[w.appId]?.title || w.appId}</DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          <span className="cursor-default hover:text-white transition-colors">Help</span>
        </div>
      </div>

      {/* Right side: System Tray */}
      <div className="flex items-center gap-3.5 text-white/80">
        {/* Ollama Status */}
        <div
          className="flex items-center gap-1.5 cursor-default group"
          title={isAvailable ? "Ollama Connected" : "Ollama Offline"}
        >
          <div className="relative flex size-2 items-center justify-center">
            {isAvailable && (
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            )}
            <span
              className={`relative inline-flex size-1.5 rounded-full ${
                isAvailable ? "bg-emerald-500" : "bg-white/20"
              }`}
            />
          </div>
          <span className="hidden sm:inline-block text-[11px] font-semibold tracking-wider text-white/50 group-hover:text-white/80 transition-colors">
            AI
          </span>
        </div>

        {/* Spotlight Trigger */}
        <button
          onClick={() => document.dispatchEvent(new KeyboardEvent("keydown", { key: "k", metaKey: true }))}
          className="hover:text-white transition-colors focus:outline-none"
        >
          <Search className="size-3.5" />
        </button>

        <div title={isOnline ? "Connected" : "Offline"}>
          {isOnline ? <Wifi className="size-3.5" /> : <WifiOff className="size-3.5 text-red-400" />}
        </div>
        
        <div className="flex items-center gap-1" title={batteryLevel ? `${Math.round(batteryLevel * 100)}%` : "Battery"}>
          {renderBatteryIcon()}
          {batteryLevel !== null && (
            <span className="text-[10px] tabular-nums">{Math.round(batteryLevel * 100)}%</span>
          )}
        </div>
        
        <button 
          onClick={() => document.dispatchEvent(new Event("toggle-notifications"))}
          className="hover:text-white transition-colors focus:outline-none tabular-nums"
        >
          {time}
        </button>
      </div>
    </div>
  );
}

