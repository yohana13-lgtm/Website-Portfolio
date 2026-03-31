'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase'
import type { Profile } from '@/lib/types'
import FileUpload from '@/components/admin/FileUpload'

export default function ProfilePage() {
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null)

  const [formData, setFormData] = useState({
    name: '',
    role: '',
    description: '',
    email: '',
    github_url: '',
    linkedin_url: '',
    instagram_url: '',
  })
  
  const [photoFile, setPhotoFile] = useState<File | null>(null)
  const [cvFile, setCvFile] = useState<File | null>(null)

  useEffect(() => {
    fetchProfile()
  }, [])

  const fetchProfile = async () => {
    const supabase = createClient()
    const { data } = await supabase.from('profiles').select('*').maybeSingle()
    
    if (data) {
      setProfile(data)
      setFormData({
        name: data.name ?? '',
        role: data.role ?? '',
        description: data.description ?? '',
        email: data.email ?? '',
        github_url: data.github_url ?? '',
        linkedin_url: data.linkedin_url ?? '',
        instagram_url: data.instagram_url ?? '',
      })
    }
    setLoading(false)
  }

  const uploadFile = async (file: File, folder: string, oldUrl: string | null = null): Promise<string | null> => {
    const supabase = createClient()
    const ext = file.name.split('.').pop()
    const path = `${folder}/${Date.now()}.${ext}`

    // Upload
    const { error: uploadError } = await supabase.storage
      .from('portfolio-images')
      .upload(path, file, { upsert: true })

    if (uploadError) {
      console.error(uploadError)
      return oldUrl
    }

    // Get public URL
    const { data } = supabase.storage
      .from('portfolio-images')
      .getPublicUrl(path)
      
    // Optional: Delete old file if we wanted to be perfectly clean via another API call
    return data.publicUrl
  }

  const handleSave = async () => {
    setSaving(true)
    setMessage(null)
    const supabase = createClient()

    try {
      let finalPhotoUrl = profile?.photo_url ?? null
      let finalCvUrl = profile?.cv_url ?? null

      if (photoFile) {
        finalPhotoUrl = await uploadFile(photoFile, 'profile', finalPhotoUrl)
      }
      
      if (cvFile) {
        finalCvUrl = await uploadFile(cvFile, 'cv', finalCvUrl)
      }

      // We need an ID for upsert, or generated if first time.
      const id = profile?.id ?? crypto.randomUUID()
      
      const { error } = await supabase.from('profiles').upsert({
        id,
        ...formData,
        photo_url: finalPhotoUrl,
        cv_url: finalCvUrl,
      })

      if (error) throw error
      
      setMessage({ type: 'success', text: 'Profile saved successfully!' })
      await fetchProfile() // re-fetch to get exact DB state
      setPhotoFile(null)
      setCvFile(null)
      
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message || 'Failed to save profile' })
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <div className="p-4 text-slate-500">Loading profile data...</div>

  return (
    <div className="max-w-4xl">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-heading font-black text-slate-800 mb-2">Profile</h1>
          <p className="text-slate-500">Manage your main portfolio information and resume.</p>
        </div>
        <button
          onClick={handleSave}
          disabled={saving}
          className="bg-accent text-white px-6 py-2 rounded-xl font-medium hover:bg-accent/90 transition-colors disabled:opacity-50"
        >
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>

      {message && (
        <div className={`p-4 rounded-xl mb-6 ${message.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
          {message.text}
        </div>
      )}

      <div className="bg-white rounded-2xl p-8 border border-slate-200 shadow-sm space-y-8">
        {/* Files Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pb-8 border-b border-slate-100">
          <FileUpload
            label="Profile Photo (Image)"
            folder="profile"
            currentUrl={profile?.photo_url}
            accept="image/*"
            onFileSelect={setPhotoFile}
          />
          <FileUpload
            label="Resume / CV (PDF)"
            folder="cv"
            currentUrl={profile?.cv_url}
            accept=".pdf,application/pdf"
            onFileSelect={setCvFile}
          />
        </div>

        {/* Text Fields */}
        <div className="space-y-5 flex-1">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Display Name</label>
              <input
                type="text"
                value={formData.name}
                onChange={e => setFormData({...formData, name: e.target.value})}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:border-accent focus:ring-1 focus:ring-accent outline-none"
                placeholder="E.g. Yohana"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Role / Tagline</label>
              <input
                type="text"
                value={formData.role}
                onChange={e => setFormData({...formData, role: e.target.value})}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:border-accent focus:ring-1 focus:ring-accent outline-none"
                placeholder="E.g. Fullstack Web Developer"
              />
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Email <span className="text-slate-400 font-normal">(Public Contact)</span></label>
            <input
              type="email"
              value={formData.email}
              onChange={e => setFormData({...formData, email: e.target.value})}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:border-accent focus:ring-1 focus:ring-accent outline-none"
              placeholder="e.g. yohana@example.com"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">GitHub URL</label>
              <input
                type="url"
                value={formData.github_url}
                onChange={e => setFormData({...formData, github_url: e.target.value})}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:border-accent focus:ring-1 focus:ring-accent outline-none"
                placeholder="https://github.com/..."
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">LinkedIn URL</label>
              <input
                type="url"
                value={formData.linkedin_url}
                onChange={e => setFormData({...formData, linkedin_url: e.target.value})}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:border-accent focus:ring-1 focus:ring-accent outline-none"
                placeholder="https://linkedin.com/in/..."
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Instagram URL</label>
              <input
                type="url"
                value={formData.instagram_url}
                onChange={e => setFormData({...formData, instagram_url: e.target.value})}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:border-accent focus:ring-1 focus:ring-accent outline-none"
                placeholder="https://instagram.com/..."
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">About Description</label>
            <textarea
              value={formData.description}
              onChange={e => setFormData({...formData, description: e.target.value})}
              rows={5}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:border-accent focus:ring-1 focus:ring-accent outline-none resize-none"
              placeholder="Write a short bio about yourself..."
            />
          </div>
        </div>
      </div>
    </div>
  )
}
