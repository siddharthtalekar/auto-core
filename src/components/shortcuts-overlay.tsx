"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X, Keyboard } from "lucide-react";
import { shortcutsByCategory } from "@/lib/shortcuts";
import { Button } from "@/components/ui/button";

interface ShortcutsOverlayProps {
  open: boolean;
  onClose: () => void;
}

const CATEGORY_ORDER = ["Global", "Navigation", "Tasks", "Notes", "AI"];

export function ShortcutsOverlay({ open, onClose }: ShortcutsOverlayProps) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
            onClick={onClose}
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -12 }}
            transition={{ type: "spring", bounce: 0.1, duration: 0.3 }}
            className="fixed left-1/2 top-1/2 z-50 w-full max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-xl border border-white/[0.08] bg-background shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center gap-3 border-b border-white/[0.06] px-5 py-4">
              <div className="flex size-8 items-center justify-center rounded-md bg-primary/15 ring-1 ring-primary/25">
                <Keyboard className="size-4 text-primary" />
              </div>
              <div>
                <h2 className="text-[14px] font-semibold">Keyboard Shortcuts</h2>
                <p className="text-[11px] text-muted-foreground">Press any key combo to trigger</p>
              </div>
              <Button variant="ghost" size="icon-sm" className="ml-auto" onClick={onClose}>
                <X className="size-4" />
              </Button>
            </div>

            {/* Shortcuts grid */}
            <div className="max-h-[60vh] overflow-y-auto p-5 space-y-5">
              {CATEGORY_ORDER.filter((cat) => shortcutsByCategory[cat]).map((category) => (
                <div key={category}>
                  <h3 className="mb-2.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/70">
                    {category}
                  </h3>
                  <div className="space-y-1.5">
                    {shortcutsByCategory[category].map((shortcut) => (
                      <div
                        key={shortcut.id}
                        className="flex items-center justify-between rounded-lg px-3 py-2 transition-colors hover:bg-white/[0.03]"
                      >
                        <div>
                          <span className="text-[13px] text-foreground">{shortcut.label}</span>
                          <p className="text-[11px] text-muted-foreground">{shortcut.description}</p>
                        </div>
                        <div className="flex items-center gap-1">
                          {shortcut.keys.map((key, i) => (
                            <span key={i}>
                              {i > 0 && (
                                <span className="text-[10px] text-muted-foreground/50 mx-0.5">+</span>
                              )}
                              <kbd className="inline-flex items-center rounded-md border border-white/[0.1] bg-white/[0.05] px-2 py-0.5 font-mono text-[11px] text-muted-foreground shadow-sm">
                                {key}
                              </kbd>
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-white/[0.06] px-5 py-3">
              <p className="text-[11px] text-muted-foreground/60 text-center">
                Shortcuts are disabled when typing in text fields
              </p>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
