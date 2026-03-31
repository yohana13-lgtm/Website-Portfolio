'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase'
import { 
  LayoutDashboard, 
  User, 
  Briefcase, 
  Code2, 
  Building2, 
  Award, 
  MessageSquare,
  LogOut,
  GraduationCap,
  Users
} from 'lucide-react'
import { useEffect, useState } from 'react'

const navLinks = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/profile', label: 'Profile', icon: User },
  { href: '/admin/projects', label: 'Projects', icon: Briefcase },
  { href: '/admin/skills', label: 'Skills', icon: Code2 },
  { href: '/admin/experiences', label: 'Experiences', icon: Building2 },
  { href: '/admin/education', label: 'Education', icon: GraduationCap },
  { href: '/admin/organizations', label: 'Organizations', icon: Users },
  { href: '/admin/certificates', label: 'Certificates', icon: Award },
  { href: '/admin/messages', label: 'Messages', icon: MessageSquare },
]

export default function Sidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const [email, setEmail] = useState<string>('')

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user?.email) setEmail(user.email)
    })
  }, [])

  const handleLogout = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/admin/login')
  }

  return (
    <aside className="w-64 min-h-screen bg-white border-r border-slate-200 flex flex-col flex-shrink-0 fixed left-0 top-0 bottom-0 overflow-y-auto">
      <div className="p-6 border-b border-slate-100">
        <Link href="/admin" className="font-heading font-bold text-2xl text-accent block mb-1">
          Portfolio.
        </Link>
        <p className="text-xs text-slate-500 font-mono truncate">{email || 'Admin Panel'}</p>
      </div>

      <nav className="flex-1 py-6 flex flex-col gap-1 px-3">
        {navLinks.map((link) => {
          const isActive = pathname === link.href
          const Icon = link.icon
          
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                isActive 
                  ? 'bg-accent-soft/30 text-accent border-l-4 border-accent' 
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 border-l-4 border-transparent'
              }`}
            >
              <Icon size={18} className={isActive ? 'text-accent' : 'text-slate-400'} />
              {link.label}
            </Link>
          )
        })}
      </nav>

      <div className="p-4 border-t border-slate-200">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-4 py-3 w-full rounded-lg text-sm font-medium text-slate-600 hover:bg-red-50 hover:text-red-600 transition-colors"
        >
          <LogOut size={18} />
          Logout
        </button>
      </div>
    </aside>
  )
}
