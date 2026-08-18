"use client";

import { usePathname } from "next/navigation";
import { Bell, Command, Search, Sparkles } from "lucide-react";

import { mainNav, hubNav } from "@/lib/navigation";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

function getPageTitle(pathname: string): string {
  const allNav = [...mainNav, ...hubNav];
  const match = allNav.find((item) =>
    item.href === "/" ? pathname === "/" : pathname.startsWith(item.href)
  );
  return match?.title ?? "Personal OS";
}

export function Topbar() {
  const pathname = usePathname();
  const title = getPageTitle(pathname);

  return (
    <header className="flex h-12 shrink-0 items-center justify-between border-b border-white/[0.06] bg-background/60 px-4 backdrop-blur-xl">
      <div className="flex items-center gap-3">
        <h1 className="text-[13px] font-medium tracking-tight text-foreground">
          {title}
        </h1>
        <Separator orientation="vertical" className="h-4 bg-white/[0.08]" />
        <span className="text-[12px] text-muted-foreground">
          Phase 1 MVP
        </span>
      </div>

      <div className="flex items-center gap-1.5">
        <Button
          variant="ghost"
          size="sm"
          className="h-7 gap-1.5 px-2.5 text-[12px] text-muted-foreground hover:text-foreground"
          onClick={() => {
            document.dispatchEvent(
              new KeyboardEvent("keydown", { key: "k", metaKey: true })
            );
          }}
        >
          <Search className="size-3.5" />
          <span className="hidden sm:inline">Search</span>
          <kbd className="ml-1 hidden rounded border border-white/[0.08] bg-white/[0.04] px-1.5 py-0.5 font-mono text-[10px] sm:inline">
            ⌘K
          </kbd>
        </Button>

        <Button
          variant="ghost"
          size="icon-sm"
          className="text-muted-foreground hover:text-foreground"
          aria-label="Notifications"
        >
          <Bell className="size-3.5" />
        </Button>

        <Button
          variant="ghost"
          size="icon-sm"
          className="text-muted-foreground hover:text-primary"
          aria-label="AI Assistant"
          onClick={() => {
            window.location.href = "/ai";
          }}
        >
          <Sparkles className="size-3.5" />
        </Button>
      </div>
    </header>
  );
}
