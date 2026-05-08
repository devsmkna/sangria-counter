"use client"

import useSWR from "swr"
import { Wine, Trophy, Loader2 } from "lucide-react"

interface RankingsTabProps {
  currentUserId: string
}

interface RankingEntry {
  id: string
  name: string
  count: number
}

const fetcher = (url: string) => fetch(url).then(res => res.json())

const medalColor = (position: number) => {
  if (position === 0) return "text-yellow-500"
  if (position === 1) return "text-gray-400"
  if (position === 2) return "text-amber-700"
  return "text-muted-foreground"
}

export function RankingsTab({ currentUserId }: RankingsTabProps) {
  const { data: rankings, isLoading } = useSWR<RankingEntry[]>(
    "/api/rankings",
    fetcher,
    { refreshInterval: 5000 }
  )

  if (isLoading || !rankings) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6 pt-4">
      <h2 className="text-2xl font-bold text-center">Classifica</h2>

      {rankings.length === 0 ? (
        <p className="text-center text-muted-foreground">Nessun utente ancora.</p>
      ) : (
        <div className="flex flex-col gap-2">
          {rankings.map((entry, index) => {
            const isCurrent = entry.id === currentUserId
            return (
              <div
                key={entry.id}
                className={`flex items-center gap-4 rounded-2xl p-4 transition-colors ${
                  isCurrent ? "bg-primary/10 border border-primary/30" : "bg-card"
                }`}
              >
                <div className="w-10 flex items-center justify-center">
                  {index < 3 ? (
                    <Trophy className={`w-6 h-6 ${medalColor(index)}`} />
                  ) : (
                    <span className="text-lg font-bold text-muted-foreground">
                      {index + 1}
                    </span>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold truncate">
                    {entry.name}
                    {isCurrent && (
                      <span className="ml-2 text-xs text-primary font-normal">(tu)</span>
                    )}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Wine className="w-4 h-4 text-primary" />
                  <span className="text-xl font-bold text-primary">{entry.count}</span>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
