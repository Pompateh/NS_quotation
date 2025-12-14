import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'
import { clientQuestionnaires, questionnaires } from '@/lib/db/schema'
import { and, desc, eq } from 'drizzle-orm'

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const isAdmin = session.user.role === 'admin'
    const userId = parseInt(session.user.id)

    if (isAdmin) {
      const list = await db
        .select()
        .from(questionnaires)
        .orderBy(desc(questionnaires.createdAt))
      return NextResponse.json({ questionnaires: list })
    } else {
      // Clients see only questionnaires assigned to them
      const list = await db
        .select({
          id: questionnaires.id,
          title: questionnaires.title,
          description: questionnaires.description,
          questions: questionnaires.questions,
          isActive: questionnaires.isActive,
          createdAt: questionnaires.createdAt,
        })
        .from(clientQuestionnaires)
        .leftJoin(questionnaires, eq(clientQuestionnaires.questionnaireId, questionnaires.id))
        .where(
          and(
            eq(clientQuestionnaires.clientId, userId),
            eq(questionnaires.isActive, true)
          )
        )
        .orderBy(desc(clientQuestionnaires.createdAt))

      return NextResponse.json({ questionnaires: list })
    }
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch questionnaires' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const body = await request.json()
    const { title, description, questions } = body

    if (!title || !questions || !Array.isArray(questions)) {
      return NextResponse.json({ error: 'Title and questions required' }, { status: 400 })
    }

    const newQuestionnaire = await db
      .insert(questionnaires)
      .values({ title, description, questions })
      .returning()

    return NextResponse.json({ questionnaire: newQuestionnaire[0] }, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create questionnaire' }, { status: 500 })
  }
}
