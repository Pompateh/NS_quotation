'use client'

import { useSession } from 'next-auth/react'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

interface Client {
  id: number
  name: string
  email: string
  phone: string
  company: string
  isActive: boolean
  createdAt: string
}

export default function ClientsPage() {
  const { data: session } = useSession()
  const router = useRouter()
  const [clients, setClients] = useState<Client[]>([])
  const [loading, setLoading] = useState(true)

  const resetPassword = async (client: Client) => {
    if (!confirm(`Reset password for ${client.email} to default (123)?`)) return
    const res = await fetch(`/api/users/${client.id}/reset-password`, {
      method: 'POST',
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) {
      alert(data.error || 'Failed to reset password')
      return
    }
    alert(`Password reset. Default password: ${data.defaultPassword}`)
  }

  useEffect(() => {
    if (session?.user?.role !== 'admin') {
      router.push('/dashboard')
      return
    }
    fetchClients()
  }, [session, router])

  const fetchClients = async () => {
    try {
      const res = await fetch('/api/users?role=client')
      if (res.ok) {
        const data = await res.json()
        setClients(data.users || [])
      }
    } catch (error) {
      console.error('Failed to fetch clients:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="font-mono text-sm animate-pulse">Loading clients...</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="font-display text-2xl uppercase">Clients</h2>
          <p className="font-mono text-xs text-gray-500">{clients.length} registered clients</p>
        </div>
      </div>

      {clients.length === 0 ? (
        <div className="bg-white border-brutal p-12 text-center">
          <p className="font-mono text-sm text-gray-500">No clients registered yet</p>
        </div>
      ) : (
        <div className="bg-white border-brutal">
          <table className="w-full">
            <thead className="bg-gray-100 border-b-brutal">
              <tr>
                <th className="text-left p-4 font-mono text-xs uppercase">Name</th>
                <th className="text-left p-4 font-mono text-xs uppercase">Email</th>
                <th className="text-left p-4 font-mono text-xs uppercase">Company</th>
                <th className="text-left p-4 font-mono text-xs uppercase">Phone</th>
                <th className="text-left p-4 font-mono text-xs uppercase">Status</th>
                <th className="text-left p-4 font-mono text-xs uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {clients.map((client) => (
                <tr key={client.id} className="hover:bg-gray-50">
                  <td className="p-4 font-bold">{client.name}</td>
                  <td className="p-4 font-mono text-sm">{client.email}</td>
                  <td className="p-4 text-sm">{client.company || '-'}</td>
                  <td className="p-4 font-mono text-sm">{client.phone || '-'}</td>
                  <td className="p-4">
                    <span className={`px-2 py-1 text-xs font-mono ${client.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {client.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="p-4">
                    <div className="flex flex-wrap gap-3">
                      <Link 
                        href={`/dashboard/clients/${client.id}`}
                        className="text-xs font-mono text-zine-orange hover:underline"
                      >
                        View Projects
                      </Link>
                      <button
                        type="button"
                        onClick={() => resetPassword(client)}
                        className="text-xs font-mono text-red-600 hover:underline"
                      >
                        Reset Password
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
