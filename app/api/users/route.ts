import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

export async function GET() {
  const supabase = await createClient()
  
  const { data: users, error } = await supabase
    .from("sangria_users")
    .select("id, name, created_at")
    .order("name")
  
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
  
  return NextResponse.json(users)
}

export async function POST(request: Request) {
  const supabase = await createClient()
  const { name } = await request.json()
  
  if (!name || typeof name !== "string") {
    return NextResponse.json({ error: "Name is required" }, { status: 400 })
  }
  
  const { data: user, error } = await supabase
    .from("sangria_users")
    .insert({ name: name.trim() })
    .select()
    .single()
  
  if (error) {
    if (error.code === "23505") {
      return NextResponse.json({ error: "User already exists" }, { status: 409 })
    }
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
  
  return NextResponse.json(user)
}
