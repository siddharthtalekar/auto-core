import {
  BookOpen,
  Briefcase,
  Code2,
  FileText,
  Flame,
  LayoutDashboard,
  ListTodo,
  Settings,
  Sparkles,
  Calculator,
  FolderOpen,
  Gamepad2,
  Calendar,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

export interface AppDef {
  id: string;
  title: string;
  icon: LucideIcon;
  defaultSize: { w: number; h: number };
  minSize: { w: number; h: number };
}

export const APP_REGISTRY: Record<string, AppDef> = {
  dashboard: {
    id: "dashboard",
    title: "Dashboard",
    icon: LayoutDashboard,
    defaultSize: { w: 920, h: 660 },
    minSize: { w: 600, h: 400 },
  },
  tasks: {
    id: "tasks",
    title: "Tasks",
    icon: ListTodo,
    defaultSize: { w: 1100, h: 720 },
    minSize: { w: 700, h: 500 },
  },
  notes: {
    id: "notes",
    title: "Notes",
    icon: FileText,
    defaultSize: { w: 960, h: 680 },
    minSize: { w: 600, h: 450 },
  },
  ai: {
    id: "ai",
    title: "AI Chat",
    icon: Sparkles,
    defaultSize: { w: 800, h: 700 },
    minSize: { w: 500, h: 500 },
  },
  study: {
    id: "study",
    title: "Study Hub",
    icon: BookOpen,
    defaultSize: { w: 900, h: 660 },
    minSize: { w: 600, h: 450 },
  },
  developer: {
    id: "developer",
    title: "Developer Hub",
    icon: Code2,
    defaultSize: { w: 900, h: 660 },
    minSize: { w: 600, h: 450 },
  },
  business: {
    id: "business",
    title: "Business Hub",
    icon: Briefcase,
    defaultSize: { w: 900, h: 660 },
    minSize: { w: 600, h: 450 },
  },
  habits: {
    id: "habits",
    title: "Habits",
    icon: Flame,
    defaultSize: { w: 720, h: 620 },
    minSize: { w: 480, h: 400 },
  },
  settings: {
    id: "settings",
    title: "Settings",
    icon: Settings,
    defaultSize: { w: 720, h: 560 },
    minSize: { w: 500, h: 400 },
  },
  calculator: {
    id: "calculator",
    title: "Calculator",
    icon: Calculator,
    defaultSize: { w: 320, h: 480 },
    minSize: { w: 320, h: 480 },
  },
  files: {
    id: "files",
    title: "Files",
    icon: FolderOpen,
    defaultSize: { w: 860, h: 600 },
    minSize: { w: 600, h: 400 },
  },
  quiz: {
    id: "quiz",
    title: "Quiz",
    icon: Gamepad2,
    defaultSize: { w: 900, h: 660 },
    minSize: { w: 600, h: 450 },
  },
  calendar: {
    id: "calendar",
    title: "Calendar",
    icon: Calendar,
    defaultSize: { w: 960, h: 720 },
    minSize: { w: 600, h: 500 },
  },
};

/** Map URL pathname → appId for deep-link auto-open */
export const PATHNAME_TO_APP: Record<string, string> = {
  "/": "dashboard",
  "/tasks": "tasks",
  "/notes": "notes",
  "/ai": "ai",
  "/study": "study",
  "/developer": "developer",
  "/business": "business",
  "/habits": "habits",
  "/settings": "settings",
  "/calculator": "calculator",
  "/files": "files",
  "/quiz": "quiz",
  "/calendar": "calendar",
};

/** Pixel constants shared across OS components */
export const OS_METRICS = {
  MENU_BAR_HEIGHT: 28,
  DOCK_TOTAL_HEIGHT: 84, // dock panel + bottom margin
  WINDOW_TITLE_HEIGHT: 40,
} as const;
