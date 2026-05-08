"use client"

import { useState } from "react"
import useSWR, { mutate } from "swr"
import { UserSelection } from "@/components/user-selection"
import { HomeTab } from "@/components/home-tab"
import { StatsTab } from "@/components/stats-tab"
import { RankingsTab } from "@/components/rankings-tab"
import { BottomNav, type Tab } from "@/components/bottom-nav"
import { Settings, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"

export interface User {
  id: string
  name: string
  created_at: string
}

const fetcher = (url: string) => fetch(url).then(res => res.json())

export default function Home() {
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [activeTab, setActiveTab] = useState<Tab>("home")

  const { data: users = [], isLoading: usersLoading } = useSWR<User[]>("/api/users", fetcher)

  const handleSelectUser = async (name: string) => {
    // Check if user already exists
    const existingUser = users.find(u => u.name === name)
    if (existingUser) {
      setCurrentUser(existingUser)
      return
    }

    // Create new user
    const res = await fetch("/api/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name }),
    })

    if (res.ok) {
      const newUser = await res.json()
      mutate("/api/users")
      setCurrentUser(newUser)
    }
  }

  const handleAddDrink = async () => {
    if (!currentUser) return
    const userId = currentUser.id
    const statsKey = `/api/stats?userId=${userId}`

    mutate(
      statsKey,
      async (current: any) => {
        await fetch("/api/drinks", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ userId }),
        })
        return undefined
      },
      {
        optimisticData: (current: any) => {
          if (!current) return current
          const weeklyStats = [...(current.weeklyStats ?? [])]
          if (weeklyStats.length > 0) {
            const lastIdx = weeklyStats.length - 1
            weeklyStats[lastIdx] = { ...weeklyStats[lastIdx], count: weeklyStats[lastIdx].count + 1 }
          }
          return {
            ...current,
            todayCount: (current.todayCount ?? 0) + 1,
            totalCount: (current.totalCount ?? 0) + 1,
            personalRecord: Math.max(current.personalRecord ?? 0, (current.todayCount ?? 0) + 1),
            weeklyStats,
            todayDrinks: [
              { id: `optimistic-${Date.now()}`, drunk_at: new Date().toISOString() },
              ...(current.todayDrinks ?? []),
            ],
          }
        },
        rollbackOnError: true,
        revalidate: true,
        populateCache: false,
      }
    )

    mutate(
      "/api/rankings",
      async () => undefined,
      {
        optimisticData: (current: any) =>
          Array.isArray(current)
            ? current
                .map((e: any) => (e.id === userId ? { ...e, count: e.count + 1 } : e))
                .sort((a: any, b: any) => b.count - a.count || a.name.localeCompare(b.name))
            : current,
        rollbackOnError: true,
        revalidate: true,
        populateCache: false,
      }
    )
  }

  const handleRemoveDrink = async () => {
    if (!currentUser) return
    const userId = currentUser.id
    const statsKey = `/api/stats?userId=${userId}`

    mutate(
      statsKey,
      async () => {
        await fetch(`/api/drinks?userId=${userId}`, { method: "DELETE" })
        return undefined
      },
      {
        optimisticData: (current: any) => {
          if (!current) return current
          if ((current.todayCount ?? 0) <= 0) return current
          const weeklyStats = [...(current.weeklyStats ?? [])]
          if (weeklyStats.length > 0) {
            const lastIdx = weeklyStats.length - 1
            weeklyStats[lastIdx] = {
              ...weeklyStats[lastIdx],
              count: Math.max(0, weeklyStats[lastIdx].count - 1),
            }
          }
          return {
            ...current,
            todayCount: Math.max(0, (current.todayCount ?? 0) - 1),
            totalCount: Math.max(0, (current.totalCount ?? 0) - 1),
            weeklyStats,
            todayDrinks: (current.todayDrinks ?? []).slice(1),
          }
        },
        rollbackOnError: true,
        revalidate: true,
        populateCache: false,
      }
    )

    mutate(
      "/api/rankings",
      async () => undefined,
      {
        optimisticData: (current: any) =>
          Array.isArray(current)
            ? current
                .map((e: any) =>
                  e.id === userId ? { ...e, count: Math.max(0, e.count - 1) } : e
                )
                .sort((a: any, b: any) => b.count - a.count || a.name.localeCompare(b.name))
            : current,
        rollbackOnError: true,
        revalidate: true,
        populateCache: false,
      }
    )
  }

  const handleSwitchUser = () => {
    setCurrentUser(null)
    setActiveTab("home")
  }

  if (usersLoading) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </main>
    )
  }

  return (
    <main className="min-h-screen flex flex-col pb-20">
      {/* Header */}
      <header className="px-5 pt-6 pb-4 flex items-center justify-between">
        <div className="flex flex-col">
          <h1 className="text-3xl font-bold italic text-primary tracking-tight">Sangria</h1>
          <span className="text-xs uppercase tracking-[0.3em] text-muted-foreground -mt-1">Counter</span>
        </div>
        {currentUser && (
          <Button 
            variant="ghost" 
            size="icon" 
            className="rounded-full bg-muted/50 h-10 w-10"
            onClick={handleSwitchUser}
          >
            <Settings className="w-5 h-5 text-muted-foreground" />
          </Button>
        )}
      </header>

      <div className="flex-1 px-5">
        {!currentUser ? (
          <UserSelection
            existingUsers={users}
            onSelectUser={handleSelectUser}
          />
        ) : (
          <>
            {activeTab === "home" && (
              <HomeTab
                userId={currentUser.id}
                onAddDrink={handleAddDrink}
                onRemoveDrink={handleRemoveDrink}
              />
            )}
            {activeTab === "stats" && (
              <StatsTab userId={currentUser.id} />
            )}
            {activeTab === "rankings" && (
              <RankingsTab currentUserId={currentUser.id} />
            )}
          </>
        )}
      </div>

      {currentUser && (
        <BottomNav activeTab={activeTab} onTabChange={setActiveTab} />
      )}
    </main>
  )
}
