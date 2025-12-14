import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'
import { projects, users } from '@/lib/db/schema'
import { eq, desc } from 'drizzle-orm'

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const limit = parseInt(searchParams.get('limit') || '50')
    const isAdmin = session.user.role === 'admin'
    const userId = parseInt(session.user.id)

    let projectsList
    if (isAdmin) {
      projectsList = await db
        .select({
          id: projects.id,
          name: projects.name,
          description: projects.description,
          quoteNumber: projects.quoteNumber,
          status: projects.status,
          progress: projects.progress,
          totalPrice: projects.totalPrice,
          startDate: projects.startDate,
          dueDate: projects.dueDate,
          createdAt: projects.createdAt,
          clientId: projects.clientId,
          clientName: users.name,
          clientEmail: users.email,
        })
        .from(projects)
        .leftJoin(users, eq(projects.clientId, users.id))
        .orderBy(desc(projects.createdAt))
        .limit(limit)
    } else {
      projectsList = await db
        .select()
        .from(projects)
        .where(eq(projects.clientId, userId))
        .orderBy(desc(projects.createdAt))
        .limit(limit)
    }

    return NextResponse.json({ projects: projectsList })
  } catch (error) {
    console.error('Projects fetch error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch projects' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Only admins can create projects
    if (session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const body = await request.json()
    const {
      name,
      description,
      clientId,
      items,
      totalPrice,
      status,
      dueDate,
      paymentStatus,
      paymentMethod,
      paymentCurrency,
      paymentSchedule,
      paymentAmount,
      paymentDueDate,
      paidAt,
      contractUrl,
      contractStatus,
      contractSignedAt,
    } = body

    if (!name || !clientId) {
      return NextResponse.json(
        { error: 'Name and client are required' },
        { status: 400 }
      )
    }

    // Generate quote number
    const date = new Date()
    const quoteNumber = `NS-${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}${String(date.getDate()).padStart(2, '0')}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`

    const newProject = await db
      .insert(projects)
      .values({
        name,
        description,
        clientId: parseInt(clientId),
        quoteNumber,
        items: items || [],
        totalPrice: totalPrice || 0,
        status: status || 'inquiry',
        dueDate: dueDate ? new Date(dueDate) : null,
        paymentStatus: paymentStatus || 'unpaid',
        paymentMethod: paymentMethod || null,
        paymentCurrency: paymentCurrency || 'VND',
        paymentSchedule: paymentSchedule || null,
        paymentAmount: typeof paymentAmount === 'number' ? paymentAmount : 0,
        paymentDueDate: paymentDueDate ? new Date(paymentDueDate) : null,
        paidAt: paidAt ? new Date(paidAt) : null,
        contractUrl: contractUrl || null,
        contractStatus: contractStatus || 'draft',
        contractSignedAt: contractSignedAt ? new Date(contractSignedAt) : null,
      })
      .returning()

    return NextResponse.json({ project: newProject[0] }, { status: 201 })
  } catch (error) {
    console.error('Project creation error:', error)
    return NextResponse.json(
      { error: 'Failed to create project' },
      { status: 500 }
    )
  }
}
