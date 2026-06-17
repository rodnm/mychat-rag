'use client'

import { useEffect, useState } from 'react'
import { useTranslations } from 'next-intl'
import { MessageSquare, Plus, Trash2 } from 'lucide-react'

interface Conversation {
  id: string
  title: string
  created_at: number
  updated_at: number
}

interface Props {
  activeId: string | null
  onSelect: (id: string) => void
  onNew: () => void
}

export function ConversationList({ activeId, onSelect, onNew }: Props) {
  const t = useTranslations('sidebar')
  const [conversations, setConversations] = useState<Conversation[]>([])

  const fetchConversations = async () => {
    const res = await fetch('/api/conversations')
    const data = await res.json()
    setConversations(data.conversations || [])
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchConversations()
  }, [])

  const handleNew = async () => {
    const res = await fetch('/api/conversations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: t('newConversation') }),
    })
    const data = await res.json()
    fetchConversations()
    onSelect(data.id)
    onNew()
  }

  const handleDelete = async (id: string) => {
    await fetch(`/api/conversations/${id}`, { method: 'DELETE' })
    fetchConversations()
  }

  return (
    <div className="space-y-2">
      <button
        onClick={handleNew}
        className="flex w-full items-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-sm text-white hover:bg-blue-700"
      >
        <Plus className="h-4 w-4" />
        {t('newConversation')}
      </button>

      {conversations.length === 0 ? (
        <p className="text-xs text-gray-500">{t('noConversations')}</p>
      ) : (
        <ul className="space-y-1">
          {conversations.map((conv) => (
            <li
              key={conv.id}
              className={`group flex cursor-pointer items-center gap-2 rounded px-2 py-1.5 ${
                activeId === conv.id ? 'bg-blue-100' : 'hover:bg-gray-100'
              }`}
              onClick={() => onSelect(conv.id)}
            >
              <MessageSquare className="h-4 w-4 shrink-0 text-gray-400" />
              <span className="min-w-0 flex-1 truncate text-sm">{conv.title}</span>
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  handleDelete(conv.id)
                }}
                className="opacity-0 transition-opacity group-hover:opacity-100"
              >
                <Trash2 className="h-3.5 w-3.5 text-red-500 hover:text-red-700" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
