"use client"

import { useState, useEffect } from "react"
import useSWR from "swr"
import { SangriaCup } from "@/components/sangria-cup"
import { Wine, Plus, Minus, Loader2 } from "lucide-react"

interface HomeTabProps {
  userId: string
  onAddDrink: () => void
  onRemoveDrink: () => void
}

interface Stats {
  todayCount: number
  totalCount: number
}

const fetcher = (url: string) => fetch(url).then(res => res.json())

export function HomeTab({ userId, onAddDrink, onRemoveDrink }: HomeTabProps) {
  const { data: stats, isLoading } = useSWR<Stats>(
    `/api/stats?userId=${userId}`,
    fetcher,
    { refreshInterval: 5000 }
  )

  const todayCount = stats?.todayCount ?? 0
  const [isAnimating, setIsAnimating] = useState(false)
  const [lastCount, setLastCount] = useState(todayCount)
  const [showRipple, setShowRipple] = useState(false)

  useEffect(() => {
    if (todayCount > lastCount) {
      setIsAnimating(true)
      const timeout = setTimeout(() => setIsAnimating(false), 600)
      setLastCount(todayCount)
      return () => clearTimeout(timeout)
    }
    setLastCount(todayCount)
  }, [todayCount, lastCount])

  const handleAddDrink = () => {
    setShowRipple(true)
    setTimeout(() => setShowRipple(false), 500)
    onAddDrink()
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="flex flex-col items-center gap-6 pt-4">
      {/* Question text */}
      <p className="text-lg text-center text-foreground/90">
        Quanti bicchieri<br />di sangria hai bevuto?
      </p>

      {/* Glass container with add button */}
      <div className="relative">
        <SangriaCup count={todayCount} isAnimating={isAnimating} />
        
        {/* Floating + button */}
        <button
          onClick={handleAddDrink}
          className="absolute -right-4 bottom-16 w-14 h-14 rounded-full bg-accent text-accent-foreground flex items-center justify-center shadow-lg shadow-accent/40 active:scale-95 transition-transform"
        >
          {showRipple && (
            <span className="absolute inset-0 rounded-full bg-accent animate-[ripple_0.5s_ease-out]" />
          )}
          <Plus className="w-7 h-7 relative z-10" strokeWidth={3} />
        </button>

        {/* Small minus button */}
        {todayCount > 0 && (
          <button
            onClick={onRemoveDrink}
            className="absolute -left-2 bottom-16 w-10 h-10 rounded-full bg-muted text-muted-foreground flex items-center justify-center shadow-md active:scale-95 transition-transform"
          >
            <Minus className="w-5 h-5" strokeWidth={2.5} />
          </button>
        )}
      </div>

      {/* Counter card */}
      <div className="w-full max-w-xs bg-card rounded-2xl p-4 flex items-center justify-center gap-3 shadow-lg">
        <Wine className="w-5 h-5 text-primary" />
        <span className="text-3xl font-bold text-foreground">{todayCount}</span>
        <span className="text-muted-foreground">bicchieri bevuti</span>
      </div>
    </div>
  )
}
