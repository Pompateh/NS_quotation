'use client'

import { useSession, signOut } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

export default function ChangePasswordPage() {
  const { data: session, status } = useSession()
  const router = useRouter()

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login')
      return
    }
  }, [status, router])

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!currentPassword || !newPassword || !confirmPassword) {
      setError('Please fill in all fields')
      return
    }

    if (newPassword.length < 6) {
      setError('New password must be at least 6 characters')
      return
    }

    if (newPassword !== confirmPassword) {
      setError('New password and confirmation do not match')
      return
    }

    setLoading(true)
    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword }),
      })

      const data = await res.json().catch(() => ({}))

      if (!res.ok) {
        setError(data?.error || 'Failed to change password')
        return
      }

      await signOut({ callbackUrl: '/login' })
    } catch {
      setError('Failed to change password')
    } finally {
      setLoading(false)
    }
  }

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-zine-bg flex items-center justify-center">
        <p className="font-mono text-xs animate-pulse">Loading...</p>
      </div>
    )
  }

  return (
    <div className="max-w-xl">
      <div className="mb-6">
        <h2 className="font-display text-2xl uppercase">Change Password</h2>
        <p className="font-mono text-xs text-gray-500 mt-1">
          {session?.user?.mustChangePassword
            ? 'You must change your password before continuing.'
            : 'Update your password.'}
        </p>
      </div>

      <div className="bg-white border-brutal p-6">
        <form onSubmit={onSubmit} className="space-y-4">
          {error && (
            <div className="border-brutal p-3 bg-red-50 text-red-700 font-mono text-xs">
              {error}
            </div>
          )}

          <div>
            <label className="block font-mono text-xs font-bold uppercase mb-2">Current Password</label>
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full border-brutal p-3 font-mono text-sm"
              placeholder="123"
            />
          </div>

          <div>
            <label className="block font-mono text-xs font-bold uppercase mb-2">New Password</label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full border-brutal p-3 font-mono text-sm"
              placeholder="Minimum 6 characters"
            />
          </div>

          <div>
            <label className="block font-mono text-xs font-bold uppercase mb-2">Confirm New Password</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full border-brutal p-3 font-mono text-sm"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={loading}
              className="btn-zine px-6 py-3 text-sm disabled:opacity-50"
            >
              {loading ? 'Saving...' : 'Save Password'}
            </button>
            <button
              type="button"
              onClick={() => signOut({ callbackUrl: '/login' })}
              className="btn-outline-zine px-6 py-3 text-sm"
            >
              Sign Out
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
