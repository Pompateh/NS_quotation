'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'

interface Client {
  id: number
  name: string
  email: string
}

interface Questionnaire {
  id: number
  title: string
  isActive: boolean
}

export default function NewProjectPage() {
  const router = useRouter()
  const { data: session } = useSession()
  const [clients, setClients] = useState<Client[]>([])
  const [loading, setLoading] = useState(false)
  const [totalPriceDisplay, setTotalPriceDisplay] = useState('')
  const [paymentPaidDisplay, setPaymentPaidDisplay] = useState('')
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    clientId: '',
    totalPrice: '',
    currency: 'VND',
    status: 'inquiry',
    dueDate: '',
    paymentMethod: '',
    upfrontPaid: false,
    upfrontPaidAt: '',
    stage2Due: 'after_concept',
    stage2DueDate: '',
    stage3Due: 'before_files',
    stage3DueDate: '',
    amountPaid: '',
    contractStatus: 'draft',
    contractUrl: '',
    contractSignedAt: '',
  })

  const formatMoney = (value: number, currency: string) => {
    const nf = new Intl.NumberFormat(currency === 'VND' ? 'vi-VN' : 'en-US', {
      style: 'currency',
      currency: currency === 'USD' ? 'USD' : 'VND',
      maximumFractionDigits: 0,
    })
    return nf.format(value || 0)
  }

  const parseDigits = (raw: string) => {
    const digits = raw.replace(/[^0-9]/g, '')
    return digits
  }

  const totalNumber = formData.totalPrice ? parseInt(formData.totalPrice) : 0
  const upfrontAmount = Math.round(totalNumber * 0.5)
  const stage2Amount = Math.round(totalNumber * 0.25)
  const stage3Amount = totalNumber - upfrontAmount - stage2Amount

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
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const amountPaidNumber = formData.amountPaid ? parseInt(formData.amountPaid) : 0
      const paymentStatus = amountPaidNumber <= 0 ? 'unpaid' : amountPaidNumber >= totalNumber ? 'paid' : 'partial'

      const paymentSchedule = {
        currency: formData.currency,
        parts: [
          {
            key: 'upfront',
            title: 'Upfront (50%)',
            percent: 50,
            amount: upfrontAmount,
            isPaid: !!formData.upfrontPaid,
            paidAt: formData.upfrontPaidAt || null,
          },
          {
            key: 'stage2',
            title: 'Milestone 2 (25%)',
            percent: 25,
            amount: stage2Amount,
            due: formData.stage2Due,
            dueDate: formData.stage2DueDate || null,
          },
          {
            key: 'stage3',
            title: 'Milestone 3 (25%)',
            percent: 25,
            amount: stage3Amount,
            due: formData.stage3Due,
            dueDate: formData.stage3DueDate || null,
          },
        ],
      }

      const res = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          totalPrice: totalNumber,
          paymentCurrency: formData.currency,
          paymentSchedule,
          paymentStatus,
          paymentAmount: amountPaidNumber,
          paymentMethod: formData.paymentMethod || null,
          paidAt: formData.upfrontPaidAt || null,
          contractUrl: formData.contractUrl || null,
          contractSignedAt: formData.contractSignedAt || null,
        }),
      })

      if (res.ok) {
        const data = await res.json()
        router.push(`/dashboard/projects/${data.project.id}`)
      } else {
        const error = await res.json()
        alert(error.error || 'Failed to create project')
      }
    } catch (error) {
      alert('Failed to create project')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-2xl">
      <h2 className="font-display text-2xl uppercase mb-6">Create New Project</h2>

      <form onSubmit={handleSubmit} className="bg-white border-brutal p-6 space-y-4">
        <div>
          <label className="block font-mono text-xs font-bold uppercase mb-2">
            Project Name *
          </label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className="w-full border-brutal p-3 font-mono text-sm"
            placeholder="Brand Identity for XYZ Company"
            required
          />
        </div>

        <div>
          <label className="block font-mono text-xs font-bold uppercase mb-2">
            Client *
          </label>
          <select
            value={formData.clientId}
            onChange={(e) => setFormData({ ...formData, clientId: e.target.value })}
            className="w-full border-brutal p-3 font-mono text-sm"
            required
          >
            <option value="">Select a client</option>
            {clients.map((client) => (
              <option key={client.id} value={client.id}>
                {client.name} ({client.email})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block font-mono text-xs font-bold uppercase mb-2">
            Description
          </label>
          <textarea
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            className="w-full border-brutal p-3 font-mono text-sm h-32"
            placeholder="Project description..."
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block font-mono text-xs font-bold uppercase mb-2">
              Total Price
            </label>
            <div className="flex gap-2">
              <select
                value={formData.currency}
                onChange={(e) => {
                  const next = e.target.value
                  setFormData({ ...formData, currency: next })
                  const n = formData.totalPrice ? parseInt(formData.totalPrice) : 0
                  setTotalPriceDisplay(n ? formatMoney(n, next) : '')
                  const p = formData.amountPaid ? parseInt(formData.amountPaid) : 0
                  setPaymentPaidDisplay(p ? formatMoney(p, next) : '')
                }}
                className="w-24 border-brutal p-3 font-mono text-sm bg-white"
              >
                <option value="VND">VND</option>
                <option value="USD">USD</option>
              </select>
              <input
                value={totalPriceDisplay}
                onChange={(e) => {
                  const digits = parseDigits(e.target.value)
                  const n = digits ? parseInt(digits) : 0
                  setFormData({ ...formData, totalPrice: digits })
                  setTotalPriceDisplay(digits ? formatMoney(n, formData.currency) : '')
                }}
                className="flex-1 border-brutal p-3 font-mono text-sm"
                placeholder={formData.currency === 'USD' ? '$10,000' : '30.000.000 ₫'}
                inputMode="numeric"
              />
            </div>
            <p className="font-mono text-[10px] text-gray-500 mt-1">
              {totalNumber > 0 ? `Total: ${formatMoney(totalNumber, formData.currency)}` : ''}
            </p>
          </div>

          <div>
            <label className="block font-mono text-xs font-bold uppercase mb-2">
              Status
            </label>
            <select
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              className="w-full border-brutal p-3 font-mono text-sm"
            >
              <option value="inquiry">Inquiry</option>
              <option value="quoted">Quoted</option>
              <option value="in_progress">In Progress</option>
              <option value="review">Review</option>
              <option value="completed">Completed</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block font-mono text-xs font-bold uppercase mb-2">
            Due Date
          </label>
          <input
            type="date"
            value={formData.dueDate}
            onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
            className="w-full border-brutal p-3 font-mono text-sm"
          />
        </div>

        <div className="border-t pt-6">
          <h3 className="font-display text-lg uppercase mb-4">Payment</h3>

          <div className="bg-gray-50 border-brutal p-4 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block font-mono text-xs font-bold uppercase mb-2">Payment Method</label>
                <select
                  value={formData.paymentMethod}
                  onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })}
                  className="w-full border-brutal p-3 font-mono text-sm bg-white"
                >
                  <option value="">(not set)</option>
                  <option value="bank">Bank</option>
                  <option value="paypal">PayPal</option>
                  <option value="crypto">Crypto</option>
                </select>
              </div>

              <div>
                <label className="block font-mono text-xs font-bold uppercase mb-2">Amount Paid (so far)</label>
                <input
                  value={paymentPaidDisplay}
                  onChange={(e) => {
                    const digits = parseDigits(e.target.value)
                    const n = digits ? parseInt(digits) : 0
                    setFormData({ ...formData, amountPaid: digits })
                    setPaymentPaidDisplay(digits ? formatMoney(n, formData.currency) : '')
                  }}
                  className="w-full border-brutal p-3 font-mono text-sm bg-white"
                  placeholder={formData.currency === 'USD' ? '$5,000' : '15.000.000 ₫'}
                  inputMode="numeric"
                />
              </div>
            </div>

            <div className="border-t pt-4">
              <div className="flex items-center justify-between gap-4 flex-wrap">
                <div>
                  <p className="font-mono text-xs font-bold uppercase">Policy</p>
                  <p className="font-mono text-xs text-gray-600">Upfront 50% + 2 milestones (25% + 25%)</p>
                </div>
                <div className="font-mono text-xs">
                  <span className="text-gray-500">Upfront:</span> {formatMoney(upfrontAmount, formData.currency)}
                </div>
              </div>

              <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="border-brutal bg-white p-3">
                  <label className="flex items-center gap-2 font-mono text-xs font-bold uppercase">
                    <input
                      type="checkbox"
                      checked={!!formData.upfrontPaid}
                      onChange={(e) => setFormData({ ...formData, upfrontPaid: e.target.checked })}
                    />
                    Upfront paid (50%)
                  </label>
                  <div className="mt-2">
                    <label className="block font-mono text-[10px] text-gray-500 uppercase mb-1">Paid date</label>
                    <input
                      type="date"
                      value={formData.upfrontPaidAt}
                      onChange={(e) => setFormData({ ...formData, upfrontPaidAt: e.target.value })}
                      className="w-full border-brutal p-2 font-mono text-sm"
                    />
                  </div>
                </div>

                <div className="border-brutal bg-white p-3">
                  <p className="font-mono text-xs font-bold uppercase">Next milestones</p>
                  <div className="mt-2 space-y-3">
                    <div>
                      <label className="block font-mono text-[10px] text-gray-500 uppercase mb-1">Milestone 2 due when</label>
                      <select
                        value={formData.stage2Due}
                        onChange={(e) => setFormData({ ...formData, stage2Due: e.target.value })}
                        className="w-full border-brutal p-2 font-mono text-sm"
                      >
                        <option value="after_concept">After concept approval</option>
                        <option value="before_production">Before production starts</option>
                        <option value="custom_date">Custom date</option>
                      </select>
                      {formData.stage2Due === 'custom_date' && (
                        <input
                          type="date"
                          value={formData.stage2DueDate}
                          onChange={(e) => setFormData({ ...formData, stage2DueDate: e.target.value })}
                          className="w-full border-brutal p-2 font-mono text-sm mt-2"
                        />
                      )}
                      <p className="font-mono text-[10px] text-gray-500 mt-1">Amount: {formatMoney(stage2Amount, formData.currency)}</p>
                    </div>

                    <div>
                      <label className="block font-mono text-[10px] text-gray-500 uppercase mb-1">Milestone 3 due when</label>
                      <select
                        value={formData.stage3Due}
                        onChange={(e) => setFormData({ ...formData, stage3Due: e.target.value })}
                        className="w-full border-brutal p-2 font-mono text-sm"
                      >
                        <option value="before_files">Before final files handoff</option>
                        <option value="after_revision">After final revision</option>
                        <option value="custom_date">Custom date</option>
                      </select>
                      {formData.stage3Due === 'custom_date' && (
                        <input
                          type="date"
                          value={formData.stage3DueDate}
                          onChange={(e) => setFormData({ ...formData, stage3DueDate: e.target.value })}
                          className="w-full border-brutal p-2 font-mono text-sm mt-2"
                        />
                      )}
                      <p className="font-mono text-[10px] text-gray-500 mt-1">Amount: {formatMoney(stage3Amount, formData.currency)}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t pt-6">
          <h3 className="font-display text-lg uppercase mb-4">Contract</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block font-mono text-xs font-bold uppercase mb-2">Contract Status</label>
              <select
                value={formData.contractStatus}
                onChange={(e) => setFormData({ ...formData, contractStatus: e.target.value })}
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
                value={formData.contractSignedAt}
                onChange={(e) => setFormData({ ...formData, contractSignedAt: e.target.value })}
                className="w-full border-brutal p-3 font-mono text-sm"
              />
            </div>
            <div className="col-span-2">
              <label className="block font-mono text-xs font-bold uppercase mb-2">Contract URL</label>
              <input
                value={formData.contractUrl}
                onChange={(e) => setFormData({ ...formData, contractUrl: e.target.value })}
                className="w-full border-brutal p-3 font-mono text-sm"
                placeholder="https://..."
              />
            </div>
          </div>
        </div>

        <div className="flex gap-4 pt-4">
          <button
            type="submit"
            disabled={loading}
            className="btn-zine px-8 py-3 text-sm disabled:opacity-50"
          >
            {loading ? 'Creating...' : 'Create Project'}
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
