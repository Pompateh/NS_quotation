'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'

export default function NewProjectTaskPage() {
  const { data: session } = useSession()
  const params = useParams()
  const router = useRouter()
  const projectId = params.id as string

  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priority: 'medium',
    dueDate: '',
  })

  useEffect(() => {
    if (session?.user?.role && session.user.role !== 'admin') {
      router.push('/dashboard')
    }
  }, [session, router])

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const res = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId,
          title: formData.title,
          description: formData.description || null,
          priority: formData.priority,
          dueDate: formData.dueDate || null,
        }),
      })

      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        alert(data.error || 'Failed to create task')
        return
      }

      router.push(`/dashboard/projects/${projectId}`)
    } finally {
      setLoading(false)
    }
  }

  if (session?.user?.role !== 'admin') return null

  return (
    <div className="max-w-2xl">
      <h2 className="font-display text-2xl uppercase mb-6">Add Task</h2>

      <form onSubmit={submit} className="bg-white border-brutal p-6 space-y-4">
        <div>
          <label className="block font-mono text-xs font-bold uppercase mb-2">Title *</label>
          <input
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            className="w-full border-brutal p-3 font-mono text-sm"
            required
          />
        </div>

        <div>
          <label className="block font-mono text-xs font-bold uppercase mb-2">Description</label>
          <textarea
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            className="w-full border-brutal p-3 font-mono text-sm h-24"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block font-mono text-xs font-bold uppercase mb-2">Priority</label>
            <select
              value={formData.priority}
              onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
              className="w-full border-brutal p-3 font-mono text-sm"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </select>
          </div>

          <div>
            <label className="block font-mono text-xs font-bold uppercase mb-2">Due Date</label>
            <input
              type="date"
              value={formData.dueDate}
              onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
              className="w-full border-brutal p-3 font-mono text-sm"
            />
          </div>
        </div>

        <div className="flex gap-4 pt-4">
          <button
            type="submit"
            disabled={loading}
            className="btn-zine px-8 py-3 text-sm disabled:opacity-50"
          >
            {loading ? 'Creating...' : 'Create Task'}
          </button>
          <button
            type="button"
            onClick={() => router.back()}
            className="btn-outline-zine px-8 py-3 text-sm"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  )
}
