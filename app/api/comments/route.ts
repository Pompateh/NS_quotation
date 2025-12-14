import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'
import { comments, users } from '@/lib/db/schema'
import { eq, desc } from 'drizzle-orm'

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const projectId = searchParams.get('projectId')
    const taskId = searchParams.get('taskId')

    let commentsList
    if (projectId) {
      commentsList = await db
        .select({
          id: comments.id,
          content: comments.content,
          createdAt: comments.createdAt,
          userId: comments.userId,
          userName: users.name,
          userRole: users.role,
        })
        .from(comments)
        .leftJoin(users, eq(comments.userId, users.id))
        .where(eq(comments.projectId, parseInt(projectId)))
        .orderBy(desc(comments.createdAt))
    } else if (taskId) {
      commentsList = await db
        .select({
          id: comments.id,
          content: comments.content,
          createdAt: comments.createdAt,
          userId: comments.userId,
          userName: users.name,
          userRole: users.role,
        })
        .from(comments)
        .leftJoin(users, eq(comments.userId, users.id))
        .where(eq(comments.taskId, parseInt(taskId)))
        .orderBy(desc(comments.createdAt))
    } else {
      return NextResponse.json({ error: 'Project or task ID required' }, { status: 400 })
    }

    return NextResponse.json({ comments: commentsList })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch comments' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { projectId, taskId, content } = body

    if (!content || (!projectId && !taskId)) {
      return NextResponse.json({ error: 'Content and project/task ID required' }, { status: 400 })
    }

    const newComment = await db
      .insert(comments)
      .values({
        projectId: projectId ? parseInt(projectId) : null,
        taskId: taskId ? parseInt(taskId) : null,
        userId: parseInt(session.user.id),
        content,
      })
      .returning()

    return NextResponse.json({ comment: newComment[0] }, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create comment' }, { status: 500 })
  }
}
