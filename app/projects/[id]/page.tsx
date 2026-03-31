import { notFound } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { createServerSupabase } from '@/lib/supabase'
import type { Project } from '@/lib/types'
import Footer from '@/components/Footer'

export const revalidate = 0

// Fix for dynamic route param warning in Next.js 15
export default async function ProjectDetail({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  const id = resolvedParams.id;
  const supabase = await createServerSupabase()
  
  // We need to fetch both project and profile data, profile is needed for the footer
  const [
    { data: project },
    { data: profile }
  ] = await Promise.all([
    supabase
      .from('projects')
      .select('*, project_tech_stack(skills(*))')
      .eq('id', id)
      .single(),
    supabase
      .from('profiles')
      .select('*')
      .maybeSingle()
  ])
  
  if (!project) notFound()

  return (
    <main className="min-h-screen pt-24">
      <div className="max-w-4xl mx-auto px-4 py-10">
        <Link
          href="/#projects"
          className="inline-flex items-center gap-2 text-muted hover:text-accent font-body text-sm font-semibold transition-colors mb-8"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
          Back to Projects
        </Link>

        {/* Hero Image */}
        {project.image_url && (
          <div className="relative w-full aspect-video rounded-2xl overflow-hidden mb-10 border border-border">
            <Image
              src={project.image_url}
              alt={project.name ?? 'Project Image'}
              fill
              className="object-cover"
              priority
            />
          </div>
        )}

        <div className="bg-surface rounded-3xl p-8 sm:p-10 border border-border shadow-sm">
          <h1 className="font-heading font-black text-primary text-3xl sm:text-4xl lg:text-5xl mb-4">
            {project.name ?? 'Untitled Project'}
          </h1>

          {/* Tech Stack */}
          {project.project_tech_stack && project.project_tech_stack.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-8 border-b border-border pb-8">
              {project.project_tech_stack.map((ts: { skills: { name?: string; icon_url?: string } | null }, idx: number) => (
                <span
                  key={idx}
                  className="bg-accent-purple/10 text-accent-purple text-sm font-medium px-4 py-1.5 rounded-full flex items-center gap-2"
                >
                  {ts.skills?.icon_url && (
                    <Image
                      src={ts.skills.icon_url}
                      alt={ts.skills?.name ?? ''}
                      width={16}
                      height={16}
                      className="w-4 h-4 object-contain"
                    />
                  )}
                  {ts.skills?.name ?? 'Tech'}
                </span>
              ))}
            </div>
          )}

          {/* Links */}
          <div className="flex flex-wrap gap-4 mb-10">
            {project.live_url && (
              <a
                href={project.live_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-accent text-white font-body font-semibold px-6 py-3 rounded-full hover:bg-accent/90 transition-colors"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6M15 3h6v6M10 14L21 3" />
                </svg>
                Live Demo
              </a>
            )}
            {project.github_url && (
              <a
                href={project.github_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-primary text-white font-body font-semibold px-6 py-3 rounded-full hover:bg-primary/90 transition-colors"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
                </svg>
                View Code
              </a>
            )}
          </div>

          {/* Content */}
          <div className="prose prose-pink max-w-none font-body text-secondary leading-relaxed whitespace-pre-wrap">
            {project.long_description || project.short_description || 'No detailed description provided.'}
          </div>
        </div>
      </div>
      <Footer profile={profile} />
    </main>
  )
}
