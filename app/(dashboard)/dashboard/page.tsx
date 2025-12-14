'use client'

import { useSession } from 'next-auth/react'
import { useEffect, useState } from 'react'
import Link from 'next/link'

interface DashboardStats {
  totalProjects: number
  activeProjects: number
  completedProjects: number
  pendingTasks: number
  totalClients?: number
}

export default function DashboardPage() {
  const { data: session } = useSession()
  const isAdmin = session?.user?.role === 'admin'
  const [stats, setStats] = useState<DashboardStats>({
    totalProjects: 0,
    activeProjects: 0,
    completedProjects: 0,
    pendingTasks: 0,
    totalClients: 0,
  })
  const [recentProjects, setRecentProjects] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      const [statsRes, projectsRes] = await Promise.all([
        fetch('/api/dashboard/stats'),
        fetch('/api/projects?limit=5'),
      ])
      
      if (statsRes.ok) {
        const statsData = await statsRes.json()
        setStats(statsData)
      }
      
      if (projectsRes.ok) {
        const projectsData = await projectsRes.json()
        setRecentProjects(projectsData.projects || [])
      }
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      inquiry: 'bg-gray-200 text-gray-700',
      quoted: 'bg-blue-100 text-blue-700',
      in_progress: 'bg-yellow-100 text-yellow-700',
      review: 'bg-purple-100 text-purple-700',
      completed: 'bg-green-100 text-green-700',
      cancelled: 'bg-red-100 text-red-700',
    }
    return colors[status] || 'bg-gray-200 text-gray-700'
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="font-mono text-sm animate-pulse">Loading dashboard...</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-zine-black text-white p-6 border-brutal">
        <h2 className="font-display text-3xl mb-2">
          Welcome back, {session?.user?.name?.split(' ')[0]}!
        </h2>
        <p className="font-mono text-sm text-gray-400">
          {isAdmin 
            ? 'Here\'s an overview of your agency\'s activity.' 
            : 'Track your projects and stay updated on progress.'}
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border-brutal p-6">
          <p className="font-mono text-xs text-gray-500 uppercase mb-1">Total Projects</p>
          <p className="font-display text-4xl text-zine-orange">{stats.totalProjects}</p>
        </div>
        <div className="bg-white border-brutal p-6">
          <p className="font-mono text-xs text-gray-500 uppercase mb-1">Active Projects</p>
          <p className="font-display text-4xl">{stats.activeProjects}</p>
        </div>
        <div className="bg-white border-brutal p-6">
          <p className="font-mono text-xs text-gray-500 uppercase mb-1">Completed</p>
          <p className="font-display text-4xl text-green-600">{stats.completedProjects}</p>
        </div>
        <div className="bg-white border-brutal p-6">
          <p className="font-mono text-xs text-gray-500 uppercase mb-1">Pending Tasks</p>
          <p className="font-display text-4xl">{stats.pendingTasks}</p>
        </div>
        {isAdmin && (
          <div className="bg-white border-brutal p-6">
            <p className="font-mono text-xs text-gray-500 uppercase mb-1">Total Clients</p>
            <p className="font-display text-4xl">{stats.totalClients}</p>
          </div>
        )}
      </div>

      {/* Recent Projects */}
      <div className="bg-white border-brutal">
        <div className="p-4 border-b-brutal flex justify-between items-center">
          <h3 className="font-display text-xl uppercase">Recent Projects</h3>
          <Link 
            href={isAdmin ? '/dashboard/projects' : '/dashboard/my-projects'} 
            className="font-mono text-xs text-zine-orange hover:underline"
          >
            View All →
          </Link>
        </div>
        
        {recentProjects.length === 0 ? (
          <div className="p-8 text-center">
            <p className="font-mono text-sm text-gray-500">No projects yet</p>
            {isAdmin && (
              <Link 
                href="/dashboard/projects/new" 
                className="inline-block mt-4 btn-zine px-6 py-2 text-sm"
              >
                Create First Project
              </Link>
            )}
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {recentProjects.map((project) => (
              <Link
                key={project.id}
                href={`/dashboard/projects/${project.id}`}
                className="block p-4 hover:bg-gray-50 transition"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-bold text-sm">{project.name}</h4>
                    <p className="font-mono text-xs text-gray-500 mt-1">
                      {project.quoteNumber || 'No quote number'}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className={`inline-block px-2 py-1 text-[10px] font-mono font-bold uppercase ${getStatusColor(project.status)}`}>
                      {project.status.replace('_', ' ')}
                    </span>
                    <p className="font-mono text-xs text-gray-500 mt-1">
                      {project.progress}% complete
                    </p>
                  </div>
                </div>
                {project.progress > 0 && (
                  <div className="mt-3 h-1 bg-gray-200">
                    <div 
                      className="h-full bg-zine-orange transition-all"
                      style={{ width: `${project.progress}%` }}
                    />
                  </div>
                )}
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Quick Actions */}
      {isAdmin && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link href="/dashboard/projects/new" className="bg-white border-brutal p-6 hover:bg-gray-50 transition group">
            <span className="text-2xl mb-2 block">➕</span>
            <h4 className="font-display text-lg uppercase group-hover:text-zine-orange">New Project</h4>
            <p className="font-mono text-xs text-gray-500 mt-1">Create a new client project</p>
          </Link>
          <Link href="/dashboard/clients/new" className="bg-white border-brutal p-6 hover:bg-gray-50 transition group">
            <span className="text-2xl mb-2 block">👤</span>
            <h4 className="font-display text-lg uppercase group-hover:text-zine-orange">Add Client</h4>
            <p className="font-mono text-xs text-gray-500 mt-1">Register a new client</p>
          </Link>
          <Link href="/dashboard/questionnaires/new" className="bg-white border-brutal p-6 hover:bg-gray-50 transition group">
            <span className="text-2xl mb-2 block">📝</span>
            <h4 className="font-display text-lg uppercase group-hover:text-zine-orange">New Questionnaire</h4>
            <p className="font-mono text-xs text-gray-500 mt-1">Create client questionnaire</p>
          </Link>
        </div>
      )}
    </div>
  )
}
