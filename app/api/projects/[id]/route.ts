import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'
import { projects, tasks, comments } from '@/lib/db/schema'
import { eq, and } from 'drizzle-orm'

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
    const isAdmin = session.user.role === 'admin'
    const userId = parseInt(session.user.id)

    // Get project
    const project = await db
      .select()
      .from(projects)
      .where(eq(projects.id, projectId))
      .limit(1)

    if (!project[0]) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 })
    }

    // Check access for clients
    if (!isAdmin && project[0].clientId !== userId) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    // Get project tasks
    const projectTasks = await db
      .select()
      .from(tasks)
      .where(eq(tasks.projectId, projectId))

    // Get project comments
    const projectComments = await db
      .select()
      .from(comments)
      .where(eq(comments.projectId, projectId))

    return NextResponse.json({
      project: project[0],
      tasks: projectTasks,
      comments: projectComments,
    })
  } catch (error) {
    console.error('Project fetch error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch project' },
      { status: 500 }
    )
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Only admins can update projects
    if (session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const projectId = parseInt(params.id)
    const body = await request.json()

    const toDateOrNull = (value: any) => {
      if (value === null || value === undefined || value === '') return null
      const d = new Date(value)
      return Number.isNaN(d.getTime()) ? null : d
    }

    const updateData: Record<string, any> = {
      updatedAt: new Date(),
    }

    const allowedFields = [
      'name',
      'description',
      'items',
      'totalPrice',
      'questionnaireId',
      'status',
      'progress',
      'startDate',
      'dueDate',
      'completedAt',
      'paymentStatus',
      'paymentMethod',
      'paymentCurrency',
      'paymentSchedule',
      'paymentAmount',
      'paymentDueDate',
      'paymentReference',
      'paymentTransactionId',
      'paidAt',
      'contractUrl',
      'contractStatus',
      'contractSignedAt',
    ]

    for (const key of allowedFields) {
      if (!(key in body)) continue

      if (
        key === 'startDate' ||
        key === 'dueDate' ||
        key === 'completedAt' ||
        key === 'paymentDueDate' ||
        key === 'paidAt' ||
        key === 'contractSignedAt'
      ) {
        updateData[key] = toDateOrNull(body[key])
      } else {
        updateData[key] = body[key]
      }
    }

    const updated = await db
      .update(projects)
      .set({
        ...updateData,
      })
      .where(eq(projects.id, projectId))
      .returning()

    return NextResponse.json({ project: updated[0] })
  } catch (error) {
    console.error('Project update error:', error)
    return NextResponse.json(
      { error: 'Failed to update project' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Only admins can delete projects
    if (session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const projectId = parseInt(params.id)

    // Delete related tasks and comments first
    await db.delete(comments).where(eq(comments.projectId, projectId))
    await db.delete(tasks).where(eq(tasks.projectId, projectId))
    await db.delete(projects).where(eq(projects.id, projectId))

    return NextResponse.json({ message: 'Project deleted' })
  } catch (error) {
    console.error('Project delete error:', error)
    return NextResponse.json(
      { error: 'Failed to delete project' },
      { status: 500 }
    )
  }
}
