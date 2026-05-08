import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

export async function GET(request: Request) {
  const supabase = await createClient()
  const { searchParams } = new URL(request.url)
  const userId = searchParams.get("userId")
  
  if (!userId) {
    return NextResponse.json({ error: "userId is required" }, { status: 400 })
  }
  
  // Get today's start timestamp in UTC
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const todayISO = today.toISOString()
  
  // Get total count
  const { count: totalCount, error: totalError } = await supabase
    .from("sangria_drinks")
    .select("*", { count: "exact", head: true })
    .eq("user_id", userId)
  
  if (totalError) {
    return NextResponse.json({ error: totalError.message }, { status: 500 })
  }
  
  // Get today's count
  const { count: todayCount, error: todayError } = await supabase
    .from("sangria_drinks")
    .select("*", { count: "exact", head: true })
    .eq("user_id", userId)
    .gte("drunk_at", todayISO)
  
  if (todayError) {
    return NextResponse.json({ error: todayError.message }, { status: 500 })
  }
  
  // Get weekly stats (last 7 days)
  const weekAgo = new Date()
  weekAgo.setDate(weekAgo.getDate() - 6)
  weekAgo.setHours(0, 0, 0, 0)
  
  const { data: weeklyDrinks, error: weeklyError } = await supabase
    .from("sangria_drinks")
    .select("drunk_at")
    .eq("user_id", userId)
    .gte("drunk_at", weekAgo.toISOString())
    .order("drunk_at")
  
  if (weeklyError) {
    return NextResponse.json({ error: weeklyError.message }, { status: 500 })
  }
  
  // Group by day of week
  const days = ["LUN", "MAR", "MER", "GIO", "VEN", "SAB", "DOM"]
  const weeklyStats = days.map((day, index) => {
    const targetDate = new Date(weekAgo)
    targetDate.setDate(weekAgo.getDate() + index)
    const dateStr = targetDate.toISOString().split("T")[0]
    
    const count = weeklyDrinks?.filter(d => {
      const drinkDate = new Date(d.drunk_at).toISOString().split("T")[0]
      return drinkDate === dateStr
    }).length || 0
    
    return { day, count }
  })
  
  // Get personal record (max in a single day)
  const { data: allDrinks, error: allError } = await supabase
    .from("sangria_drinks")
    .select("drunk_at")
    .eq("user_id", userId)
  
  if (allError) {
    return NextResponse.json({ error: allError.message }, { status: 500 })
  }
  
  // Calculate max drinks in a single day
  const drinksByDay: Record<string, number> = {}
  allDrinks?.forEach(d => {
    const dateStr = new Date(d.drunk_at).toISOString().split("T")[0]
    drinksByDay[dateStr] = (drinksByDay[dateStr] || 0) + 1
  })
  const personalRecord = Math.max(0, ...Object.values(drinksByDay))
  
  // Get today's drinks with timestamps for timeline
  const { data: todayDrinks, error: todayDrinksError } = await supabase
    .from("sangria_drinks")
    .select("id, drunk_at")
    .eq("user_id", userId)
    .gte("drunk_at", todayISO)
    .order("drunk_at", { ascending: false })
  
  if (todayDrinksError) {
    return NextResponse.json({ error: todayDrinksError.message }, { status: 500 })
  }
  
  return NextResponse.json({
    totalCount: totalCount || 0,
    todayCount: todayCount || 0,
    weeklyStats,
    personalRecord,
    todayDrinks: todayDrinks || []
  })
}
