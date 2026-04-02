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
  Users,
  Sun,
  Moon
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

interface SidebarProps {
  isOpen: boolean
  adminTheme?: 'light' | 'dark'
}

export default function Sidebar({ isOpen, adminTheme = 'light' }: SidebarProps) {
  const pathname = usePathname()
  const isDark = adminTheme === 'dark'

  return (
    <aside className={`${isOpen ? 'w-64' : 'w-20'} z-50 min-h-screen border-r flex flex-col flex-shrink-0 fixed left-0 top-0 bottom-0 overflow-y-auto overflow-x-hidden transition-all duration-300 ${
      isDark 
        ? 'bg-[#1a1625] border-[#352d42]' 
        : 'bg-white border-slate-200'
    }`}>
      <div className={`p-6 border-b flex items-center h-16 shrink-0 ${isOpen ? 'justify-start' : 'justify-center'} ${isDark ? 'border-[#352d42]' : 'border-slate-100'}`}>
        {isOpen ? (
          <Link href="/admin" className="font-heading font-bold text-2xl text-accent block truncate">
            Portfolio.
          </Link>
        ) : (
          <Link href="/admin" className="font-heading font-black text-2xl text-accent block">
            P.
          </Link>
        )}
      </div>

      <nav className="flex-1 py-6 flex flex-col gap-1 px-3">
        {navLinks.map((link) => {
          const isActive = pathname === link.href
          const Icon = link.icon
          
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors border-l-4 ${
                isActive 
                  ? `border-accent ${isDark ? 'bg-[#4a2d40]/30 text-accent' : 'bg-accent-soft/30 text-accent'}` 
                  : `border-transparent ${isDark 
                      ? 'text-[#9b87a8] hover:bg-[#262040] hover:text-[#f0e6f6]' 
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`
              }`}
            >
              <Icon size={18} className={`shrink-0 ${isActive ? 'text-accent' : isDark ? 'text-[#8b7a96]' : 'text-slate-400'}`} />
              {isOpen && <span className="truncate">{link.label}</span>}
            </Link>
          )
        })}
      </nav>
    </aside>
  )
}
