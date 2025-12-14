'use client'

import { useSession } from 'next-auth/react'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

interface Service {
  id: number
  code: string
  nameVi: string
  nameEn: string
  price: number
  category: string | null
  isActive: boolean
  sortOrder: number
}

export default function ServicesPage() {
  const { data: session } = useSession()
  const router = useRouter()
  const [services, setServices] = useState<Service[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (session?.user?.role && session.user.role !== 'admin') {
      router.push('/dashboard')
      return
    }

    if (session?.user?.role === 'admin') {
      fetchServices()
    }
  }, [session, router])

  const fetchServices = async () => {
    try {
      const res = await fetch('/api/services')
      if (res.ok) {
        const data = await res.json()
        setServices(data.services || [])
      }
    } finally {
      setLoading(false)
    }
  }

  const toggleActive = async (service: Service) => {
    const res = await fetch(`/api/services/${service.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isActive: !service.isActive }),
    })

    if (res.ok) {
      setServices((prev) => prev.map((s) => (s.id === service.id ? { ...s, isActive: !s.isActive } : s)))
    }
  }

  if (session?.user?.role !== 'admin') return null

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="font-mono text-sm animate-pulse">Loading services...</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl uppercase">Services</h2>
        <p className="font-mono text-xs text-gray-500">{services.length} services</p>
      </div>

      {services.length === 0 ? (
        <div className="bg-white border-brutal p-12 text-center">
          <p className="font-mono text-sm text-gray-500">No services found</p>
          <p className="font-mono text-xs text-gray-500 mt-2">Seed or create services via API.</p>
        </div>
      ) : (
        <div className="bg-white border-brutal overflow-auto">
          <table className="w-full">
            <thead className="bg-gray-100 border-b-brutal">
              <tr>
                <th className="text-left p-4 font-mono text-xs uppercase">Code</th>
                <th className="text-left p-4 font-mono text-xs uppercase">Name (VI)</th>
                <th className="text-left p-4 font-mono text-xs uppercase">Name (EN)</th>
                <th className="text-left p-4 font-mono text-xs uppercase">Price</th>
                <th className="text-left p-4 font-mono text-xs uppercase">Active</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {services.map((s) => (
                <tr key={s.id} className="hover:bg-gray-50">
                  <td className="p-4 font-mono text-sm">{s.code}</td>
                  <td className="p-4 text-sm">{s.nameVi}</td>
                  <td className="p-4 text-sm">{s.nameEn}</td>
                  <td className="p-4 font-mono text-sm">{new Intl.NumberFormat('vi-VN').format(s.price)} VNĐ</td>
                  <td className="p-4">
                    <button
                      className={`px-3 py-1 text-xs font-mono border-brutal ${s.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}
                      onClick={() => toggleActive(s)}
                    >
                      {s.isActive ? 'Active' : 'Inactive'}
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
