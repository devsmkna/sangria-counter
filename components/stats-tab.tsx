"use client"

import useSWR from "swr"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Wine, Clock, Calendar, TrendingUp, Loader2 } from "lucide-react"

interface StatsTabProps {
  userId: string
}

interface Drink {
  id: string
  drunk_at: string
}

interface Stats {
  totalCount: number
  todayCount: number
  weeklyStats: { day: string; count: number }[]
  personalRecord: number
  todayDrinks: Drink[]
}

function formatTime(dateStr: string): string {
  return new Date(dateStr).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
}

const fetcher = (url: string) => fetch(url).then(res => res.json())

export function StatsTab({ userId }: StatsTabProps) {
  const { data: stats, isLoading } = useSWR<Stats>(
    `/api/stats?userId=${userId}`,
    fetcher,
    { refreshInterval: 5000 }
  )

  if (isLoading || !stats) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    )
  }

  const { totalCount, todayCount, weeklyStats, personalRecord, todayDrinks } = stats
  const maxCount = Math.max(...weeklyStats.map(s => s.count), 1)
  const avgPerDay = totalCount > 0 ? (weeklyStats.reduce((a, b) => a + b.count, 0) / 7).toFixed(1) : "0"

  // Determine which day is today (based on index - last day is today)
  const todayIndex = weeklyStats.length - 1

  return (
    <div className="flex flex-col gap-6 pt-4">
      <h2 className="text-2xl font-bold text-center">Statistiche</h2>

      {/* Time filter */}
      <div className="flex items-center justify-center gap-2">
        <Calendar className="w-4 h-4 text-muted-foreground" />
        <span className="text-sm text-muted-foreground">Questa settimana</span>
      </div>

      {/* Main stats */}
      <div className="text-center">
        <p className="text-5xl font-bold text-primary">{totalCount}</p>
        <p className="text-muted-foreground mt-1">bicchieri totali</p>
        <p className="text-sm text-muted-foreground mt-1">~ {avgPerDay} al giorno</p>
      </div>

      {/* Weekly bar chart */}
      <div className="bg-card rounded-2xl p-4">
        <div className="flex items-end justify-between gap-2 h-32">
          {weeklyStats.map((stat, index) => (
            <div key={stat.day} className="flex-1 flex flex-col items-center gap-2">
              <div className="flex-1 w-full flex items-end justify-center">
                <div
                  className={`w-full max-w-8 rounded-t-md transition-all duration-300 ${
                    index === todayIndex ? "bg-accent" : "bg-primary/60"
                  }`}
                  style={{
                    height: `${Math.max((stat.count / maxCount) * 100, 8)}%`,
                    minHeight: "8px"
                  }}
                />
              </div>
              <span className={`text-xs ${index === todayIndex ? "text-accent font-bold" : "text-muted-foreground"}`}>
                {stat.day}
              </span>
            </div>
          ))}
        </div>
        
        {/* Today's count badge */}
        <div className="flex justify-end mt-2">
          <div className="bg-accent text-accent-foreground text-sm font-bold px-3 py-1 rounded-full">
            {todayCount}
          </div>
        </div>
      </div>

      {/* Personal record */}
      <div className="bg-card rounded-2xl p-4 flex items-center gap-4">
        <div className="w-12 h-12 rounded-full bg-accent/20 flex items-center justify-center">
          <TrendingUp className="w-6 h-6 text-accent" />
        </div>
        <div className="flex-1">
          <p className="font-semibold">Record personale</p>
          <div className="flex items-center gap-2">
            <Wine className="w-4 h-4 text-primary" />
            <span className="text-lg font-bold text-primary">{personalRecord}</span>
            <span className="text-sm text-muted-foreground">bicchieri in un giorno</span>
          </div>
        </div>
      </div>

      {/* Today's timeline */}
      {todayDrinks.length > 0 && (
        <div className="bg-card rounded-2xl p-4">
          <h3 className="font-semibold mb-3 flex items-center gap-2">
            <Clock className="w-4 h-4" />
            Timeline di oggi
          </h3>
          <ScrollArea className="h-40">
            <div className="flex flex-col gap-2">
              {todayDrinks.map((drink, index) => (
                <div
                  key={drink.id}
                  className="flex items-center gap-3 bg-muted/30 rounded-lg p-3"
                >
                  <div className="flex items-center justify-center w-8 h-8 bg-primary/20 rounded-full">
                    <Wine className="w-4 h-4 text-primary" />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-sm">
                      Bicchiere #{todayDrinks.length - index}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatTime(drink.drunk_at)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        </div>
      )}
    </div>
  )
}
