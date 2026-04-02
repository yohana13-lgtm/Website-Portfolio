'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import { createClient } from '@/lib/supabase'
import type { Project, Skill } from '@/lib/types'
import FileUpload from '@/components/admin/FileUpload'
import { Plus, Pencil, Trash2, X } from 'lucide-react'

type ProjectWithTech = Project & {
  project_tech_stack?: { skills: Skill | null }[]
}

export default function ProjectsPage() {
  const [projects, setProjects] = useState<ProjectWithTech[]>([])
  const [allSkills, setAllSkills] = useState<Skill[]>([])
  const [loading, setLoading] = useState(true)
  
  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  
  // Form state
  const [formData, setFormData] = useState({
    name: '',
    short_description: '',
    long_description: '',
    github_url: '',
    live_url: '',
    is_featured: false,
  })
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [currentImageUrl, setCurrentImageUrl] = useState<string | null>(null)
  const [selectedTechIds, setSelectedTechIds] = useState<string[]>([])

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    const supabase = createClient()
    const [
      { data: projectsData },
      { data: skillsData }
    ] = await Promise.all([
      supabase.from('projects')
        .select('*, project_tech_stack(skills(*))')
        .order('is_featured', { ascending: false }),
      supabase.from('skills').select('*').order('name')
    ])
    
    setProjects((projectsData as ProjectWithTech[]) || [])
    setAllSkills(skillsData || [])
    setLoading(false)
  }

  const handleOpenModal = (project?: ProjectWithTech) => {
    if (project) {
      setEditingId(project.id)
      setFormData({
        name: project.name || '',
        short_description: project.short_description || '',
        long_description: project.long_description || '',
        github_url: project.github_url || '',
        live_url: project.live_url || '',
        is_featured: project.is_featured || false,
      })
      setCurrentImageUrl(project.image_url)
      
      const techIds = project.project_tech_stack
        ?.map(pts => pts.skills?.id)
        .filter(Boolean) as string[]
      setSelectedTechIds(techIds || [])
    } else {
      setEditingId(null)
      setFormData({
        name: '', short_description: '', long_description: '',
        github_url: '', live_url: '', is_featured: false
      })
      setCurrentImageUrl(null)
      setSelectedTechIds([])
    }
    setImageFile(null)
    setIsModalOpen(true)
  }

  const handleToggleTech = (skillId: string) => {
    setSelectedTechIds(prev => 
      prev.includes(skillId) 
        ? prev.filter(id => id !== skillId)
        : [...prev, skillId]
    )
  }

  const uploadImage = async (file: File): Promise<string | null> => {
    const supabase = createClient()
    const ext = file.name.split('.').pop()
    const path = `projects/${Date.now()}.${ext}`

    const { error } = await supabase.storage
      .from('portfolio-images')
      .upload(path, file, { upsert: true })

    if (error) return null

    const { data } = supabase.storage
      .from('portfolio-images')
      .getPublicUrl(path)

    return data.publicUrl
  }

  const handleSave = async () => {
    setSaving(true)
    const supabase = createClient()
    
    try {
      let finalImageUrl = currentImageUrl

      if (imageFile) {
        const url = await uploadImage(imageFile)
        if (url) finalImageUrl = url
      }

      const projId = editingId ?? crypto.randomUUID()
      
      // Upsert project
      const { error: projError } = await supabase.from('projects').upsert({
        id: projId,
        ...formData,
        image_url: finalImageUrl
      })

      if (projError) throw projError

      // Update tech stack (lazy clear and re-insert)
      if (editingId) {
        await supabase.from('project_tech_stack').delete().eq('project_id', projId)
      }
      
      if (selectedTechIds.length > 0) {
        const junctions = selectedTechIds.map(skillId => ({
          project_id: projId,
          skill_id: skillId
        }))
        await supabase.from('project_tech_stack').insert(junctions)
      }

      await fetchData()
      setIsModalOpen(false)
    } catch (err) {
      console.error(err)
      alert('Failed to save project.')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete "${name}"?`)) return
    
    const supabase = createClient()
    
    // RLS/FK CASCADE might handle this, but explicitly clearing guarantees no orphans
    await supabase.from('project_tech_stack').delete().eq('project_id', id)
    await supabase.from('projects').delete().eq('id', id)
    
    await fetchData()
  }

  if (loading) return <div className="p-4 text-slate-500">Loading projects...</div>

  return (
    <div>
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-heading font-black text-slate-800 mb-2">Projects</h1>
          <p className="text-slate-500">Manage your portfolio projects and case studies.</p>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="flex items-center gap-2 bg-accent text-white px-5 py-2.5 rounded-xl font-medium hover:bg-accent/90 transition-colors"
        >
          <Plus size={18} />
          Add Project
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {projects.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 text-sm">
                <tr>
                  <th className="py-4 px-6 font-medium w-16">No</th>
                  <th className="py-4 px-6 font-medium">Project</th>
                  <th className="py-4 px-6 font-medium">Links</th>
                  <th className="py-4 px-6 font-medium">Featured</th>
                  <th className="py-4 px-6 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {projects.map((proj, index) => (
                  <tr key={proj.id} className="hover:bg-slate-50/50">
                    <td className="py-4 px-6 text-slate-500 font-medium">{index + 1}</td>
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-4">
                        <div className="w-16 h-12 relative rounded-lg overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
                          {proj.image_url ? (
                            <Image src={proj.image_url} alt="" fill className="object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-slate-400 text-xs">No img</div>
                          )}
                        </div>
                        <div>
                          <p className="font-semibold text-slate-800">{proj.name || 'Untitled'}</p>
                          <p className="text-xs text-slate-500 line-clamp-1 max-w-[200px]">{proj.short_description}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex gap-2">
                        {proj.live_url && <a href={proj.live_url} target="_blank" rel="noreferrer" className="text-blue-500 text-xs hover:underline">Live</a>}
                        {proj.github_url && <a href={proj.github_url} target="_blank" rel="noreferrer" className="text-slate-600 text-xs hover:underline">GitHub</a>}
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      {proj.is_featured ? (
                        <span className="bg-green-100 text-green-700 text-xs px-2 py-1 rounded-md font-medium">Yes</span>
                      ) : (
                        <span className="text-slate-400 text-xs">No</span>
                      )}
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex justify-end gap-2">
                        <button onClick={() => handleOpenModal(proj)} className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                          <Pencil size={18} />
                        </button>
                        <button onClick={() => handleDelete(proj.id, proj.name || 'Untitled')} className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-8 text-center text-slate-500">No projects yet.</div>
        )}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white max-w-2xl w-full rounded-2xl shadow-xl border border-slate-200 my-8">
            <div className="flex items-center justify-between p-6 border-b border-slate-100">
              <h2 className="text-xl font-heading font-bold text-slate-800">
                {editingId ? 'Edit Project' : 'Add Project'}
              </h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X size={24} />
              </button>
            </div>
            
            <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Project Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={e => setFormData({...formData, name: e.target.value})}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:border-accent outline-none"
                />
              </div>

               <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Live URL</label>
                  <input
                    type="url"
                    value={formData.live_url}
                    onChange={e => setFormData({...formData, live_url: e.target.value})}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:border-accent outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">GitHub URL</label>
                  <input
                    type="url"
                    value={formData.github_url}
                    onChange={e => setFormData({...formData, github_url: e.target.value})}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:border-accent outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Short Description</label>
                <input
                  type="text"
                  value={formData.short_description}
                  onChange={e => setFormData({...formData, short_description: e.target.value})}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:border-accent outline-none"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Long Description</label>
                <textarea
                  value={formData.long_description}
                  onChange={e => setFormData({...formData, long_description: e.target.value})}
                  rows={4}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:border-accent outline-none resize-none"
                />
              </div>

              <div>
                <label className="flex items-center gap-3 cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={formData.is_featured}
                    onChange={e => setFormData({...formData, is_featured: e.target.checked})}
                    className="w-5 h-5 rounded border-slate-300 text-accent focus:ring-accent"
                  />
                  <span className="text-sm font-medium text-slate-700">Featured Project (Shows large in UI)</span>
                </label>
              </div>

              <FileUpload
                label="Project Thumbnail"
                folder="projects"
                currentUrl={currentImageUrl}
                onFileSelect={setImageFile}
              />

              {/* Tech Stack Selection */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Tech Stack</label>
                <div className="flex flex-wrap gap-2 p-4 bg-slate-50 rounded-xl border border-slate-200">
                  {allSkills.map(skill => {
                    const isSelected = selectedTechIds.includes(skill.id)
                    return (
                      <button
                        key={skill.id}
                        type="button"
                        onClick={() => handleToggleTech(skill.id)}
                        className={`px-3 py-1 text-sm rounded-full transition-colors border ${
                          isSelected 
                            ? 'bg-accent-purple/20 border-accent-purple text-accent-purple font-medium' 
                            : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                        }`}
                      >
                        {skill.name}
                      </button>
                    )
                  })}
                  {allSkills.length === 0 && <span className="text-xs text-slate-400">Add skills in the Skills tab first.</span>}
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-slate-100 flex justify-end gap-3 rounded-b-2xl bg-slate-50">
              <button 
                onClick={() => setIsModalOpen(false)}
                className="px-5 py-2.5 rounded-xl font-medium text-slate-600 hover:bg-slate-200 transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={handleSave}
                disabled={saving}
                className="px-5 py-2.5 rounded-xl font-medium bg-accent text-white hover:bg-accent/90 transition-colors disabled:opacity-50"
              >
                {saving ? 'Saving...' : 'Save Project'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
