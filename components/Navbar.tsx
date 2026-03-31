'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Sun,
  Moon,
  Home,
  User,
  Briefcase,
  Layers,
  Mail
} from 'lucide-react'
import { useTheme } from '@/components/ThemeProvider'

const navLinks = [
  { label: 'Home', href: '#home', id: 'home', icon: Home },
  { label: 'About', href: '#about', id: 'about', icon: User },
  { label: 'Experience', href: '#experience', id: 'experience', icon: Briefcase },
  { label: 'Projects', href: '#projects-section', id: 'projects-section', icon: Layers },
  { label: 'Contact', href: '#contact', id: 'contact', icon: Mail },
]

export default function Navbar() {
  const [scrollDirection, setScrollDirection] = useState<'up' | 'down'>('up')
  const [atTop, setAtTop] = useState(true)
  const [activeSection, setActiveSection] = useState('home')
  const lastScrollY = useRef(0)
  const { theme, toggleTheme } = useTheme()

  useEffect(() => {
    const handleScroll = () => {
      const currentY = window.scrollY

      setAtTop(currentY < 80)

      if (Math.abs(currentY - lastScrollY.current) < 10) return

      if (currentY > lastScrollY.current && currentY > 100) {
        setScrollDirection('down')
      } else {
        setScrollDirection('up')
      }

      lastScrollY.current = currentY
    }

    window.addEventListener('scroll', handleScroll)

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveSection(entry.target.id)
        })
      },
      { rootMargin: '-30% 0px -70% 0px' }
    )

    navLinks.forEach((link) => {
      const el = document.getElementById(link.id)
      if (el) observer.observe(el)
    })

    return () => {
      window.removeEventListener('scroll', handleScroll)
      observer.disconnect()
    }
  }, [])

  const showTop = atTop || scrollDirection === 'up'
  const showBottom = !atTop && scrollDirection === 'down'

  const glassStyle: React.CSSProperties = {
    background: theme === 'dark'
      ? 'rgba(20,20,30,0.55)'
      : 'rgba(255,255,255,0.55)',
    backdropFilter: 'blur(18px)',
    border: '1px solid rgba(255,255,255,0.12)',
  }

  return (
    <>
      {/* 🔝 TOP NAV */}
      <AnimatePresence>
        {showTop && (
          <motion.nav
            initial={{ y: -60, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -60, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="
              fixed top-5 left-1/2 -translate-x-1/2 z-50
              px-6 py-2.5
              flex items-center gap-8
              rounded-full
              w-fit max-w-[90%]
            "
            style={glassStyle}
          >
            {/* LOGO */}
            <div className="font-bold text-primary text-base mr-4">
              Y.
            </div>

            {/* MENU */}
            <div className="flex items-center gap-5">
              {navLinks.slice(0, 4).map((link) => {
                const isActive = activeSection === link.id
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`text-sm transition ${
                      isActive
                        ? 'text-accent font-semibold'
                        : 'text-secondary hover:text-primary'
                    }`}
                  >
                    {link.label}
                  </Link>
                )
              })}
            </div>

            {/* RIGHT */}
            <div className="flex items-center gap-4 ml-6">
              <Link
                href="#contact"
                className="
                  px-4 py-1.5 text-sm rounded-full
                  border border-accent/40
                  text-primary
                  whitespace-nowrap min-w-[100px] text-center
                  transition
                  hover:border-accent
                  hover:shadow-[0_0_12px_rgba(244,114,182,0.35)]
                "
              >
                Let’s Talk
              </Link>

              <button
                onClick={toggleTheme}
                className="p-2 text-secondary hover:text-primary transition"
              >
                {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
              </button>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>

      {/* 🔻 BOTTOM NAV */}
      <AnimatePresence>
        {showBottom && (
          <motion.nav
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="
              fixed bottom-6 left-1/2 -translate-x-1/2 z-50
              px-5 py-2.5
              flex items-center gap-5
              rounded-full
            "
            style={glassStyle}
          >
            {navLinks.map((link) => {
              const Icon = link.icon
              const isActive = activeSection === link.id

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`p-2 transition ${
                    isActive
                      ? 'text-accent'
                      : 'text-secondary hover:text-primary'
                  }`}
                >
                  <Icon size={18} />
                </Link>
              )
            })}
          </motion.nav>
        )}
      </AnimatePresence>
    </>
  )
}