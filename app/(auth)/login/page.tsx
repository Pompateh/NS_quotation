'use client'

import { useState } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import logo from '@/logo-01.png'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const result = await signIn('credentials', {
        email,
        password,
        redirect: false,
      })

      if (result?.error) {
        setError(result.error)
      } else {
        router.push('/dashboard')
        router.refresh()
      }
    } catch (err) {
      setError('An error occurred. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-zine-bg flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="border-brutal bg-white p-8 shadow-[4px_4px_0px_0px_#121212]">
          <div className="text-center mb-8">
            <div className="flex justify-center">
              <Image src={logo} alt="Newstalgia" priority className="h-12 w-auto" />
            </div>
            <p className="font-mono text-xs mt-2 text-gray-600">PROJECT MANAGEMENT PORTAL</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="bg-red-50 border border-red-500 text-red-700 px-4 py-3 text-sm font-mono">
                {error}
              </div>
            )}

            <div>
              <label className="block font-mono text-xs font-bold uppercase mb-2">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full border-brutal p-3 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-zine-orange"
                placeholder="your@email.com"
                required
              />
            </div>

            <div>
              <label className="block font-mono text-xs font-bold uppercase mb-2">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full border-brutal p-3 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-zine-orange"
                placeholder="••••••••"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full btn-zine py-3 text-sm font-bold disabled:opacity-50"
            >
              {loading ? 'SIGNING IN...' : 'SIGN IN'}
            </button>
          </form>

          <div className="mt-4 text-center">
            <Link href="/" className="font-mono text-xs text-gray-500 hover:text-zine-orange">
              ← Back to Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
