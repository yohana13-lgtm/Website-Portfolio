'use client'

import { useRef, useState, useMemo, useCallback, useEffect } from 'react'
import { motion, useScroll, useMotionValueEvent } from 'framer-motion'
import type { Project } from '@/lib/types'
import ProjectModal from '@/components/ProjectModal'

// ─── Card transition variants removed (using CSS transitions) ──────

// ─── Inertia tilt hook — ref-driven, zero re-renders ─────────────
function useInertialTilt(cardRef: React.RefObject<HTMLDivElement | null>, isActive: boolean) {
  const tiltRef    = useRef({ rx: 0, ry: 0 })
    const targetRef  = useRef({ rx: 0, ry: 0 })
  const rafRef     = useRef<number | null>(null)
  const glowRef    = useRef<HTMLDivElement>(null)

  const loop = useCallback(() => {
    rafRef.current = requestAnimationFrame(loop)
    
    const t = tiltRef.current
    const g = targetRef.current

    // Optimization: Stop computing if not active AND already returned to flat (0,0)
    if (!isActive && Math.abs(t.rx) < 0.01 && Math.abs(t.ry) < 0.01 && Math.abs(g.rx) === 0 && Math.abs(g.ry) === 0) {
      if (cardRef.current) cardRef.current.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg) scale(1)`
      return
    }

    // Lerp toward target (inertia — continues gliding after mouse leave)
    t.rx += (g.rx - t.rx) * 0.07
    t.ry += (g.ry - t.ry) * 0.07

    const el = cardRef.current
    if (el) {
      el.style.transform = `perspective(1000px) rotateX(${t.rx}deg) rotateY(${t.ry}deg) scale(1.012)`
    }
  }, [cardRef, isActive])

  const onMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current
    const glow = glowRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const cx = rect.left + rect.width / 2
    const cy = rect.top + rect.height / 2
    targetRef.current = {
      rx: -((e.clientY - cy) / (rect.height / 2)) * 8,
      ry:  ((e.clientX - cx) / (rect.width  / 2)) * 8,
    }
    // Cursor-based light reflection
    if (glow) {
      const gx = ((e.clientX - rect.left) / rect.width)  * 100
      const gy = ((e.clientY - rect.top)  / rect.height) * 100
      glow.style.background = `radial-gradient(circle at ${gx}% ${gy}%, rgba(255,255,255,0.14) 0%, transparent 55%)`
      glow.style.opacity = '1'
    }
  }, [cardRef])

  const onLeave = useCallback(() => {
    targetRef.current = { rx: 0, ry: 0 }
    const glow = glowRef.current
    if (glow) glow.style.opacity = '0'
  }, [])

  useEffect(() => {
    rafRef.current = requestAnimationFrame(loop)
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current) }
  }, [loop])

  return { onMove, onLeave, glowRef }
}

// ─── Individual project card ──────────────────────────────────────
function ProjectCard({
  project,
  isActive,
  onOpen,
}: {
  project: Project
  isActive: boolean
  onOpen: () => void
}) {
  const cardRef = useRef<HTMLDivElement>(null)
  const { onMove, onLeave, glowRef } = useInertialTilt(cardRef, isActive)

  return (
    <div style={{ pointerEvents: isActive ? 'auto' : 'none', willChange: 'transform, opacity' }}>
      <div
        ref={cardRef}
        onMouseMove={isActive ? onMove : undefined}
        onMouseLeave={isActive ? onLeave : undefined}
        className="relative w-full max-w-[420px] sm:max-w-[480px] lg:max-w-[500px] bg-surface border border-border shadow-2xl rounded-2xl p-5 sm:p-7 flex flex-col overflow-hidden"
        style={{ transition: 'transform 0.1s', willChange: 'transform' }}
      >
        {/* Cursor light reflection overlay */}
        <div
          ref={glowRef}
          className="absolute inset-0 pointer-events-none rounded-2xl transition-opacity duration-300 z-20"
          style={{ opacity: 0, mixBlendMode: 'overlay' }}
        />

        {/* Image */}
        <div className="relative w-full aspect-video rounded-xl overflow-hidden mb-5 sm:mb-6 bg-surface-alt shrink-0 border border-border shadow-inner group block z-10">
          {project.image_url ? (
            <img
              src={project.image_url}
              alt={project.name ?? 'Project'}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center text-muted">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <rect x="3" y="3" width="18" height="18" rx="2" />
                <circle cx="8.5" cy="8.5" r="1.5" />
                <path d="M21 15l-5-5L5 21" />
              </svg>
            </div>
          )}
        </div>

        {/* Text */}
        <div className="flex flex-col flex-1 pb-2 z-10 relative">
          <h3 className="font-heading font-black text-xl sm:text-2xl text-primary mb-2 line-clamp-1">
            {project.name}
          </h3>
          <p className="font-body text-secondary text-sm leading-relaxed line-clamp-3 mb-6">
            {project.short_description}
          </p>

          <div className="mt-auto space-y-5">
            {project.project_tech_stack && project.project_tech_stack.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {project.project_tech_stack.slice(0, 3).map((ts, idx) => (
                  <span
                    key={idx}
                    className="bg-surface-alt border border-border text-secondary text-[11px] font-bold px-2.5 py-1 rounded-md tracking-wide"
                  >
                    {ts.skills?.name ?? 'Tech'}
                  </span>
                ))}
                {project.project_tech_stack.length > 3 && (
                  <span className="text-[11px] text-muted font-medium py-1">
                    +{project.project_tech_stack.length - 3}
                  </span>
                )}
              </div>
            )}

            <button
              onClick={onOpen}
              className="w-full inline-flex items-center justify-center gap-2 border-2 border-primary text-primary font-bold py-3 sm:py-3.5 rounded-xl hover:bg-primary hover:text-surface transition-all shadow-sm hover:shadow-md cursor-pointer"
            >
              View Details
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── Main Projects component ──────────────────────────────────────
export default function Projects({ projects }: { projects: Project[] }) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [activeIndex, setActiveIndex] = useState(0)

  const [selectedProject, setSelectedProject] = useState<Project | null>(null)

  const numProjects = projects.length

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  })

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    if (numProjects === 0) return
    let index = Math.floor(latest * numProjects)
    if (index >= numProjects) index = numProjects - 1
    if (index !== activeIndex) {
      setActiveIndex(index)
    }
  })

  const randoms = useMemo(() => {
    return projects.map((_, i) => ({
      // very subtle rotation: 1 to 3 degrees max
      rotate: (i % 2 === 0 ? 1 : -1) * (Math.random() * 2 + 1),
      // subtle off-center: -8 to 8 px
      x: (Math.random() - 0.5) * 16,
      // subtle y-jitter: -5 to 5 px
      y: (Math.random() - 0.5) * 10,
    }))
  }, [projects])

  if (numProjects === 0) {
    return (
      <section id="projects" className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <h2 className="font-heading text-4xl font-black text-primary mb-10">Featured Works</h2>
          <p className="text-muted text-sm font-body">No projects yet.</p>
        </div>
      </section>
    )
  }

  return (
    <>
      <section
        id="projects"
        ref={containerRef}
        style={{ height: `${numProjects * 100}vh` }}
        className="relative w-full"
      >
        <div className="sticky top-0 h-screen w-full flex items-center justify-center overflow-hidden bg-transparent">
          <div className="w-full max-w-7xl mx-auto px-4 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16 items-center pt-16 lg:pt-0">

            {/* LEFT: Project index nav */}
            <motion.div 
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, amount: 0.3 }}
              variants={{
                hidden: { opacity: 0 },
                show: { opacity: 1, transition: { staggerChildren: 0.1 } }
              }}
              className="lg:col-span-5 flex flex-col justify-center h-full z-20"
            >
              <div className="mb-8 lg:mb-12 overflow-hidden">
                <motion.h2 
                  variants={{
                    hidden: { y: 60, opacity: 0, rotateX: -30 },
                    show: { y: 0, opacity: 1, rotateX: 0, transition: { type: "spring", bounce: 0.4, duration: 1 } }
                  }}
                  className="font-heading text-4xl sm:text-5xl lg:text-6xl font-black text-primary leading-tight"
                >
                  Featured<br />Works
                </motion.h2>
              </div>

              <div className="flex flex-col gap-5 relative pl-5 border-l-2 border-border py-2">
                <motion.div
                  className="absolute left-[-2px] w-[2px] bg-accent rounded-full origin-top"
                  initial={{ scaleY: 0 }}
                  whileInView={{ scaleY: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 1, delay: 0.5 }}
                />
                <motion.div
                  className="absolute left-[-2px] w-[2px] bg-accent rounded-full"
                  animate={{
                    height: `${100 / numProjects}%`,
                    top: `${(activeIndex / numProjects) * 100}%`,
                  }}
                  transition={{ type: 'spring', stiffness: 260, damping: 28 }}
                  style={{ zIndex: 10 }}
                />
                {projects.map((p, i) => (
                  <motion.div 
                    key={p.id} 
                    variants={{
                      hidden: { x: -20, opacity: 0 },
                      show: { x: 0, opacity: 1, transition: { type: "spring", bounce: 0.3 } }
                    }}
                    className="flex items-baseline gap-4 group transition-all duration-300"
                  >
                    <span className={`font-mono text-sm sm:text-base font-bold transition-colors duration-500 ${
                      i === activeIndex ? 'text-accent' : 'text-muted/40 group-hover:text-muted/60'
                    }`}>
                      {(i + 1).toString().padStart(2, '0')}
                    </span>
                    <h3 className={`font-heading text-xl sm:text-2xl font-bold truncate transition-colors duration-500 ${
                      i === activeIndex ? 'text-primary' : 'text-muted/40 group-hover:text-muted/60'
                    }`}>
                      {p.name ?? 'Untitled Project'}
                    </h3>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            {/* RIGHT: Card pile with inertia tilt */}
            <div className="lg:col-span-7 relative h-[60vh] lg:h-[85vh] w-full flex items-center justify-center perspective-1000 mt-4 lg:mt-0">
              {projects.map((project, i) => {
                const isPast   = activeIndex > i
                const isActive = activeIndex === i
                const isFuture = activeIndex < i
                const r = randoms[i]

                let rotate = r.rotate;
                let x = r.x;
                let y = r.y;
                let opacity = 1;
                let zIndex = numProjects - i;

                if (isActive) {
                  rotate = 0;
                  x = 0;
                  y = 0;
                } else if (isPast) {
                  y = typeof window !== 'undefined' ? window.innerHeight + 100 : 800; // Drop down completely out of view
                  opacity = 0;
                  rotate = r.rotate * 3; // Add spin as it falls
                  x = r.x * 2;
                } else if (isFuture) {
                  const depth = i - activeIndex;
                  y = r.y + depth * 18; // Offset downwards to show stack edges
                  x = r.x + depth * 2;
                  rotate = r.rotate;
                }

                return (
                  <div
                    key={project.id}
                    className="absolute"
                    style={{
                      zIndex,
                      transform: `translate(${x}px, ${y}px) rotateZ(${rotate}deg)`,
                      opacity,
                      transition: 'transform 0.7s cubic-bezier(0.32, 0.72, 0, 1), opacity 0.7s ease',
                      willChange: 'transform, opacity',
                    }}
                  >
                    <ProjectCard
                      project={project}
                      isActive={isActive}
                      onOpen={() => setSelectedProject(project)}
                    />
                  </div>
                )
              })}
            </div>

          </div>
        </div>
      </section>

      <ProjectModal project={selectedProject} onClose={() => setSelectedProject(null)} />
    </>
  )
}
