'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'

interface Project {
  id: number
  name: string
  description: string | null
  status: string
  progress: number
  totalPrice: number
  dueDate: string | null
  paymentStatus: string
  paymentMethod: string | null
  paymentCurrency: string
  paymentAmount: number
  paymentDueDate: string | null
  paymentReference: string | null
  paymentTransactionId: string | null
  paidAt: string | null
  contractUrl: string | null
  contractStatus: string
  contractSignedAt: string | null
}

export default function EditProjectPage() {
  const { data: session } = useSession()
  const params = useParams()
  const router = useRouter()
  const projectId = params.id as string

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [project, setProject] = useState<Project | null>(null)

  useEffect(() => {
    if (session?.user?.role && session.user.role !== 'admin') {
      router.push('/dashboard')
      return
    }

    if (session?.user?.role === 'admin') {
      fetchProject()
    }
  }, [session, router, projectId])

  const fetchProject = async () => {
    setLoading(true)
    try {
      const res = await fetch(`/api/projects/${projectId}`)
      if (res.ok) {
        const data = await res.json()
        setProject(data.project)
      } else {
        router.push('/dashboard/projects')
      }
    } finally {
      setLoading(false)
    }
  }

  const updateField = (key: keyof Project, value: any) => {
    setProject((prev) => (prev ? { ...prev, [key]: value } : prev))
  }

  const toDateInput = (value: string | null) => {
    if (!value) return ''
    return new Date(value).toISOString().slice(0, 10)
  }

  const save = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!project) return

    setSaving(true)
    try {
      const res = await fetch(`/api/projects/${projectId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: project.name,
          description: project.description,
          status: project.status,
          progress: project.progress,
          totalPrice: project.totalPrice,
          dueDate: project.dueDate ? project.dueDate : null,
          paymentStatus: project.paymentStatus,
          paymentMethod: project.paymentMethod,
          paymentCurrency: project.paymentCurrency,
          paymentAmount: project.paymentAmount,
          paymentDueDate: project.paymentDueDate ? project.paymentDueDate : null,
          paymentReference: project.paymentReference,
          paymentTransactionId: project.paymentTransactionId,
          paidAt: project.paidAt ? project.paidAt : null,
          contractUrl: project.contractUrl,
          contractStatus: project.contractStatus,
          contractSignedAt: project.contractSignedAt ? project.contractSignedAt : null,
        }),
      })

      if (res.ok) {
        router.push(`/dashboard/projects/${projectId}`)
      } else {
        const err = await res.json().catch(() => ({}))
        alert(err.error || 'Failed to save project')
      }
    } finally {
      setSaving(false)
    }
  }

  if (session?.user?.role !== 'admin') {
    return null
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="font-mono text-sm animate-pulse">Loading project...</p>
      </div>
    )
  }

  if (!project) {
    return (
      <div className="bg-white border-brutal p-8">
        <p className="font-mono text-sm">Project not found</p>
      </div>
    )
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <button
          onClick={() => router.back()}
          className="font-mono text-xs text-gray-500 hover:text-zine-orange mb-2"
        >
          ← Back
        </button>
        <h2 className="font-display text-2xl uppercase">Edit Project</h2>
      </div>

      <form onSubmit={save} className="bg-white border-brutal p-6 space-y-6">
        <div>
          <label className="block font-mono text-xs font-bold uppercase mb-2">Project Name</label>
          <input
            value={project.name}
            onChange={(e) => updateField('name', e.target.value)}
            className="w-full border-brutal p-3 font-mono text-sm"
            required
          />
        </div>

        <div>
          <label className="block font-mono text-xs font-bold uppercase mb-2">Description</label>
          <textarea
            value={project.description || ''}
            onChange={(e) => updateField('description', e.target.value)}
            className="w-full border-brutal p-3 font-mono text-sm h-28"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block font-mono text-xs font-bold uppercase mb-2">Status</label>
            <select
              value={project.status}
              onChange={(e) => updateField('status', e.target.value)}
              className="w-full border-brutal p-3 font-mono text-sm"
            >
              <option value="inquiry">Inquiry</option>
              <option value="quoted">Quoted</option>
              <option value="in_progress">In Progress</option>
              <option value="review">Review</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>

          <div>
            <label className="block font-mono text-xs font-bold uppercase mb-2">Due Date</label>
            <input
              type="date"
              value={toDateInput(project.dueDate)}
              onChange={(e) => updateField('dueDate', e.target.value || null)}
              className="w-full border-brutal p-3 font-mono text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block font-mono text-xs font-bold uppercase mb-2">Total Price</label>
            <input
              type="number"
              value={project.totalPrice}
              onChange={(e) => updateField('totalPrice', parseInt(e.target.value || '0'))}
              className="w-full border-brutal p-3 font-mono text-sm"
            />
          </div>

          <div>
            <label className="block font-mono text-xs font-bold uppercase mb-2">Progress</label>
            <input
              type="number"
              min={0}
              max={100}
              value={project.progress}
              onChange={(e) => updateField('progress', parseInt(e.target.value || '0'))}
              className="w-full border-brutal p-3 font-mono text-sm"
            />
          </div>
        </div>

        <div className="border-t pt-6">
          <h3 className="font-display text-lg uppercase mb-4">Payment</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block font-mono text-xs font-bold uppercase mb-2">Payment Status</label>
              <select
                value={project.paymentStatus || 'unpaid'}
                onChange={(e) => updateField('paymentStatus', e.target.value)}
                className="w-full border-brutal p-3 font-mono text-sm"
              >
                <option value="unpaid">Unpaid</option>
                <option value="pending">Pending</option>
                <option value="partial">Partial</option>
                <option value="paid">Paid</option>
                <option value="overdue">Overdue</option>
              </select>
            </div>
            <div>
              <label className="block font-mono text-xs font-bold uppercase mb-2">Payment Method</label>
              <select
                value={project.paymentMethod || ''}
                onChange={(e) => updateField('paymentMethod', e.target.value || null)}
                className="w-full border-brutal p-3 font-mono text-sm"
              >
                <option value="">(not set)</option>
                <option value="bank">Bank</option>
                <option value="paypal">PayPal</option>
                <option value="crypto">Crypto</option>
              </select>
            </div>

            <div>
              <label className="block font-mono text-xs font-bold uppercase mb-2">Currency</label>
              <input
                value={project.paymentCurrency || 'VND'}
                onChange={(e) => updateField('paymentCurrency', e.target.value)}
                className="w-full border-brutal p-3 font-mono text-sm"
              />
            </div>
            <div>
              <label className="block font-mono text-xs font-bold uppercase mb-2">Amount</label>
              <input
                type="number"
                value={project.paymentAmount ?? 0}
                onChange={(e) => updateField('paymentAmount', parseInt(e.target.value || '0'))}
                className="w-full border-brutal p-3 font-mono text-sm"
              />
            </div>

            <div>
              <label className="block font-mono text-xs font-bold uppercase mb-2">Payment Due Date</label>
              <input
                type="date"
                value={toDateInput(project.paymentDueDate)}
                onChange={(e) => updateField('paymentDueDate', e.target.value || null)}
                className="w-full border-brutal p-3 font-mono text-sm"
              />
            </div>
            <div>
              <label className="block font-mono text-xs font-bold uppercase mb-2">Paid At</label>
              <input
                type="date"
                value={toDateInput(project.paidAt)}
                onChange={(e) => updateField('paidAt', e.target.value || null)}
                className="w-full border-brutal p-3 font-mono text-sm"
              />
            </div>

            <div>
              <label className="block font-mono text-xs font-bold uppercase mb-2">Reference</label>
              <input
                value={project.paymentReference || ''}
                onChange={(e) => updateField('paymentReference', e.target.value || null)}
                className="w-full border-brutal p-3 font-mono text-sm"
              />
            </div>
            <div>
              <label className="block font-mono text-xs font-bold uppercase mb-2">Transaction ID</label>
              <input
                value={project.paymentTransactionId || ''}
                onChange={(e) => updateField('paymentTransactionId', e.target.value || null)}
                className="w-full border-brutal p-3 font-mono text-sm"
              />
            </div>
          </div>
        </div>

        <div className="border-t pt-6">
          <h3 className="font-display text-lg uppercase mb-4">Contract</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block font-mono text-xs font-bold uppercase mb-2">Contract Status</label>
              <select
                value={project.contractStatus || 'draft'}
                onChange={(e) => updateField('contractStatus', e.target.value)}
                className="w-full border-brutal p-3 font-mono text-sm"
              >
                <option value="draft">Draft</option>
                <option value="sent">Sent</option>
                <option value="signed">Signed</option>
              </select>
            </div>
            <div>
              <label className="block font-mono text-xs font-bold uppercase mb-2">Signed At</label>
              <input
                type="date"
                value={toDateInput(project.contractSignedAt)}
                onChange={(e) => updateField('contractSignedAt', e.target.value || null)}
                className="w-full border-brutal p-3 font-mono text-sm"
              />
            </div>
            <div className="col-span-2">
              <label className="block font-mono text-xs font-bold uppercase mb-2">Contract URL</label>
              <input
                value={project.contractUrl || ''}
                onChange={(e) => updateField('contractUrl', e.target.value || null)}
                className="w-full border-brutal p-3 font-mono text-sm"
                placeholder="https://..."
              />
            </div>
          </div>
        </div>

        <div className="flex gap-4 pt-2">
          <button
            type="submit"
            disabled={saving}
            className="btn-zine px-8 py-3 text-sm disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save Changes'}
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
