'use client'

import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { usePathname } from 'next/navigation'
import { useEffect } from 'react'
import Image from 'next/image'
import logo from '@/logo-01.png'
import DashboardSidebar from '@/components/dashboard/Sidebar'
import DashboardHeader from '@/components/dashboard/Header'

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const { data: session, status } = useSession()
  const router = useRouter()
  const pathname = usePathname()

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login')
    }
  }, [status, router])

  useEffect(() => {
    if (!session?.user) return
    if (session.user.mustChangePassword && pathname !== '/dashboard/change-password') {
      router.push('/dashboard/change-password')
    }
  }, [session, pathname, router])

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-zine-bg flex items-center justify-center">
        <div className="text-center">
          <div className="mb-4 flex justify-center">
            <Image src={logo} alt="Newstalgia" priority className="h-12 w-auto" />
          </div>
          <p className="font-mono text-xs animate-pulse">Loading...</p>
        </div>
      </div>
    )
  }

  if (!session) {
    return null
  }

  return (
    <div className="min-h-screen bg-zine-bg flex overflow-x-hidden">
      <DashboardSidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <div className="bg-zine-black text-white py-2 border-b-brutal marquee-container">
          <div className="marquee-track">
            <div className="marquee-content font-mono text-xs uppercase font-bold whitespace-nowrap">
              <span className="mx-4">● NEWSTALGIA STUDIO</span>
              <span className="mx-4">● PROJECT PORTAL</span>
              <span className="mx-4">● BRANDING & PACKAGING</span>
              <span className="mx-4">● SAIGON BASED</span>
              <span className="mx-4">● NEWSTALGIA STUDIO</span>
              <span className="mx-4">● PROJECT PORTAL</span>
              <span className="mx-4">● BRANDING & PACKAGING</span>
              <span className="mx-4">● SAIGON BASED</span>
            </div>
            <div className="marquee-content font-mono text-xs uppercase font-bold whitespace-nowrap">
              <span className="mx-4">● NEWSTALGIA STUDIO</span>
              <span className="mx-4">● PROJECT PORTAL</span>
              <span className="mx-4">● BRANDING & PACKAGING</span>
              <span className="mx-4">● SAIGON BASED</span>
              <span className="mx-4">● NEWSTALGIA STUDIO</span>
              <span className="mx-4">● PROJECT PORTAL</span>
              <span className="mx-4">● BRANDING & PACKAGING</span>
              <span className="mx-4">● SAIGON BASED</span>
            </div>
          </div>
        </div>
        <DashboardHeader />
        <main className="flex-1 p-6 overflow-auto min-w-0 overflow-x-hidden">
          {children}
        </main>
      </div>
    </div>
  )
}
