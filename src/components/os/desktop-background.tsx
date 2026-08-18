"use client";

import { memo } from "react";
import { motion } from "framer-motion";
import { useSettings } from "@/hooks/use-settings";

export const DesktopBackground = memo(function DesktopBackground() {
  const { settings } = useSettings();

  const renderBackground = () => {
    switch (settings.wallpaper) {
      case "solid":
        return <div className="absolute inset-0 bg-[#0A0512]" />;
      case "ocean":
        return (
          <div className="absolute inset-0 bg-gradient-to-br from-blue-900 via-indigo-950 to-slate-900" />
        );
      case "sunset":
        return (
          <div className="absolute inset-0 bg-gradient-to-tr from-fuchsia-900 via-rose-950 to-[#0A0512]" />
        );
      case "mesh":
      default:
        return (
          <div className="absolute inset-0 bg-[#0A0512]">
            <motion.div
              animate={{
                scale: [1, 1.1, 1],
                x: [0, 50, 0],
                y: [0, 30, 0],
              }}
              transition={{
                duration: 20,
                repeat: Infinity,
                repeatType: "reverse",
                ease: "easeInOut",
              }}
              className="absolute -left-[20%] -top-[20%] h-[60%] w-[60%] rounded-full bg-purple-900/10 blur-[120px]"
            />
            <motion.div
              animate={{
                scale: [1, 1.2, 1],
                x: [0, -40, 0],
                y: [0, 50, 0],
              }}
              transition={{
                duration: 25,
                repeat: Infinity,
                repeatType: "reverse",
                ease: "easeInOut",
                delay: 2,
              }}
              className="absolute -right-[10%] top-[20%] h-[50%] w-[50%] rounded-full bg-indigo-900/10 blur-[120px]"
            />
            <motion.div
              animate={{
                scale: [1, 1.15, 1],
                x: [0, 30, 0],
                y: [0, -40, 0],
              }}
              transition={{
                duration: 22,
                repeat: Infinity,
                repeatType: "reverse",
                ease: "easeInOut",
                delay: 5,
              }}
              className="absolute -bottom-[20%] left-[20%] h-[60%] w-[60%] rounded-full bg-fuchsia-900/10 blur-[120px]"
            />
          </div>
        );
    }
  };

  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      {renderBackground()}

      {/* Optional: subtle noise overlay for texture */}
      <div 
        className="absolute inset-0 opacity-[0.03] mix-blend-overlay"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
        }}
      />
    </div>
  );
});
