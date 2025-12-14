'use client'

import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

export default function SettingsPage() {
  const { data: session } = useSession()
  const router = useRouter()

  useEffect(() => {
    if (session?.user?.role && session.user.role !== 'admin') {
      router.push('/dashboard')
    }
  }, [session, router])

  if (session?.user?.role !== 'admin') return null

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h2 className="font-display text-2xl uppercase">Settings</h2>
        <p className="font-mono text-xs text-gray-500">Admin configuration</p>
      </div>

      <div className="bg-white border-brutal p-6 space-y-3">
        <div>
          <p className="font-mono text-xs text-gray-500">Database</p>
          <p className="text-sm">Use <span className="font-mono">npm run db:push</span> to apply schema changes.</p>
        </div>
        <div>
          <p className="font-mono text-xs text-gray-500">Admin Seed</p>
          <p className="text-sm">Use <span className="font-mono">npm run db:seed</span> to create/update the admin account.</p>
        </div>
      </div>
    </div>
  )
}
