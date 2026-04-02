'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase'
import Sidebar from '@/components/admin/Sidebar'
import AdminHeader from '@/components/admin/AdminHeader'

export default function ProtectedAdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const [checked, setChecked] = useState(false)
  const [adminTheme, setAdminTheme] = useState<'light' | 'dark'>('light')
  const [isSidebarOpen, setIsSidebarOpen] = useState(true)
  const [email, setEmail] = useState('')

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) {
        router.replace('/admin/login')
      } else {
        if (user.email) setEmail(user.email)
        setChecked(true)
      }
    })

    const saved = localStorage.getItem('admin-theme') as 'light' | 'dark' | null
    if (saved) setAdminTheme(saved)
  }, [router])

  const toggleAdminTheme = () => {
    setAdminTheme(prev => {
      const next = prev === 'light' ? 'dark' : 'light'
      localStorage.setItem('admin-theme', next)
      return next
    })
  }

  if (!checked) {
    return (
      <div className="admin-root" data-admin-theme="light">
        <div className="flex min-h-screen bg-slate-50 items-center justify-center">
          <div className="text-slate-400 text-sm">Loading...</div>
        </div>
      </div>
    )
  }

  return (
    <div className="admin-root" data-admin-theme={adminTheme}>
      <div className={`flex min-h-screen ${adminTheme === 'dark' ? 'bg-[#120f18] text-white' : 'bg-slate-50 text-slate-800'}`}>
        <Sidebar isOpen={isSidebarOpen} adminTheme={adminTheme} />
        
        <div className={`flex-1 flex flex-col transition-all duration-300 ${isSidebarOpen ? 'ml-64' : 'ml-20'}`}>
          <AdminHeader 
            isOpen={isSidebarOpen} 
            onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
            adminTheme={adminTheme}
            onToggleTheme={toggleAdminTheme}
            email={email}
          />
          <main className="flex-1 p-6 md:p-8 overflow-x-hidden mt-16">
            {children}
          </main>
        </div>
      </div>
    </div>
  )
}
