'use client'

import { useState } from 'react'
import { motion, AnimatePresence, type Variants } from 'framer-motion'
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

  if (!certificates) return null

  const next = () => setCurrentIndex((prev) => (prev + 1) % certificates.length)
  const prev = () => setCurrentIndex((prev) => (prev - 1 + certificates.length) % certificates.length)

  return (
    <section id="certificates" className="py-20 px-4 overflow-hidden">
      <div className="max-w-6xl mx-auto">

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="show"
          viewport={{ once: false, amount: 0.1 }}
        >

          {/* TITLE */}
          <motion.div variants={fadeUp} className="mb-16 text-center md:text-left">
            <h2 className="font-heading text-4xl font-black text-primary">
              Certificates
            </h2>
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

                  // Batasi penyebaran visual agar setelah kartu ke-2 jaraknya sangat rapat menjadi tumpukan
                  let visualOffset = offset
                  if (Math.abs(offset) > 2) {
                    visualOffset = Math.sign(offset) * (2 + (Math.abs(offset) - 2) * 0.15)
                  }

                  const rotateZ = visualOffset * 12
                  const xTranslate = visualOffset * 140
                  const yTranslate = Math.abs(visualOffset) * 25
                  const scale = Math.max(0, 1 - Math.abs(offset) * 0.04)
                  const opacity = Math.max(0, 1 - Math.abs(offset) * 0.12)
                  const zIndex = 10 - Math.abs(offset)

                  return (
                    <motion.div
                      key={cert.id}
                      initial={false}
                      animate={{
                        x: xTranslate,
                        y: yTranslate,
                        rotate: rotateZ,
                        scale,
                        opacity,
                      }}
                      transition={{ type: 'spring', stiffness: 260, damping: 20 }}
                      style={{ zIndex, position: 'absolute' }}

                      drag="x"
                      dragConstraints={{ left: 0, right: 0 }}
                      dragElastic={0.6}

                      onDragStart={() => setIsDragging(true)}
                      onDragEnd={(e, info) => {
                        setIsDragging(false)
                        const threshold = 50
                        if (info.offset.x < -threshold) next()
                        else if (info.offset.x > threshold) prev()
                      }}

                      className="w-[280px] sm:w-[320px] md:w-[360px] bg-surface rounded-2xl shadow-2xl border border-border overflow-hidden cursor-grab active:cursor-grabbing"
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
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-sm">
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

              {/* 🔥 SWIPE HINT FINAL */}
              {certificates.length > 1 && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: isDragging ? 0 : 1, y: 0 }}
                  transition={{ duration: 0.4 }}
                  className="absolute -bottom-14 sm:-bottom-16 left-1/2 -translate-x-1/2 flex flex-col items-center gap-3 pointer-events-none z-30"
                >

                  <div className="
                    px-5 py-3 rounded-full
                    backdrop-blur-md
                    border border-border
                    bg-surface/60
                    shadow-md
                  ">

                    <div className="flex items-center gap-5">

                      <motion.div
                        animate={{ x: [-6, 0, -6], opacity: [0.5, 1, 0.5] }}
                        transition={{ duration: 1.4, repeat: Infinity }}
                        className="text-primary"
                      >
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
                        title="Swipe"
                      />

                      <motion.div
                        animate={{ x: [6, 0, 6], opacity: [0.5, 1, 0.5] }}
                        transition={{ duration: 1.4, repeat: Infinity }}
                        className="text-primary"
                      >
                        <ChevronRight size={20} />
                      </motion.div>

                    </div>
                  </div>

                  <span className="text-xs italic text-muted text-center font-medium">
                    *Swipe card to see more certificates*
                  </span>

                </motion.div>
              )}

            </motion.div>
          ) : (
            <p className="text-muted text-sm text-center">
              No certificates yet.
            </p>
          )}

        </motion.div>
      </div>
    </section>
  )
}