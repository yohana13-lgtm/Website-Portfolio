'use client'

import { useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Image from 'next/image'
import { X, Code2, Cpu, Globe2, Sparkles, Github } from 'lucide-react'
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
          className="relative bg-surface rounded-[2rem] shadow-2xl w-full max-w-6xl max-h-[90vh] overflow-hidden flex flex-col border border-border"
          onClick={(e) => e.stopPropagation()}
        >

          {/* ── Header ── */}
          <div className="bg-[#1a1625] px-6 py-5 sm:px-8 border-b border-border flex items-center justify-between gap-4 relative shrink-0">
            <div className="flex items-center gap-4 pr-12">
              <div className="hidden sm:flex w-12 h-12 rounded-xl bg-white/10 border border-white/20 items-center justify-center shrink-0">
                <Globe2 size={22} className="text-accent" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-0.5">
                  <h2 className="font-heading font-black text-xl sm:text-2xl text-white uppercase tracking-tight leading-none">
                    {project.name ?? 'Untitled'}
                  </h2>
                  <span className="bg-[#22c55e]/20 text-[#22c55e] border border-[#22c55e]/30 text-[9px] font-bold px-2 py-0.5 rounded-sm uppercase tracking-widest">
                    Active
                  </span>
                </div>
                {project.short_description && (
                  <p className="font-body text-white/60 text-xs mt-0.5">
                    {project.short_description}
                  </p>
                )}
              </div>
            </div>
            <button
              onClick={onClose}
              className="absolute top-5 right-5 p-2 rounded-full bg-white/10 border border-white/20 text-white hover:bg-accent hover:border-accent transition-all"
              aria-label="Close modal"
            >
              <X size={18} />
            </button>
          </div>

          {/* ── Body ── */}
          <div className="flex-1 overflow-y-auto bg-surface-alt p-4 sm:p-5">
            {/*
              3-column layout (desktop):
              [Project Details 32%] | [Preview + Buttons 54%] | [Tech Stack 14%]

              Tech stack kolom sangat sempit — hanya tampilkan icon + nama singkat
              Mobile: stacked — Preview → Details → Tech Stack
            */}
            <div className="flex flex-col lg:grid lg:grid-cols-[minmax(0,32%)_minmax(0,54%)_minmax(0,14%)] gap-4 h-full">

              {/* ── Kolom 1 (Kiri): Project Details ── */}
              <div className="bg-surface rounded-2xl border border-border p-5 flex flex-col gap-3 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-1 h-full bg-accent" />

                <div className="flex items-center gap-2 pb-2 border-b border-border shrink-0">
                  <div className="w-6 h-6 rounded-md bg-accent/10 flex items-center justify-center shrink-0">
                    <Code2 size={13} className="text-accent" />
                  </div>
                  <h4 className="font-heading font-bold text-primary text-[10px] uppercase tracking-widest">
                    Project Details
                  </h4>
                </div>

                {project.long_description ? (
                  <div className="font-body text-secondary text-sm leading-relaxed whitespace-pre-wrap flex-1 overflow-y-auto pr-1">
                    {project.long_description}
                  </div>
                ) : (
                  <p className="text-secondary text-sm italic">No project details provided.</p>
                )}
              </div>

              {/* ── Kolom 2 (Tengah): System Preview + Buttons ── */}
              <div className="flex flex-col gap-3">
                <div className="bg-surface rounded-2xl border border-border overflow-hidden flex flex-col flex-1">
                  <div className="flex items-center justify-between px-4 py-2.5 border-b border-border bg-surface-alt/60 shrink-0">
                    <span className="font-heading font-bold text-primary text-[10px] uppercase tracking-widest">
                      System Preview
                    </span>
                    <div className="flex gap-1.5">
                      <div className="w-2 h-2 rounded-full bg-red-400" />
                      <div className="w-2 h-2 rounded-full bg-yellow-400" />
                      <div className="w-2 h-2 rounded-full bg-green-400" />
                    </div>
                  </div>
                  <div className="relative w-full flex-1 min-h-[280px] bg-border/20">
                    {project.image_url ? (
                      <Image
                        src={project.image_url}
                        alt={project.name ?? 'Project preview'}
                        fill
                        className="object-cover object-top"
                      />
                    ) : (
                      <div className="flex flex-col items-center justify-center h-full text-secondary opacity-40 gap-2">
                        <Globe2 size={36} />
                        <span className="font-mono text-xs uppercase">No Preview</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex flex-col gap-2 shrink-0">
                  {project.github_url && (
                    <a
                      href={project.github_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full flex items-center justify-center gap-2.5 bg-[#111111] text-white font-heading font-black uppercase tracking-widest px-5 py-3 rounded-xl text-xs hover:scale-[1.02] active:scale-95 transition-all"
                    >
                      <Github size={15} />
                      View Code
                    </a>
                  )}
                  {project.live_url && (
                    <a
                      href={project.live_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full flex items-center justify-center gap-2.5 bg-accent text-white font-heading font-black uppercase tracking-widest px-5 py-3 rounded-xl text-xs hover:scale-[1.02] active:scale-95 transition-all hover:shadow-lg hover:shadow-accent/30"
                    >
                      <Sparkles size={15} />
                      Live System
                    </a>
                  )}
                </div>
              </div>

              {/* ── Kolom 3 (Kanan): Tech Stack — compact, icon-centered ── */}
              <div className="bg-surface rounded-2xl border border-border p-3 flex flex-col gap-2">
                {/* Header: hanya icon, label disembunyikan agar muat */}
                <div className="flex items-center justify-center gap-1.5 pb-2 border-b border-border shrink-0">
                  <Cpu size={13} className="text-accent-purple" />
                  <h4 className="font-heading font-bold text-primary text-[9px] uppercase tracking-widest">
                    Stack
                  </h4>
                </div>

                {project.project_tech_stack && project.project_tech_stack.length > 0 ? (
                  <div className="flex flex-col gap-1.5 overflow-y-auto">
                    {project.project_tech_stack.map((ts, idx) => (
                      <div
                        key={idx}
                        className="flex flex-col items-center gap-1 bg-surface-alt border border-border rounded-xl p-2 hover:border-accent-purple transition-colors shrink-0 group"
                        title={ts.skills?.name ?? ''}
                      >
                        {ts.skills?.icon_url ? (
                          <div className="w-6 h-6 relative shrink-0">
                            <Image
                              src={ts.skills.icon_url}
                              alt={ts.skills?.name ?? ''}
                              fill
                              className="object-contain"
                            />
                          </div>
                        ) : (
                          <div className="w-6 h-6 rounded-md bg-surface border border-border flex items-center justify-center text-[9px] uppercase font-bold text-muted shrink-0">
                            {(ts.skills?.name ?? '?').charAt(0)}
                          </div>
                        )}
                        {/* Nama dipotong agar muat di kolom sempit */}
                        <span className="font-body text-[9px] font-semibold text-secondary text-center leading-tight w-full truncate">
                          {ts.skills?.name ?? 'Tech'}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-secondary text-[10px] italic text-center">—</p>
                )}
              </div>

            </div>
          </div>

        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}