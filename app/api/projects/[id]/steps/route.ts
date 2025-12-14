import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { eq, asc } from 'drizzle-orm'

import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'
import { projects, projectSteps } from '@/lib/db/schema'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const projectId = parseInt(params.id)
    const userId = parseInt(session.user.id)
    const isAdmin = session.user.role === 'admin'

    const project = await db.select().from(projects).where(eq(projects.id, projectId)).limit(1)
    if (!project[0]) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 })
    }

    if (!isAdmin && project[0].clientId !== userId) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const steps = await db
      .select()
      .from(projectSteps)
      .where(eq(projectSteps.projectId, projectId))
      .orderBy(asc(projectSteps.sortOrder), asc(projectSteps.id))

    return NextResponse.json({ steps })
  } catch (error) {
    console.error('Steps fetch error:', error)
    return NextResponse.json({ error: 'Failed to fetch steps' }, { status: 500 })
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const projectId = parseInt(params.id)
    const body = await request.json()
    const { title, description, sortOrder } = body

    if (!title) {
      return NextResponse.json({ error: 'title required' }, { status: 400 })
    }

    const created = await db
      .insert(projectSteps)
      .values({
        projectId,
        title,
        description: description || null,
        sortOrder: typeof sortOrder === 'number' ? sortOrder : 0,
        updatedAt: new Date(),
      })
      .returning()

    return NextResponse.json({ step: created[0] }, { status: 201 })
  } catch (error) {
    console.error('Step create error:', error)
    return NextResponse.json({ error: 'Failed to create step' }, { status: 500 })
  }
}
