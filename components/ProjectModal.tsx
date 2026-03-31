'use client'

import { useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Image from 'next/image'
import { X, ExternalLink, Github, Code2, Cpu, Globe2, Sparkles, Box } from 'lucide-react'
import type { Project } from '@/lib/types'

interface ProjectModalProps {
  project: Project | null
  onClose: () => void
}

export default function ProjectModal({ project, onClose }: ProjectModalProps) {
  const handleEsc = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    },
    [onClose]
  )

  useEffect(() => {
    if (project) {
      document.addEventListener('keydown', handleEsc)
      document.body.style.overflow = 'hidden'
    }
    return () => {
      document.removeEventListener('keydown', handleEsc)
      document.body.style.overflow = ''
    }
  }, [project, handleEsc])

  if (!project) return null

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.25 }}
        className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 lg:p-10"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
          className="relative bg-surface rounded-[2rem] shadow-2xl w-full max-w-7xl max-h-[90vh] overflow-hidden flex flex-col border border-border"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Top Header Section */}
          <div className="bg-[#1a1625] dark:bg-[#111111] px-6 py-6 sm:px-10 border-b border-border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 relative">
            <button
              onClick={onClose}
              className="absolute top-6 right-6 z-10 p-2 rounded-full bg-surface-alt/30 border border-border text-white hover:bg-accent hover:border-accent hover:text-white transition-all shadow-sm"
              aria-label="Close modal"
            >
              <X size={20} />
            </button>
            
            <div className="flex items-center gap-5 pr-14">
              <div className="hidden sm:flex w-16 h-16 rounded-2xl bg-surface border-2 border-accent/30 items-center justify-center shrink-0">
                <Globe2 size={28} className="text-accent" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-3 mb-1.5">
                  <h2 className="font-heading font-black text-2xl sm:text-3xl text-white uppercase tracking-tight">
                    {project.name ?? 'Untitled'}
                  </h2>
                  <span className="bg-[#22c55e]/20 text-[#22c55e] border border-[#22c55e]/30 text-[10px] font-bold px-2 py-0.5 rounded-sm uppercase tracking-widest hidden sm:inline-block">
                    Active
                  </span>
                </div>
                {project.short_description && (
                  <p className="font-body text-white/70 text-sm font-medium">
                    {project.short_description}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Main Content Area - 3 Column Grid */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 bg-surface-alt">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 h-full">
              
              {/* Left Column: Details */}
              <div className="col-span-1 lg:col-span-3 flex flex-col gap-5">
                {project.long_description ? (
                  <div className="bg-surface rounded-2xl p-6 shadow-sm border border-border relative overflow-hidden group">
                    <div className="absolute top-0 left-0 w-1 h-full bg-accent" />
                    <div className="flex items-center gap-2 mb-4">
                      <div className="w-8 h-8 rounded-lg bg-accent/10 flex items-center justify-center text-accent">
                        <Code2 size={16} />
                      </div>
                      <h4 className="font-heading font-bold text-primary text-sm uppercase tracking-widest">
                        Project Details
                      </h4>
                    </div>
                    <div className="font-body text-secondary text-sm leading-relaxed whitespace-pre-wrap">
                      {project.long_description}
                    </div>
                  </div>
                ) : (
                  <div className="bg-surface rounded-2xl p-6 shadow-sm border border-border relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-1 h-full bg-muted" />
                    <div className="flex items-center gap-2 mb-4">
                      <div className="w-8 h-8 rounded-lg bg-muted/10 flex items-center justify-center text-muted">
                        <Box size={16} />
                      </div>
                      <h4 className="font-heading font-bold text-primary text-sm uppercase tracking-widest">
                        No additional details
                      </h4>
                    </div>
                  </div>
                )}
              </div>

              {/* Center Column: Image */}
              <div className="col-span-1 lg:col-span-6 flex flex-col">
                <div className="bg-surface rounded-2xl shadow-sm border border-border overflow-hidden h-full min-h-[300px] flex flex-col">
                  <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-surface-alt/50">
                     <h4 className="font-heading font-bold text-primary text-xs uppercase tracking-widest">
                       System Preview
                     </h4>
                     <div className="flex gap-1.5">
                       <div className="w-2.5 h-2.5 rounded-full bg-red-400" />
                       <div className="w-2.5 h-2.5 rounded-full bg-yellow-400" />
                       <div className="w-2.5 h-2.5 rounded-full bg-green-400" />
                     </div>
                  </div>
                  <div className="flex-1 relative bg-border/20 p-4 shrink-0 flex items-center justify-center group pointer-events-none">
                    {project.image_url ? (
                      <div className="relative w-full h-full min-h-[400px]">
                        <Image
                          src={project.image_url}
                          alt={project.name ?? 'Project Image'}
                          fill
                          className="object-contain drop-shadow-xl"
                        />
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center text-secondary opacity-50 h-full min-h-[400px]">
                        <Globe2 size={48} className="mb-4" />
                        <span className="font-mono text-sm uppercase">Image Unavailable</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Right Column: Tech Stack & Links */}
              <div className="col-span-1 lg:col-span-3 flex flex-col gap-5">
                {/* Tech Stack Block */}
                <div className="bg-surface rounded-2xl p-6 shadow-sm border border-border">
                  <div className="flex items-center gap-2 mb-6">
                     <span className="font-heading font-black text-primary text-base uppercase tracking-widest flex items-center gap-2 border-b-2 border-accent-purple pb-1 inline-flex">
                        <Cpu size={18} className="text-accent-purple" />
                        Tech Stack
                     </span>
                  </div>
                  
                  {project.project_tech_stack && project.project_tech_stack.length > 0 ? (
                    <div className="flex flex-col gap-2.5">
                      {project.project_tech_stack.map((ts, idx) => (
                        <div
                          key={idx}
                          className="bg-surface-alt border border-border text-primary text-xs font-semibold px-3 py-2.5 rounded-xl flex items-center gap-3 hover:border-accent-purple transition-colors"
                        >
                          {ts.skills?.icon_url ? (
                            <div className="bg-surface p-1 rounded-md shadow-sm border border-border">
                              <Image
                                src={ts.skills.icon_url}
                                alt={ts.skills?.name ?? ''}
                                width={18}
                                height={18}
                                className="w-4.5 h-4.5 object-contain"
                              />
                            </div>
                          ) : (
                            <div className="w-6 h-6 bg-surface rounded-md shadow-sm border border-border flex items-center justify-center text-[10px] uppercase">
                              {(ts.skills?.name ?? '?').charAt(0)}
                            </div>
                          )}
                          <span className="font-body">{ts.skills?.name ?? 'Tech'}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-secondary text-xs italic">No tech stack specified.</p>
                  )}
                </div>

                {/* Actions Block */}
                <div className="flex flex-col gap-3 mt-auto">
                  {project.github_url && (
                    <a
                      href={project.github_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full flex items-center justify-center gap-3 bg-[#111111] dark:bg-white text-white dark:text-black font-heading font-black uppercase tracking-widest px-6 py-4 rounded-2xl text-sm hover:scale-[1.02] active:scale-95 transition-all shadow-md group"
                    >
                      <Github size={18} />
                      View Code
                    </a>
                  )}
                  {project.live_url && (
                    <a
                      href={project.live_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full flex items-center justify-center gap-3 bg-accent text-white font-heading font-black uppercase tracking-widest px-6 py-4 rounded-2xl text-sm hover:scale-[1.02] active:scale-95 transition-all shadow-md hover:shadow-accent/40 group"
                    >
                      <Sparkles size={18} />
                      Live System
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}
