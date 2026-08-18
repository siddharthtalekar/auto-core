"use client";

import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState, useEffect } from "react";
import { ThemeProvider } from "next-themes";
import { WindowManagerProvider } from "@/hooks/use-window-manager";
import { useSettings } from "@/hooks/use-settings";

function ThemeApplier() {
  const { settings } = useSettings();
  
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", settings.accentColor);
  }, [settings.accentColor]);

  return null;
}

export function AppProviders({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 1000 * 60 * 5, // 5 minutes
            refetchOnWindowFocus: false,
          },
        },
      })
  );

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider attribute="class" defaultTheme="dark" forcedTheme="dark">
        <ThemeApplier />
        <WindowManagerProvider>
          <TooltipProvider delay={0}>{children}</TooltipProvider>
        </WindowManagerProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
