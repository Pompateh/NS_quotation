import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'
import { questionnaires } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const questionnaire = await db
      .select()
      .from(questionnaires)
      .where(eq(questionnaires.id, parseInt(params.id)))
      .limit(1)

    if (!questionnaire[0]) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 })
    }

    return NextResponse.json({ questionnaire: questionnaire[0] })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch questionnaire' }, { status: 500 })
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

    const body = await request.json()
    const updated = await db
      .update(questionnaires)
      .set(body)
      .where(eq(questionnaires.id, parseInt(params.id)))
      .returning()

    return NextResponse.json({ questionnaire: updated[0] })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update questionnaire' }, { status: 500 })
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    await db.delete(questionnaires).where(eq(questionnaires.id, parseInt(params.id)))
    return NextResponse.json({ message: 'Deleted' })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to delete questionnaire' }, { status: 500 })
  }
}
