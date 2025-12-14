'use client'

import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

export default function NewClientPage() {
  const { data: session } = useSession()
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    company: '',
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
      const res = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      const data = await res.json().catch(() => ({}))

      if (!res.ok) {
        alert(data.error || 'Failed to create client')
        return
      }

      router.push('/dashboard/clients')
    } finally {
      setLoading(false)
    }
  }

  if (session?.user?.role !== 'admin') return null

  return (
    <div className="max-w-2xl">
      <h2 className="font-display text-2xl uppercase mb-6">Add Client</h2>

      <form onSubmit={submit} className="bg-white border-brutal p-6 space-y-4">
        <div>
          <label className="block font-mono text-xs font-bold uppercase mb-2">Name *</label>
          <input
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className="w-full border-brutal p-3 font-mono text-sm"
            required
          />
        </div>

        <div>
          <label className="block font-mono text-xs font-bold uppercase mb-2">Email *</label>
          <input
            type="email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            className="w-full border-brutal p-3 font-mono text-sm"
            required
          />
        </div>

        <div>
          <label className="block font-mono text-xs font-bold uppercase mb-2">Temporary Password *</label>
          <input
            type="text"
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            className="w-full border-brutal p-3 font-mono text-sm"
            required
          />
          <p className="font-mono text-[10px] text-gray-500 mt-2">
            Share this password with the client. They can log in at /login.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block font-mono text-xs font-bold uppercase mb-2">Phone</label>
            <input
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              className="w-full border-brutal p-3 font-mono text-sm"
            />
          </div>
          <div>
            <label className="block font-mono text-xs font-bold uppercase mb-2">Company</label>
            <input
              value={formData.company}
              onChange={(e) => setFormData({ ...formData, company: e.target.value })}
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
            {loading ? 'Creating...' : 'Create Client'}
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
