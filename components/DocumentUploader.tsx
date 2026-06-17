'use client'

import { useCallback, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { useTranslations } from 'next-intl'
import { Upload, FileText, CheckCircle, XCircle } from 'lucide-react'
import { useToast } from './ToastProvider'

interface UploadResult {
  name: string
  status: 'success' | 'error'
  error?: string
  documentId?: string
  chunks?: number
}

export function DocumentUploader({ onUploadComplete }: { onUploadComplete: () => void }) {
  const t = useTranslations('sidebar')
  const { toast } = useToast()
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
        const uploadResults = data.results || []
        setResults(uploadResults)

        const successCount = uploadResults.filter((r: UploadResult) => r.status === 'success').length
        const errorCount = uploadResults.filter((r: UploadResult) => r.status === 'error').length

        if (successCount > 0 && errorCount === 0) {
          toast('success', `${successCount} document${successCount > 1 ? 's' : ''} uploaded`)
        } else if (errorCount > 0 && successCount === 0) {
          toast('error', `${errorCount} document${errorCount > 1 ? 's' : ''} failed to upload`)
        } else if (successCount > 0 && errorCount > 0) {
          toast('info', `${successCount} uploaded, ${errorCount} failed`)
        }

        onUploadComplete()
      } catch {
        toast('error', t('uploadError'))
        setResults([{ name: 'Upload', status: 'error', error: t('uploadError') }])
      } finally {
        setUploading(false)
      }
    },
    [onUploadComplete, t, toast]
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
        role="button"
        tabIndex={0}
        aria-label={t('dropzone')}
        className={`cursor-pointer rounded-lg border-2 border-dashed p-4 text-center transition-colors ${
          isDragActive
            ? 'border-ctp-blue bg-ctp-lavender/20'
            : 'border-ctp-surface2 hover:border-ctp-overlay0 hover:bg-ctp-surface0'
        }`}
      >
        <input {...getInputProps()} />
        {uploading ? (
          <div className="flex flex-col items-center gap-2">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-ctp-blue border-t-transparent" />
            <p className="text-sm text-ctp-subtext0">{t('uploading')}</p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2">
            <Upload className="h-6 w-6 text-ctp-overlay1" />
            <p className="text-sm text-ctp-subtext0">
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
                r.status === 'success' ? 'bg-ctp-green/10 text-ctp-green' : 'bg-ctp-red/10 text-ctp-red'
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
