// Central keyboard shortcut registry — single source of truth for all shortcuts
export interface Shortcut {
  id: string;
  keys: string[];        // e.g. ["Ctrl", "K"] or ["?"]
  label: string;
  description: string;
  category: "Navigation" | "Tasks" | "Notes" | "AI" | "Global";
}

export const SHORTCUTS: Shortcut[] = [
  // Global
  { id: "command-palette", keys: ["Ctrl", "K"], label: "Command Palette", description: "Open search & quick actions", category: "Global" },
  { id: "shortcuts-overlay", keys: ["?"], label: "Keyboard Shortcuts", description: "Show this help overlay", category: "Global" },
  { id: "escape", keys: ["Esc"], label: "Dismiss", description: "Close any modal or overlay", category: "Global" },

  // Navigation
  { id: "nav-dashboard", keys: ["1"], label: "Dashboard", description: "Go to Dashboard", category: "Navigation" },
  { id: "nav-tasks", keys: ["2"], label: "Tasks", description: "Go to Tasks", category: "Navigation" },
  { id: "nav-notes", keys: ["3"], label: "Notes", description: "Go to Notes", category: "Navigation" },
  { id: "nav-ai", keys: ["4"], label: "AI Chat", description: "Go to AI Chat", category: "Navigation" },

  // Tasks
  { id: "new-task", keys: ["N"], label: "New Task", description: "Open quick task creator", category: "Tasks" },

  // Notes
  { id: "new-note", keys: ["M"], label: "New Note", description: "Create a new note", category: "Notes" },

  // AI
  { id: "send-message", keys: ["Ctrl", "↵"], label: "Send Message", description: "Send AI message", category: "AI" },
];

export const shortcutsByCategory = SHORTCUTS.reduce(
  (acc, shortcut) => {
    if (!acc[shortcut.category]) acc[shortcut.category] = [];
    acc[shortcut.category].push(shortcut);
    return acc;
  },
  {} as Record<string, Shortcut[]>
);
