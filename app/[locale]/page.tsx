'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { Sidebar } from '@/components/Sidebar'
import { ChatPanel } from '@/components/ChatPanel'

export default function Home() {
  const t = useTranslations('app')
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null)

  return (
    <div className="flex h-screen">
      <Sidebar
        activeConversationId={activeConversationId}
        onSelectConversation={setActiveConversationId}
      />
      <main className="flex flex-1 flex-col">
        <header className="border-b border-gray-200 bg-white px-6 py-3">
          <h2 className="text-sm font-medium text-gray-700">{t('title')}</h2>
          <p className="text-xs text-gray-500">{t('subtitle')}</p>
        </header>
        <div className="flex-1 overflow-hidden">
          <ChatPanel conversationId={activeConversationId} />
        </div>
      </main>
    </div>
  )
}
