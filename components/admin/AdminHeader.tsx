'use client'

import { useState, useRef, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase'
import { Menu, Sun, Moon, LogOut, ChevronDown, ExternalLink } from 'lucide-react'

interface AdminHeaderProps {
  isOpen: boolean
  onToggleSidebar: () => void
  adminTheme: 'light' | 'dark'
  onToggleTheme: () => void
  email: string
}

export default function AdminHeader({ isOpen, onToggleSidebar, adminTheme, onToggleTheme, email }: AdminHeaderProps) {
  const router = useRouter()
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const isDark = adminTheme === 'dark'

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleLogout = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/admin/login')
  }

  const userInitial = email ? email.charAt(0).toUpperCase() : 'A'

  return (
    <header className={`fixed top-0 right-0 z-40 h-16 flex items-center justify-between px-6 transition-all duration-300 border-b ${
      isDark ? 'bg-[#1a1625] border-[#352d42] text-white' : 'bg-white border-slate-200 text-slate-800'
    }`}
      style={{ left: isOpen ? '16rem' : '5rem' }}
    >
      <div className="flex items-center gap-4">
        <button 
          onClick={onToggleSidebar}
          className={`p-2 rounded-md transition-colors ${isDark ? 'hover:bg-[#262040]' : 'hover:bg-slate-100'}`}
        >
          <Menu size={20} />
        </button>
      </div>

      <div className="flex items-center gap-3" ref={dropdownRef}>
        <div className="relative">
          <button 
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className={`flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-full border transition-colors ${
              isDark ? 'border-[#352d42] hover:bg-[#262040]' : 'border-slate-200 hover:bg-slate-50'
            }`}
          >
            <div className={`w-7 h-7 flex items-center justify-center rounded-full text-xs font-bold ${
              isDark ? 'bg-accent/20 text-accent' : 'bg-accent text-white'
            }`}>
              {userInitial}
            </div>
            <span className="text-sm font-medium hidden sm:block max-w-[120px] truncate">
              {email || 'Admin'}
            </span>
            <ChevronDown size={14} className="opacity-50" />
          </button>

          {dropdownOpen && (
            <div className={`absolute right-0 mt-2 w-56 rounded-xl border shadow-lg overflow-hidden z-50 ${
              isDark ? 'bg-[#231e30] border-[#352d42]' : 'bg-white border-slate-200'
            }`}>
              <div className={`p-4 border-b ${isDark ? 'border-[#352d42]' : 'border-slate-100'}`}>
                <p className={`text-xs font-semibold mb-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Signed in as</p>
                <p className="text-sm font-medium truncate">{email || 'Admin Panel'}</p>
              </div>

              <div className="p-2 space-y-1">
                <Link href="/" target="_blank" className={`flex items-center gap-3 px-3 py-2 text-sm rounded-lg transition-colors ${
                  isDark ? 'hover:bg-[#352d42] text-slate-300' : 'hover:bg-slate-50 text-slate-700'
                }`}>
                  <ExternalLink size={16} className="opacity-70" />
                  View Portfolio
                </Link>

                <button onClick={onToggleTheme} className={`flex items-center gap-3 px-3 py-2 w-full text-left text-sm rounded-lg transition-colors ${
                  isDark ? 'hover:bg-[#352d42] text-slate-300' : 'hover:bg-slate-50 text-slate-700'
                }`}>
                  {isDark ? <Sun size={16} className="opacity-70" /> : <Moon size={16} className="opacity-70" />}
                  {isDark ? 'Light Mode' : 'Dark Mode'}
                </button>
              </div>

              <div className={`p-2 border-t ${isDark ? 'border-[#352d42]' : 'border-slate-100'}`}>
                <button onClick={handleLogout} className={`flex items-center gap-3 px-3 py-2 w-full text-left text-sm rounded-lg transition-colors ${
                  isDark ? 'hover:bg-red-500/10 text-red-400' : 'hover:bg-red-50 text-red-600'
                }`}>
                  <LogOut size={16} className="opacity-70" />
                  Log out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
