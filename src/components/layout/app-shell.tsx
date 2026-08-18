"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";

import { SidebarContext, useSidebarState } from "@/hooks/use-sidebar";
import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";
import { CommandPalette } from "@/components/layout/command-palette";
import { CreateTaskModal } from "@/components/tasks/create-task-modal";
import { ShortcutsOverlay } from "@/components/shortcuts-overlay";
import { useKeyboardShortcut } from "@/hooks/use-keyboard-shortcut";
import { useNotes } from "@/hooks/use-notes";

interface AppShellProps {
  children: React.ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  const sidebar = useSidebarState();
  const router = useRouter();
  const { createNote } = useNotes();

  const [createTaskOpen, setCreateTaskOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);

  // N — new task (from anywhere, not in inputs)
  useKeyboardShortcut("n", useCallback(() => setCreateTaskOpen(true), []), { ignoreInputs: true });

  // M — new note
  useKeyboardShortcut(
    "m",
    useCallback(async () => {
      await createNote({ title: "New Note", type: "idea", content: "" });
      router.push("/notes");
    }, [createNote, router]),
    { ignoreInputs: true }
  );

  // ? — shortcuts overlay
  useKeyboardShortcut("?", useCallback(() => setShortcutsOpen((v) => !v), []), { ignoreInputs: true });

  // 1–4 — navigation
  useKeyboardShortcut("1", useCallback(() => router.push("/"), [router]), { ignoreInputs: true });
  useKeyboardShortcut("2", useCallback(() => router.push("/tasks"), [router]), { ignoreInputs: true });
  useKeyboardShortcut("3", useCallback(() => router.push("/notes"), [router]), { ignoreInputs: true });
  useKeyboardShortcut("4", useCallback(() => router.push("/ai"), [router]), { ignoreInputs: true });

  return (
    <SidebarContext.Provider value={sidebar}>
      <div className="flex h-screen overflow-hidden bg-background">
        <Sidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <Topbar />
          <main className="flex-1 overflow-auto">{children}</main>
        </div>

        {/* Global overlays */}
        <CommandPalette onNewTask={() => setCreateTaskOpen(true)} />
        <CreateTaskModal open={createTaskOpen} onClose={() => setCreateTaskOpen(false)} />
        <ShortcutsOverlay open={shortcutsOpen} onClose={() => setShortcutsOpen(false)} />
      </div>
    </SidebarContext.Provider>
  );
}
