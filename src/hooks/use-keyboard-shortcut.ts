"use client";

import { useEffect, useCallback } from "react";

type KeyCombo = string; // e.g. "ctrl+k", "?", "Escape", "n"

function normalizeKey(event: KeyboardEvent): KeyCombo {
  const parts: string[] = [];
  if (event.ctrlKey || event.metaKey) parts.push("ctrl");
  if (event.shiftKey) parts.push("shift");
  if (event.altKey) parts.push("alt");
  parts.push(event.key.toLowerCase());
  return parts.join("+");
}

export function useKeyboardShortcut(
  combo: KeyCombo,
  handler: (event: KeyboardEvent) => void,
  options?: {
    enabled?: boolean;
    /** If true, won't fire when focus is inside an input/textarea */
    ignoreInputs?: boolean;
  }
) {
  const { enabled = true, ignoreInputs = true } = options ?? {};

  const stableHandler = useCallback(handler, [handler]);

  useEffect(() => {
    if (!enabled) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (ignoreInputs) {
        const target = event.target as HTMLElement;
        if (
          target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable
        ) {
          return;
        }
      }

      const pressed = normalizeKey(event);
      if (pressed === combo.toLowerCase()) {
        event.preventDefault();
        stableHandler(event);
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [combo, stableHandler, enabled, ignoreInputs]);
}
