"use client";

import type { ReactNode } from "react";
import { ReviewProvider } from "@/lib/review-context";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/sonner";
import { AppShell } from "@/components/layout/app-shell";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <TooltipProvider>
      <ReviewProvider>
        <AppShell>{children}</AppShell>
        <Toaster />
      </ReviewProvider>
    </TooltipProvider>
  );
}
