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
  createdAt: string
}

export default function MyProjectsPage() {
  const { data: session } = useSession()
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)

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

  const getStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      inquiry: 'Inquiry',
      quoted: 'Quote Sent',
      in_progress: 'In Progress',
      review: 'Under Review',
      completed: 'Completed',
      cancelled: 'Cancelled',
    }
    return labels[status] || status
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="font-mono text-sm animate-pulse">Loading your projects...</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl uppercase">My Projects</h2>
        <p className="font-mono text-xs text-gray-500">Track your project progress and leave comments</p>
      </div>

      {projects.length === 0 ? (
        <div className="bg-white border-brutal p-12 text-center">
          <p className="font-mono text-sm text-gray-500 mb-4">You don't have any projects yet</p>
          <p className="text-sm text-gray-600">
            Contact us to start your branding journey!
          </p>
          <a 
            href="https://zalo.me/0984078251" 
            target="_blank" 
            rel="noopener noreferrer"
            className="inline-block mt-4 btn-zine px-6 py-2 text-sm"
          >
            Contact via Zalo
          </a>
        </div>
      ) : (
        <div className="space-y-4">
          {projects.map((project) => (
            <Link
              key={project.id}
              href={`/dashboard/projects/${project.id}`}
              className="block bg-white border-brutal p-6 hover:shadow-[4px_4px_0px_0px_#121212] transition-shadow"
            >
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="font-bold text-xl">{project.name}</h3>
                  <p className="font-mono text-xs text-gray-500 mt-1">
                    {project.quoteNumber || 'Quote pending'}
                  </p>
                </div>
                <span className={`px-3 py-1 text-xs font-mono font-bold uppercase ${getStatusColor(project.status)}`}>
                  {getStatusLabel(project.status)}
                </span>
              </div>

              {project.description && (
                <p className="text-sm text-gray-600 mb-4">{project.description}</p>
              )}

              {/* Progress Section */}
              <div className="mb-4">
                <div className="flex justify-between text-xs font-mono mb-2">
                  <span>Progress</span>
                  <span className="font-bold">{project.progress}%</span>
                </div>
                <div className="h-3 bg-gray-200 border-brutal">
                  <div 
                    className="h-full bg-zine-orange transition-all"
                    style={{ width: `${project.progress}%` }}
                  />
                </div>
              </div>

              {/* Price */}
              {project.totalPrice > 0 && (
                <div className="flex justify-between items-center pt-4 border-t border-gray-200">
                  <span className="font-mono text-xs text-gray-500">Total Value</span>
                  <span className="font-display text-xl text-zine-orange">
                    {new Intl.NumberFormat('vi-VN').format(project.totalPrice)} VNĐ
                  </span>
                </div>
              )}

              <div className="mt-4 text-right">
                <span className="font-mono text-xs text-zine-orange">
                  View Details & Comments →
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
