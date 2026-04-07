'use client'

import { useState, useRef, useCallback } from 'react'
import { motion, AnimatePresence, useInView, type Variants } from 'framer-motion'
import { createClient } from '@/lib/supabase'
import type { Profile } from '@/lib/types'
import { Copy, Check, Send } from 'lucide-react'

// ─── Variants ────────────────────────────────────────────────────
const containerVariants: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1, delayChildren: 0.1 } },
}
const slideUp: Variants = {
  hidden: { opacity: 0, y: 40 },
  show:   { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] } },
}

// ─── Floating-label input ─────────────────────────────────────────
function FloatingInput({
  id, name, type = 'text', label, required, rows,
}: {
  id: string; name: string; type?: string; label: string; required?: boolean; rows?: number
}) {
  const [focused,  setFocused]  = useState(false)
  const [hasValue, setHasValue] = useState(false)
  const wrapRef  = useRef<HTMLDivElement>(null)
  const glowRef  = useRef<HTMLDivElement>(null)

  const onMove = useCallback((e: React.MouseEvent) => {
    const wrap = wrapRef.current
    const glow = glowRef.current
    if (!wrap || !glow) return
    const rect = wrap.getBoundingClientRect()
    const gx = ((e.clientX - rect.left) / rect.width)  * 100
    const gy = ((e.clientY - rect.top)  / rect.height) * 100
    glow.style.background = `radial-gradient(circle at ${gx}% ${gy}%, var(--color-accent) 0%, transparent 80%)`
    glow.style.opacity = focused ? '0.15' : '0.05'
  }, [focused])

  const onLeave = useCallback(() => {
    const glow = glowRef.current
    if (glow) glow.style.opacity = '0'
  }, [])

  const floated = focused || hasValue
  const sharedClass = 'w-full bg-surface-alt border-0 outline-none font-body text-primary text-sm pt-6 pb-2 px-5 rounded-2xl resize-none'

  return (
    <div
      ref={wrapRef}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      className="relative rounded-2xl overflow-hidden backdrop-blur-sm"
      style={{
        border: `1px solid ${focused ? 'var(--color-accent)' : 'color-mix(in srgb, var(--color-border) 50%, transparent)'}`,
        transition: 'border-color 0.3s ease',
        boxShadow: focused ? '0 0 0 4px color-mix(in srgb, var(--color-accent) 15%, transparent)' : 'none',
      }}
    >
      <div
        ref={glowRef}
        className="absolute inset-0 pointer-events-none rounded-2xl transition-opacity duration-300"
        style={{ opacity: 0 }}
      />
      <label
        htmlFor={id}
        className="absolute left-5 font-body text-secondary pointer-events-none select-none"
        style={{
          top: floated ? '10px' : '50%',
          transform: floated ? 'translateY(0)' : 'translateY(-50%)',
          fontSize: floated ? '10px' : '14px',
          fontWeight: floated ? 700 : 400,
          letterSpacing: floated ? '0.05em' : '0',
          textTransform: floated ? 'uppercase' : 'none',
          color: focused ? 'var(--color-accent)' : 'var(--color-secondary)',
          transition: 'all 0.3s cubic-bezier(0.22,1,0.36,1)',
          zIndex: 2,
          ...(rows ? { top: floated ? '12px' : '20px', transform: 'none' } : {}),
        }}
      >
        {label}
      </label>

      {rows ? (
        <textarea
          id={id} name={name} rows={rows} required={required}
          className={sharedClass}
          style={{ background: 'transparent', paddingTop: 32 }}
          onFocus={() => setFocused(true)}
          onBlur={(e) => { setFocused(false); setHasValue(!!e.target.value) }}
          onChange={(e) => setHasValue(!!e.target.value)}
        />
      ) : (
        <input
          id={id} name={name} type={type} required={required}
          className={sharedClass}
          style={{ background: 'transparent' }}
          onFocus={() => setFocused(true)}
          onBlur={(e) => { setFocused(false); setHasValue(!!e.target.value) }}
          onChange={(e) => setHasValue(!!e.target.value)}
        />
      )}
    </div>
  )
}

function SubmitButton({ status }: { status: 'idle' | 'loading' | 'success' | 'error' }) {
  return (
    <button
      type="submit"
      disabled={status === 'loading' || status === 'success'}
      className={`w-full relative overflow-hidden font-body font-bold py-4 px-6 rounded-2xl text-white text-sm transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] shadow-lg
        ${status === 'success' ? 'bg-green-500' : 'bg-accent'}
        disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:scale-100`}
      style={{
        backgroundSize: '200% 200%',
        backgroundImage: status === 'success'
          ? undefined
          : 'linear-gradient(135deg, var(--color-accent) 0%, var(--color-accent-purple) 50%, var(--color-accent) 100%)',
        animation: (status === 'idle' || status === 'error') ? 'btn-shimmer 3s ease infinite' : 'none',
      } as React.CSSProperties}
    >
      <AnimatePresence mode="wait" initial={false}>
        {status === 'idle' || status === 'error' ? (
          <motion.span key="idle"
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
            className="flex items-center justify-center gap-2"
          >
            Send Message <Send size={16} />
          </motion.span>
        ) : status === 'loading' ? (
          <motion.span key="loading"
            initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }}
            className="flex items-center justify-center gap-2"
          >
            <svg className="animate-spin" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <circle cx="12" cy="12" r="10" strokeOpacity="0.25" />
              <path d="M12 2a10 10 0 0 1 10 10" />
            </svg>
            Sending...
          </motion.span>
        ) : (
          <motion.span key="success"
            initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }}
            transition={{ type: 'spring', stiffness: 400, damping: 20 }}
            className="flex items-center justify-center gap-2"
          >
            <Check size={18} strokeWidth={3} /> Message Sent
          </motion.span>
        )}
      </AnimatePresence>
    </button>
  )
}

// ─── Main component ───────────────────────────────────────────────
export default function Contact({ profile }: { profile?: Profile | null }) {
  const [status,   setStatus]   = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [errorMsg, setErrorMsg] = useState('')
  const sectionRef = useRef<HTMLElement>(null)
  const inView     = useInView(sectionRef as React.RefObject<Element>, { once: false, amount: 0.15 })

  const emailToCopy = profile?.email || 'hello@yohana.dev'

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setStatus('loading')
    setErrorMsg('')

    const form = e.currentTarget
    const formData = new FormData(form)
    const name    = formData.get('name')    as string
    const email   = formData.get('email')   as string
    const message = formData.get('message') as string

    if (!name || !email || !message) {
      setStatus('error')
      setErrorMsg('Please fill in all fields.')
      return
    }

    const supabase = createClient()
    const { error } = await supabase.from('contacts').insert({ name, email, message })

    if (error) {
      setStatus('error')
      setErrorMsg('Failed to send message. Please try again.')
    } else {
      setStatus('success')
      form.reset()
      setTimeout(() => setStatus('idle'), 4000)
    }
  }

  return (
    <section id="contact" className="pt-32 pb-16 px-4 relative overflow-hidden" ref={sectionRef}>
      
      {/* Background Gradient Orbs */}
      <div className="absolute top-1/2 left-0 -translate-y-1/2 w-96 h-96 bg-accent-purple/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-accent/5 rounded-full blur-[150px] pointer-events-none" />

      <div className="max-w-7xl mx-auto relative z-10">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate={inView ? 'show' : 'hidden'}
          className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 items-center"
        >
          
          {/* ─── LEFT COLUMN: Typography & Hooks ─── */}
          <div className="flex flex-col items-start text-left">
            <motion.h2 
              variants={slideUp} 
              className="font-heading text-5xl sm:text-6xl lg:text-7xl font-black text-primary leading-[1.1] mb-8"
            >
              Let&#39;s build <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-accent to-accent-purple">
                something amazing
              </span>
            </motion.h2>

            <motion.p variants={slideUp} className="font-body text-secondary text-lg mb-12 max-w-md">
              Whether you have a project in mind, a freelance inquiry, or just want to say hi, my inbox is always open.
            </motion.p>

            <motion.div variants={slideUp} className="space-y-6">
              {/* Availability Indicator */}
              <div className="inline-flex items-center gap-3 bg-surface border border-border px-4 py-2.5 rounded-full shadow-sm">
                <span className="relative flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
                </span>
                <span className="text-sm font-semibold text-primary">Available for freelance opportunities</span>
              </div>

              {/* Quick Copy Email */}
              <a 
                href={`mailto:${emailToCopy}`}
                className="group flex items-center justify-between gap-4 bg-surface border border-border px-5 py-3.5 rounded-2xl cursor-pointer hover:border-accent transition-all duration-300 shadow-sm hover:shadow-md max-w-sm"
              >
                <div>
                  <p className="text-xs font-mono text-muted uppercase tracking-wider mb-1 font-bold">Direct Email</p>
                  <p className="text-base font-semibold text-primary">{emailToCopy}</p>
                </div>
                <div className="w-10 h-10 rounded-xl bg-surface-alt flex items-center justify-center text-secondary group-hover:text-accent group-hover:bg-accent/10 transition-colors relative overflow-hidden">
                  <Send size={18} />
                </div>
              </a>
            </motion.div>
          </div>

          {/* ─── RIGHT COLUMN: Premium Form Card ─── */}
          <motion.div variants={slideUp} className="relative w-full">
            {/* Glowing orb behind the card */}
            <div className="absolute inset-0 bg-gradient-to-tr from-accent/20 to-accent-purple/20 blur-3xl opacity-50 rounded-full scale-90 -z-10" />
            
            <div className="bg-surface border border-border rounded-3xl p-8 sm:p-10 shadow-xl relative overflow-hidden">
              {/* Subtle glass reflection */}
              <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-10 pointer-events-none" />
              
              <h3 className="text-2xl font-heading font-bold text-primary mb-8">Send a Message</h3>
              
              <form onSubmit={handleSubmit} className="space-y-5 relative z-10 w-full">
                <FloatingInput id="contact-name"    name="name"    label="Complete Name"  required />
                <FloatingInput id="contact-email"   name="email"   label="Email Address"  required type="email" />
                <FloatingInput id="contact-message" name="message" label="Project details or message"   required rows={4} />

                <AnimatePresence>
                  {status === 'error' && errorMsg && (
                    <motion.p
                      initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                      className="text-red-400 font-body text-sm px-2"
                    >
                      {errorMsg}
                    </motion.p>
                  )}
                </AnimatePresence>

                <div className="pt-2">
                  <SubmitButton status={status} />
                </div>
              </form>
            </div>
          </motion.div>

        </motion.div>
      </div>

      <style>{`
        @keyframes btn-shimmer {
          0%   { background-position: 0% 50%; }
          50%  { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
      `}</style>
    </section>
  )
}
