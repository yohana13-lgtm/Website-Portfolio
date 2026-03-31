import { Github, Linkedin, Instagram, Mail } from 'lucide-react'
import type { Profile } from '@/lib/types'

export default function Footer({ profile }: { profile: Profile | null }) {
  const year = new Date().getFullYear()

  return (
    <footer className="py-10 px-4 border-t border-border">
      <div className="max-w-6xl mx-auto text-center">
        <p className="font-heading font-bold text-primary text-lg mb-1">
          Yohana<span className="text-accent">.dev</span>
        </p>
        <p className="font-body text-secondary text-sm mb-6">
          {profile?.role ?? 'Web Developer'}
        </p>
        
        {/* Social Links */}
        <div className="flex justify-center gap-4 mb-8">
          {profile?.email && (
            <a href={`mailto:${profile.email}`} className="text-muted hover:text-accent transition-colors" aria-label="Email">
              <Mail size={20} />
            </a>
          )}
          {profile?.github_url && (
            <a href={profile.github_url} target="_blank" rel="noreferrer" className="text-muted hover:text-accent transition-colors" aria-label="GitHub">
              <Github size={20} />
            </a>
          )}
          {profile?.linkedin_url && (
            <a href={profile.linkedin_url} target="_blank" rel="noreferrer" className="text-muted hover:text-accent transition-colors" aria-label="LinkedIn">
              <Linkedin size={20} />
            </a>
          )}
          {profile?.instagram_url && (
            <a href={profile.instagram_url} target="_blank" rel="noreferrer" className="text-muted hover:text-accent transition-colors" aria-label="Instagram">
              <Instagram size={20} />
            </a>
          )}
        </div>

        <p className="font-mono text-xs text-muted">
          © {year} All rights reserved.
        </p>
      </div>
    </footer>
  )
}

