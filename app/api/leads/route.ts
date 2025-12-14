import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'
import { leads } from '@/lib/db/schema'
import { desc } from 'drizzle-orm'

// GET - Admin list leads
export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const list = await db
      .select()
      .from(leads)
      .orderBy(desc(leads.createdAt))
      .limit(200)

    return NextResponse.json({ leads: list })
  } catch (error) {
    console.error('Leads fetch error:', error)
    return NextResponse.json({ error: 'Failed to fetch leads' }, { status: 500 })
  }
}

// POST - Public create lead
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      name,
      email,
      phone,
      company,
      message,
      items,
      totalPrice,
      estimatedDays,
    } = body

    if (!email && !phone && !message) {
      return NextResponse.json(
        { error: 'Email, phone, or message is required' },
        { status: 400 }
      )
    }

    const [lead] = await db
      .insert(leads)
      .values({
        name,
        email,
        phone,
        company,
        message,
        items: items || null,
        totalPrice: typeof totalPrice === 'number' ? totalPrice : 0,
        estimatedDays,
        status: 'new',
        updatedAt: new Date(),
      })
      .returning()

    return NextResponse.json({ lead }, { status: 201 })
  } catch (error) {
    console.error('Lead create error:', error)
    return NextResponse.json({ error: 'Failed to create lead' }, { status: 500 })
  }
}
