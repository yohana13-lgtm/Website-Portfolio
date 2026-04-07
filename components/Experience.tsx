'use client'

import { useRef, useState } from 'react'
import { motion, useScroll, useTransform, type Variants } from 'framer-motion'
import Image from 'next/image'
import type { Experience as ExperienceType } from '@/lib/types'

const cardVariants: Variants = {
  hidden: { opacity: 0, scale: 0.96 },
  show: { 
    opacity: 1, 
    scale: [0.96, 1.02, 1],
    transition: { 
      duration: 0.8,
      times: [0, 0.6, 1],
      ease: 'easeOut'
    }
  },
}

const dotVariants: Variants = {
  hidden: { scale: 0.6, opacity: 0, filter: "drop-shadow(0px 0px 0px transparent)" },
  show: { 
    scale: [0.6, 1.2, 1], 
    opacity: 1,
    filter: ["drop-shadow(0px 0px 0px transparent)", "drop-shadow(0px 0px 12px var(--color-accent))", "drop-shadow(0px 0px 6px var(--color-accent))"],
    transition: { duration: 0.7, times: [0, 0.5, 1], ease: "easeOut", delay: 1.2 }
  }
}

const wordsMorphVariants: Variants = {
  hidden: { opacity: 0 },
  show: (custom: { rx: number; ry: number; lIndex: number }) => ({
    opacity: [0, 0.4, 0.5, 1],
    filter: ['blur(4px)', 'blur(3px)', 'blur(1px)', 'blur(0px)'],
    x: [custom.rx, custom.rx, custom.rx * 0.5, 0],
    y: [custom.ry, custom.ry, custom.ry * 0.5, 0],
    letterSpacing: ['2px', '1.5px', '0.5px', '0px'],
    transition: {
      duration: 1.0, 
      times: [0, 0.2, 0.6, 1], 
      delay: custom.lIndex * 0.15,
      ease: "easeOut"
    }
  })
}

const highlightVariants: Variants = {
  hidden: { opacity: 0, scale: 0.9, filter: 'blur(2px)' },
  show: (custom: { lIndex: number }) => ({
    opacity: 1, 
    scale: 1, 
    filter: 'blur(0px)',
    transition: {
      duration: 0.5,
      delay: (custom.lIndex * 0.15) + 1.0, 
      ease: "easeOut"
    }
  })
}

function formatDate(dateStr: string | null): string {
  if (!dateStr) return 'Present'
  const d = new Date(dateStr)
  return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
}

function parseLineIntoWords(text: string) {
  const words: { word: string, isHighlight: boolean, id: string }[] = []
  if (!text.includes('*')) {
     const splitWords = text.split(' ').filter(Boolean)
     splitWords.forEach((w, i) => words.push({ word: w, isHighlight: false, id: `w_${i}` }))
     return words
  }
  const parts = text.split(/(\*[^*]+\*)/g)
  let wIndex = 0
  parts.forEach(part => {
    if (!part) return
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
       const content = part.slice(1, -1)
       words.push({ word: content, isHighlight: true, id: `hw_${wIndex++}` })
    } else {
       const splitWords = part.split(' ').filter(Boolean)
       splitWords.forEach(w => words.push({ word: w, isHighlight: false, id: `w_${wIndex++}` }))
    }
  })
  return words
}

function ExperienceDescription({ text }: { text: string }) {
  const [hoveredLine, setHoveredLine] = useState<number | null>(null)
  const [interactive, setInteractive] = useState(false)

  const items = text
    .split('\n')
    .map(line => line.replace(/^[\-\*]\s+/, '').replace(/^\d+\.\s+/, '').trim())
    .filter(Boolean)

  if (items.length === 0) return null

  return (
    <div 
      className="mt-4 flex flex-col gap-y-1.5 max-w-[90%]" 
      onMouseLeave={() => setHoveredLine(null)}
    >
      {items.map((item, i) => {
        const words = parseLineIntoWords(item)
        return (
          <div 
            key={i}
            onMouseEnter={() => setHoveredLine(i)}
            className={`group/item relative flex items-start gap-2.5 p-1.5 -mx-2.5 rounded-xl transition-all duration-500 ${
              interactive && hoveredLine !== null && hoveredLine !== i ? 'opacity-40 blur-[0.5px]' : 'opacity-100'
            } ${interactive && hoveredLine === i ? 'scale-[1.01]' : 'scale-100'}`}
          >
            {/* Subtle Line Dot */}
            <motion.div 
               initial={{ opacity: 0, scale: 0 }}
               whileInView={{ opacity: 1, scale: 1 }}
               viewport={{ once: true }}
               transition={{ delay: i * 0.15 + 1.2, duration: 0.4 }}
               className="relative mt-[8px] flex items-center justify-center shrink-0 w-1.5 h-1.5"
            >
              <div className="absolute w-1.5 h-1.5 rounded-full bg-border transition-all duration-300 group-hover/item:bg-accent group-hover/item:shadow-[0_0_8px_var(--color-accent)]" />
            </motion.div>
            
            <div className="font-body text-secondary text-[14px] leading-[1.6] flex-1 cursor-default">
              {words.map((w, wIndex) => {
                const rx = (w.word.length % 3 === 0) ? -3 : (w.word.length % 2 === 0 ? 2 : 1)
                const ry = (wIndex % 2 === 0) ? -2 : 2
                const isFinalHook = i === items.length - 1 && wIndex === words.length - 1

                if (w.isHighlight) {
                  return (
                    <motion.span
                      key={w.id}
                      custom={{ lIndex: i }}
                      variants={highlightVariants}
                      initial="hidden"
                      whileInView="show"
                      viewport={{ once: true }}
                      whileHover={interactive ? { scale: 1.03, color: "var(--color-accent)", textShadow: "0 0 8px var(--color-accent)" } : {}}
                      onAnimationComplete={(def) => { if (isFinalHook && def === "show") setInteractive(true) }}
                      className="font-semibold text-primary bg-accent/5 px-2 py-0.5 rounded-md border border-accent/15 inline-block mx-0.5 transition-colors duration-200"
                    >
                      {w.word}
                    </motion.span>
                  )
                }

                return (
                  <span key={w.id}>
                    <motion.span
                      custom={{ lIndex: i, rx, ry }}
                      variants={wordsMorphVariants}
                      initial="hidden"
                      whileInView="show"
                      viewport={{ once: true }}
                      whileHover={interactive ? { y: -1.5, color: 'var(--color-primary)' } : {}}
                      onMouseEnter={(e: React.MouseEvent<HTMLSpanElement>) => {
                        if (!interactive || window.innerWidth < 768) return;
                        const el = e.currentTarget
                        const parent = el.parentElement
                        if (!parent) return
                        const prev = parent.previousElementSibling?.firstElementChild as HTMLElement | null
                        const next = parent.nextElementSibling?.firstElementChild as HTMLElement | null
                        if (prev && !prev.classList.contains('font-semibold')) { prev.style.transform = 'translateY(-1.5px) translateX(-0.5px)' }
                        if (next && !next.classList.contains('font-semibold')) { next.style.transform = 'translateY(-1.5px) translateX(0.5px)' }
                      }}
                      onMouseLeave={(e: React.MouseEvent<HTMLSpanElement>) => {
                        if (!interactive || window.innerWidth < 768) return;
                        const el = e.currentTarget
                        const parent = el.parentElement
                        if (!parent) return
                        const prev = parent.previousElementSibling?.firstElementChild as HTMLElement | null
                        const next = parent.nextElementSibling?.firstElementChild as HTMLElement | null
                        if (prev) { prev.style.transform = '' }
                        if (next) { next.style.transform = '' }
                      }}
                      onAnimationComplete={(def) => { if (isFinalHook && def === "show") setInteractive(true) }}
                      className="inline-block transition-transform duration-200"
                    >
                      {w.word}
                    </motion.span>{' '}
                  </span>
                )
              })}
            </div>
          </div>
        )
      })}
    </div>
  )
}

export default function Experience({ experiences }: { experiences: ExperienceType[] }) {
  const sectionRef = useRef<HTMLElement>(null)

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  })

  // Map scroll progress to the timeline dot's vertical position (0% to 100%)
  const dotTop = useTransform(scrollYProgress, [0, 1], ['0%', '100%'])

  // Subtle Scroll Parallax for Depth System (alternating)
  const yParallaxEven = useTransform(scrollYProgress, [0, 1], [0, -6])
  const yParallaxOdd = useTransform(scrollYProgress, [0, 1], [0, -14])

  return (
    <section id="experience" ref={sectionRef} className="py-20 px-4">
      <div className="max-w-5xl mx-auto">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 40, rotateX: -20 }}
          whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 0.8, type: "spring", bounce: 0.4 }}
          className="mb-14 origin-bottom"
        >
          <h2 className="font-heading text-4xl font-black text-primary">
            Experience
          </h2>
        </motion.div>

        {experiences.length > 0 ? (
          <div className="relative">
            {/* Timeline line */}
            <div className="absolute left-6 md:left-1/2 md:-translate-x-px top-0 bottom-0 w-0.5 bg-border" />

            {/* Glowing scroll-synced dot */}
            <motion.div
              className="absolute left-6 md:left-1/2 -translate-x-1/2 w-4 h-4 rounded-full z-20 pointer-events-none"
              style={{
                top: dotTop,
                background: 'var(--color-accent)',
                boxShadow: '0 0 12px var(--color-accent), 0 0 24px var(--color-accent)',
              }}
            />

            <div className="space-y-12">
              {experiences.map((exp, idx) => (
                <motion.div 
                  key={exp.id}
                  style={{ y: idx % 2 === 0 ? yParallaxEven : yParallaxOdd }}
                  className="relative"
                >
                  <motion.div
                    variants={cardVariants}
                    initial="hidden"
                    whileInView="show"
                    viewport={{ once: true, margin: '-80px' }}
                    className={`relative flex flex-col md:flex-row items-start gap-4 md:gap-8 ${
                      idx % 2 === 0 ? 'md:flex-row' : 'md:flex-row-reverse'
                    }`}
                  >
                    {/* Synchronized timeline dot */}
                    <div className="absolute left-6 md:left-1/2 -translate-x-1/2 z-10 mt-6 flex items-center justify-center">
                      <motion.div variants={dotVariants} className="w-3 h-3 rounded-full bg-accent border-2 border-surface-alt" />
                    </div>

                    {/* Date - BESIDE the card */}
                  <div className={`hidden md:flex flex-1 ${idx % 2 === 0 ? 'justify-end pr-8' : 'justify-start pl-8'}`}>
                    <div className={`flex flex-col ${idx % 2 === 0 ? 'items-end' : 'items-start'} mt-5`}>
                      <span className="font-mono text-xs font-bold text-accent tracking-wider uppercase">
                        {formatDate(exp.start_date)}
                      </span>
                      <span className="font-mono text-xs text-muted">
                        – {formatDate(exp.end_date)}
                      </span>
                    </div>
                  </div>

                  {/* Card */}
                  <div className="ml-14 md:ml-0 flex-1">
                    <div className="bg-surface border border-border rounded-xl p-5 hover:border-accent-soft hover:shadow-md transition-all duration-300 group">
                      {/* Mobile date */}
                      <p className="md:hidden font-mono text-xs text-muted mb-2">
                        {formatDate(exp.start_date)} – {formatDate(exp.end_date)}
                      </p>

                      <div className="flex items-start gap-3">
                        {exp.image_url && (
                          <div className="relative w-10 h-10 rounded-full overflow-hidden flex-shrink-0 border border-border">
                            <Image
                              src={exp.image_url}
                              alt={exp.company_name ?? ''}
                              fill
                              className="object-cover"
                            />
                          </div>
                        )}
                        <div className="flex-1">
                          <h3 className="font-heading font-bold text-primary group-hover:text-accent transition-colors">
                            {exp.role ?? 'Role'}
                          </h3>
                          <p className="font-body text-secondary text-sm">
                            {exp.company_name ?? 'Company'}
                          </p>
                        </div>
                      </div>
                      {exp.description && (
                        <ExperienceDescription text={exp.description} />
                      )}
                    </div>
                  </div>
                  </motion.div>
                </motion.div>
              ))}
            </div>
          </div>
        ) : (
          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: false, amount: 0.1 }}
            className="text-muted text-sm font-body"
          >
            No experience added yet.
          </motion.p>
        )}
      </div>
    </section>
  )
}
