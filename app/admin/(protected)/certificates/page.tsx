'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import { createClient } from '@/lib/supabase'
import type { Certificate } from '@/lib/types'
import FileUpload from '@/components/admin/FileUpload'
import { Plus, Pencil, Trash2, X } from 'lucide-react'

export default function CertificatesPage() {
  const [certificates, setCertificates] = useState<Certificate[]>([])
  const [loading, setLoading] = useState(true)
  
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  
  const [formData, setFormData] = useState({
    name: '',
    issuer: '',
    date: '',
    credential_url: '',
    description: '',
  })
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [currentImageUrl, setCurrentImageUrl] = useState<string | null>(null)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    const supabase = createClient()
    const { data } = await supabase.from('certificates').select('*').order('date', { ascending: false })
    setCertificates(data || [])
    setLoading(false)
  }

  const handleOpenModal = (cert?: Certificate) => {
    if (cert) {
      setEditingId(cert.id)
      setFormData({
        name: cert.name || '',
        issuer: cert.issuer || '',
        date: cert.date || '',
        credential_url: cert.credential_url || '',
        description: cert.description || '',
      })
      setCurrentImageUrl(cert.image_url)
    } else {
      setEditingId(null)
      setFormData({
        name: '', issuer: '', date: '', credential_url: '', description: ''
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
        const path = `certificates/${Date.now()}.${ext}`

        const { error: upErr } = await supabase.storage.from('portfolio-images').upload(path, imageFile, { upsert: true })
        if (!upErr) {
          const { data } = supabase.storage.from('portfolio-images').getPublicUrl(path)
          finalImageUrl = data.publicUrl
        }
      }

      const id = editingId ?? crypto.randomUUID()
      
      const { error } = await supabase.from('certificates').upsert({
        id,
        ...formData,
        date: formData.date === '' ? null : formData.date,
        image_url: finalImageUrl
      })

      if (error) throw error

      await fetchData()
      setIsModalOpen(false)
    } catch (err) {
      console.error(err)
      alert('Failed to save certificate.')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete "${name}"?`)) return
    const supabase = createClient()
    await supabase.from('certificates').delete().eq('id', id)
    await fetchData()
  }

  if (loading) return <div className="p-4 text-slate-500">Loading certificates...</div>

  return (
    <div>
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-heading font-black text-slate-800 mb-2">Certificates</h1>
          <p className="text-slate-500">Manage your certifications and awards.</p>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="flex items-center gap-2 bg-accent text-white px-5 py-2.5 rounded-xl font-medium hover:bg-accent/90 transition-colors"
        >
          <Plus size={18} />
          Add Certificate
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {certificates.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 text-sm">
                <tr>
                  <th className="py-4 px-6 font-medium w-16">No</th>
                  <th className="py-4 px-6 font-medium">Certificate</th>
                  <th className="py-4 px-6 font-medium">Issuer & Date</th>
                  <th className="py-4 px-6 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {certificates.map((cert, index) => (
                  <tr key={cert.id} className="hover:bg-slate-50/50">
                    <td className="py-4 px-6 text-slate-500 font-medium">{index + 1}</td>
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-4">
                        <div className="w-16 h-12 relative rounded-lg overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
                          {cert.image_url ? (
                            <Image src={cert.image_url} alt="" fill className="object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-slate-400 text-[10px] text-center p-1">No img</div>
                          )}
                        </div>
                        <div>
                          <p className="font-semibold text-slate-800 line-clamp-1">{cert.name || 'Untitled'}</p>
                          {cert.credential_url && (
                             <a href={cert.credential_url} target="_blank" rel="noreferrer" className="text-accent text-xs hover:underline mt-0.5 inline-block">View Credential</a>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6 text-sm">
                       <p className="font-medium text-slate-700">{cert.issuer}</p>
                       <p className="text-slate-500">{cert.date || 'No Date'}</p>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex justify-end gap-2">
                        <button onClick={() => handleOpenModal(cert)} className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                          <Pencil size={18} />
                        </button>
                        <button onClick={() => handleDelete(cert.id, cert.name || 'Untitled')} className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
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
          <div className="p-8 text-center text-slate-500">No certificates yet.</div>
        )}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white max-w-2xl w-full rounded-2xl shadow-xl border border-slate-200 my-8">
            <div className="flex items-center justify-between p-6 border-b border-slate-100">
              <h2 className="text-xl font-heading font-bold text-slate-800">
                {editingId ? 'Edit Certificate' : 'Add Certificate'}
              </h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X size={24} />
              </button>
            </div>
            
            <div className="p-6 space-y-5 max-h-[70vh] overflow-y-auto">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Certificate Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={e => setFormData({...formData, name: e.target.value})}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:border-accent outline-none"
                />
              </div>

               <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Issuer</label>
                  <input
                    type="text"
                    value={formData.issuer}
                    onChange={e => setFormData({...formData, issuer: e.target.value})}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:border-accent outline-none"
                    placeholder="e.g. Coursera, AWS"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Issue Date</label>
                  <input
                    type="date"
                    value={formData.date}
                    onChange={e => setFormData({...formData, date: e.target.value})}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:border-accent outline-none text-slate-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Credential URL</label>
                <input
                  type="url"
                  value={formData.credential_url}
                  onChange={e => setFormData({...formData, credential_url: e.target.value})}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:border-accent outline-none"
                  placeholder="https://..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Description (Optional)</label>
                <textarea
                  value={formData.description}
                  onChange={e => setFormData({...formData, description: e.target.value})}
                  rows={3}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:border-accent outline-none resize-none"
                />
              </div>

              <FileUpload
                label="Certificate Image"
                folder="certificates"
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
                {saving ? 'Saving...' : 'Save Certificate'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
