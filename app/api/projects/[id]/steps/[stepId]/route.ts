import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { eq, and } from 'drizzle-orm'

import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'
import { projectSteps } from '@/lib/db/schema'

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string; stepId: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const projectId = parseInt(params.id)
    const stepId = parseInt(params.stepId)
    const body = await request.json()

    const updateData: Record<string, any> = {
      updatedAt: new Date(),
    }

    if ('title' in body) updateData.title = body.title
    if ('description' in body) updateData.description = body.description
    if ('sortOrder' in body) updateData.sortOrder = body.sortOrder

    if ('isDone' in body) {
      const done = !!body.isDone
      updateData.isDone = done
      updateData.doneAt = done ? new Date() : null
    }

    const updated = await db
      .update(projectSteps)
      .set(updateData)
      .where(and(eq(projectSteps.id, stepId), eq(projectSteps.projectId, projectId)))
      .returning()

    if (!updated[0]) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 })
    }

    return NextResponse.json({ step: updated[0] })
  } catch (error) {
    console.error('Step update error:', error)
    return NextResponse.json({ error: 'Failed to update step' }, { status: 500 })
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string; stepId: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const projectId = parseInt(params.id)
    const stepId = parseInt(params.stepId)

    await db.delete(projectSteps).where(and(eq(projectSteps.id, stepId), eq(projectSteps.projectId, projectId)))

    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error('Step delete error:', error)
    return NextResponse.json({ error: 'Failed to delete step' }, { status: 500 })
  }
}
