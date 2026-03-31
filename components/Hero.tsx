'use client'

import { useRef } from 'react'
import { motion, useScroll, useTransform, type Variants } from 'framer-motion'
import { Github, Linkedin, Instagram, Mail, Code, Database, Terminal, MonitorSmartphone } from 'lucide-react'
import Link from 'next/link'
import type { Profile } from '@/lib/types'

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } },
}

const staggerContainer: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1 } },
}

export default function Hero({ profile }: { profile: Profile | null }) {
  const containerRef = useRef<HTMLElement>(null)

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"]
  })

  // Text Parallax
  const nameY = useTransform(scrollYProgress, [0, 1], [0, -30])
  const roleY = useTransform(scrollYProgress, [0, 1], [0, -60])
  const buttonsY = useTransform(scrollYProgress, [0, 1], [0, -100])
  
  // Image Behavior
  const imageScale = useTransform(scrollYProgress, [0, 1], [1, 0.92])
  const imageOpacity = useTransform(scrollYProgress, [0, 1], [1, 0.6])
  const imageBlur = useTransform(scrollYProgress, [0, 1], ['blur(0px)', 'blur(4px)'])

  // Orbit System
  const orbitScale = useTransform(scrollYProgress, [0, 1], [1, 1.15])
  const orbitOpacity = useTransform(scrollYProgress, [0, 0.6], [1, 0])

  // Background Depth Effect
  const bgY = useTransform(scrollYProgress, [0, 1], [0, 80])
  const bgOpacity = useTransform(scrollYProgress, [0, 1], [1, 0.3])

  // Scroll Indicator
  const indicatorOpacity = useTransform(scrollYProgress, [0, 0.1], [1, 0])

  return (
    <section
      id="home"
      ref={containerRef}
      className="relative min-h-screen flex items-center justify-center overflow-hidden px-4 pt-20"
    >
      {/* Decorative blobs */}
      <motion.div style={{ y: bgY, opacity: bgOpacity }} className="absolute inset-0 pointer-events-none z-0">
        <div className="absolute top-20 left-10 w-72 h-72 bg-accent-soft/30 rounded-full blur-3xl animate-float" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-accent-purple/10 rounded-full blur-3xl animate-float-slow" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-border/20 rounded-full blur-3xl" />
      </motion.div>

      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="show"
        className="max-w-6xl mx-auto w-full flex flex-col-reverse md:flex-row items-center gap-10 md:gap-16 relative z-10"
      >
        {/* Left: Text */}
        <div className="flex-1 text-center md:text-left z-10 w-full">


          <motion.div style={{ y: nameY }}>
            <motion.h1
              variants={fadeUp}
              className="font-heading font-extrabold text-primary text-4xl sm:text-5xl lg:text-6xl leading-tight mb-3"
            >
              {profile?.name ?? 'Your Name'}{' '}
              <span className="text-accent">✦</span>
            </motion.h1>
          </motion.div>

          <motion.div style={{ y: roleY }}>
            <motion.p
              variants={fadeUp}
              className="font-body text-secondary text-lg mb-8"
            >
              {profile?.role ?? 'Web Developer'}
            </motion.p>
          </motion.div>

          <motion.div style={{ y: buttonsY }}>
            <motion.div variants={fadeUp} className="flex gap-4 justify-center md:justify-start">
              <Link
                href="#projects"
                className="bg-accent text-white font-body font-semibold px-6 py-3 rounded-full hover:bg-accent/90 transition-colors"
              >
                View Projects
              </Link>
            <Link
              href="#contact"
              className="border-2 border-accent text-accent font-body font-semibold px-6 py-3 rounded-full hover:bg-accent hover:text-white transition-colors"
            >
              Get in Touch
            </Link>
          </motion.div>

          <motion.div variants={fadeUp} className="flex gap-5 justify-center md:justify-start mt-8">
            {profile?.email && (
              <a href={`mailto:${profile.email}`} className="text-muted hover:text-accent transition-colors" aria-label="Email">
                <Mail size={22} />
              </a>
            )}
            {profile?.github_url && (
              <a href={profile.github_url} target="_blank" rel="noreferrer" className="text-muted hover:text-accent transition-colors" aria-label="GitHub">
                <Github size={22} />
              </a>
            )}
            {profile?.linkedin_url && (
              <a href={profile.linkedin_url} target="_blank" rel="noreferrer" className="text-muted hover:text-accent transition-colors" aria-label="LinkedIn">
                <Linkedin size={22} />
              </a>
            )}
            {profile?.instagram_url && (
              <a href={profile.instagram_url} target="_blank" rel="noreferrer" className="text-muted hover:text-accent transition-colors" aria-label="Instagram">
                <Instagram size={22} />
              </a>
            )}
            </motion.div>
          </motion.div>
        </div>

        {/* Right: Concentric Circles & Image */}
        <motion.div variants={fadeUp} className="flex-1 w-full flex justify-center items-center relative min-h-[450px] sm:min-h-[550px] lg:min-h-[600px] mt-10 md:mt-0 group z-0">
          
          <motion.div style={{ scale: orbitScale, opacity: orbitOpacity }} className="absolute inset-0 flex justify-center items-center pointer-events-none">
            {/* Outer Orbit Ring */}
            <div className="absolute w-[320px] sm:w-[420px] lg:w-[480px] border-[1.5px] border-primary/10 rounded-full flex items-center justify-center z-0 animate-orbit-spin aspect-square">
             
             {/* Database Icon */}
             <div className="absolute top-[35%] -left-[4%] w-10 sm:w-12 h-10 sm:h-12 bg-primary rounded-xl flex items-center justify-center border-4 border-surface shadow-sm">
               <div className="text-surface animate-orbit-spin-reverse flex items-center justify-center" style={{ width: '100%', height: '100%' }}>
                 <Database size={18} />
               </div>
             </div>

             {/* Code SVG */}
             <div className="absolute -top-[5%] left-[30%] w-12 sm:w-14 aspect-square bg-surface border-[3px] border-accent-soft rounded-full flex items-center justify-center text-accent shadow-sm">
               <div className="animate-orbit-spin-reverse flex items-center justify-center" style={{ width: '100%', height: '100%' }}>
                 <Code size={22} />
               </div>
             </div>

             {/* Terminal Icon */}
             <div className="absolute bottom-[20%] -right-[5%] w-12 sm:w-14 aspect-square bg-accent-purple text-white rounded-full flex items-center justify-center shadow-md border-4 border-surface">
               <div className="animate-orbit-spin-reverse flex items-center justify-center" style={{ width: '100%', height: '100%' }}>
                 <Terminal size={20} />
               </div>
             </div>
             
             {/* Monitor Icon */}
             <div className="absolute top-[10%] right-[5%] w-10 sm:w-12 aspect-square bg-surface border-[2px] border-primary/20 text-primary rounded-xl flex items-center justify-center shadow-sm">
               <div className="animate-orbit-spin-reverse flex items-center justify-center" style={{ width: '100%', height: '100%' }}>
                 <MonitorSmartphone size={18} />
               </div>
             </div>

             {/* Small Picture 2 */}
             {profile?.photo_url && (
               <div className="absolute bottom-[5%] left-[15%] w-10 sm:w-14 aspect-square rounded-full overflow-hidden border-[3px] border-surface shadow-md bg-surface">
                 <div className="w-full h-full flex items-center justify-center animate-orbit-spin-reverse" style={{ width: '100%', height: '100%' }}>
                   <img src={profile.photo_url} alt="Profile small 2" className="w-full h-full object-cover scale-110" />
                 </div>
               </div>
             )}
             
             {/* Decorative dot */}
             <div className="absolute top-[15%] left-[10%] w-2 sm:w-3 h-2 sm:h-3 bg-primary rounded-full animate-orbit-spin-reverse" />
             <div className="absolute bottom-[-1%] left-[50%] w-2 sm:w-3 h-2 sm:h-3 bg-primary rotate-45 animate-orbit-spin-reverse" />
          </div>

          {/* Purple Circle */}
          <div className="absolute w-[260px] sm:w-[320px] lg:w-[380px] aspect-square rounded-full bg-accent-purple shadow-inner z-10" />

          {/* Pink off-center Circle */}
          <div className="absolute w-[200px] sm:w-[260px] lg:w-[290px] aspect-square rounded-full bg-[#f472b6]/80 dark:bg-[#4a2d40] z-20 translate-x-4 sm:translate-x-6 translate-y-3 sm:translate-y-4" />

          {/* Inner White/Surface Ring */}
          <div className="absolute w-[230px] sm:w-[290px] lg:w-[330px] aspect-square rounded-full border-[2px] sm:border-[4px] border-surface z-20 opacity-80" />

          {/* Concentric Arc Overlays */}
          <svg className="absolute w-[270px] sm:w-[350px] lg:w-[410px] aspect-square z-20 pointer-events-none opacity-50" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="48" fill="none" stroke="currentColor" strokeWidth="0.5" className="text-surface" strokeDasharray="60 40" strokeDashoffset="10"/>
            <circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" strokeWidth="0.2" className="text-surface" strokeDasharray="10 30" strokeDashoffset="40"/>
          </svg>
          </motion.div>

          {/* Main Photo */}
          <motion.div 
            style={{ scale: imageScale, opacity: imageOpacity, filter: imageBlur }}
            className="absolute w-[190px] sm:w-[240px] lg:w-[280px] aspect-square rounded-full overflow-hidden border-[6px] border-surface shadow-2xl z-30 flex items-center justify-center bg-surface-alt transition-transform duration-700 group-hover:scale-[1.03]"
          >
            {profile?.photo_url ? (
              <img src={profile.photo_url} alt={profile.name ?? 'Profile'} className="w-full h-full object-cover" />
            ) : (
              <span className="text-muted pb-10">No Photo</span>
            )}
          </motion.div>
          
        </motion.div>
      </motion.div>

      {/* Scroll indicator */}
      <motion.div
        style={{ opacity: indicatorOpacity }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2"
      >
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5 }}
          className="flex flex-col items-center gap-2"
        >
          <span className="font-mono text-xs text-muted">scroll</span>
          <div className="w-5 h-8 border-2 border-muted rounded-full flex justify-center pt-1">
            <motion.div
              animate={{ y: [0, 8, 0] }}
              transition={{ duration: 1.5, repeat: Infinity }}
              className="w-1.5 h-1.5 bg-accent rounded-full"
            />
          </div>
        </motion.div>
      </motion.div>
    </section>
  )
}

