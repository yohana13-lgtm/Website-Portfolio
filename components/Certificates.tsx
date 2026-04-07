'use client'

import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence, useInView, type Variants } from 'framer-motion'
import type { Certificate } from '@/lib/types'
import { ChevronLeft, ChevronRight, ExternalLink } from 'lucide-react'

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } },
}

const staggerContainer: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1 } },
}

export default function Certificates({ certificates }: { certificates: Certificate[] }) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isDragging, setIsDragging] = useState(false)
  
  // Section ref to trigger gathered -> spread intro animation
  const sectionRef = useRef<HTMLElement>(null)
  const isInView = useInView(sectionRef, { once: true, amount: 0.4 })
  const [isGathered, setIsGathered] = useState(true)

  useEffect(() => {
    // When section comes into view, wait a moment then trigger the card spread
    if (isInView) {
      const timer = setTimeout(() => {
        setIsGathered(false)
      }, 700)
      return () => clearTimeout(timer)
    }
  }, [isInView])

  if (!certificates) return null

  const next = () => setCurrentIndex((prev) => (prev + 1) % certificates.length)
  const prev = () => setCurrentIndex((prev) => (prev - 1 + certificates.length) % certificates.length)
  const jumpTo = (index: number) => setCurrentIndex(index)

  return (
    <section id="certificates" ref={sectionRef} className="py-20 px-4 overflow-hidden">
      <div className="max-w-6xl mx-auto">

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate={isInView ? "show" : "hidden"}
        >

          {/* TITLE */}
          <motion.div variants={fadeUp} className="mb-16 text-center md:text-left flex flex-col sm:flex-row justify-between items-center gap-4">
            <h2 className="font-heading text-4xl font-black text-primary">
              Certificates
            </h2>
            {!isGathered && certificates.length > 1 && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-sm font-medium text-muted bg-surface border border-border px-4 py-2 rounded-full"
              >
                Showing {currentIndex + 1} of {certificates.length}
              </motion.div>
            )}
          </motion.div>

          {/* CARD STACK */}
          {certificates.length > 0 ? (
            <motion.div
              variants={fadeUp}
              className="relative w-full max-w-4xl mx-auto h-[520px] flex items-center justify-center perspective-[1200px]"
            >

              <AnimatePresence mode="popLayout">
                {certificates.map((cert, index) => {

                  const isActive = index === currentIndex
                  const diff = (index - currentIndex + certificates.length) % certificates.length

                  let offset = diff
                  if (diff > Math.floor(certificates.length / 2)) {
                    offset = diff - certificates.length
                  }

                  // === ANIMATION LOGIC (GATHERED VS SPREAD) ===
                  let xTranslate = 0
                  let yTranslate = 0
                  let rotateZ = 0
                  let scale = 1
                  let opacity = 1

                  // Z-Index must remain consistently calculated by offset to prevent visual popping during transitions
                  const zIndex = certificates.length - Math.abs(offset)

                  if (isGathered) {
                    // Gathered State (Intro: Perfect Stack)
                    // Eliminating messy rotation so the transition to fanned-out is a clean mathematical arc
                    xTranslate = 0
                    yTranslate = Math.abs(offset) * 4 // Create 3D thickness
                    rotateZ = 0
                    scale = 1 - Math.abs(offset) * 0.05 // Depth perspective
                    opacity = 1 - Math.abs(offset) * 0.1 // Deep cards fade
                  } else {
                    // Spread State (Fanned Out)
                    let visualOffset = offset
                    if (Math.abs(offset) > 2) {
                      // Compact the cards further out so they don't fly off screen
                      visualOffset = Math.sign(offset) * (2 + (Math.abs(offset) - 2) * 0.2)
                    }

                    rotateZ = visualOffset * 10 // Slightly gentler arc
                    xTranslate = visualOffset * 145 // Wider spread
                    yTranslate = Math.abs(visualOffset) * 20 // Parabolic drop
                    scale = 1 - Math.abs(offset) * 0.05 // Matches gathered scale! (no scale pop)
                    opacity = 1 - Math.abs(offset) * 0.15
                  }

                  return (
                    <motion.div
                      key={cert.id}
                      initial={false}
                      animate={{
                        x: xTranslate,
                        y: yTranslate,
                        rotate: rotateZ,
                        scale: Math.max(0, scale),
                        opacity: Math.max(0, opacity),
                      }}
                      // Ultra-smooth physics for a premium "deal" animation
                      transition={{ 
                        type: 'spring', 
                        stiffness: isGathered ? 250 : 140, 
                        damping: isGathered ? 25 : 18,
                        mass: 0.9,
                        // Add a tiny stagger based on index ONLY during the intro spread to make it flow like a deck being dealt
                        delay: (!isGathered && currentIndex === 0 && Math.abs(offset) > 0) ? Math.abs(offset) * 0.04 : 0
                      }}
                      style={{ zIndex, position: 'absolute' }}

                      drag={!isGathered ? "x" : false}
                      dragConstraints={{ left: 0, right: 0 }}
                      dragElastic={0.6}

                      onDragStart={() => setIsDragging(true)}
                      onDragEnd={(e, info) => {
                        setIsDragging(false)
                        const threshold = 50
                        if (info.offset.x < -threshold) next()
                        else if (info.offset.x > threshold) prev()
                      }}

                      // Allow clicking side cards to instantly jump to them
                      onClick={() => {
                        if (!isGathered && !isActive && !isDragging) {
                          jumpTo(index)
                        }
                      }}

                      className={`w-[280px] sm:w-[320px] md:w-[360px] bg-surface rounded-2xl shadow-2xl border border-border overflow-hidden transition-colors ${
                        !isGathered && !isActive ? 'cursor-pointer hover:border-accent/50' : 'cursor-grab active:cursor-grabbing'
                      }`}
                    >

                      {/* IMAGE */}
                      <div className="relative aspect-[4/3] bg-surface-alt w-full group">
                        {cert.image_url && (
                          <img
                            src={cert.image_url}
                            alt={cert.name ?? 'Certificate'}
                            className="w-full h-full object-cover"
                          />
                        )}

                        {/* VERIFY */}
                        {isActive && cert.credential_url && (
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-sm pointer-events-auto">
                            <a
                              href={cert.credential_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center gap-2 bg-white text-primary px-5 py-2.5 rounded-full font-bold hover:bg-accent hover:text-white transition-colors shadow-lg"
                            >
                              Verify <ExternalLink size={16} />
                            </a>
                          </div>
                        )}
                        {!isActive && (
                          <div className="absolute inset-0 bg-black/20 pointer-events-none transition-opacity" />
                        )}
                      </div>

                      {/* CONTENT */}
                      <div className="p-5 bg-surface">
                        <h3 className="font-heading font-black text-lg text-primary truncate">
                          {cert.name ?? 'Certificate'}
                        </h3>
                      </div>

                    </motion.div>
                  )
                })}
              </AnimatePresence>

              {/* HINT OVERLAYS */}
              {certificates.length > 1 && !isGathered && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: isDragging ? 0 : 1, y: 0 }}
                  transition={{ duration: 0.4 }}
                  className="absolute -bottom-14 sm:-bottom-16 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 pointer-events-none z-30"
                >
                  <div className="px-5 py-3 rounded-full backdrop-blur-md border border-border bg-surface/60 shadow-md">
                    <div className="flex items-center gap-5">
                      <motion.div animate={{ x: [-6, 0, -6], opacity: [0.5, 1, 0.5] }} transition={{ duration: 1.4, repeat: Infinity }} className="text-primary">
                        <ChevronLeft size={20} />
                      </motion.div>
                      <motion.div
                        animate={{ x: [-10, 10, -10] }}
                        transition={{ duration: 1.4, repeat: Infinity }}
                        className="w-8 h-8 bg-primary opacity-90 drop-shadow-md"
                        style={{
                          WebkitMaskImage: 'url(/hand.png)',
                          WebkitMaskSize: 'contain',
                          WebkitMaskRepeat: 'no-repeat',
                          WebkitMaskPosition: 'center',
                          maskImage: 'url(/hand.png)',
                          maskSize: 'contain',
                          maskRepeat: 'no-repeat',
                          maskPosition: 'center',
                        }}
                      />
                      <motion.div animate={{ x: [6, 0, 6], opacity: [0.5, 1, 0.5] }} transition={{ duration: 1.4, repeat: Infinity }} className="text-primary">
                        <ChevronRight size={20} />
                      </motion.div>
                    </div>
                  </div>
                  <span className="text-xs italic text-muted text-center font-medium">
                    Swipe or click side cards to navigate
                  </span>
                </motion.div>
              )}

            </motion.div>
          ) : (
            <p className="text-muted text-sm text-center">
              No certificates yet.
            </p>
          )}

          {/* TIMELINE SCRUBBER (UX INNOVATION) */}
          {certificates.length > 1 && !isGathered && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8 }}
              className="mt-20 max-w-2xl mx-auto flex items-center gap-4 relative z-40 bg-surface/50 border border-border p-4 rounded-2xl backdrop-blur-sm"
            >
              <span className="text-xs font-mono font-bold text-muted w-8 text-right">01</span>
              
              <div 
                className="flex-1 h-3 group relative flex items-center cursor-pointer"
                onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect()
                  const percent = (e.clientX - rect.left) / rect.width
                  const idx = Math.floor(percent * certificates.length)
                  jumpTo(Math.max(0, Math.min(certificates.length - 1, idx)))
                }}
              >
                {/* Track Base */}
                <div className="absolute inset-x-0 h-1.5 bg-border rounded-full overflow-hidden">
                  {/* Fill progress */}
                  <motion.div 
                    className="absolute left-0 top-0 bottom-0 bg-gradient-to-r from-accent to-accent-purple rounded-full"
                    animate={{ width: `${(currentIndex / (certificates.length - 1)) * 100}%` }}
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  />
                </div>

                {/* Thumb Indicator */}
                <motion.div 
                  className="absolute w-5 h-5 rounded-full bg-white border-4 border-accent shadow-lg group-hover:scale-125 transition-transform"
                  animate={{ left: `calc(${(currentIndex / (certificates.length - 1)) * 100}% - 10px)` }}
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                />
              </div>

              <span className="text-xs font-mono font-bold text-muted w-8 text-left">
                {certificates.length.toString().padStart(2, '0')}
              </span>
            </motion.div>
          )}

        </motion.div>
      </div>
    </section>
  )
}