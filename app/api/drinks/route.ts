import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

export async function GET(request: Request) {
  const supabase = await createClient()
  const { searchParams } = new URL(request.url)
  const userId = searchParams.get("userId")
  
  if (!userId) {
    return NextResponse.json({ error: "userId is required" }, { status: 400 })
  }
  
  const { data: drinks, error } = await supabase
    .from("sangria_drinks")
    .select("id, drunk_at")
    .eq("user_id", userId)
    .order("drunk_at", { ascending: false })
  
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
  
  return NextResponse.json(drinks)
}

export async function POST(request: Request) {
  const supabase = await createClient()
  const { userId } = await request.json()
  
  if (!userId) {
    return NextResponse.json({ error: "userId is required" }, { status: 400 })
  }
  
  const { data: drink, error } = await supabase
    .from("sangria_drinks")
    .insert({ user_id: userId })
    .select()
    .single()
  
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
  
  return NextResponse.json(drink)
}

export async function DELETE(request: Request) {
  const supabase = await createClient()
  const { searchParams } = new URL(request.url)
  const userId = searchParams.get("userId")
  
  if (!userId) {
    return NextResponse.json({ error: "userId is required" }, { status: 400 })
  }
  
  // Get the most recent drink for this user
  const { data: lastDrink, error: fetchError } = await supabase
    .from("sangria_drinks")
    .select("id")
    .eq("user_id", userId)
    .order("drunk_at", { ascending: false })
    .limit(1)
    .single()
  
  if (fetchError || !lastDrink) {
    return NextResponse.json({ error: "No drinks to remove" }, { status: 404 })
  }
  
  const { error: deleteError } = await supabase
    .from("sangria_drinks")
    .delete()
    .eq("id", lastDrink.id)
  
  if (deleteError) {
    return NextResponse.json({ error: deleteError.message }, { status: 500 })
  }
  
  return NextResponse.json({ success: true })
}
