'use client'

import { useState } from 'react'
import { usePathname } from 'next/navigation'
import SplashScreen from '@/components/SplashScreen'
import Navbar from '@/components/Navbar'
import ThemeProvider from '@/components/ThemeProvider'

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  const [showSplash, setShowSplash] = useState(true)
  const pathname = usePathname()

  if (pathname?.startsWith('/admin')) {
    return <>{children}</>
  }

  return (
    <ThemeProvider>
      {showSplash ? (
        <SplashScreen onDone={() => setShowSplash(false)} />
      ) : (
        <>
          <Navbar />
          {children}
        </>
      )}
    </ThemeProvider>
  )
}
