'use client'

import Link from 'next/link'
import Image from 'next/image'
import logo from '@/logo-01.png'
import { usePathname } from 'next/navigation'
import { useSession, signOut } from 'next-auth/react'

const adminLinks = [
  { href: '/dashboard', label: 'Overview', icon: '📊' },
  { href: '/dashboard/leads', label: 'Leads', icon: '📨' },
  { href: '/dashboard/projects', label: 'Projects', icon: '📁' },
  { href: '/dashboard/clients', label: 'Clients', icon: '👥' },
  { href: '/dashboard/settings', label: 'Settings', icon: '⚙️' },
]

const clientLinks = [
  { href: '/dashboard', label: 'Overview', icon: '📊' },
  { href: '/dashboard/my-projects', label: 'My Projects', icon: '📁' },
]

export default function DashboardSidebar() {
  const pathname = usePathname()
  const { data: session } = useSession()
  const isAdmin = session?.user?.role === 'admin'
  const links = isAdmin ? adminLinks : clientLinks

  return (
    <aside className="w-64 shrink-0 bg-zine-bg text-zine-black border-r-brutal sticky top-0 h-screen">
      <div className="flex flex-col h-full">
        <div className="p-6 border-b-brutal bg-zine-orange text-white">
          <Link href="/" className="block">
            <Image src={logo} alt="Newstalgia" priority className="h-10 w-auto" />
          </Link>
          <p className="font-mono text-[10px] mt-1 text-white/90">
            {isAdmin ? 'ADMIN PORTAL' : 'CLIENT PORTAL'}
          </p>
        </div>

        <nav className="flex-1 p-4 overflow-y-auto">
          <ul className="space-y-1">
            {links.map((link) => {
              const isActive =
                pathname === link.href || (link.href !== '/dashboard' && pathname.startsWith(link.href))

              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className={`flex items-center gap-3 px-4 py-3 font-mono text-xs uppercase transition-colors border-brutal ${
                      isActive
                        ? 'bg-zine-black text-white'
                        : 'bg-white text-gray-700 hover:bg-zine-black hover:text-white'
                    }`}
                  >
                    <span>{link.icon}</span>
                    <span>{link.label}</span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>

        <div className="p-4 border-t-brutal mt-auto bg-zine-bg">
          <div className="mb-4 px-4">
            <p className="font-mono text-xs font-bold truncate">{session?.user?.name}</p>
            <p className="font-mono text-[10px] text-gray-500 truncate">{session?.user?.email}</p>
          </div>
          <button
            onClick={() => signOut({ callbackUrl: '/' })}
            className="w-full px-4 py-2 font-mono text-xs uppercase border-brutal bg-white hover:bg-zine-black hover:text-white transition-colors text-left"
          >
            ← Sign Out
          </button>
        </div>
      </div>
    </aside>
  )
}
