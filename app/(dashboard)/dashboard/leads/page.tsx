'use client'

import { useSession } from 'next-auth/react'
import { useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'

interface Lead {
  id: number
  name: string | null
  email: string | null
  phone: string | null
  company: string | null
  message: string | null
  items: any
  totalPrice: number | null
  estimatedDays: string | null
  status: string
  convertedUserId: number | null
  createdAt: string
}

export default function LeadsPage() {
  const { data: session } = useSession()
  const router = useRouter()
  const [leads, setLeads] = useState<Lead[]>([])
  const [loading, setLoading] = useState(true)

  const isAdmin = session?.user?.role === 'admin'

  useEffect(() => {
    if (session && !isAdmin) {
      router.push('/dashboard')
      return
    }

    if (isAdmin) {
      fetchAll()
    }
  }, [session, isAdmin, router])

  const fetchAll = async () => {
    setLoading(true)
    try {
      const [leadsRes] = await Promise.all([
        fetch('/api/leads'),
      ])

      if (leadsRes.ok) {
        const data = await leadsRes.json()
        setLeads(data.leads || [])
      }
    } finally {
      setLoading(false)
    }
  }

  const statusOptions = useMemo(() => ['new', 'contacted', 'won', 'lost'], [])

  const updateStatus = async (id: number, status: string) => {
    const res = await fetch(`/api/leads/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    })

    if (res.ok) {
      const data = await res.json()
      setLeads((prev) => prev.map((l) => (l.id === id ? data.lead : l)))
    } else {
      const err = await res.json().catch(() => ({}))
      alert(err.error || 'Failed to update lead')
    }
  }

  const convertLead = async (id: number) => {
    const res = await fetch(`/api/leads/${id}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    })

    const data = await res.json().catch(() => ({}))

    if (!res.ok) {
      alert(data.error || 'Failed to convert lead')
      return
    }

    alert(`Client account created. Default password: ${data.defaultPassword}`)
    setLeads((prev) => prev.map((l) => (l.id === id ? data.lead : l)))
  }

  const formatItems = (items: any) => {
    if (!items) return '-'
    if (!Array.isArray(items)) return '-'
    return items
      .map((it) => {
        const name = it?.name || it?.id || 'Item'
        const qty = it?.quantity ? ` x${it.quantity}` : ''
        return `${name}${qty}`
      })
      .join(', ')
  }

  if (!isAdmin) {
    return null
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="font-mono text-sm animate-pulse">Loading leads...</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start gap-4 flex-wrap">
        <div>
          <h2 className="font-display text-2xl uppercase">Leads</h2>
          <p className="font-mono text-xs text-gray-500">{leads.length} inbound contacts</p>
        </div>
      </div>

      {leads.length === 0 ? (
        <div className="bg-white border-brutal p-12 text-center">
          <p className="font-mono text-sm text-gray-500">No leads yet</p>
        </div>
      ) : (
        <div className="bg-white border-brutal overflow-auto">
          <table className="w-full">
            <thead className="bg-gray-100 border-b-brutal">
              <tr>
                <th className="text-left p-4 font-mono text-xs uppercase">Created</th>
                <th className="text-left p-4 font-mono text-xs uppercase">Contact</th>
                <th className="text-left p-4 font-mono text-xs uppercase">Message</th>
                <th className="text-left p-4 font-mono text-xs uppercase">Quote</th>
                <th className="text-left p-4 font-mono text-xs uppercase">Status</th>
                <th className="text-left p-4 font-mono text-xs uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {leads.map((lead) => (
                <tr key={lead.id} className="hover:bg-gray-50 align-top">
                  <td className="p-4 font-mono text-xs whitespace-nowrap">
                    {new Date(lead.createdAt).toLocaleString()}
                  </td>
                  <td className="p-4">
                    <div className="font-bold text-sm">{lead.name || '-'}</div>
                    <div className="font-mono text-xs text-gray-600">{lead.email || '-'}</div>
                    <div className="font-mono text-xs text-gray-600">{lead.phone || '-'}</div>
                    <div className="text-xs text-gray-600">{lead.company || '-'}</div>
                  </td>
                  <td className="p-4 text-sm text-gray-700 max-w-[420px]">
                    {lead.message || '-'}
                  </td>
                  <td className="p-4 font-mono text-xs whitespace-nowrap">
                    {lead.totalPrice ? `${new Intl.NumberFormat('vi-VN').format(lead.totalPrice)} VNĐ` : '-'}
                    <div className="text-gray-500">{lead.estimatedDays || ''}</div>
                    <div className="text-gray-500 whitespace-normal max-w-[360px]">{formatItems(lead.items)}</div>
                  </td>
                  <td className="p-4">
                    <select
                      value={lead.status}
                      onChange={(e) => updateStatus(lead.id, e.target.value)}
                      className="border-brutal p-2 font-mono text-xs"
                      disabled={!!lead.convertedUserId}
                    >
                      {statusOptions.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                    {lead.convertedUserId && (
                      <div className="font-mono text-[10px] text-green-700 mt-2">Converted</div>
                    )}
                  </td>
                  <td className="p-4">
                    <button
                      className="btn-zine px-4 py-2 text-xs"
                      onClick={() => convertLead(lead.id)}
                      disabled={!!lead.convertedUserId}
                    >
                      Create Account
                    </button>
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
