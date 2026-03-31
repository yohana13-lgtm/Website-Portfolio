'use client'

import { useRef, useCallback } from 'react'
import { motion, useInView, useScroll, useTransform, useSpring, type Variants } from 'framer-motion'
import { Download, Briefcase, GraduationCap, User } from 'lucide-react'
import type { Profile, Education, Organization } from '@/lib/types'

// ─── Framer Motion variants ──────────────────────────────────────
const containerVariants: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.13, delayChildren: 0.05 } },
}

const cardVariants: Variants = {
  hidden: { opacity: 0, scale: 0.88, filter: 'blur(3px)', y: 20 },
  show: (custom: number) => ({
    opacity: 1, 
    scale: 1, 
    filter: 'blur(0px)',
    y: 0,
    transition: { 
      delay: custom * 0.15, 
      type: "spring",
      stiffness: 150,
      damping: 12,
      restDelta: 0.001
    }
  }),
}

const titleVariants: Variants = {
  hidden: { opacity: 0, y: 24, rotateX: -15 },
  show: (custom: number) => ({
    opacity: 1, y: 0, rotateX: 0,
    transition: { delay: 0.5 + (custom * 0.15), duration: 0.7, ease: "easeOut" } 
  }),
}

// ─── 3D Tilt Card wrapper ─────────────────────────────────────────
function TiltCard({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  const cardRef  = useRef<HTMLDivElement>(null)
  const glowRef  = useRef<HTMLDivElement>(null)

  const onMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current
    const glow = glowRef.current
    if (!el || !glow) return
    const rect = el.getBoundingClientRect()
    const cx = rect.left + rect.width / 2
    const cy = rect.top + rect.height / 2
    const dx = (e.clientX - cx) / (rect.width / 2)   // -1 → 1
    const dy = (e.clientY - cy) / (rect.height / 2)
    const rotX = -dy * 9
    const rotY =  dx * 9
    el.style.transform = `perspective(900px) rotateX(${rotX}deg) rotateY(${rotY}deg) scale(1.015)`
    // inner glow follows cursor
    const gx = ((e.clientX - rect.left) / rect.width)  * 100
    const gy = ((e.clientY - rect.top)  / rect.height) * 100
    glow.style.background = `radial-gradient(circle at ${gx}% ${gy}%, var(--color-accent-soft) 0%, transparent 65%)`
    glow.style.opacity = '0.35'
  }, [])

  const onLeave = useCallback(() => {
    const el = cardRef.current
    const glow = glowRef.current
    if (el) el.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg) scale(1)'
    if (glow) glow.style.opacity = '0'
  }, [])

  return (
    <div
      ref={cardRef}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      className={className}
      style={{ transition: 'transform 0.18s cubic-bezier(0.22,1,0.36,1)', willChange: 'transform' }}
    >
      {/* Inner glow overlay */}
      <div
        ref={glowRef}
        className="absolute inset-0 rounded-3xl pointer-events-none transition-opacity duration-300"
        style={{ opacity: 0 }}
      />
      {children}
    </div>
  )
}

// ─── Interactive word span ────────────────────────────────────────
function InteractiveText({ text }: { text: string }) {
  const words = text.split(' ')
  return (
    <span>
      {words.map((word, i) => (
        <span
          key={i}
          className="inline-block transition-all duration-150 ease-out cursor-default"
          onMouseEnter={(e) => {
            const el = e.currentTarget as HTMLElement
            el.style.transform = 'translateY(-3px)'
            el.style.color = 'var(--color-accent)'
            // ripple on neighbours
            const prev = el.previousElementSibling as HTMLElement | null
            const next = el.nextElementSibling as HTMLElement | null
            if (prev) prev.style.transform = 'translateY(-1px)'
            if (next) next.style.transform = 'translateY(-1px)'
          }}
          onMouseLeave={(e) => {
            const el = e.currentTarget as HTMLElement
            el.style.transform = ''
            el.style.color = ''
            const prev = el.previousElementSibling as HTMLElement | null
            const next = el.nextElementSibling as HTMLElement | null
            if (prev) prev.style.transform = ''
            if (next) next.style.transform = ''
          }}
        >
          {word}{i < words.length - 1 ? '\u00a0' : ''}
        </span>
      ))}
    </span>
  )
}

// ─── Elastic CTA button ───────────────────────────────────────────
function ElasticButton({
  href,
  children,
  disabled,
}: {
  href?: string
  children: React.ReactNode
  disabled?: boolean
}) {
  const btnRef = useRef<HTMLAnchorElement | HTMLButtonElement | null>(null)

  const onEnter = () => {
    const el = btnRef.current
    if (el) { el.style.transform = 'scale(1.07) translateY(-2px)'; el.style.boxShadow = '0 8px 28px color-mix(in srgb, var(--color-accent) 35%, transparent)' }
  }
  const onLeave = () => {
    const el = btnRef.current
    if (el) { el.style.transform = ''; el.style.boxShadow = '' }
  }
  const onDown = () => {
    const el = btnRef.current
    if (el) el.style.transform = 'scale(0.95) translateY(1px)'
  }
  const onUp = () => {
    const el = btnRef.current
    if (el) el.style.transform = 'scale(1.07) translateY(-2px)'
  }

  const sharedStyle: React.CSSProperties = {
    transition: 'transform 0.22s cubic-bezier(0.34,1.56,0.64,1), box-shadow 0.22s ease',
    willChange: 'transform',
  }

  if (href && !disabled) {
    return (
      <a
        ref={btnRef as React.RefObject<HTMLAnchorElement>}
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        onMouseEnter={onEnter}
        onMouseLeave={onLeave}
        onMouseDown={onDown}
        onMouseUp={onUp}
        style={sharedStyle}
        className="w-full bg-accent/90 hover:bg-accent text-white font-bold py-3.5 px-6 rounded-xl text-sm flex items-center justify-center gap-2 shadow-lg"
      >
        {children}
      </a>
    )
  }

  return (
    <button
      disabled={disabled}
      style={sharedStyle}
      className="w-full bg-white/10 text-white/50 font-bold py-3.5 px-6 rounded-xl text-sm flex items-center justify-center gap-2 cursor-not-allowed"
    >
      {children}
    </button>
  )
}

// ─── Main component ───────────────────────────────────────────────
export default function About({
  profile,
  education,
  organizations,
}: {
  profile: Profile | null
  education: Education[]
  organizations: Organization[]
}) {
  const sectionRef = useRef<HTMLDivElement>(null)
  const inView = useInView(sectionRef, { once: false, amount: 0.08 })

  // Subtle parallax for the background text based on scroll position
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"]
  })
  const yParallax = useTransform(scrollYProgress, [0, 1], [40, -40])
  const smoothY = useSpring(yParallax, { stiffness: 35, damping: 25, mass: 1 })

  return (
    <section id="about" className="relative py-24 px-4 bg-surface-alt overflow-hidden" ref={sectionRef}>
      <div className="max-w-6xl mx-auto relative z-10">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate={inView ? 'show' : 'hidden'}
          className="flex flex-col gap-12"
        >
          {/* ── Ambient Animated Header Typography ── */}
          <motion.div 
            className="w-[100vw] relative left-1/2 -translate-x-1/2 pointer-events-none overflow-hidden select-none"
            style={{ y: smoothY, zIndex: 0, marginBottom: 0 }}
            initial={{ opacity: 0 }}
            animate={inView ? { opacity: [0.03, 0.14, 0.07] } : { opacity: 0.03 }}
            transition={{ duration: 3, times: [0, 0.3, 1], ease: "easeOut" }}
          >
            <div 
              className="w-full relative flex flex-col"
              style={{
                gap: 0,
                maskImage: 'linear-gradient(to right, transparent 0%, black 12%, black 88%, transparent 100%), linear-gradient(to bottom, black 55%, transparent 100%)',
                WebkitMaskImage: 'linear-gradient(to right, transparent 0%, black 12%, black 88%, transparent 100%), linear-gradient(to bottom, black 55%, transparent 100%)',
                maskComposite: 'intersect',
                WebkitMaskComposite: 'destination-in',
              }}
            >
              {/* Row 1: Left to Right */}
              <div
                className="flex w-max animate-pan-right"
                style={{ filter: 'blur(0.5px)', lineHeight: 0.95, letterSpacing: '0.05em' }}
              >
                {['ABOUT ME I BUILD THINGS FOR THE WEB', 'ABOUT ME I BUILD THINGS FOR THE WEB'].map((txt, i) => (
                  <span
                    key={i}
                    className="flex-none text-[18vw] sm:text-[15vw] lg:text-[13vw] font-heading font-black text-primary uppercase whitespace-nowrap pr-12"
                    style={{
                      lineHeight: 0.95,
                      textShadow: '0 0 15px rgba(255,255,255,0.20), 0 0 40px rgba(255,255,255,0.13), 0 0 90px rgba(255,255,255,0.07), 0 0 6px rgba(210,210,255,0.12)',
                    }}
                  >
                    {txt}
                  </span>
                ))}
              </div>

              {/* Row 2: Right to Left — pulled tight against row above */}
              <div
                className="flex w-max animate-pan-left"
                style={{ filter: 'blur(0.5px)', lineHeight: 0.95, letterSpacing: '0.05em', marginTop: '0.08em' }}
              >
                {['WITH A FOCUS ON CLARITY AND PURPOSE', 'WITH A FOCUS ON CLARITY AND PURPOSE'].map((txt, i) => (
                  <span
                    key={i}
                    className="flex-none text-[18vw] sm:text-[15vw] lg:text-[13vw] font-heading font-black text-primary uppercase whitespace-nowrap pr-12"
                    style={{
                      lineHeight: 0.95,
                      textShadow: '0 0 15px rgba(255,255,255,0.20), 0 0 40px rgba(255,255,255,0.13), 0 0 90px rgba(255,255,255,0.07), 0 0 6px rgba(210,210,255,0.12)',
                    }}
                  >
                    {txt}
                  </span>
                ))}
              </div>
            </div>
          </motion.div>

          {/* ── Bento Grid ── */}
          {/* Deep negative margin — cards cover ~45-50% of background text, like reference */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 relative mt-[-10vw] sm:mt-[-8vw] lg:mt-[-7vw]" style={{ zIndex: 10 }}>

            {/* WHO I AM — span 2 */}
            <motion.div custom={0} variants={cardVariants} className="col-span-1 md:col-span-2">
              <motion.div animate={inView ? { y: [0, -3.5, 0] } : { y: 0 }} transition={{ repeat: Infinity, duration: 4.5, ease: "easeInOut", delay: 1.5 }} className="h-full">
                <TiltCard className="bg-surface border border-border rounded-3xl p-8 lg:p-10 shadow-sm relative overflow-hidden h-full">
                  <div className="flex items-center gap-3 mb-6 text-secondary relative z-10">
                    <User size={18} className="text-muted" />
                    <span className="font-mono text-xs font-bold uppercase tracking-widest">Who I Am</span>
                  </div>
                  <div className="font-body text-secondary text-base lg:text-lg leading-relaxed space-y-5 relative z-10" style={{ perspective: '800px' }}>
                    <div className="overflow-hidden">
                      <motion.div custom={0} variants={titleVariants} initial="hidden" animate={inView ? "show" : "hidden"} className="origin-bottom">
                        <p>
                          <InteractiveText text={
                            profile?.description ??
                            "I'm a web developer passionate about creating digital experiences that are intuitive and impactful. I enjoy learning how systems work from the inside — how data flows, how interfaces communicate, and how small decisions in code shape the experience of the people using it."
                          } />
                        </p>
                      </motion.div>
                    </div>
                    <div className="overflow-hidden">
                      <motion.div custom={1} variants={titleVariants} initial="hidden" animate={inView ? "show" : "hidden"} className="origin-bottom">
                        <p>
                          My approach is to keep things{' '}
                          <strong className="font-bold text-primary">
                            <InteractiveText text="simple, readable, and functional" />
                          </strong>
                          . I&#39;m not chasing complexity — I want to build things that work, make sense, and are easy to maintain.
                        </p>
                      </motion.div>
                    </div>
                  </div>
                </TiltCard>
              </motion.div>
            </motion.div>

            {/* EDUCATION — span 1 */}
            <motion.div custom={1} variants={cardVariants} className="col-span-1">
              <motion.div animate={inView ? { y: [0, -2.5, 0] } : { y: 0 }} transition={{ repeat: Infinity, duration: 5.2, ease: "easeInOut", delay: 1.8 }} className="h-full">
                <TiltCard className="bg-surface border border-border rounded-3xl p-8 lg:p-10 shadow-sm relative overflow-hidden h-full">
                  <div className="flex items-center gap-3 mb-6 text-secondary relative z-10">
                    <GraduationCap size={18} className="text-muted" />
                    <span className="font-mono text-xs font-bold uppercase tracking-widest">Education</span>
                  </div>
                  <div className="space-y-8 relative z-10">
                    {education.length > 0 ? education.map((edu) => (
                      <div key={edu.id}>
                        <h4 className="font-heading font-bold text-primary text-lg leading-snug mb-2">{edu.university_name}</h4>
                        <p className="font-body text-sm text-secondary mb-3">
                          {edu.start_year ?? '?'} – {edu.end_year ?? 'Present'}{edu.gpa ? ` · GPA ${edu.gpa}` : ''}
                        </p>
                        <span className="bg-accent-purple/10 text-accent-purple text-xs font-semibold px-3 py-1.5 rounded-full inline-block">
                          Computer Science
                        </span>
                      </div>
                    )) : <p className="text-secondary text-sm">No education data.</p>}
                  </div>
                </TiltCard>
              </motion.div>
            </motion.div>

            {/* ORGANIZATIONS — span 2 */}
            <motion.div custom={2} variants={cardVariants} className="col-span-1 md:col-span-2">
              <motion.div animate={inView ? { y: [0, -3.8, 0] } : { y: 0 }} transition={{ repeat: Infinity, duration: 4.8, ease: "easeInOut", delay: 2.1 }} className="h-full">
                <TiltCard className="bg-surface border border-border rounded-3xl p-8 lg:p-10 shadow-sm relative overflow-hidden h-full">
                  <div className="flex items-center gap-3 mb-6 text-secondary relative z-10">
                    <Briefcase size={18} className="text-muted" />
                    <span className="font-mono text-xs font-bold uppercase tracking-widest">Organizations</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 relative z-10">
                    {organizations.length > 0 ? organizations.map((org) => (
                      <div key={org.id}>
                        <p className="font-mono text-xs font-bold text-accent uppercase tracking-widest mb-2">
                          {org.start_date ?? '?'} – {org.end_date ?? 'Present'}
                        </p>
                        <h4 className="font-heading font-bold text-primary text-lg leading-tight mb-2 uppercase">{org.name}</h4>
                        <p className="font-body text-sm text-secondary font-medium">{org.role}</p>
                      </div>
                    )) : <p className="text-secondary text-sm">No organization data.</p>}
                  </div>
                </TiltCard>
              </motion.div>
            </motion.div>

            {/* LET'S COLLABORATE — span 1 */}
            <motion.div custom={3} variants={cardVariants} className="col-span-1">
              <motion.div animate={inView ? { y: [0, -2, 0] } : { y: 0 }} transition={{ repeat: Infinity, duration: 5.5, ease: "easeInOut", delay: 2.4 }} className="h-full">
                <div
                  className="bg-[#1a1625] dark:bg-[#111111] border border-white/10 rounded-3xl p-8 lg:p-10 shadow-xl relative overflow-hidden flex flex-col justify-between group h-full"
                  style={{ minHeight: 280 }}
                >
                  {/* Animated gradient background */}
                  <div
                    className="absolute inset-0 bg-gradient-to-br from-accent/20 via-transparent to-accent-purple/20 opacity-50"
                    style={{ backgroundSize: '200% 200%', animation: 'cta-gradient 6s ease infinite' }}
                  />
                  <div className="absolute inset-0 rounded-3xl"
                    style={{ background: 'radial-gradient(ellipse at 80% 20%, rgba(139,92,246,0.15) 0%, transparent 60%)' }}
                  />

                  <div className="relative z-10">
                    <div className="inline-flex items-center gap-2 mb-6">
                      <span className="relative flex h-2.5 w-2.5">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
                        <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-400" />
                      </span>
                      <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-white/70">Open to work</span>
                    </div>
                    <h3 className="font-heading font-black text-3xl text-white mb-2 leading-tight">
                      Let&#39;s <br />
                      <span className="text-transparent bg-clip-text bg-gradient-to-r from-accent to-accent-purple">Collaborate</span>
                    </h3>
                  </div>

                  <div className="relative z-10 mt-10">
                    <ElasticButton href={profile?.cv_url ?? undefined} disabled={!profile?.cv_url}>
                      <Download size={18} />
                      {profile?.cv_url ? 'Download CV' : 'CV Unavailable'}
                    </ElasticButton>
                  </div>
                </div>
              </motion.div>
            </motion.div>

          </div>
        </motion.div>
      </div>

      <style>{`
        @keyframes cta-gradient {
          0%, 100% { background-position: 0% 50%; }
          50%       { background-position: 100% 50%; }
        }
        @keyframes pan-right {
          0% { transform: translateX(-50%); }
          100% { transform: translateX(0); }
        }
        @keyframes pan-left {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .animate-pan-right {
          animation: pan-right 120s linear infinite;
        }
        .animate-pan-left {
          animation: pan-left 140s linear infinite;
        }
      `}</style>
    </section>
  )
}