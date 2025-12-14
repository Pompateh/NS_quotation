import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'
import { services } from '@/lib/db/schema'
import { desc } from 'drizzle-orm'

export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const list = await db
      .select()
      .from(services)
      .orderBy(desc(services.sortOrder))
      .limit(500)

    return NextResponse.json({ services: list })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch services' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const body = await request.json()
    const { code, nameVi, nameEn, price, category, estimatedDays, descriptionVi, descriptionEn, isActive, sortOrder } = body

    if (!code || !nameVi || !nameEn || typeof price !== 'number') {
      return NextResponse.json({ error: 'code, nameVi, nameEn, price are required' }, { status: 400 })
    }

    const [service] = await db
      .insert(services)
      .values({
        code,
        nameVi,
        nameEn,
        price,
        category,
        estimatedDays,
        descriptionVi,
        descriptionEn,
        isActive: typeof isActive === 'boolean' ? isActive : true,
        sortOrder: typeof sortOrder === 'number' ? sortOrder : 0,
      })
      .returning()

    return NextResponse.json({ service }, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create service' }, { status: 500 })
  }
}
