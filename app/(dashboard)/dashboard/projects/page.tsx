'use client'

import { useSession } from 'next-auth/react'
import { useEffect, useState } from 'react'
import Link from 'next/link'

interface Project {
  id: number
  name: string
  description: string
  quoteNumber: string
  status: string
  progress: number
  totalPrice: number
  clientName?: string
  clientEmail?: string
  createdAt: string
}

export default function ProjectsPage() {
  const { data: session } = useSession()
  const isAdmin = session?.user?.role === 'admin'
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    fetchProjects()
  }, [])

  const fetchProjects = async () => {
    try {
      const res = await fetch('/api/projects')
      if (res.ok) {
        const data = await res.json()
        setProjects(data.projects || [])
      }
    } catch (error) {
      console.error('Failed to fetch projects:', error)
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

  const filteredProjects = filter === 'all' 
    ? projects 
    : projects.filter(p => p.status === filter)

  const deleteProject = async (id: number) => {
    if (!confirm('Are you sure you want to delete this project?')) return
    
    try {
      const res = await fetch(`/api/projects/${id}`, { method: 'DELETE' })
      if (res.ok) {
        setProjects(projects.filter(p => p.id !== id))
      }
    } catch (error) {
      console.error('Failed to delete project:', error)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="font-mono text-sm animate-pulse">Loading projects...</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="font-display text-2xl uppercase">All Projects</h2>
          <p className="font-mono text-xs text-gray-500">{projects.length} total projects</p>
        </div>
        {isAdmin && (
          <Link href="/dashboard/projects/new" className="btn-zine px-6 py-3 text-sm">
            + New Project
          </Link>
        )}
      </div>

      {/* Filters */}
      <div className="flex gap-2 flex-wrap">
        {['all', 'inquiry', 'quoted', 'in_progress', 'review', 'completed', 'cancelled'].map((status) => (
          <button
            key={status}
            onClick={() => setFilter(status)}
            className={`px-4 py-2 font-mono text-xs uppercase border-brutal transition ${
              filter === status 
                ? 'bg-zine-black text-white' 
                : 'bg-white hover:bg-gray-100'
            }`}
          >
            {status.replace('_', ' ')}
          </button>
        ))}
      </div>

      {/* Projects List */}
      {filteredProjects.length === 0 ? (
        <div className="bg-white border-brutal p-12 text-center">
          <p className="font-mono text-sm text-gray-500">No projects found</p>
          {isAdmin && (
            <Link href="/dashboard/projects/new" className="inline-block mt-4 btn-zine px-6 py-2 text-sm">
              Create First Project
            </Link>
          )}
        </div>
      ) : (
        <div className="bg-white border-brutal divide-y divide-gray-200">
          {filteredProjects.map((project) => (
            <div key={project.id} className="p-4 hover:bg-gray-50 transition">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <Link href={`/dashboard/projects/${project.id}`} className="group">
                    <h3 className="font-bold text-lg group-hover:text-zine-orange transition">
                      {project.name}
                    </h3>
                  </Link>
                  <p className="font-mono text-xs text-gray-500 mt-1">
                    {project.quoteNumber || 'No quote number'} 
                    {project.clientName && ` • ${project.clientName}`}
                  </p>
                  {project.description && (
                    <p className="text-sm text-gray-600 mt-2 line-clamp-2">{project.description}</p>
                  )}
                </div>
                
                <div className="text-right ml-4">
                  <span className={`inline-block px-3 py-1 text-xs font-mono font-bold uppercase ${getStatusColor(project.status)}`}>
                    {project.status.replace('_', ' ')}
                  </span>
                  {project.totalPrice > 0 && (
                    <p className="font-mono text-sm font-bold mt-2 text-zine-orange">
                      {new Intl.NumberFormat('vi-VN').format(project.totalPrice)} VNĐ
                    </p>
                  )}
                </div>
              </div>

              {/* Progress Bar */}
              {project.progress > 0 && (
                <div className="mt-4">
                  <div className="flex justify-between text-xs font-mono mb-1">
                    <span>Progress</span>
                    <span>{project.progress}%</span>
                  </div>
                  <div className="h-2 bg-gray-200">
                    <div 
                      className="h-full bg-zine-orange transition-all"
                      style={{ width: `${project.progress}%` }}
                    />
                  </div>
                </div>
              )}

              {/* Actions */}
              {isAdmin && (
                <div className="mt-4 flex gap-2">
                  <Link 
                    href={`/dashboard/projects/${project.id}`}
                    className="px-3 py-1 text-xs font-mono border-brutal hover:bg-gray-100"
                  >
                    View
                  </Link>
                  <Link 
                    href={`/dashboard/projects/${project.id}/edit`}
                    className="px-3 py-1 text-xs font-mono border-brutal hover:bg-gray-100"
                  >
                    Edit
                  </Link>
                  <button 
                    onClick={() => deleteProject(project.id)}
                    className="px-3 py-1 text-xs font-mono border-brutal text-red-600 hover:bg-red-50"
                  >
                    Delete
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
