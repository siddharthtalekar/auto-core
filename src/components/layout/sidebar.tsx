"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Command,
  Hexagon,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { hubNav, mainNav } from "@/lib/navigation";
import { useSidebar } from "@/hooks/use-sidebar";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

function NavLink({
  href,
  icon: Icon,
  title,
  collapsed,
}: {
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  collapsed: boolean;
}) {
  const pathname = usePathname();
  const isActive =
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  const link = (
    <Link
      href={href}
      className={cn(
        "group relative flex items-center gap-2.5 rounded-md px-2 py-1.5 text-[13px] font-medium transition-colors duration-150",
        isActive
          ? "bg-white/[0.06] text-foreground"
          : "text-muted-foreground hover:bg-white/[0.04] hover:text-foreground",
        collapsed && "justify-center px-2"
      )}
    >
      {isActive && (
        <motion.span
          layoutId="sidebar-active"
          className="absolute inset-0 rounded-md bg-primary/10 ring-1 ring-primary/20"
          transition={{ type: "spring", bounce: 0.15, duration: 0.4 }}
        />
      )}
      <Icon
        className={cn(
          "relative z-10 size-4 shrink-0",
          isActive ? "text-primary" : "text-muted-foreground group-hover:text-foreground"
        )}
      />
      {!collapsed && <span className="relative z-10 truncate">{title}</span>}
    </Link>
  );

  if (collapsed) {
    return (
      <Tooltip>
        <TooltipTrigger>{link}</TooltipTrigger>
        <TooltipContent side="right" className="text-xs">
          {title}
        </TooltipContent>
      </Tooltip>
    );
  }

  return link;
}

export function Sidebar() {
  const { collapsed, toggle } = useSidebar();

  return (
    <motion.aside
      initial={false}
      animate={{ width: collapsed ? 52 : 220 }}
      transition={{ type: "spring", bounce: 0, duration: 0.35 }}
      className="relative flex h-full shrink-0 flex-col border-r border-white/[0.06] bg-sidebar"
    >
      <div className="flex h-12 items-center gap-2 border-b border-white/[0.06] px-3">
        <div className="flex size-7 shrink-0 items-center justify-center rounded-md bg-primary/15 ring-1 ring-primary/25">
          <Hexagon className="size-3.5 text-primary" strokeWidth={2.5} />
        </div>
        <AnimatePresence>
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -8 }}
              transition={{ duration: 0.2 }}
              className="flex min-w-0 flex-1 flex-col"
            >
              <span className="truncate text-[13px] font-semibold tracking-tight text-foreground">
                Personal OS
              </span>
              <span className="truncate text-[11px] text-muted-foreground">
                Second Brain
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <ScrollArea className="flex-1 px-2 py-3">
        <div className="space-y-1">
          {!collapsed && (
            <p className="mb-1.5 px-2 text-[10px] font-medium uppercase tracking-wider text-muted-foreground/70">
              Workspace
            </p>
          )}
          {mainNav.map((item) => (
            <NavLink
              key={item.href}
              href={item.href}
              icon={item.icon}
              title={item.title}
              collapsed={collapsed}
            />
          ))}
        </div>

        <Separator className="my-3 bg-white/[0.06]" />

        <div className="space-y-1">
          {!collapsed && (
            <p className="mb-1.5 px-2 text-[10px] font-medium uppercase tracking-wider text-muted-foreground/70">
              Hubs
            </p>
          )}
          {hubNav.map((item) => (
            <NavLink
              key={item.href}
              href={item.href}
              icon={item.icon}
              title={item.title}
              collapsed={collapsed}
            />
          ))}
        </div>
      </ScrollArea>

      <div className="border-t border-white/[0.06] p-2">
        {!collapsed && (
          <button
            type="button"
            onClick={() => {
              document.dispatchEvent(
                new KeyboardEvent("keydown", { key: "k", metaKey: true })
              );
            }}
            className="mb-2 flex w-full items-center gap-2 rounded-md border border-white/[0.06] bg-white/[0.02] px-2.5 py-1.5 text-left text-[12px] text-muted-foreground transition-colors hover:bg-white/[0.04] hover:text-foreground"
          >
            <Command className="size-3.5" />
            <span className="flex-1">Search...</span>
            <kbd className="rounded border border-white/[0.08] bg-white/[0.04] px-1.5 py-0.5 font-mono text-[10px]">
              ⌘K
            </kbd>
          </button>
        )}

        <Button
          variant="ghost"
          size="icon-sm"
          onClick={toggle}
          className="w-full text-muted-foreground hover:text-foreground"
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? (
            <ChevronRight className="size-4" />
          ) : (
            <ChevronLeft className="size-4" />
          )}
        </Button>
      </div>
    </motion.aside>
  );
}
