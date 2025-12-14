import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { leads } from '@/lib/db/schema'
import { desc } from 'drizzle-orm'

// GET - Legacy endpoint (returns leads)
export async function GET() {
  try {
    const list = await db
      .select()
      .from(leads)
      .orderBy(desc(leads.createdAt))
      .limit(100)

    return NextResponse.json({ leads: list })
  } catch (error) {
    console.error('Error fetching quotations:', error)
    return NextResponse.json(
      { error: 'Failed to fetch quotations' },
      { status: 500 }
    )
  }
}

// POST - Legacy endpoint (creates a lead)
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      items,
      totalPrice,
      estimatedDays,
      clientName,
      clientEmail,
      clientPhone,
      notes,
    } = body

    const [lead] = await db
      .insert(leads)
      .values({
        name: clientName,
        email: clientEmail,
        phone: clientPhone,
        message: notes,
        items: items || null,
        totalPrice: typeof totalPrice === 'number' ? totalPrice : 0,
        estimatedDays,
        status: 'new',
        updatedAt: new Date(),
      })
      .returning()

    return NextResponse.json({ lead }, { status: 201 })
  } catch (error) {
    console.error('Error creating quotation:', error)
    return NextResponse.json(
      { error: 'Failed to create quotation' },
      { status: 500 }
    )
  }
}
