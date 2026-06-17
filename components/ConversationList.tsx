'use client'

import { useEffect, useState, useCallback, useRef } from 'react'
import { useTranslations } from 'next-intl'
import { MessageSquare, Plus, Trash2, Search, X } from 'lucide-react'
import { useToast } from './ToastProvider'
import { ConfirmDialog } from './ConfirmDialog'

interface Conversation {
  id: string
  title: string
  created_at: number
  updated_at: number
  preview?: string | null
}

interface Props {
  activeId: string | null
  onSelect: (id: string) => void
  onNew: () => void
}

export function ConversationList({ activeId, onSelect, onNew }: Props) {
  const t = useTranslations('sidebar')
  const { toast } = useToast()
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState<Conversation[] | null>(null)
  const [isSearching, setIsSearching] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<Conversation | null>(null)
  const searchTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const fetchConversations = useCallback(async () => {
    const res = await fetch('/api/conversations')
    const data = await res.json()
    setConversations(data.conversations || [])
  }, [])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchConversations()
  }, [fetchConversations])

  const performSearch = useCallback(async (query: string) => {
    if (!query.trim()) {
      setSearchResults(null)
      setIsSearching(false)
      return
    }
    setIsSearching(true)
    try {
      const res = await fetch(`/api/conversations/search?q=${encodeURIComponent(query)}`)
      const data = await res.json()
      setSearchResults(data.conversations || [])
    } catch {
      setSearchResults([])
    } finally {
      setIsSearching(false)
    }
  }, [])

  const handleSearchChange = (value: string) => {
    setSearchQuery(value)
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current)
    }
    searchTimeoutRef.current = setTimeout(() => {
      performSearch(value)
    }, 300)
  }

  const clearSearch = () => {
    setSearchQuery('')
    setSearchResults(null)
    inputRef.current?.focus()
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    try {
      await fetch(`/api/conversations/${deleteTarget.id}`, { method: 'DELETE' })
      if (searchQuery) {
        performSearch(searchQuery)
      } else {
        fetchConversations()
      }
      toast('success', `"${deleteTarget.title}" deleted`)
    } catch {
      toast('error', 'Failed to delete conversation')
    }
    setDeleteTarget(null)
  }

  const displayList = searchResults !== null ? searchResults : conversations
  const isFiltering = searchQuery.trim().length > 0

  return (
    <div className="space-y-2">
      <button
        onClick={onNew}
        className="flex w-full items-center gap-2 rounded-lg bg-ctp-blue px-3 py-2 text-sm text-ctp-base hover:bg-ctp-lavender"
        aria-label={t('newConversation')}
      >
        <Plus className="h-4 w-4" />
        {t('newConversation')}
      </button>

      <div className="relative">
        <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ctp-overlay0" />
        <input
          ref={inputRef}
          type="text"
          value={searchQuery}
          onChange={(e) => handleSearchChange(e.target.value)}
          placeholder={t('searchConversations')}
          className="w-full rounded-lg border border-ctp-surface1 bg-ctp-surface0 py-1.5 pl-8 pr-8 text-xs text-ctp-text outline-none placeholder:text-ctp-overlay0 focus:border-ctp-blue"
          aria-label={t('searchConversations')}
        />
        {searchQuery && (
          <button
            onClick={clearSearch}
            className="absolute right-2 top-1/2 -translate-y-1/2 text-ctp-overlay0 hover:text-ctp-text"
            aria-label="Clear search"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {isFiltering && isSearching && (
        <p className="text-xs text-ctp-overlay0">Searching...</p>
      )}

      {isFiltering && !isSearching && searchResults && searchResults.length === 0 && (
        <p className="text-xs text-ctp-overlay0">{t('noResults')}</p>
      )}

      {!isFiltering && conversations.length === 0 && (
        <p className="text-xs text-ctp-overlay0">{t('noConversations')}</p>
      )}

      {displayList.length > 0 && (
        <ul className="space-y-1">
          {displayList.map((conv) => (
            <li
              key={conv.id}
              className={`group flex cursor-pointer items-center gap-2 rounded px-2 py-1.5 ${
                activeId === conv.id ? 'bg-ctp-lavender/20' : 'hover:bg-ctp-surface0'
              }`}
              onClick={() => onSelect(conv.id)}
              onKeyDown={(e) => e.key === 'Enter' && onSelect(conv.id)}
              role="button"
              tabIndex={0}
            >
              <MessageSquare className="h-4 w-4 shrink-0 text-ctp-overlay1" />
              <div className="min-w-0 flex-1">
                <span className="block truncate text-sm text-ctp-text">{conv.title}</span>
                {conv.preview && (
                  <span className="block truncate text-xs text-ctp-overlay0">{conv.preview}</span>
                )}
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  setDeleteTarget(conv)
                }}
                className="opacity-0 transition-opacity group-hover:opacity-100"
                aria-label={`${t('delete')} ${conv.title}`}
              >
                <Trash2 className="h-3.5 w-3.5 text-ctp-red hover:opacity-80" />
              </button>
            </li>
          ))}
        </ul>
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        title={t('confirmDelete')}
        message={deleteTarget ? `"${deleteTarget.title}"` : ''}
        confirmLabel={t('delete')}
        cancelLabel={t('cancel')}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  )
}
