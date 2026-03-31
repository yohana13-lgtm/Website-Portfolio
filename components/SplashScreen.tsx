'use client'

import { useEffect, useState } from 'react'
import { motion, AnimatePresence, type Variants } from 'framer-motion'

function GearIcon({ size = 48, className = '' }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  )
}

const containerVariants: Variants = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.6,
    },
  },
}

const gearVariants: Variants = {
  hidden: { opacity: 0, scale: 0.6 },
  show: {
    opacity: 1,
    scale: 1,
    transition: {
      opacity: { duration: 0.5, ease: 'easeOut' },
      scale: { type: 'spring', stiffness: 200, damping: 15 },
    },
  },
}

export default function SplashScreen({ onDone }: { onDone: () => void }) {
  const [exiting, setExiting] = useState(false)
  const [dots, setDots] = useState('')

  // loading dots animation
  useEffect(() => {
    const interval = setInterval(() => {
      setDots(prev => (prev.length >= 3 ? '' : prev + '.'))
    }, 400)

    return () => clearInterval(interval)
  }, [])

  // splash duration
  useEffect(() => {
    const timer = setTimeout(() => {
      setExiting(true)
    }, 3000)

    return () => clearTimeout(timer)
  }, [])

  return (
    <AnimatePresence onExitComplete={onDone}>
      {!exiting && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5, ease: 'easeInOut' }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-bg"
        >
          {/* MAIN TEXT */}
          <motion.h1
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="font-heading text-2xl md:text-3xl font-bold text-primary mb-10 tracking-tight"
          >
            Initializing Yohanna’s Portfolio{dots}
          </motion.h1>

          {/* GEARS */}
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="show"
            className="relative w-[200px] h-24 flex items-center justify-center"
          >
            {/* Small */}
            <motion.div variants={gearVariants} className="absolute left-[5%] top-1/2 -translate-y-1/2">
              <GearIcon className="text-accent animate-gear-spin" size={36} />
            </motion.div>

            {/* Medium */}
            <motion.div variants={gearVariants} className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-[45%]">
              <GearIcon className="text-accent-purple animate-gear-spin-reverse" size={48} />
            </motion.div>

            {/* Large */}
            <motion.div variants={gearVariants} className="absolute right-[5%] top-1/2 -translate-y-[55%]">
              <GearIcon className="text-accent animate-gear-spin" size={60} />
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}