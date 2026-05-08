"use client"

import { Wine, BarChart3, Trophy } from "lucide-react"

export type Tab = "home" | "stats" | "rankings"

interface BottomNavProps {
  activeTab: Tab
  onTabChange: (tab: Tab) => void
}

export function BottomNav({ activeTab, onTabChange }: BottomNavProps) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-card border-t border-border px-6 py-3 pb-6">
      <div className="flex items-center justify-around max-w-md mx-auto">
        <button
          onClick={() => onTabChange("home")}
          className={`flex flex-col items-center gap-1 px-6 py-2 rounded-lg transition-colors ${
            activeTab === "home"
              ? "text-primary"
              : "text-muted-foreground"
          }`}
        >
          <Wine className="w-6 h-6" />
          <span className="text-xs font-medium">Home</span>
        </button>

        <button
          onClick={() => onTabChange("stats")}
          className={`flex flex-col items-center gap-1 px-6 py-2 rounded-lg transition-colors ${
            activeTab === "stats"
              ? "text-primary"
              : "text-muted-foreground"
          }`}
        >
          <BarChart3 className="w-6 h-6" />
          <span className="text-xs font-medium">Statistiche</span>
        </button>

        <button
          onClick={() => onTabChange("rankings")}
          className={`flex flex-col items-center gap-1 px-6 py-2 rounded-lg transition-colors ${
            activeTab === "rankings"
              ? "text-primary"
              : "text-muted-foreground"
          }`}
        >
          <Trophy className="w-6 h-6" />
          <span className="text-xs font-medium">Classifica</span>
        </button>
      </div>
    </nav>
  )
}
