'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import { createClient } from '@/lib/supabase'
import type { Skill } from '@/lib/types'
import FileUpload from '@/components/admin/FileUpload'
import { Plus, Pencil, Trash2, X } from 'lucide-react'

export default function SkillsPage() {
  const [skills, setSkills] = useState<Skill[]>([])
  const [loading, setLoading] = useState(true)
  
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  
  const [formData, setFormData] = useState({
    name: '',
    category: '',
  })
  
  // Icon handles either file upload OR direct URL since many icons are SVG URLs
  const [iconFile, setIconFile] = useState<File | null>(null)
  const [iconUrlInput, setIconUrlInput] = useState('')
  const [useUpload, setUseUpload] = useState(true)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    const supabase = createClient()
    const { data } = await supabase.from('skills').select('*').order('category').order('name')
    setSkills(data || [])
    setLoading(false)
  }

  const handleOpenModal = (skill?: Skill) => {
    if (skill) {
      setEditingId(skill.id)
      setFormData({
        name: skill.name || '',
        category: skill.category || '',
      })
      if (skill.icon_url?.startsWith('http')) {
        setIconUrlInput(skill.icon_url)
        // If it looks like a supabase storage url, maybe show the upload UI
        setUseUpload(skill.icon_url.includes('supabase.co'))
      } else {
        setIconUrlInput('')
        setUseUpload(true)
      }
    } else {
      setEditingId(null)
      setFormData({ name: '', category: '' })
      setIconUrlInput('')
      setUseUpload(true)
    }
    setIconFile(null)
    setIsModalOpen(true)
  }

  const handleSave = async () => {
    setSaving(true)
    const supabase = createClient()
    
    try {
      let finalIconUrl = iconUrlInput

      if (useUpload && iconFile) {
        const ext = iconFile.name.split('.').pop()
        const path = `projects/${Date.now()}.${ext}` // Or generic folder

        const { error: upErr } = await supabase.storage.from('portfolio-images').upload(path, iconFile, { upsert: true })
        if (!upErr) {
          const { data } = supabase.storage.from('portfolio-images').getPublicUrl(path)
          finalIconUrl = data.publicUrl
        }
      }

      const id = editingId ?? crypto.randomUUID()
      
      const { error } = await supabase.from('skills').upsert({
        id,
        ...formData,
        icon_url: finalIconUrl || null
      })

      if (error) throw error

      await fetchData()
      setIsModalOpen(false)
    } catch (err) {
      console.error(err)
      alert('Failed to save skill.')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete "${name}"?`)) return
    const supabase = createClient()
    
    // First remove from junction if present
    await supabase.from('project_tech_stack').delete().eq('skill_id', id)
    await supabase.from('skills').delete().eq('id', id)
    
    await fetchData()
  }

  if (loading) return <div className="p-4 text-slate-500">Loading skills...</div>

  // Group by category for nicer UI
  const grouped = skills.reduce((acc, s) => {
    const c = s.category || 'Uncategorized'
    if (!acc[c]) acc[c] = []
    acc[c].push(s)
    return acc
  }, {} as Record<string, Skill[]>)

  return (
    <div>
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-heading font-black text-slate-800 mb-2">Skills</h1>
          <p className="text-slate-500">Manage your technical skills and tools.</p>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="flex items-center gap-2 bg-accent text-white px-5 py-2.5 rounded-xl font-medium hover:bg-accent/90 transition-colors"
        >
          <Plus size={18} />
          Add Skill
        </button>
      </div>

      <div className="space-y-8">
        {Object.entries(grouped).map(([cat, catSkills]) => (
          <div key={cat} className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden p-6">
            <h3 className="font-heading font-bold text-lg text-slate-800 mb-4 pb-2 border-b border-slate-100">{cat}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {catSkills.map(skill => (
                <div key={skill.id} className="flex items-center justify-between p-3 border border-slate-100 bg-slate-50 rounded-xl hover:border-slate-300 transition-colors">
                  <div className="flex items-center gap-3">
                    {skill.icon_url ? (
                      <div className="w-8 h-8 relative flex-shrink-0 bg-white rounded-md p-1 border border-slate-200">
                        <Image src={skill.icon_url} alt="" fill className="object-contain p-1" />
                      </div>
                    ) : (
                      <div className="w-8 h-8 flex-shrink-0 bg-slate-200 rounded-md" />
                    )}
                    <span className="font-medium text-slate-700 font-body text-sm truncate">{skill.name}</span>
                  </div>
                  <div className="flex gap-1 shrink-0">
                    <button onClick={() => handleOpenModal(skill)} className="p-1.5 text-slate-400 hover:text-blue-600 rounded transition-colors"><Pencil size={14}/></button>
                    <button onClick={() => handleDelete(skill.id, skill.name!)} className="p-1.5 text-slate-400 hover:text-red-600 rounded transition-colors"><Trash2 size={14}/></button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
        {skills.length === 0 && <div className="text-slate-500 text-center py-10">No skills added yet.</div>}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white max-w-md w-full rounded-2xl shadow-xl border border-slate-200">
            <div className="flex items-center justify-between p-6 border-b border-slate-100">
              <h2 className="text-xl font-heading font-bold text-slate-800">
                {editingId ? 'Edit Skill' : 'Add Skill'}
              </h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X size={24} />
              </button>
            </div>
            
            <div className="p-6 space-y-5">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={e => setFormData({...formData, name: e.target.value})}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:border-accent outline-none"
                  placeholder="e.g. React"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Category</label>
                <input
                  type="text"
                  value={formData.category}
                  onChange={e => setFormData({...formData, category: e.target.value})}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:border-accent outline-none"
                  placeholder="e.g. Frontend"
                />
              </div>

              <div className="pt-2">
                <div className="flex bg-slate-100 p-1 rounded-lg mb-4 cursor-pointer">
                  <div 
                    onClick={() => setUseUpload(true)}
                    className={`flex-1 text-center py-1.5 text-sm font-medium rounded-md transition-colors ${useUpload ? 'bg-white shadow-sm text-slate-800' : 'text-slate-500 hover:text-slate-700'}`}
                  >
                    Upload Icon
                  </div>
                  <div 
                    onClick={() => setUseUpload(false)}
                    className={`flex-1 text-center py-1.5 text-sm font-medium rounded-md transition-colors ${!useUpload ? 'bg-white shadow-sm text-slate-800' : 'text-slate-500 hover:text-slate-700'}`}
                  >
                    Icon URL
                  </div>
                </div>

                {useUpload ? (
                  <FileUpload
                    label="Skill Icon"
                    folder="projects" // Reuse folder since icons are small
                    currentUrl={useUpload ? iconUrlInput : null}
                    onFileSelect={setIconFile}
                  />
                ) : (
                  <div>
                    <input
                      type="url"
                      value={iconUrlInput}
                      onChange={e => setIconUrlInput(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:border-accent outline-none text-sm"
                      placeholder="https://example.com/icon.svg"
                    />
                  </div>
                )}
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
                {saving ? 'Saving...' : 'Save Skill'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
