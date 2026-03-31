import { createServerSupabase } from '@/lib/supabase'
import Hero from '@/components/Hero'
import About from '@/components/About'
import Skills from '@/components/Skills'
import Projects from '@/components/Projects'
import Experience from '@/components/Experience'
import Certificates from '@/components/Certificates'
import Contact from '@/components/Contact'
import Footer from '@/components/Footer'

export const revalidate = 0 // Disable cache for dynamic content

export default async function HomePage() {
  const supabase = await createServerSupabase()

  // Fetch all public data in parallel
  const [
    { data: profile },
    { data: skills },
    { data: projects },
    { data: experiences },
    { data: certificates },
    { data: education },
    { data: organizations },
  ] = await Promise.all([
    supabase.from('profiles').select('*').maybeSingle(),
    supabase.from('skills').select('*').order('category'),
    supabase
      .from('projects')
      .select('*, project_tech_stack(skill_id, skills(*))')
      .order('is_featured', { ascending: false }),
    supabase
      .from('experiences')
      .select('*')
      .order('start_date', { ascending: false }),
    supabase
      .from('certificates')
      .select('*')
      .order('date', { ascending: false }),
    supabase.from('education').select('*'),
    supabase.from('organizations').select('*'),
  ])

  return (
    <main className="min-h-screen">
      <Hero profile={profile} />
      <About
        profile={profile}
        education={education ?? []}
        organizations={organizations ?? []}
      />
      <Experience experiences={experiences ?? []} />
      <div id="projects-section">
        <Skills skills={skills ?? []} />
        <Projects projects={projects ?? []} />
        <Certificates certificates={certificates ?? []} />
      </div>
      <Contact />
      <Footer profile={profile} />
    </main>
  )
}
