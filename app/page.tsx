"use client"

import { useState } from "react"
import useSWR, { mutate } from "swr"
import { UserSelection } from "@/components/user-selection"
import { HomeTab } from "@/components/home-tab"
import { StatsTab } from "@/components/stats-tab"
import { BottomNav } from "@/components/bottom-nav"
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
  const [activeTab, setActiveTab] = useState<"home" | "stats">("home")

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
    
    await fetch("/api/drinks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: currentUser.id }),
    })

    // Revalidate stats
    mutate(`/api/stats?userId=${currentUser.id}`)
  }

  const handleRemoveDrink = async () => {
    if (!currentUser) return
    
    await fetch(`/api/drinks?userId=${currentUser.id}`, {
      method: "DELETE",
    })

    // Revalidate stats
    mutate(`/api/stats?userId=${currentUser.id}`)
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
          </>
        )}
      </div>

      {currentUser && (
        <BottomNav activeTab={activeTab} onTabChange={setActiveTab} />
      )}
    </main>
  )
}
