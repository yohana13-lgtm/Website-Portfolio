'use client'

import { useState, useRef, useCallback } from 'react'
import { motion, AnimatePresence, useInView, type Variants } from 'framer-motion'
import { createClient } from '@/lib/supabase'

// ─── Variants ────────────────────────────────────────────────────
const containerVariants: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.05 } },
}
const slideUp: Variants = {
  hidden: { opacity: 0, y: 48 },
  show:   { opacity: 1, y: 0, transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] } },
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
    glow.style.background = `radial-gradient(circle at ${gx}% ${gy}%, var(--color-accent) 0%, transparent 70%)`
    glow.style.opacity = focused ? '0.18' : '0.09'
  }, [focused])

  const onLeave = useCallback(() => {
    const glow = glowRef.current
    if (glow) glow.style.opacity = '0'
  }, [])

  const floated = focused || hasValue
  const sharedClass = 'w-full bg-surface border-0 outline-none font-body text-primary text-sm pt-6 pb-2 px-4 rounded-xl resize-none'

  return (
    <div
      ref={wrapRef}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      className="relative rounded-xl overflow-hidden"
      style={{
        border: `1.5px solid ${focused ? 'var(--color-accent)' : 'var(--color-border)'}`,
        transition: 'border-color 0.25s ease',
        boxShadow: focused ? '0 0 0 3px color-mix(in srgb, var(--color-accent) 18%, transparent)' : 'none',
      }}
    >
      {/* Cursor glow overlay */}
      <div
        ref={glowRef}
        className="absolute inset-0 pointer-events-none rounded-xl transition-opacity duration-300"
        style={{ opacity: 0 }}
      />

      {/* Floating label */}
      <label
        htmlFor={id}
        className="absolute left-4 font-body text-secondary pointer-events-none select-none"
        style={{
          top: floated ? '8px' : '50%',
          transform: floated ? 'translateY(0)' : 'translateY(-50%)',
          fontSize: floated ? '10px' : '14px',
          fontWeight: floated ? 700 : 400,
          letterSpacing: floated ? '0.08em' : '0',
          textTransform: floated ? 'uppercase' : 'none',
          color: focused ? 'var(--color-accent)' : 'var(--color-secondary)',
          transition: 'all 0.22s cubic-bezier(0.22,1,0.36,1)',
          zIndex: 2,
          ...(rows ? { top: floated ? '10px' : '18px', transform: 'none' } : {}),
        }}
      >
        {label}
      </label>

      {rows ? (
        <textarea
          id={id} name={name} rows={rows} required={required}
          className={sharedClass}
          style={{ background: 'transparent', paddingTop: 28 }}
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

// ─── Magnetic button ──────────────────────────────────────────────
function MagneticButton({
  children,
  type = 'button',
  disabled,
  onClick,
  className,
  style,
}: {
  children: React.ReactNode
  type?: 'button' | 'submit'
  disabled?: boolean
  onClick?: () => void
  className?: string
  style?: React.CSSProperties
}) {
  const btnRef  = useRef<HTMLButtonElement>(null)
  const zoneRef = useRef<HTMLDivElement>(null)

  const onMove = useCallback((e: React.MouseEvent) => {
    const btn = btnRef.current
    const zone = zoneRef.current
    if (!btn || !zone || disabled) return
    const rect = zone.getBoundingClientRect()
    const cx = rect.left + rect.width / 2
    const cy = rect.top + rect.height / 2
    const dx = (e.clientX - cx) * 0.28
    const dy = (e.clientY - cy) * 0.28
    btn.style.transform = `translate(${dx}px, ${dy}px) scale(1.04)`
  }, [disabled])

  const onLeave = useCallback(() => {
    const btn = btnRef.current
    if (btn) btn.style.transform = 'translate(0,0) scale(1)'
  }, [])

  return (
    <div
      ref={zoneRef}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      className="relative"
      style={{ padding: 12 }}  // larger hit zone for magnetism
    >
      <button
        ref={btnRef}
        type={type}
        disabled={disabled}
        onClick={onClick}
        className={className}
        style={{
          transition: 'transform 0.25s cubic-bezier(0.34,1.56,0.64,1), opacity 0.2s ease',
          willChange: 'transform',
          ...style,
        }}
      >
        {children}
      </button>
    </div>
  )
}

// ─── Submit button states ─────────────────────────────────────────
function SubmitButton({ status }: { status: 'idle' | 'loading' | 'success' | 'error' }) {
  return (
    <MagneticButton
      type="submit"
      disabled={status === 'loading' || status === 'success'}
      className={`w-full relative overflow-hidden font-body font-semibold py-3.5 px-6 rounded-full text-white text-sm
        ${status === 'success' ? 'bg-green-500' : 'bg-accent'}
        disabled:cursor-not-allowed disabled:opacity-70`}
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
            transition={{ duration: 0.2 }}
            className="flex items-center justify-center gap-2"
          >
            Send Message
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M22 2L11 13M22 2L15 22l-4-9-9-4 20-7z" /></svg>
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
            Sending…
          </motion.span>
        ) : (
          <motion.span key="success"
            initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }}
            transition={{ type: 'spring', stiffness: 400, damping: 20 }}
            className="flex items-center justify-center gap-2"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M20 6L9 17l-5-5" /></svg>
            Message Sent!
          </motion.span>
        )}
      </AnimatePresence>
    </MagneticButton>
  )
}

// ─── Main component ───────────────────────────────────────────────
export default function Contact() {
  const [status,   setStatus]   = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [errorMsg, setErrorMsg] = useState('')
  const sectionRef = useRef<HTMLElement>(null)
  const inView     = useInView(sectionRef as React.RefObject<Element>, { once: false, amount: 0.15 })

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
      // Auto-reset to idle after 4s
      setTimeout(() => setStatus('idle'), 4000)
    }
  }

  return (
    <section id="contact" className="py-24 px-4 overflow-hidden" ref={sectionRef}>
      <div className="max-w-lg mx-auto">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate={inView ? 'show' : 'hidden'}
        >
          {/* Header */}
          <motion.div variants={slideUp} className="mb-12 text-center">
            <div className="flex items-center justify-center gap-4 mb-6">
              <div className="h-[1.5px] w-10 bg-accent opacity-50" />
              <span className="font-mono text-xs uppercase tracking-[0.2em] text-secondary font-bold">Contact</span>
              <div className="h-[1.5px] w-10 bg-accent opacity-50" />
            </div>
            <h2 className="font-heading text-4xl sm:text-5xl font-black text-primary leading-tight mb-4">
              Get in Touch
            </h2>
            <p className="font-body text-secondary">
              Have a question or want to work together? Drop me a message!
            </p>
          </motion.div>

          {/* Form */}
          <motion.form
            variants={slideUp}
            onSubmit={handleSubmit}
            className="space-y-5"
          >
            <FloatingInput id="contact-name"    name="name"    label="Full Name"      required />
            <FloatingInput id="contact-email"   name="email"   label="Email Address"  required type="email" />
            <FloatingInput id="contact-message" name="message" label="Your Message"   required rows={5} />

            {/* Error */}
            <AnimatePresence>
              {status === 'error' && errorMsg && (
                <motion.p
                  key="error"
                  initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
                  className="text-center text-red-500 font-body text-sm"
                >
                  {errorMsg}
                </motion.p>
              )}
            </AnimatePresence>

            <SubmitButton status={status} />
          </motion.form>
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
