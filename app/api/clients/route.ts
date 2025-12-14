import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { clients } from '@/lib/db/schema'
import { desc } from 'drizzle-orm'

// GET - List all clients
export async function GET() {
  try {
    const allClients = await db
      .select()
      .from(clients)
      .orderBy(desc(clients.createdAt))
      .limit(100)
    
    return NextResponse.json(allClients)
  } catch (error) {
    console.error('Error fetching clients:', error)
    return NextResponse.json(
      { error: 'Failed to fetch clients' },
      { status: 500 }
    )
  }
}

// POST - Create new client
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, email, phone, company } = body

    const [newClient] = await db
      .insert(clients)
      .values({
        name,
        email,
        phone,
        company,
      })
      .returning()

    return NextResponse.json(newClient, { status: 201 })
  } catch (error) {
    console.error('Error creating client:', error)
    return NextResponse.json(
      { error: 'Failed to create client' },
      { status: 500 }
    )
  }
}
