import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'
import { projects, tasks, users } from '@/lib/db/schema'
import { eq, count, and } from 'drizzle-orm'

export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const isAdmin = session.user.role === 'admin'
    const userId = parseInt(session.user.id)

    // Build query based on role
    const projectFilter = isAdmin ? undefined : eq(projects.clientId, userId)

    // Get project counts
    const allProjects = await db
      .select({ count: count() })
      .from(projects)
      .where(projectFilter)

    const activeProjects = await db
      .select({ count: count() })
      .from(projects)
      .where(
        projectFilter
          ? and(projectFilter, eq(projects.status, 'in_progress'))
          : eq(projects.status, 'in_progress')
      )

    const completedProjects = await db
      .select({ count: count() })
      .from(projects)
      .where(
        projectFilter
          ? and(projectFilter, eq(projects.status, 'completed'))
          : eq(projects.status, 'completed')
      )

    // Get pending tasks count
    const pendingTasks = await db
      .select({ count: count() })
      .from(tasks)
      .where(eq(tasks.status, 'pending'))

    // Get total clients (admin only)
    let totalClients = 0
    if (isAdmin) {
      const clientsResult = await db
        .select({ count: count() })
        .from(users)
        .where(eq(users.role, 'client'))
      totalClients = clientsResult[0]?.count || 0
    }

    return NextResponse.json({
      totalProjects: allProjects[0]?.count || 0,
      activeProjects: activeProjects[0]?.count || 0,
      completedProjects: completedProjects[0]?.count || 0,
      pendingTasks: pendingTasks[0]?.count || 0,
      totalClients,
    })
  } catch (error) {
    console.error('Dashboard stats error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch stats' },
      { status: 500 }
    )
  }
}
