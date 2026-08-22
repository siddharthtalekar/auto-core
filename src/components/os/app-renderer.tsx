import dynamic from "next/dynamic";
import { Suspense } from "react";
import { Loader2 } from "lucide-react";

const Apps = {
  dashboard: dynamic(() => import("@/app/(app)/page")),
  tasks: dynamic(() => import("@/app/(app)/tasks/page")),
  notes: dynamic(() => import("@/app/(app)/notes/page")),
  ai: dynamic(() => import("@/app/(app)/ai/page")),
  study: dynamic(() => import("@/app/(app)/study/page")),
  developer: dynamic(() => import("@/app/(app)/developer/page")),
  business: dynamic(() => import("@/app/(app)/business/page")),
  habits: dynamic(() => import("@/app/(app)/habits/page")),
  settings: dynamic(() => import("@/app/(app)/settings/page")),
  calculator: dynamic(() => import("@/app/(app)/calculator/page")),
  files: dynamic(() => import("@/app/(app)/files/page")),
  quiz: dynamic(() => import("@/app/(app)/quiz/page")),
  calendar: dynamic(() => import("@/app/(app)/calendar/page")),
};

export function AppRenderer({ appId }: { appId: string }) {
  const AppComp = Apps[appId as keyof typeof Apps];

  if (!AppComp) {
    return <div className="p-6 text-white/50">App not found: {appId}</div>;
  }

  return (
    <div className="h-full w-full overflow-auto text-foreground">
      <Suspense
        fallback={
          <div className="flex h-full w-full items-center justify-center">
            <Loader2 className="size-6 animate-spin text-white/20" />
          </div>
        }
      >
        <AppComp />
      </Suspense>
    </div>
  );
}
