"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { User, UserPlus, Wine } from "lucide-react"
import type { User as UserType } from "@/app/page"

interface UserSelectionProps {
  existingUsers: UserType[]
  onSelectUser: (name: string) => void
}

export function UserSelection({ existingUsers, onSelectUser }: UserSelectionProps) {
  const [newName, setNewName] = useState("")

  const handleSubmitNew = (e: React.FormEvent) => {
    e.preventDefault()
    if (newName.trim()) {
      onSelectUser(newName.trim())
      setNewName("")
    }
  }

  return (
    <div className="flex flex-col gap-8 pt-8">
      {/* Welcome illustration */}
      <div className="flex flex-col items-center gap-4">
        <div className="w-24 h-24 rounded-full bg-primary/20 flex items-center justify-center">
          <Wine className="w-12 h-12 text-primary" />
        </div>
        <div className="text-center">
          <h2 className="text-xl font-bold">Chi sta bevendo?</h2>
          <p className="text-muted-foreground text-sm mt-1">
            Inserisci il tuo nome per iniziare
          </p>
        </div>
      </div>

      {/* New user form */}
      <div className="bg-card rounded-2xl p-5">
        <form onSubmit={handleSubmitNew} className="flex gap-3">
          <Input
            type="text"
            placeholder="Il tuo nome..."
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            className="flex-1 h-12 text-base bg-muted border-0"
            autoComplete="off"
          />
          <Button 
            type="submit" 
            size="lg" 
            className="h-12 px-5 bg-accent hover:bg-accent/90 text-accent-foreground" 
            disabled={!newName.trim()}
          >
            <UserPlus className="w-5 h-5" />
          </Button>
        </form>
      </div>

      {/* Existing users */}
      {existingUsers.length > 0 && (
        <div className="bg-card rounded-2xl p-5">
          <h3 className="text-sm font-medium text-muted-foreground mb-3">
            Membri della festa
          </h3>
          <div className="flex flex-col gap-2">
            {existingUsers.map((user) => (
              <Button
                key={user.id}
                variant="ghost"
                className="w-full h-14 justify-start text-base font-medium bg-muted/50 hover:bg-muted"
                onClick={() => onSelectUser(user.name)}
              >
                <User className="w-5 h-5 mr-3 text-primary" />
                {user.name}
              </Button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
