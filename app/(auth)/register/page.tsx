'use client'

import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

export default function RegisterPage() {
  const router = useRouter()

  useEffect(() => {
    router.replace('/login')
  }, [router])

  return (
    <div className="min-h-screen bg-zine-bg flex items-center justify-center p-4">
      <p className="font-mono text-xs text-gray-600">Redirecting to login...</p>
    </div>
  )
}
