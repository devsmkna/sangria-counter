import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

export async function GET() {
  const supabase = await createClient()

  const { data: users, error: usersError } = await supabase
    .from("sangria_users")
    .select("id, name")

  if (usersError) {
    return NextResponse.json({ error: usersError.message }, { status: 500 })
  }

  const { data: drinks, error: drinksError } = await supabase
    .from("sangria_drinks")
    .select("user_id")

  if (drinksError) {
    return NextResponse.json({ error: drinksError.message }, { status: 500 })
  }

  const counts: Record<string, number> = {}
  drinks?.forEach(d => {
    counts[d.user_id] = (counts[d.user_id] || 0) + 1
  })

  const rankings = (users || [])
    .map(u => ({ id: u.id, name: u.name, count: counts[u.id] || 0 }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))

  return NextResponse.json(rankings)
}
