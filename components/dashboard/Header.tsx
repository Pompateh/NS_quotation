'use client'

import { useSession } from 'next-auth/react'
import { usePathname } from 'next/navigation'

const pageTitles: Record<string, string> = {
  '/dashboard': 'Dashboard Overview',
  '/dashboard/projects': 'Projects',
  '/dashboard/clients': 'Clients',
  '/dashboard/settings': 'Settings',
  '/dashboard/my-projects': 'My Projects',
}

export default function DashboardHeader() {
  const { data: session } = useSession()
  const pathname = usePathname()
  
  const getTitle = () => {
    for (const [path, title] of Object.entries(pageTitles)) {
      if (pathname === path || pathname.startsWith(path + '/')) {
        return title
      }
    }
    return 'Dashboard'
  }

  return (
    <header className="bg-zine-black text-white border-b-brutal px-6 py-4 flex justify-between items-center">
      <div>
        <h1 className="font-display text-2xl uppercase">{getTitle()}</h1>
        <p className="font-mono text-xs text-gray-400">
          {new Date().toLocaleDateString('en-US', { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
          })}
        </p>
      </div>
      
      <div className="flex items-center gap-4">
        <div className="text-right">
          <p className="font-mono text-xs font-bold">{session?.user?.name}</p>
          <p className="font-mono text-[10px] text-gray-300 uppercase">
            {session?.user?.role}
          </p>
        </div>
        <div className="w-10 h-10 bg-zine-orange text-white flex items-center justify-center font-display text-lg border-brutal">
          {session?.user?.name?.charAt(0).toUpperCase()}
        </div>
      </div>
    </header>
  )
}
