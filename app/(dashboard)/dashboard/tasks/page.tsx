'use client'

import { useSession } from 'next-auth/react'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

interface Task {
  id: number
  projectId: number
  title: string
  description: string | null
  status: string
  priority: string
  dueDate: string | null
  createdAt: string
}

export default function TasksPage() {
  const { data: session } = useSession()
  const router = useRouter()
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (session?.user?.role && session.user.role !== 'admin') {
      router.push('/dashboard')
      return
    }
    if (session?.user?.role === 'admin') {
      fetchTasks()
    }
  }, [session, router])

  const fetchTasks = async () => {
    try {
      const res = await fetch('/api/tasks')
      if (res.ok) {
        const data = await res.json()
        setTasks(data.tasks || [])
      }
    } finally {
      setLoading(false)
    }
  }

  if (session?.user?.role !== 'admin') return null

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="font-mono text-sm animate-pulse">Loading tasks...</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl uppercase">Tasks</h2>
        <p className="font-mono text-xs text-gray-500">{tasks.length} tasks</p>
      </div>

      {tasks.length === 0 ? (
        <div className="bg-white border-brutal p-12 text-center">
          <p className="font-mono text-sm text-gray-500">No tasks yet</p>
        </div>
      ) : (
        <div className="bg-white border-brutal divide-y divide-gray-200">
          {tasks.map((task) => (
            <div key={task.id} className="p-4">
              <div className="flex justify-between items-start">
                <div>
                  <div className="flex items-center gap-3">
                    <h3 className="font-bold">{task.title}</h3>
                    <span className="font-mono text-[10px] uppercase bg-gray-100 text-gray-700 px-2 py-1">{task.status}</span>
                    <span className="font-mono text-[10px] uppercase bg-gray-100 text-gray-700 px-2 py-1">{task.priority}</span>
                  </div>
                  {task.description && <p className="text-sm text-gray-600 mt-1">{task.description}</p>}
                  <div className="mt-2 font-mono text-xs text-gray-500">
                    Project: <Link className="text-zine-orange hover:underline" href={`/dashboard/projects/${task.projectId}`}>#{task.projectId}</Link>
                    {task.dueDate && (
                      <span> • Due {new Date(task.dueDate).toLocaleDateString('vi-VN')}</span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
