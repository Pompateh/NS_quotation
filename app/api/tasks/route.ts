import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'
import { tasks, projects } from '@/lib/db/schema'
import { eq, desc } from 'drizzle-orm'

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const projectId = searchParams.get('projectId')

    let tasksList
    if (projectId) {
      tasksList = await db
        .select()
        .from(tasks)
        .where(eq(tasks.projectId, parseInt(projectId)))
        .orderBy(tasks.sortOrder)
    } else {
      tasksList = await db
        .select()
        .from(tasks)
        .orderBy(desc(tasks.createdAt))
        .limit(100)
    }

    return NextResponse.json({ tasks: tasksList })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch tasks' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const body = await request.json()
    const { projectId, title, description, priority, dueDate, assignedTo } = body

    if (!projectId || !title) {
      return NextResponse.json({ error: 'Project and title required' }, { status: 400 })
    }

    const newTask = await db
      .insert(tasks)
      .values({
        projectId: parseInt(projectId),
        title,
        description,
        priority: priority || 'medium',
        dueDate: dueDate ? new Date(dueDate) : null,
        assignedTo: assignedTo ? parseInt(assignedTo) : null,
      })
      .returning()

    return NextResponse.json({ task: newTask[0] }, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create task' }, { status: 500 })
  }
}
