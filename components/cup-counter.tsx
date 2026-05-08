"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Minus, Plus, UserCog } from "lucide-react"
import { SangriaCup } from "@/components/sangria-cup"
import type { UserData } from "@/app/page"

interface CupCounterProps {
  userData: UserData
  onAddDrink: () => void
  onRemoveDrink: () => void
  onSwitchUser: () => void
}

export function CupCounter({
  userData,
  onAddDrink,
  onRemoveDrink,
  onSwitchUser,
}: CupCounterProps) {
  const cupCount = userData.drinks.length
  const [isAnimating, setIsAnimating] = useState(false)
  const [lastCount, setLastCount] = useState(cupCount)

  useEffect(() => {
    if (cupCount > lastCount) {
      setIsAnimating(true)
      const timeout = setTimeout(() => setIsAnimating(false), 600)
      setLastCount(cupCount)
      return () => clearTimeout(timeout)
    }
    setLastCount(cupCount)
  }, [cupCount, lastCount])

  const handleAddDrink = () => {
    onAddDrink()
  }

  return (
    <Card className="overflow-hidden">
      <div className="bg-primary/10 px-4 py-3 flex items-center justify-between">
        <span className="font-semibold text-lg text-foreground">{userData.name}</span>
        <Button variant="ghost" size="sm" onClick={onSwitchUser} className="h-11 px-3">
          <UserCog className="w-4 h-4 mr-2" />
          Switch
        </Button>
      </div>
      <CardContent className="pt-8 pb-8">
        <div className="flex flex-col items-center gap-6">
          {/* Sangria cup illustration */}
          <SangriaCup count={cupCount} isAnimating={isAnimating} />
          
          <p className="text-muted-foreground text-lg mt-2">
            {cupCount === 1 ? "cup" : "cups"} of sangria
          </p>

          {/* Increment/Decrement buttons */}
          <div className="flex items-center gap-4 w-full max-w-xs">
            <Button
              variant="outline"
              size="lg"
              className="flex-1 h-16 text-2xl font-bold"
              onClick={onRemoveDrink}
              disabled={cupCount === 0}
            >
              <Minus className="w-8 h-8" />
            </Button>
            <Button
              size="lg"
              className="flex-1 h-16 text-2xl font-bold"
              onClick={handleAddDrink}
            >
              <Plus className="w-8 h-8" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
