'use client'

import { useEffect, useRef, useState, useMemo, useCallback } from 'react'
import Image from 'next/image'
import type { Skill } from '@/lib/types'

// ─── Physics constants ───────────────────────────────────────────
const DAMPING           = 0.94    // velocity damping each tick
const NOISE_SCALE       = 0.0006  // random jitter magnitude
const MAGNETIC_RADIUS   = 160     // px — cursor attraction range
const MAGNETIC_STRENGTH = 0.28    // force magnitude toward cursor
const REPEL_STRENGTH    = 0.18    // force pushing non-hovered away
const RIPPLE_FORCE      = 9       // impulse on click
const RIPPLE_RADIUS     = 220

type PhysicsNode = {
  x: number; y: number
  vx: number; vy: number
  targetRadius: number
  baseAngle: number
  orbitSpeed: number
  noiseOffset: number
  domRef: React.RefObject<HTMLDivElement | null>
  svgLineRef: React.RefObject<SVGLineElement | null>
  entryDelay: number
  entryTime: number
  opacity: number
  scale: number
}

// Simple seeded noise substitute
function noise(t: number): number {
  return Math.sin(t * 2.3) * 0.5 + Math.sin(t * 5.1 + 1.2) * 0.3 + Math.sin(t * 9.7 + 2.5) * 0.2
}

export default function Skills({ skills }: { skills: Skill[] }) {
  const containerRef    = useRef<HTMLDivElement>(null)
  const canvasRef       = useRef<HTMLDivElement>(null)
  const centerRef       = useRef<HTMLDivElement>(null)
  const svgRef          = useRef<SVGSVGElement>(null)
  const rafRef          = useRef<number | null>(null)
  const nodesRef        = useRef<PhysicsNode[]>([])
  const cursorRef       = useRef({ x: 0, y: 0, active: false })
  const hoveredRef      = useRef<number | null>(null)
  const timeRef         = useRef(0)
  const isMobileRef     = useRef(false)
  const isIntersectingRef = useRef(false)

  // React state only for labels (hover tooltip)
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const [isVisible, setIsVisible] = useState(false)

  // 1 or 2 orbital rings based on count
  const rings = useMemo(() => {
    if (skills.length <= 8) return [skills]
    const mid = Math.ceil(skills.length / 2)
    return [skills.slice(0, mid), skills.slice(mid)]
  }, [skills])

  const flatSkills = useMemo(() => rings.flat(), [rings])

  // Create per-node DOM refs
  const nodeIconRefs = useMemo<React.RefObject<HTMLDivElement | null>[]>(
    () => flatSkills.map(() => ({ current: null })),
    [flatSkills]
  )
  const nodeSvgRefs = useMemo<React.RefObject<SVGLineElement | null>[]>(
    () => flatSkills.map(() => ({ current: null })),
    [flatSkills]
  )

  // Initialize physics nodes after mount
  const initNodes = useCallback(() => {
    let idx = 0
    const nodes: PhysicsNode[] = []
    rings.forEach((ring, ri) => {
      const radius = ri === 0 ? 180 : 290
      ring.forEach((_, i) => {
        const targetAngle = (i / ring.length) * 2 * Math.PI - Math.PI / 2
        
        // Spawn randomly far outside (1.8x to 2.5x radius)
        const spawnRadius = radius * (1.8 + Math.random() * 0.7)
        const spawnAngle = Math.random() * Math.PI * 2 // completely random angle

        const startX = Math.cos(spawnAngle) * spawnRadius
        const startY = Math.sin(spawnAngle) * spawnRadius

        // Meteor-like velocity: tangential offset curving inward
        const angleToCenter = Math.atan2(-startY, -startX)
        const offsetAngle = angleToCenter + (Math.random() - 0.5) * Math.PI * 0.8
        const speed = 4 + Math.random() * 5

        nodes.push({
          x: startX,
          y: startY,
          vx: Math.cos(offsetAngle) * speed,
          vy: Math.sin(offsetAngle) * speed,
          targetRadius: radius,
          baseAngle: targetAngle,
          orbitSpeed: ri === 0 ? 0.003 : -0.002,
          noiseOffset: idx * 137.5,
          domRef: nodeIconRefs[idx],
          svgLineRef: nodeSvgRefs[idx],
          entryDelay: idx * 3 + Math.random() * 10, // Faster stagger delay
          entryTime: 0,
          opacity: 0,
          scale: 0.5
        })
        idx++
      })
    })
    nodesRef.current = nodes
  }, [rings, nodeIconRefs, nodeSvgRefs])

  // Main physics loop
  const tick = useCallback(() => {
    rafRef.current = requestAnimationFrame(tick)
    if (!isIntersectingRef.current) return // pause calculations when off-screen

    timeRef.current += 1
    const t = timeRef.current
    const cursor = cursorRef.current
    const hIdx   = hoveredRef.current

    nodesRef.current.forEach((node, i) => {
      // ─── ENTRY SEQUENCE ───
      if (t < node.entryDelay) {
         const el = node.domRef.current
         if (el) { el.style.opacity = '0'; el.style.transform = `translate(-50%, -50%) scale(0.6)` }
         const line = node.svgLineRef.current
         if (line) line.setAttribute('opacity', '0')
         return 
      }

      node.entryTime += 1
      const et = node.entryTime
      const ENTRY_DURATION = 50 // Faster morph
      const systemRatio = Math.min(1, Math.max(0, (et - 15) / 35))

      // Orbital Slot Position
      node.baseAngle += node.orbitSpeed
      const targetX = Math.cos(node.baseAngle) * node.targetRadius
      const targetY = Math.sin(node.baseAngle) * node.targetRadius
      
      let ax = 0, ay = 0

      // ─── GRAVITATIONAL PULL vs SPRING ───
      if (et < ENTRY_DURATION) {
         // High initial force gracefully reverting to standard orbit spring
         const initialForce = 0.08
         const stdSpring = 0.015
         const progress = et / ENTRY_DURATION
         const spring = initialForce * (1 - progress) + stdSpring * progress
         
         ax = (targetX - node.x) * spring
         ay = (targetY - node.y) * spring

         // Visual Entry Map
         node.opacity = Math.min(1, et / 15)
         if (et < 25) {
            node.scale = 0.5 + (et / 25) * 0.6 // 0.5 -> 1.1
         } else {
            const shrink = Math.max(0, 1 - (et - 25) / 25) 
            node.scale = 1.0 + shrink * 0.1 // 1.1 -> 1.0
         }
      } else {
         node.opacity = 1
         node.scale = 1
         ax = (targetX - node.x) * 0.015
         ay = (targetY - node.y) * 0.015
      }

      // --- Perlin-like noise ---
      const n = noise(t * NOISE_SCALE + node.noiseOffset)
      const nx = noise(t * NOISE_SCALE + node.noiseOffset + 50) * n * 0.8 * systemRatio
      const ny = noise(t * NOISE_SCALE + node.noiseOffset + 100) * n * 0.8 * systemRatio

      // --- Cursor magnetism ---
      let cax = 0, cay = 0
      if (cursor.active && systemRatio > 0.1) {
        const dx = cursor.x - node.x
        const dy = cursor.y - node.y
        const cd = Math.sqrt(dx * dx + dy * dy)
        if (cd < MAGNETIC_RADIUS) {
          const strength = hIdx === i
            ? MAGNETIC_STRENGTH * 3
            : MAGNETIC_STRENGTH * (1 - cd / MAGNETIC_RADIUS)
          cax = (dx / cd) * strength * systemRatio
          cay = (dy / cd) * strength * systemRatio
        }

        // Repel non-hovered when someone IS hovered
        if (hIdx !== null && hIdx !== i) {
          const dx2 = node.x - cursor.x
          const dy2 = node.y - cursor.y
          const cd2 = Math.sqrt(dx2 * dx2 + dy2 * dy2)
          if (cd2 < MAGNETIC_RADIUS * 1.2) {
            cax += (dx2 / (cd2 || 1)) * REPEL_STRENGTH * (1 - cd2 / (MAGNETIC_RADIUS * 1.2)) * systemRatio
            cay += (dy2 / (cd2 || 1)) * REPEL_STRENGTH * (1 - cd2 / (MAGNETIC_RADIUS * 1.2)) * systemRatio
          }
        }
      }

      // --- Integrate ---
      node.vx = (node.vx + ax + nx + cax) * DAMPING
      node.vy = (node.vy + ay + ny + cay) * DAMPING
      node.x += node.vx
      node.y += node.vy

      // --- Push to DOM (NO React state) ---
      const el = node.domRef.current
      if (el) {
        const isHov = hIdx === i
        const isDim = hIdx !== null && hIdx !== i
        const interactScale = isHov ? 1.35 : isDim ? 0.85 : 1
        const finalScale = node.scale * interactScale
        const interactOp = isDim ? 0.25 : 1

        el.style.transform = `translate(calc(-50% + ${node.x}px), calc(-50% + ${node.y}px)) scale(${finalScale})`
        el.style.opacity = String(node.opacity * interactOp)
        
        if (isHov) {
           el.style.filter = 'drop-shadow(0 0 14px var(--color-accent))'
        } else if (et < ENTRY_DURATION) {
           const blurProg = Math.max(0, 1 - et/ENTRY_DURATION)
           const blurAmt = 6 * blurProg
           const vl = Math.sqrt(node.vx*node.vx + node.vy*node.vy) || 1
           const sx = -(node.vx/vl) * 12 * blurProg
           const sy = -(node.vy/vl) * 12 * blurProg
           el.style.filter = `blur(${blurAmt}px) drop-shadow(${sx}px ${sy}px ${blurAmt*1.5}px var(--color-accent))`
        } else {
           el.style.filter = 'drop-shadow(0 2px 6px rgba(0,0,0,0.1))'
        }
        
        el.style.zIndex = isHov ? '20' : '10'
      }

      // --- Update SVG line ---
      const line = node.svgLineRef.current
      if (line) {
        const isHov = hIdx === i
        const isDim = hIdx !== null && hIdx !== i

        // oscillation on line length
        const osc = 1 + Math.sin(t * 0.04 + node.noiseOffset) * 0.04
        const lx = node.x * osc
        const ly = node.y * osc

        const lineOpProg = Math.min(1, Math.max(0, (et - 30) / 30))
        const intLineOp = isDim ? 0.1 : 0.5

        line.setAttribute('x2', String(lx))
        line.setAttribute('y2', String(ly))
        line.setAttribute('stroke', isHov ? 'var(--color-accent)' : 'var(--color-border)')
        line.setAttribute('stroke-width', isHov ? '2' : '1')
        line.setAttribute('opacity', String(lineOpProg * intLineOp))
        // dasharray changes with oscillation → elastic spring feel
        const d = Math.sqrt(lx * lx + ly * ly)
        const dash = Math.max(4, d * 0.15)
        line.setAttribute('stroke-dasharray', `${dash} ${dash * 1.5}`)
        line.setAttribute('stroke-dashoffset', String((t * 1.2) % (dash * 2.5)))
      }
    })

    // Center node breathing
    if (centerRef.current) {
      const pulse = 1 + Math.sin(t * 0.04) * 0.025
      centerRef.current.style.transform = `scale(${pulse})`
    }
  }, [])

  // Ripple wave
  const triggerRipple = useCallback(() => {
    if (centerRef.current) {
      centerRef.current.style.transform = 'scale(1.18)'
      setTimeout(() => {
        if (centerRef.current) centerRef.current.style.transform = 'scale(1)'
      }, 280)
    }
    nodesRef.current.forEach((node) => {
      const dist = Math.sqrt(node.x * node.x + node.y * node.y)
      if (dist < RIPPLE_RADIUS) {
        const dx = node.x / (dist || 1)
        const dy = node.y / (dist || 1)
        node.vx += dx * RIPPLE_FORCE * (1 - dist / RIPPLE_RADIUS)
        node.vy += dy * RIPPLE_FORCE * (1 - dist / RIPPLE_RADIUS)
      }
    })
  }, [])

  useEffect(() => {
    isMobileRef.current = window.innerWidth < 768
    if (isMobileRef.current) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        isIntersectingRef.current = entry.isIntersecting
        if (entry.isIntersecting && !isVisible) {
          setIsVisible(true)
        }
      },
      { threshold: 0.05 }
    )

    if (containerRef.current) observer.observe(containerRef.current)
    return () => observer.disconnect()
  }, [isVisible])

  useEffect(() => {
    if (!isVisible || isMobileRef.current) return

    timeRef.current = 0
    initNodes()

    // Cursor tracking relative to canvas center
    const onMove = (e: MouseEvent) => {
      const canvas = canvasRef.current
      if (!canvas) return
      const rect = canvas.getBoundingClientRect()
      const cx = rect.left + rect.width / 2
      const cy = rect.top + rect.height / 2
      cursorRef.current = { x: e.clientX - cx, y: e.clientY - cy, active: true }
    }
    const onLeave = () => { cursorRef.current.active = false }

    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseleave', onLeave)

    rafRef.current = requestAnimationFrame(tick)

    // Trigger entry pulses programmatically based on local system activation
    const pulseT = setTimeout(() => {
      if (centerRef.current) centerRef.current.style.transform = 'scale(1.08)'
      setTimeout(() => { if (centerRef.current) centerRef.current.style.transform = 'scale(1)' }, 200)
    }, 800)

    const rippleT = setTimeout(() => {
      triggerRipple()
    }, 1800)

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseleave', onLeave)
      clearTimeout(pulseT)
      clearTimeout(rippleT)
    }
  }, [isVisible, initNodes, tick, triggerRipple])

  // ─── Empty state ──────────────────────────────────────────────
  if (skills.length === 0) {
    return (
      <section id="skills" className="py-20 px-4 bg-surface-alt">
        <div className="max-w-6xl mx-auto flex justify-center pb-10">
          <h2 className="font-heading text-5xl md:text-7xl font-black text-primary uppercase tracking-widest opacity-20">SKILLS</h2>
        </div>
      </section>
    )
  }

  // SVG viewport: centered at 0,0
  const svgW = 640
  const svgH = 640

  return (
    <section id="skills" className="py-24 px-4 overflow-hidden" ref={containerRef}>
      <div className="max-w-6xl mx-auto relative">

        {/* ── Mobile: Static grid ── */}
        <div className="md:hidden mb-12">
          <h2 className="font-heading text-4xl font-black text-primary text-center mb-8 uppercase tracking-widest">Skills</h2>
          <div className="flex flex-wrap gap-4 justify-center">
            {skills.map((skill) => (
              <span
                key={skill.id}
                className="inline-flex items-center gap-2 bg-surface border border-accent-soft rounded-full px-4 py-2 font-body text-primary text-sm hover:border-accent transition-colors shadow-sm"
              >
                {skill.icon_url ? (
                  <div className="relative w-5 h-5 flex items-center justify-center pointer-events-none">
                    <div className="absolute inset-0 bg-white/80 rounded-full blur-[4px] -z-10 scale-125" />
                    <Image src={skill.icon_url} alt={skill.name ?? ''} width={20} height={20} className="w-full h-full object-contain relative z-10" />
                  </div>
                ) : (
                  <span className="text-secondary font-bold text-xs">{skill.name?.charAt(0)}</span>
                )}
                <span className="text-xs font-semibold text-secondary">{skill.name}</span>
              </span>
            ))}
          </div>
        </div>

        {/* ── Desktop: Physics canvas ── */}
        <div
          ref={canvasRef}
          onClick={triggerRipple}
          className="hidden md:flex items-center justify-center relative cursor-crosshair"
          style={{ height: 620 }}
        >
          {/* SVG spring lines — centered coordinate system */}
          <svg
            ref={svgRef}
            className="absolute pointer-events-none"
            width={svgW}
            height={svgH}
            viewBox={`${-svgW / 2} ${-svgH / 2} ${svgW} ${svgH}`}
            style={{ zIndex: 1 }}
          >
            {flatSkills.map((_, i) => (
              <line
                key={i}
                ref={nodeSvgRefs[i] as React.RefObject<SVGLineElement>}
                x1={0} y1={0}
                x2={nodesRef.current[i]?.x ?? 0}
                y2={nodesRef.current[i]?.y ?? 0}
                stroke="var(--color-border)"
                strokeWidth={1}
                opacity={0.5}
              />
            ))}
          </svg>

          {/* Center node — gravity core */}
          <div
            ref={centerRef}
            className="absolute z-10 flex items-center justify-center"
            style={{ transition: 'transform 0.3s cubic-bezier(0.34,1.56,0.64,1)' }}
          >
            <div className="w-40 h-40 md:w-52 md:h-52 rounded-full bg-surface border-4 border-accent-soft flex items-center justify-center shadow-xl relative select-none"
              style={{
                boxShadow: '0 0 0 0px var(--color-accent-soft), 0 0 40px 4px var(--color-accent-soft)/30',
                animation: 'skills-glow 3s ease-in-out infinite',
              }}
            >
              {/* Outer pulse ring */}
              <div className="absolute inset-0 rounded-full border border-accent/20 scale-[1.18] animate-pulse" />
              <div className="absolute inset-0 rounded-full border border-accent/10 scale-[1.35]" style={{ animation: 'skills-glow-ring 3s ease-in-out infinite 0.5s' }} />
              <h2 className="font-heading text-3xl md:text-4xl font-black text-primary tracking-widest opacity-90 uppercase drop-shadow-sm">
                Skills
              </h2>
            </div>
          </div>

          {/* Physics icon nodes — positioned via refs in rAF */}
          {flatSkills.map((skill, i) => (
            <div
              key={skill.id}
              ref={nodeIconRefs[i] as React.RefObject<HTMLDivElement>}
              className="absolute"
              style={{
                left: '50%',
                top: '50%',
                transform: `translate(calc(-50% + ${nodesRef.current[i]?.x ?? 0}px), calc(-50% + ${nodesRef.current[i]?.y ?? 0}px))`,
                zIndex: 10,
                transition: 'opacity 0.3s ease, filter 0.3s ease',
                willChange: 'transform',
              }}
              onMouseEnter={() => { hoveredRef.current = i; setHoveredId(skill.id) }}
              onMouseLeave={() => { hoveredRef.current = null; setHoveredId(null) }}
            >
              <div
                className={`w-14 h-14 md:w-16 md:h-16 rounded-full flex items-center justify-center border-[3px] transition-colors duration-300 ${
                  hoveredId === skill.id
                    ? 'bg-accent/15 border-accent'
                    : 'bg-surface border-surface shadow-md hover:border-accent-soft'
                }`}
              >
                {skill.icon_url ? (
                  <div className="relative w-8 h-8 md:w-10 md:h-10 flex items-center justify-center pointer-events-none">
                    <div className="absolute inset-0 bg-white/80 rounded-full blur-[8px] -z-10 scale-125" />
                    <Image
                      src={skill.icon_url}
                      alt={skill.name ?? ''}
                      width={32}
                      height={32}
                      className="w-full h-full object-contain relative z-10"
                    />
                  </div>
                ) : (
                  <span className="text-secondary font-bold text-lg pointer-events-none">
                    {(skill.name ?? '?').charAt(0)}
                  </span>
                )}
              </div>
              {/* Tooltip */}
              {hoveredId === skill.id && (
                <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 whitespace-nowrap bg-surface border border-border rounded-full px-3 py-1 text-[11px] font-bold text-primary shadow-md z-30 pointer-events-none">
                  {skill.name}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <style>{`
        @keyframes skills-glow {
          0%, 100% { box-shadow: 0 0 24px 4px color-mix(in srgb, var(--color-accent) 20%, transparent); }
          50%       { box-shadow: 0 0 44px 12px color-mix(in srgb, var(--color-accent) 35%, transparent); }
        }
        @keyframes skills-glow-ring {
          0%, 100% { opacity: 0.15; transform: scale(1.35); }
          50%       { opacity: 0.35; transform: scale(1.42); }
        }
      `}</style>
    </section>
  )
}
