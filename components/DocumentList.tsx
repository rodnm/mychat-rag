'use client'

import { useEffect, useState, useCallback } from 'react'
import { useTranslations } from 'next-intl'
import { FileText, Trash2 } from 'lucide-react'
import { useToast } from './ToastProvider'
import { ConfirmDialog } from './ConfirmDialog'

interface Document {
  id: string
  name: string
  size: number
  chunks_count: number
  created_at: number
}

export function DocumentList() {
  const t = useTranslations('sidebar')
  const { toast } = useToast()
  const [documents, setDocuments] = useState<Document[]>([])
  const [deleteTarget, setDeleteTarget] = useState<Document | null>(null)

  const fetchDocuments = useCallback(async () => {
    const res = await fetch('/api/documents')
    const data = await res.json()
    setDocuments(data.documents || [])
  }, [])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchDocuments()
  }, [fetchDocuments])

  const handleDelete = async () => {
    if (!deleteTarget) return
    try {
      await fetch(`/api/documents/${deleteTarget.id}`, { method: 'DELETE' })
      fetchDocuments()
      toast('success', `"${deleteTarget.name}" deleted`)
    } catch {
      toast('error', 'Failed to delete document')
    }
    setDeleteTarget(null)
  }

  if (documents.length === 0) {
    return <p className="text-xs text-ctp-overlay0">{t('noDocuments')}</p>
  }

  return (
    <>
      <ul className="space-y-1">
        {documents.map((doc) => (
          <li
            key={doc.id}
            className="group flex items-center gap-2 rounded px-2 py-1.5 hover:bg-ctp-surface0"
          >
            <FileText className="h-4 w-4 shrink-0 text-ctp-overlay1" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm text-ctp-text">{doc.name}</p>
              <p className="text-xs text-ctp-overlay0">{doc.chunks_count} chunks</p>
            </div>
            <button
              onClick={() => setDeleteTarget(doc)}
              className="opacity-0 transition-opacity group-hover:opacity-100"
              aria-label={`${t('delete')} ${doc.name}`}
            >
              <Trash2 className="h-3.5 w-3.5 text-ctp-red hover:opacity-80" />
            </button>
          </li>
        ))}
      </ul>

      <ConfirmDialog
        open={!!deleteTarget}
        title={t('confirmDelete')}
        message={deleteTarget ? `"${deleteTarget.name}"` : ''}
        confirmLabel={t('delete')}
        cancelLabel={t('cancel')}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </>
  )
}
