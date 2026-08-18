"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, FileText, ListTodo, Search } from "lucide-react";

import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command";
import { commandActions, hubNav, mainNav } from "@/lib/navigation";

interface SearchResult {
  tasks: { id: string; title: string; hub: string; status: string }[];
  notes: { id: string; title: string; type: string; snippet: string }[];
}

interface CommandPaletteProps {
  onNewTask?: () => void;
}

export function CommandPalette({ onNewTask }: CommandPaletteProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SearchResult | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const router = useRouter();

  // Ctrl+K to open
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        setOpen((prev) => !prev);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  // Debounced search
  useEffect(() => {
    if (!query.trim() || query.length < 2) {
      setSearchResults(null);
      return;
    }

    const timeout = setTimeout(async () => {
      setIsSearching(true);
      try {
        const res = await fetch(`/api/v1/search?q=${encodeURIComponent(query)}`);
        if (res.ok) {
          setSearchResults(await res.json());
        }
      } catch {
        // silently fail
      } finally {
        setIsSearching(false);
      }
    }, 200);

    return () => clearTimeout(timeout);
  }, [query]);

  const navigate = useCallback(
    (href: string) => {
      setOpen(false);
      setQuery("");
      router.push(href);
    },
    [router]
  );

  const handleAction = useCallback(
    (actionId: string, href: string) => {
      setOpen(false);
      setQuery("");
      if (actionId === "new-task" && onNewTask) {
        onNewTask();
      } else {
        router.push(href);
      }
    },
    [router, onNewTask]
  );

  const hasSearchResults =
    searchResults && (searchResults.tasks.length > 0 || searchResults.notes.length > 0);

  return (
    <CommandDialog
      open={open}
      onOpenChange={(v) => {
        setOpen(v);
        if (!v) setQuery("");
      }}
    >
      <CommandInput
        placeholder="Search pages, tasks, notes, and actions..."
        value={query}
        onValueChange={setQuery}
      />
      <CommandList>
        <CommandEmpty>
          {isSearching ? (
            <div className="flex items-center justify-center gap-2 py-4 text-[13px] text-muted-foreground">
              <Search className="size-3.5 animate-pulse" />
              Searching…
            </div>
          ) : (
            "No results found."
          )}
        </CommandEmpty>

        {/* Live search results */}
        {hasSearchResults && (
          <>
            {searchResults.tasks.length > 0 && (
              <CommandGroup heading="Tasks">
                {searchResults.tasks.map((task) => (
                  <CommandItem
                    key={`task-${task.id}`}
                    value={task.title}
                    onSelect={() => navigate("/tasks")}
                  >
                    <ListTodo className="size-4 text-muted-foreground" />
                    <div className="flex flex-col min-w-0">
                      <span className="truncate">{task.title}</span>
                      <span className="text-[11px] text-muted-foreground">
                        {task.hub} · {task.status}
                      </span>
                    </div>
                  </CommandItem>
                ))}
              </CommandGroup>
            )}

            {searchResults.notes.length > 0 && (
              <CommandGroup heading="Notes">
                {searchResults.notes.map((note) => (
                  <CommandItem
                    key={`note-${note.id}`}
                    value={note.title}
                    onSelect={() => navigate("/notes")}
                  >
                    <FileText className="size-4 text-muted-foreground" />
                    <div className="flex flex-col min-w-0">
                      <span className="truncate">{note.title}</span>
                      <span className="truncate text-[11px] text-muted-foreground">
                        {note.snippet}
                      </span>
                    </div>
                  </CommandItem>
                ))}
              </CommandGroup>
            )}

            <CommandSeparator />
          </>
        )}

        {/* Navigation (hide when search results are shown) */}
        {!hasSearchResults && (
          <>
            <CommandGroup heading="Navigation">
              {mainNav.map((item) => {
                const Icon = item.icon;
                return (
                  <CommandItem
                    key={item.href}
                    value={`${item.title} ${item.description}`}
                    onSelect={() => navigate(item.href)}
                  >
                    <Icon className="size-4 text-muted-foreground" />
                    <div className="flex flex-col">
                      <span>{item.title}</span>
                      {item.description && (
                        <span className="text-[11px] text-muted-foreground">
                          {item.description}
                        </span>
                      )}
                    </div>
                  </CommandItem>
                );
              })}
            </CommandGroup>

            <CommandSeparator />

            <CommandGroup heading="Hubs">
              {hubNav.map((item) => {
                const Icon = item.icon;
                return (
                  <CommandItem
                    key={item.href}
                    value={`${item.title} ${item.description}`}
                    onSelect={() => navigate(item.href)}
                  >
                    <Icon className="size-4 text-muted-foreground" />
                    <div className="flex flex-col">
                      <span>{item.title}</span>
                      {item.description && (
                        <span className="text-[11px] text-muted-foreground">
                          {item.description}
                        </span>
                      )}
                    </div>
                  </CommandItem>
                );
              })}
            </CommandGroup>

            <CommandSeparator />
          </>
        )}

        <CommandGroup heading="Actions">
          {commandActions.map((action) => (
            <CommandItem
              key={action.id}
              value={`${action.label} ${action.description}`}
              onSelect={() => handleAction(action.id, action.href)}
            >
              <Plus className="size-4 text-primary" />
              <div className="flex flex-col">
                <span>{action.label}</span>
                <span className="text-[11px] text-muted-foreground">
                  {action.description}
                </span>
              </div>
              <CommandShortcut>↵</CommandShortcut>
            </CommandItem>
          ))}
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}
