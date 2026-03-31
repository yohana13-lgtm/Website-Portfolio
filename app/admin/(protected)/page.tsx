import { createServerSupabase } from '@/lib/supabase'
import Link from 'next/link'
import { 
  User, 
  Briefcase, 
  Code2, 
  Building2, 
  Award, 
  MessageSquare,
  GraduationCap,
  Users
} from 'lucide-react'

export const revalidate = 0

// Map card to its link and icon
const dashboardCards = [
  { title: 'Profile Info', href: '/admin/profile', icon: User, color: 'text-pink-500', bg: 'bg-pink-50' },
  { title: 'Projects', href: '/admin/projects', icon: Briefcase, color: 'text-purple-500', bg: 'bg-purple-50' },
  { title: 'Skills', href: '/admin/skills', icon: Code2, color: 'text-blue-500', bg: 'bg-blue-50' },
  { title: 'Experiences', href: '/admin/experiences', icon: Building2, color: 'text-orange-500', bg: 'bg-orange-50' },
  { title: 'Education', href: '/admin/education', icon: GraduationCap, color: 'text-yellow-500', bg: 'bg-yellow-50' },
  { title: 'Organizations', href: '/admin/organizations', icon: Users, color: 'text-indigo-500', bg: 'bg-indigo-50' },
  { title: 'Certificates', href: '/admin/certificates', icon: Award, color: 'text-green-500', bg: 'bg-green-50' },
  { title: 'Messages', href: '/admin/messages', icon: MessageSquare, color: 'text-teal-500', bg: 'bg-teal-50' },
]

export default async function AdminDashboard() {
  const supabase = await createServerSupabase()
  
  // Fetch counts
  const [
    { count: projectsCount },
    { count: skillsCount },
    { count: expCount },
    { count: eduCount },
    { count: orgCount },
    { count: certCount },
    { count: msgCount }
  ] = await Promise.all([
    supabase.from('projects').select('*', { count: 'exact', head: true }),
    supabase.from('skills').select('*', { count: 'exact', head: true }),
    supabase.from('experiences').select('*', { count: 'exact', head: true }),
    supabase.from('education').select('*', { count: 'exact', head: true }),
    supabase.from('organizations').select('*', { count: 'exact', head: true }),
    supabase.from('certificates').select('*', { count: 'exact', head: true }),
    supabase.from('contacts').select('*', { count: 'exact', head: true }),
  ])

  const counts: Record<string, number | null> = {
    'Projects': projectsCount,
    'Skills': skillsCount,
    'Experiences': expCount,
    'Education': eduCount,
    'Organizations': orgCount,
    'Certificates': certCount,
    'Messages': msgCount,
  }

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-heading font-black text-slate-800 mb-2">Dashboard</h1>
        <p className="text-slate-500">Welcome to your portfolio admin panel. Manage your content here.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {dashboardCards.map((card) => {
          const count = counts[card.title]
          
          return (
            <Link key={card.title} href={card.href} className="block group">
              <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm hover:shadow-md hover:border-accent/40 transition-all h-full">
                <div className="flex items-start justify-between mb-4">
                  <div className={`p-3 rounded-xl ${card.bg}`}>
                    <card.icon size={24} className={card.color} />
                  </div>
                  {count !== undefined && card.title !== 'Profile Info' && (
                    <span className="bg-slate-100 text-slate-600 text-xs font-bold px-3 py-1 rounded-full">
                      {count} items
                    </span>
                  )}
                </div>
                <h3 className="font-heading font-bold text-lg text-slate-800 group-hover:text-accent transition-colors">
                  {card.title}
                </h3>
                <p className="text-sm text-slate-500 mt-1">
                  Manage your {card.title.toLowerCase()}
                </p>
              </div>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
