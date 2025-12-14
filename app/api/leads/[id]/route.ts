import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'
import { leads, users } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'
import bcrypt from 'bcryptjs'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const id = parseInt(params.id)
    const [lead] = await db.select().from(leads).where(eq(leads.id, id)).limit(1)

    if (!lead) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 })
    }

    return NextResponse.json({ lead })
  } catch (error) {
    console.error('Lead fetch error:', error)
    return NextResponse.json({ error: 'Failed to fetch lead' }, { status: 500 })
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const id = parseInt(params.id)
    const body = await request.json()
    const { status } = body

    if (!status) {
      return NextResponse.json({ error: 'Status required' }, { status: 400 })
    }

    const [updated] = await db
      .update(leads)
      .set({
        status,
        closedAt: status === 'won' || status === 'lost' ? new Date() : null,
        updatedAt: new Date(),
      })
      .where(eq(leads.id, id))
      .returning()

    if (!updated) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 })
    }

    return NextResponse.json({ lead: updated })
  } catch (error) {
    console.error('Lead update error:', error)
    return NextResponse.json({ error: 'Failed to update lead' }, { status: 500 })
  }
}

// POST - Convert lead to client user account (admin only)
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const id = parseInt(params.id)
    await request.json().catch(() => ({}))

    const [lead] = await db.select().from(leads).where(eq(leads.id, id)).limit(1)
    if (!lead) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 })
    }

    if (lead.convertedUserId) {
      return NextResponse.json({ error: 'Lead already converted' }, { status: 400 })
    }

    if (!lead.email) {
      return NextResponse.json({ error: 'Lead email is required to create an account' }, { status: 400 })
    }

    const existing = await db.select().from(users).where(eq(users.email, lead.email)).limit(1)
    if (existing[0]) {
      return NextResponse.json({ error: 'A user with this email already exists' }, { status: 400 })
    }

    const defaultPassword = '123'
    const hashedPassword = await bcrypt.hash(defaultPassword, 12)

    const [newUser] = await db
      .insert(users)
      .values({
        email: lead.email,
        password: hashedPassword,
        name: lead.name || lead.email,
        role: 'client',
        phone: lead.phone,
        company: lead.company,
        isActive: true,
        mustChangePassword: true,
        updatedAt: new Date(),
      })
      .returning()

    const [updatedLead] = await db
      .update(leads)
      .set({
        status: 'won',
        convertedUserId: newUser.id,
        closedAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(leads.id, id))
      .returning()

    return NextResponse.json({
      user: { id: newUser.id, email: newUser.email, name: newUser.name },
      defaultPassword,
      lead: updatedLead,
    })
  } catch (error) {
    console.error('Lead convert error:', error)
    return NextResponse.json({ error: 'Failed to convert lead' }, { status: 500 })
  }
}
