'use client'

import { useCallback, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { useTranslations } from 'next-intl'
import { Upload, FileText, CheckCircle, XCircle } from 'lucide-react'

interface UploadResult {
  name: string
  status: 'success' | 'error'
  error?: string
  documentId?: string
  chunks?: number
}

export function DocumentUploader({ onUploadComplete }: { onUploadComplete: () => void }) {
  const t = useTranslations('sidebar')
  const [uploading, setUploading] = useState(false)
  const [results, setResults] = useState<UploadResult[]>([])

  const onDrop = useCallback(
    async (acceptedFiles: File[]) => {
      setUploading(true)
      setResults([])

      const formData = new FormData()
      acceptedFiles.forEach((file) => formData.append('files', file))

      try {
        const res = await fetch('/api/documents', { method: 'POST', body: formData })
        const data = await res.json()
        setResults(data.results || [])
        onUploadComplete()
      } catch {
        setResults([{ name: 'Upload', status: 'error', error: t('uploadError') }])
      } finally {
        setUploading(false)
      }
    },
    [onUploadComplete, t]
  )

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'text/plain': ['.txt'],
      'text/markdown': ['.md'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
    },
  })

  return (
    <div className="space-y-2">
      <div
        {...getRootProps()}
        className={`cursor-pointer rounded-lg border-2 border-dashed p-4 text-center transition-colors ${
          isDragActive
            ? 'border-blue-500 bg-blue-50'
            : 'border-gray-300 hover:border-gray-400 hover:bg-gray-50'
        }`}
      >
        <input {...getInputProps()} />
        {uploading ? (
          <div className="flex flex-col items-center gap-2">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-blue-500 border-t-transparent" />
            <p className="text-sm text-gray-600">{t('uploading')}</p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2">
            <Upload className="h-6 w-6 text-gray-400" />
            <p className="text-sm text-gray-600">
              {isDragActive ? t('dropzoneActive') : t('dropzone')}
            </p>
          </div>
        )}
      </div>

      {results.length > 0 && (
        <div className="space-y-1">
          {results.map((r, i) => (
            <div
              key={i}
              className={`flex items-center gap-2 rounded px-2 py-1 text-xs ${
                r.status === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
              }`}
            >
              {r.status === 'success' ? (
                <>
                  <CheckCircle className="h-3 w-3" />
                  <FileText className="h-3 w-3" />
                  <span className="truncate">{r.name}</span>
                  <span className="ml-auto">{r.chunks} chunks</span>
                </>
              ) : (
                <>
                  <XCircle className="h-3 w-3" />
                  <span className="truncate">{r.name}</span>
                  <span className="ml-auto">{r.error}</span>
                </>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
