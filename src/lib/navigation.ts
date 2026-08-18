import {
  BookOpen,
  Briefcase,
  Code2,
  FileText,
  LayoutDashboard,
  ListTodo,
  Settings,
  Sparkles,
  type LucideIcon,
} from "lucide-react";

export type NavItem = {
  title: string;
  href: string;
  icon: LucideIcon;
  description?: string;
  hub?: "study" | "developer" | "business";
};

export const mainNav: NavItem[] = [
  {
    title: "Dashboard",
    href: "/",
    icon: LayoutDashboard,
    description: "Overview of all workflows",
  },
  {
    title: "Tasks",
    href: "/tasks",
    icon: ListTodo,
    description: "Kanban and list views",
  },
  {
    title: "Notes",
    href: "/notes",
    icon: FileText,
    description: "Markdown notes and snippets",
  },
  {
    title: "AI Assistant",
    href: "/ai",
    icon: Sparkles,
    description: "Local Ollama chat",
  },
  {
    title: "Settings",
    href: "/settings",
    icon: Settings,
    description: "Preferences and configuration",
  },
];

export const hubNav: NavItem[] = [
  {
    title: "Study",
    href: "/study",
    icon: BookOpen,
    description: "Academic workflows",
    hub: "study",
  },
  {
    title: "Developer",
    href: "/developer",
    icon: Code2,
    description: "Software projects",
    hub: "developer",
  },
  {
    title: "Business",
    href: "/business",
    icon: Briefcase,
    description: "Entrepreneurial projects",
    hub: "business",
  },
];

export const commandActions = [
  {
    id: "new-task",
    label: "Add task",
    description: "Create a new task in backlog",
    href: "/tasks",
  },
  {
    id: "new-note",
    label: "New note",
    description: "Start a markdown note or snippet",
    href: "/notes",
  },
  {
    id: "open-ai",
    label: "Open AI Assistant",
    description: "Chat with local Ollama model",
    href: "/ai",
  },
];
