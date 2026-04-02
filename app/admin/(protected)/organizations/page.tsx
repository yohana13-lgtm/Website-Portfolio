'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase'
import type { Organization } from '@/lib/types'
import { Plus, Pencil, Trash2, X } from 'lucide-react'

export default function OrganizationsPage() {
  const [organizations, setOrganizations] = useState<Organization[]>([])
  const [loading, setLoading] = useState(true)
  
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  
  const [formData, setFormData] = useState({
    name: '',
    role: '',
    start_date: '',
    end_date: '',
  })

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    const supabase = createClient()
    const { data } = await supabase.from('organizations').select('*').order('start_date', { ascending: false })
    setOrganizations(data || [])
    setLoading(false)
  }

  const handleOpenModal = (org?: Organization) => {
    if (org) {
      setEditingId(org.id)
      setFormData({
        name: org.name || '',
        role: org.role || '',
        start_date: org.start_date || '',
        end_date: org.end_date || '',
      })
    } else {
      setEditingId(null)
      setFormData({
        name: '', role: '', start_date: '', end_date: ''
      })
    }
    setIsModalOpen(true)
  }

  const handleSave = async () => {
    setSaving(true)
    const supabase = createClient()
    
    try {
      const id = editingId ?? crypto.randomUUID()
      
      const { error } = await supabase.from('organizations').upsert({
        id,
        ...formData,
        start_date: formData.start_date === '' ? null : formData.start_date,
        end_date: formData.end_date === '' ? null : formData.end_date,
      })

      if (error) throw error

      await fetchData()
      setIsModalOpen(false)
    } catch (err) {
      console.error(err)
      alert('Failed to save organization.')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete "${name}"?`)) return
    const supabase = createClient()
    await supabase.from('organizations').delete().eq('id', id)
    await fetchData()
  }

  if (loading) return <div className="p-4 text-slate-500">Loading organizations...</div>

  return (
    <div>
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-heading font-black text-slate-800 mb-2">Organizations</h1>
          <p className="text-slate-500">Manage your organization experiences.</p>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="flex items-center gap-2 bg-accent text-white px-5 py-2.5 rounded-xl font-medium hover:bg-accent/90 transition-colors"
        >
          <Plus size={18} />
          Add Organization
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {organizations.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 text-sm">
                <tr>
                  <th className="py-4 px-6 font-medium w-16">No</th>
                  <th className="py-4 px-6 font-medium">Organization & Role</th>
                  <th className="py-4 px-6 font-medium">Timeline</th>
                  <th className="py-4 px-6 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {organizations.map((org, index) => (
                  <tr key={org.id} className="hover:bg-slate-50/50">
                    <td className="py-4 px-6 text-slate-500 font-medium">{index + 1}</td>
                    <td className="py-4 px-6">
                      <p className="font-semibold text-slate-800">{org.name || 'Organization'}</p>
                      <p className="text-sm text-slate-500">{org.role || 'Role'}</p>
                    </td>
                    <td className="py-4 px-6 text-sm text-slate-600">
                      {org.start_date || '?'} – {org.end_date || 'Present'}
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex justify-end gap-2">
                        <button onClick={() => handleOpenModal(org)} className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                          <Pencil size={18} />
                        </button>
                        <button onClick={() => handleDelete(org.id, org.name || 'Untitled')} className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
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
          <div className="p-8 text-center text-slate-500">No organizations yet.</div>
        )}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white max-w-lg w-full rounded-2xl shadow-xl border border-slate-200 my-8">
            <div className="flex items-center justify-between p-6 border-b border-slate-100">
              <h2 className="text-xl font-heading font-bold text-slate-800">
                {editingId ? 'Edit Organization' : 'Add Organization'}
              </h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X size={24} />
              </button>
            </div>
            
            <div className="p-6 space-y-5 max-h-[70vh] overflow-y-auto">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Organization Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={e => setFormData({...formData, name: e.target.value})}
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
                  <label className="block text-sm font-medium text-slate-700 mb-1">End Date</label>
                  <input
                    type="date"
                    value={formData.end_date}
                    onChange={e => setFormData({...formData, end_date: e.target.value})}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:border-accent outline-none text-slate-600"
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
                {saving ? 'Saving...' : 'Save Organization'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
