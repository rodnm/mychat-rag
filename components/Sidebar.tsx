'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { FileText, MessageSquare } from 'lucide-react'
import { DocumentUploader } from './DocumentUploader'
import { DocumentList } from './DocumentList'
import { ConversationList } from './ConversationList'
import { LocaleSwitcher } from './LocaleSwitcher'

interface Props {
  activeConversationId: string | null
  onSelectConversation: (id: string) => void
}

export function Sidebar({ activeConversationId, onSelectConversation }: Props) {
  const t = useTranslations('sidebar')
  const [docKey, setDocKey] = useState(0)

  return (
    <aside className="flex h-full w-80 shrink-0 flex-col border-r border-ctp-surface1 bg-ctp-mantle">
      <div className="flex items-center justify-between border-b border-ctp-surface1 px-4 py-3">
        <h1 className="text-lg font-semibold text-ctp-text">{t('documents')}</h1>
        <LocaleSwitcher />
      </div>

      <div className="flex-1 space-y-6 overflow-y-auto p-4">
        <section>
          <h2 className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-ctp-overlay0">
            <FileText className="h-3.5 w-3.5" />
            {t('upload')}
          </h2>
          <DocumentUploader onUploadComplete={() => setDocKey((k) => k + 1)} />
        </section>

        <section>
          <h2 className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-ctp-overlay0">
            <FileText className="h-3.5 w-3.5" />
            {t('documents')}
          </h2>
          <DocumentList key={docKey} />
        </section>

        <section>
          <h2 className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-ctp-overlay0">
            <MessageSquare className="h-3.5 w-3.5" />
            {t('conversations')}
          </h2>
          <ConversationList
            activeId={activeConversationId}
            onSelect={onSelectConversation}
            onNew={() => {}}
          />
        </section>
      </div>
    </aside>
  )
}
