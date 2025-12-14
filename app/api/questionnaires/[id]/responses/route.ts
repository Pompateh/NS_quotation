import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'
import { questionnaireResponses, users } from '@/lib/db/schema'
import { eq, and, desc } from 'drizzle-orm'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const questionnaireId = parseInt(params.id)
    const isAdmin = session.user.role === 'admin'
    const userId = parseInt(session.user.id)

    const { searchParams } = new URL(request.url)
    const projectIdParam = searchParams.get('projectId')
    const projectId = projectIdParam ? parseInt(projectIdParam) : null

    let responses
    if (isAdmin) {
      responses = await db
        .select({
          id: questionnaireResponses.id,
          answers: questionnaireResponses.answers,
          status: questionnaireResponses.status,
          submittedAt: questionnaireResponses.submittedAt,
          createdAt: questionnaireResponses.createdAt,
          clientId: questionnaireResponses.clientId,
          clientName: users.name,
          clientEmail: users.email,
        })
        .from(questionnaireResponses)
        .leftJoin(users, eq(questionnaireResponses.clientId, users.id))
        .where(
          projectId
            ? and(
                eq(questionnaireResponses.questionnaireId, questionnaireId),
                eq(questionnaireResponses.projectId, projectId)
              )
            : eq(questionnaireResponses.questionnaireId, questionnaireId)
        )
        .orderBy(desc(questionnaireResponses.createdAt))
    } else {
      responses = await db
        .select()
        .from(questionnaireResponses)
        .where(
          and(
            eq(questionnaireResponses.questionnaireId, questionnaireId),
            eq(questionnaireResponses.clientId, userId),
            ...(projectId ? [eq(questionnaireResponses.projectId, projectId)] : [])
          )
        )
        .orderBy(desc(questionnaireResponses.createdAt))
    }

    return NextResponse.json({ responses })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch responses' }, { status: 500 })
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const questionnaireId = parseInt(params.id)
    const body = await request.json()
    const { answers, projectId, status } = body

    if (!answers) {
      return NextResponse.json({ error: 'Answers required' }, { status: 400 })
    }

    if (!projectId) {
      return NextResponse.json({ error: 'projectId required' }, { status: 400 })
    }

    const clientId = parseInt(session.user.id)
    const projectIdInt = parseInt(projectId)

    const existing = await db
      .select({
        id: questionnaireResponses.id,
      })
      .from(questionnaireResponses)
      .where(
        and(
          eq(questionnaireResponses.questionnaireId, questionnaireId),
          eq(questionnaireResponses.clientId, clientId),
          eq(questionnaireResponses.projectId, projectIdInt)
        )
      )
      .limit(1)

    if (existing[0]) {
      const updated = await db
        .update(questionnaireResponses)
        .set({
          answers,
          status: status || 'draft',
          submittedAt: status === 'submitted' ? new Date() : null,
          updatedAt: new Date(),
        })
        .where(eq(questionnaireResponses.id, existing[0].id))
        .returning()

      return NextResponse.json({ response: updated[0] }, { status: 200 })
    }

    const newResponse = await db
      .insert(questionnaireResponses)
      .values({
        questionnaireId,
        clientId,
        projectId: projectIdInt,
        answers,
        status: status || 'draft',
        submittedAt: status === 'submitted' ? new Date() : null,
      })
      .returning()

    return NextResponse.json({ response: newResponse[0] }, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to save response' }, { status: 500 })
  }
}
