'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import { createClient } from '@/lib/supabase'
import type { Experience } from '@/lib/types'
import FileUpload from '@/components/admin/FileUpload'
import { Plus, Pencil, Trash2, X } from 'lucide-react'

export default function ExperiencesPage() {
  const [experiences, setExperiences] = useState<Experience[]>([])
  const [loading, setLoading] = useState(true)
  
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  
  const [formData, setFormData] = useState({
    company_name: '',
    role: '',
    start_date: '',
    end_date: '', // store as empty string if null based on input type date
    description: '',
  })
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [currentImageUrl, setCurrentImageUrl] = useState<string | null>(null)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    const supabase = createClient()
    const { data } = await supabase.from('experiences').select('*').order('start_date', { ascending: false })
    setExperiences(data || [])
    setLoading(false)
  }

  const handleOpenModal = (exp?: Experience) => {
    if (exp) {
      setEditingId(exp.id)
      setFormData({
        company_name: exp.company_name || '',
        role: exp.role || '',
        start_date: exp.start_date || '',
        end_date: exp.end_date || '',
        description: exp.description || '',
      })
      setCurrentImageUrl(exp.image_url)
    } else {
      setEditingId(null)
      setFormData({
        company_name: '', role: '', start_date: '', end_date: '', description: ''
      })
      setCurrentImageUrl(null)
    }
    setImageFile(null)
    setIsModalOpen(true)
  }

  const handleSave = async () => {
    setSaving(true)
    const supabase = createClient()
    
    try {
      let finalImageUrl = currentImageUrl

      if (imageFile) {
        const ext = imageFile.name.split('.').pop()
        const path = `experiences/${Date.now()}.${ext}`

        const { error: upErr } = await supabase.storage.from('portfolio-images').upload(path, imageFile, { upsert: true })
        if (!upErr) {
          const { data } = supabase.storage.from('portfolio-images').getPublicUrl(path)
          finalImageUrl = data.publicUrl
        }
      }

      const id = editingId ?? crypto.randomUUID()
      
      const { error } = await supabase.from('experiences').upsert({
        id,
        ...formData,
        end_date: formData.end_date === '' ? null : formData.end_date, // Handle "Present"
        start_date: formData.start_date === '' ? null : formData.start_date,
        image_url: finalImageUrl
      })

      if (error) throw error

      await fetchData()
      setIsModalOpen(false)
    } catch (err) {
      console.error(err)
      alert('Failed to save experience.')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: string, role: string) => {
    if (!confirm(`Are you sure you want to delete "${role}" experience?`)) return
    const supabase = createClient()
    await supabase.from('experiences').delete().eq('id', id)
    await fetchData()
  }

  if (loading) return <div className="p-4 text-slate-500">Loading experiences...</div>

  return (
    <div>
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-heading font-black text-slate-800 mb-2">Experiences</h1>
          <p className="text-slate-500">Manage your work history and roles.</p>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="flex items-center gap-2 bg-accent text-white px-5 py-2.5 rounded-xl font-medium hover:bg-accent/90 transition-colors"
        >
          <Plus size={18} />
          Add Experience
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {experiences.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 text-sm">
                <tr>
                  <th className="py-4 px-6 font-medium w-16">No</th>
                  <th className="py-4 px-6 font-medium">Role & Company</th>
                  <th className="py-4 px-6 font-medium">Timeline</th>
                  <th className="py-4 px-6 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {experiences.map((exp, index) => (
                  <tr key={exp.id} className="hover:bg-slate-50/50">
                    <td className="py-4 px-6 text-slate-500 font-medium">
                      {index + 1}
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 relative rounded-full overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
                          {exp.image_url && <Image src={exp.image_url} alt="" fill className="object-cover" />}
                        </div>
                        <div>
                          <p className="font-semibold text-slate-800">{exp.role || 'Role'}</p>
                          <p className="text-sm text-slate-500">{exp.company_name}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6 text-sm text-slate-600">
                      {exp.start_date || '?'} – {exp.end_date || 'Present'}
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex justify-end gap-2">
                        <button onClick={() => handleOpenModal(exp)} className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                          <Pencil size={18} />
                        </button>
                        <button onClick={() => handleDelete(exp.id, exp.role || 'Untitled')} className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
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
          <div className="p-8 text-center text-slate-500">No experiences yet.</div>
        )}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white max-w-2xl w-full rounded-2xl shadow-xl border border-slate-200 my-8">
            <div className="flex items-center justify-between p-6 border-b border-slate-100">
              <h2 className="text-xl font-heading font-bold text-slate-800">
                {editingId ? 'Edit Experience' : 'Add Experience'}
              </h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X size={24} />
              </button>
            </div>
            
            <div className="p-6 space-y-5 max-h-[70vh] overflow-y-auto">
               <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Company Name</label>
                  <input
                    type="text"
                    value={formData.company_name}
                    onChange={e => setFormData({...formData, company_name: e.target.value})}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:border-accent outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Role</label>
                  <input
                    type="text"
                    value={formData.role}
                    onChange={e => setFormData({...formData, role: e.target.value})}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:border-accent outline-none"
                  />
                </div>
              </div>

               <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Start Date</label>
                  <input
                    type="date"
                    value={formData.start_date}
                    onChange={e => setFormData({...formData, start_date: e.target.value})}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:border-accent outline-none text-slate-600"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1 border-b border-transparent">End Date <span className="text-xs text-slate-400 font-normal ml-1">(Leave blank for Present)</span></label>
                  <input
                    type="date"
                    value={formData.end_date}
                    onChange={e => setFormData({...formData, end_date: e.target.value})}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:border-accent outline-none text-slate-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
                <textarea
                  value={formData.description}
                  onChange={e => setFormData({...formData, description: e.target.value})}
                  rows={4}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:border-accent outline-none resize-none"
                />
              </div>

              <FileUpload
                label="Company Logo"
                folder="experiences"
                currentUrl={currentImageUrl}
                onFileSelect={setImageFile}
              />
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
                {saving ? 'Saving...' : 'Save Experience'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
