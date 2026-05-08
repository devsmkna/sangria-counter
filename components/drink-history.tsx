"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Wine, Clock, Calendar, Users } from "lucide-react"
import type { UserData } from "@/app/page"

interface DrinkHistoryProps {
  userData: UserData
  allUsers: Record<string, UserData>
}

function formatTime(date: Date): string {
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
}

function isToday(date: Date): boolean {
  const today = new Date()
  return (
    date.getDate() === today.getDate() &&
    date.getMonth() === today.getMonth() &&
    date.getFullYear() === today.getFullYear()
  )
}

export function DrinkHistory({ userData, allUsers }: DrinkHistoryProps) {
  const todayDrinks = userData.drinks.filter((drink) => isToday(drink.timestamp))
  const totalDrinks = userData.drinks.length

  // Calculate stats for all users
  const allUsersStats = Object.values(allUsers)
    .map((user) => ({
      name: user.name,
      today: user.drinks.filter((d) => isToday(d.timestamp)).length,
      total: user.drinks.length,
    }))
    .sort((a, b) => b.today - a.today)

  return (
    <Card>
      <Tabs defaultValue="my-stats">
        <CardHeader className="pb-2">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="my-stats" className="text-sm">
              <Calendar className="w-4 h-4 mr-2" />
              My Stats
            </TabsTrigger>
            <TabsTrigger value="everyone" className="text-sm">
              <Users className="w-4 h-4 mr-2" />
              Everyone
            </TabsTrigger>
          </TabsList>
        </CardHeader>

        <CardContent className="pt-4">
          <TabsContent value="my-stats" className="mt-0">
            <div className="flex flex-col gap-4">
              {/* Stats summary */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-secondary rounded-lg p-4 text-center">
                  <p className="text-3xl font-bold text-primary">{todayDrinks.length}</p>
                  <p className="text-sm text-muted-foreground">Today</p>
                </div>
                <div className="bg-secondary rounded-lg p-4 text-center">
                  <p className="text-3xl font-bold text-primary">{totalDrinks}</p>
                  <p className="text-sm text-muted-foreground">All Time</p>
                </div>
              </div>

              {/* Today's timeline */}
              {todayDrinks.length > 0 && (
                <div>
                  <h3 className="font-medium text-sm text-muted-foreground mb-3 flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    Today&apos;s Timeline
                  </h3>
                  <ScrollArea className="h-48">
                    <div className="flex flex-col gap-2">
                      {[...todayDrinks].reverse().map((drink, index) => (
                        <div
                          key={drink.id}
                          className="flex items-center gap-3 bg-muted/50 rounded-lg p-3"
                        >
                          <div className="flex items-center justify-center w-8 h-8 bg-primary/10 rounded-full">
                            <Wine className="w-4 h-4 text-primary" />
                          </div>
                          <div className="flex-1">
                            <p className="font-medium">
                              Cup #{todayDrinks.length - index}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              {formatTime(drink.timestamp)}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                </div>
              )}

              {todayDrinks.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  <Wine className="w-12 h-12 mx-auto mb-3 opacity-30" />
                  <p>No drinks yet today</p>
                  <p className="text-sm">Time for some sangria!</p>
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="everyone" className="mt-0">
            <div className="flex flex-col gap-4">
              <CardTitle className="text-base">Party Leaderboard</CardTitle>
              <ScrollArea className="h-64">
                <div className="flex flex-col gap-2">
                  {allUsersStats.map((user, index) => (
                    <div
                      key={user.name}
                      className={`flex items-center gap-3 rounded-lg p-3 ${
                        user.name === userData.name ? "bg-primary/10 border border-primary/20" : "bg-muted/50"
                      }`}
                    >
                      <div className="flex items-center justify-center w-8 h-8 bg-accent rounded-full font-bold text-accent-foreground">
                        {index + 1}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate">{user.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {user.total} total
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold text-primary">{user.today}</p>
                        <p className="text-xs text-muted-foreground">today</p>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>

              {allUsersStats.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  <Users className="w-12 h-12 mx-auto mb-3 opacity-30" />
                  <p>No party members yet</p>
                </div>
              )}
            </div>
          </TabsContent>
        </CardContent>
      </Tabs>
    </Card>
  )
}
