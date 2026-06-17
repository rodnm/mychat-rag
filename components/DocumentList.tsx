'use client'

import { useEffect, useState } from 'react'
import { useTranslations } from 'next-intl'
import { FileText, Trash2 } from 'lucide-react'

interface Document {
  id: string
  name: string
  size: number
  chunks_count: number
  created_at: number
}

export function DocumentList() {
  const t = useTranslations('sidebar')
  const [documents, setDocuments] = useState<Document[]>([])

  const fetchDocuments = async () => {
    const res = await fetch('/api/documents')
    const data = await res.json()
    setDocuments(data.documents || [])
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchDocuments()
  }, [])

  const handleDelete = async (id: string) => {
    await fetch(`/api/documents/${id}`, { method: 'DELETE' })
    fetchDocuments()
  }

  if (documents.length === 0) {
    return <p className="text-xs text-gray-500">{t('noDocuments')}</p>
  }

  return (
    <ul className="space-y-1">
      {documents.map((doc) => (
        <li
          key={doc.id}
          className="group flex items-center gap-2 rounded px-2 py-1.5 hover:bg-gray-100"
        >
          <FileText className="h-4 w-4 shrink-0 text-gray-400" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm">{doc.name}</p>
            <p className="text-xs text-gray-500">{doc.chunks_count} chunks</p>
          </div>
          <button
            onClick={() => handleDelete(doc.id)}
            className="opacity-0 transition-opacity group-hover:opacity-100"
          >
            <Trash2 className="h-3.5 w-3.5 text-red-500 hover:text-red-700" />
          </button>
        </li>
      ))}
    </ul>
  )
}
