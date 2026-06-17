'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { Sidebar } from '@/components/Sidebar'
import { ChatPanel } from '@/components/ChatPanel'
import { ThemeToggle } from '@/components/ThemeToggle'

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
        <header className="flex items-center justify-between border-b border-ctp-surface1 bg-ctp-mantle px-6 py-3">
          <div>
            <h2 className="text-sm font-medium text-ctp-subtext1">{t('title')}</h2>
            <p className="text-xs text-ctp-overlay0">{t('subtitle')}</p>
          </div>
          <ThemeToggle />
        </header>
        <div className="flex-1 overflow-hidden">
          <ChatPanel conversationId={activeConversationId} />
        </div>
      </main>
    </div>
  )
}
