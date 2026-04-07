'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase'
import type { Education } from '@/lib/types'
import { Plus, Pencil, Trash2, X } from 'lucide-react'

export default function EducationPage() {
  const [educationList, setEducationList] = useState<Education[]>([])
  const [loading, setLoading] = useState(true)
  
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  
  const [formData, setFormData] = useState({
    university_name: '',
    program_studi: '',
    gpa: '',
    start_year: '',
    end_year: '',
  })

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    const supabase = createClient()
    const { data } = await supabase.from('education').select('*').order('start_year', { ascending: false })
    setEducationList(data || [])
    setLoading(false)
  }

  const handleOpenModal = (edu?: Education) => {
    if (edu) {
      setEditingId(edu.id)
      setFormData({
        university_name: edu.university_name || '',
        program_studi: edu.program_studi || '',
        gpa: edu.gpa?.toString() || '',
        start_year: edu.start_year?.toString() || '',
        end_year: edu.end_year?.toString() || '',
      })
    } else {
      setEditingId(null)
      setFormData({
        university_name: '', program_studi: '', gpa: '', start_year: '', end_year: ''
      })
    }
    setIsModalOpen(true)
  }

  const handleSave = async () => {
    setSaving(true)
    const supabase = createClient()
    
    try {
      const id = editingId ?? crypto.randomUUID()
      
      const { error } = await supabase.from('education').upsert({
        id,
        university_name: formData.university_name,
        program_studi: formData.program_studi || null,
        gpa: formData.gpa === '' ? null : parseFloat(formData.gpa),
        start_year: formData.start_year === '' ? null : parseInt(formData.start_year),
        end_year: formData.end_year === '' ? null : parseInt(formData.end_year),
      })

      if (error) throw error

      await fetchData()
      setIsModalOpen(false)
    } catch (err) {
      console.error(err)
      alert('Failed to save education.')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete "${name}"?`)) return
    const supabase = createClient()
    await supabase.from('education').delete().eq('id', id)
    await fetchData()
  }

  if (loading) return <div className="p-4 text-slate-500">Loading education...</div>

  return (
    <div>
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-heading font-black text-slate-800 mb-2">Education</h1>
          <p className="text-slate-500">Manage your educational background.</p>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="flex items-center gap-2 bg-accent text-white px-5 py-2.5 rounded-xl font-medium hover:bg-accent/90 transition-colors"
        >
          <Plus size={18} />
          Add Education
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {educationList.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 text-sm">
                <tr>
                  <th className="py-4 px-6 font-medium w-16">No</th>
                  <th className="py-4 px-6 font-medium">University</th>
                  <th className="py-4 px-6 font-medium">Program Studi</th>
                  <th className="py-4 px-6 font-medium">GPA</th>
                  <th className="py-4 px-6 font-medium">Years</th>
                  <th className="py-4 px-6 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {educationList.map((edu, index) => (
                  <tr key={edu.id} className="hover:bg-slate-50/50">
                    <td className="py-4 px-6 text-slate-500 font-medium">{index + 1}</td>
                    <td className="py-4 px-6 font-semibold text-slate-800">{edu.university_name || 'University'}</td>
                    <td className="py-4 px-6 text-sm text-slate-600">{edu.program_studi || '-'}</td>
                    <td className="py-4 px-6 text-sm text-slate-600">{edu.gpa || '-'}</td>
                    <td className="py-4 px-6 text-sm text-slate-600">
                      {edu.start_year || '?'} – {edu.end_year || 'Present'}
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex justify-end gap-2">
                        <button onClick={() => handleOpenModal(edu)} className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                          <Pencil size={18} />
                        </button>
                        <button onClick={() => handleDelete(edu.id, edu.university_name || 'Untitled')} className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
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
          <div className="p-8 text-center text-slate-500">No education data yet.</div>
        )}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white max-w-lg w-full rounded-2xl shadow-xl border border-slate-200 my-8">
            <div className="flex items-center justify-between p-6 border-b border-slate-100">
              <h2 className="text-xl font-heading font-bold text-slate-800">
                {editingId ? 'Edit Education' : 'Add Education'}
              </h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X size={24} />
              </button>
            </div>
            
            <div className="p-6 space-y-5 max-h-[70vh] overflow-y-auto">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">University Name</label>
                <input
                  type="text"
                  value={formData.university_name}
                  onChange={e => setFormData({...formData, university_name: e.target.value})}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:border-accent outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Program Studi</label>
                <input
                  type="text"
                  value={formData.program_studi}
                  onChange={e => setFormData({...formData, program_studi: e.target.value})}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:border-accent outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">GPA</label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.gpa}
                  onChange={e => setFormData({...formData, gpa: e.target.value})}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:border-accent outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Start Year</label>
                  <input
                    type="number"
                    value={formData.start_year}
                    onChange={e => setFormData({...formData, start_year: e.target.value})}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:border-accent outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">End Year</label>
                  <input
                    type="number"
                    value={formData.end_year}
                    onChange={e => setFormData({...formData, end_year: e.target.value})}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:border-accent outline-none"
                  />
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
                {saving ? 'Saving...' : 'Save Education'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
