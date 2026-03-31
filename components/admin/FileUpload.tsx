'use client'

import { useState } from 'react'
import { UploadCloud } from 'lucide-react'

interface FileUploadProps {
  label: string
  folder: string
  currentUrl?: string | null
  accept?: string
  onFileSelect: (file: File) => void
}

export default function FileUpload({
  label,
  folder, // Keep for context/consistency although not used directly in component
  currentUrl,
  accept = 'image/*',
  onFileSelect,
}: FileUploadProps) {
  const [preview, setPreview] = useState<string | null>(null)
  const [fileName, setFileName] = useState<string | null>(null)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setFileName(file.name)
    setPreview(URL.createObjectURL(file))
    onFileSelect(file) // IMPORTANT: pass File up to parent to handle upload on save
  }

  const isPDF = currentUrl?.toLowerCase().endsWith('.pdf') || fileName?.toLowerCase().endsWith('.pdf')

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-slate-700">{label}</label>

      {/* Current/Preview area */}
      <div className="flex items-center gap-4">
        <label className="cursor-pointer group flex-shrink-0">
          <input
            type="file"
            accept={accept}
            onChange={handleChange}
            className="hidden"
          />
          <div className="flex flex-col items-center justify-center w-32 h-32 bg-slate-50 border-2 border-dashed border-slate-300 rounded-xl group-hover:bg-slate-100 group-hover:border-accent transition-all relative overflow-hidden">
            {preview || (currentUrl && !isPDF) ? (
              <img
                src={preview || currentUrl!}
                alt="Preview"
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="flex flex-col items-center text-slate-400 p-2 text-center">
                <UploadCloud size={24} className="mb-2 group-hover:text-accent transition-colors" />
                <span className="text-xs">Click to upload</span>
              </div>
            )}
            
            {/* Overlay on hover for changing image */}
            {(preview || (currentUrl && !isPDF)) && (
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                <span className="text-white text-xs font-medium">Change</span>
              </div>
            )}
          </div>
        </label>

        {/* Text presentation if PDF */}
        <div className="text-sm text-slate-600 flex-1 overflow-hidden">
          {preview ? (
            <p className="truncate">Selected: {fileName}</p>
          ) : currentUrl ? (
            <div className="flex flex-col items-start gap-1">
              {isPDF ? (
                <a href={currentUrl} target="_blank" rel="noopener noreferrer" className="text-accent hover:underline flex items-center gap-1.5 truncate max-w-full">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="flex-shrink-0">
                    <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                    <line x1="16" y1="13" x2="8" y2="13" />
                    <line x1="16" y1="17" x2="8" y2="17" />
                    <polyline points="10 9 9 9 8 9" />
                  </svg>
                  <span className="truncate">Current Document</span>
                </a>
              ) : (
                <p className="truncate text-xs text-slate-400">Current file loaded</p>
              )}
            </div>
          ) : (
            <p className="text-slate-400 italic">No file selected</p>
          )}
          <p className="text-xs text-slate-400 mt-2">Will be uploaded on save.</p>
        </div>
      </div>
    </div>
  )
}
