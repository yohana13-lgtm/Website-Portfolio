'use client'

import { useRef, useCallback } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { Github, Linkedin, Instagram, Mail, ArrowUp } from 'lucide-react'
import type { Profile } from '@/lib/types'

// ─── Magnetic Hover Wrapper ───
function MagneticLink({ href, children, ariaLabel }: { href: string; children: React.ReactNode; ariaLabel?: string }) {
  const ref = useRef<HTMLAnchorElement>(null)

  const onMove = useCallback((e: React.MouseEvent) => {
    const el = ref.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const cx = rect.left + rect.width / 2
    const cy = rect.top + rect.height / 2
    const dx = (e.clientX - cx) * 0.4
    const dy = (e.clientY - cy) * 0.4
    el.style.transform = `translate(${dx}px, ${dy}px)`
  }, [])

  const onLeave = useCallback(() => {
    if (ref.current) ref.current.style.transform = 'translate(0,0)'
  }, [])

  return (
    <a
      ref={ref}
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label={ariaLabel}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      className="flex items-center justify-center w-12 h-12 rounded-full bg-surface border border-accent/20 text-primary shadow-sm hover:text-accent hover:border-accent hover:bg-accent/10 hover:shadow-md transition-all duration-300"
      style={{
        transition: 'transform 0.2s cubic-bezier(0.34,1.56,0.64,1), background-color 0.3s, border-color 0.3s, color 0.3s, box-shadow 0.3s',
        willChange: 'transform'
      }}
    >
      {children}
    </a>
  )
}

export default function Footer({ profile }: { profile?: Profile | null }) {
  const year = new Date().getFullYear()

  // Scroll to top smooth behavior
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <footer className="relative w-full pb-8 overflow-hidden">
      
      {/* ─── SCROLLING MARQUEE ─── */}
      <div className="relative w-full py-6 mb-8 overflow-hidden flex items-center">
        <motion.div
           animate={{ x: [0, -1035] }} // Adjust approx width of one duplicate block
           transition={{ ease: "linear", duration: 20, repeat: Infinity }}
           className="flex whitespace-nowrap"
        >
          {/* Repeating the text to create infinite loop */}
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="flex items-center gap-6 mx-6">
              <span 
                className="font-heading font-black text-2xl md:text-3xl lg:text-4xl text-primary uppercase tracking-widest opacity-90"
                style={{ textShadow: '0 0 16px var(--color-accent), 0 0 32px color-mix(in srgb, var(--color-accent) 50%, transparent)' }}
              >
                Open for Freelance Work
              </span>
              <span className="w-3 h-3 rounded-full bg-accent shadow-[0_0_12px_var(--color-accent)]" />
              <span className="font-heading font-black text-2xl md:text-3xl lg:text-4xl text-primary/50 uppercase tracking-widest outline-text">
                Let&#39;s Collaborate
              </span>
              <span className="w-3 h-3 rounded-full bg-accent shadow-[0_0_12px_var(--color-accent)]" />
            </div>
          ))}
        </motion.div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-8">
        <div className="flex flex-col md:flex-row justify-between items-center gap-10">
          
          {/* Left: Branding */}
          <div className="flex flex-col items-center md:items-start">
            <button 
              onClick={scrollToTop}
              className="group flex flex-col items-center md:items-start text-left focus:outline-none"
            >
              <h2 className="font-mono font-bold text-sm sm:text-base text-secondary group-hover:text-primary transition-colors flex items-center gap-3">
                @2026 YOHANNA ABIGAEL SIHITE
                <span className="opacity-0 -translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 text-accent transition-all duration-300 ml-1">
                  <ArrowUp size={16} strokeWidth={3} />
                </span>
              </h2>
            </button>
          </div>
          
          {/* Right: Magnetic Socials */}
          <div className="flex gap-4">
            {profile?.email && (
              <MagneticLink href={`mailto:${profile.email}`} ariaLabel="Email">
                <Mail size={20} strokeWidth={2.5} />
              </MagneticLink>
            )}
            {profile?.github_url && (
              <MagneticLink href={profile.github_url} ariaLabel="GitHub">
                <Github size={20} strokeWidth={2.5} />
              </MagneticLink>
            )}
            {profile?.linkedin_url && (
              <MagneticLink href={profile.linkedin_url} ariaLabel="LinkedIn">
                <Linkedin size={20} strokeWidth={2.5} />
              </MagneticLink>
            )}
            {profile?.instagram_url && (
              <MagneticLink href={profile.instagram_url} ariaLabel="Instagram">
                <Instagram size={20} strokeWidth={2.5} />
              </MagneticLink>
            )}
          </div>
        </div>
      </div>

      <style>{`
        /* CSS trick to make hollow text */
        .outline-text {
          color: transparent;
          -webkit-text-stroke: 1px var(--color-primary);
        }
      `}</style>
    </footer>
  )
}

