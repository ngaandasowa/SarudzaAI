"use client";

import { SidebarTrigger } from "@/components/ui/sidebar";
import { Dices } from "lucide-react";
import { ThemeToggle } from "./theme-toggle";

export default function AppHeader() {
  return (
    <header className="flex h-14 items-center gap-4 border-b bg-card px-4 lg:h-[60px] lg:px-6 sticky top-0 z-10">
      <SidebarTrigger className="md:hidden" />
      <div className="flex items-center gap-2 flex-1">
        <Dices className="h-6 w-6 text-primary" />
        <h1 className="text-xl font-bold tracking-tight text-foreground">SarudzaAI</h1>
      </div>
      <ThemeToggle />
    </header>
  );
}
