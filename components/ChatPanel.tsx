'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import { useTranslations } from 'next-intl'
import { Send, Download } from 'lucide-react'
import { FixedSizeList as List } from 'react-window'
import { MessageBubble } from './MessageBubble'
import { useToast } from './ToastProvider'

interface Message {
  id?: string
  role: 'user' | 'assistant'
  content: string
}

interface Props {
  conversationId: string | null
  onContextFound?: (count: number) => void
}

const MESSAGE_HEIGHT = 120
const VIRTUALIZE_THRESHOLD = 50

export function ChatPanel({ conversationId, onContextFound }: Props) {
  const t = useTranslations('chat')
  const { toast } = useToast()
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [streamingContent, setStreamingContent] = useState('')
  const [showExportMenu, setShowExportMenu] = useState(false)
  const [listHeight, setListHeight] = useState(400)
  const bottomRef = useRef<HTMLDivElement>(null)
  const exportMenuRef = useRef<HTMLDivElement>(null)
  const listRef = useRef<List>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!conversationId) return
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMessages([])
    setStreamingContent('')

    fetch(`/api/conversations/${conversationId}`)
      .then((res) => res.json())
      .then((data) => setMessages(data.messages || []))
  }, [conversationId])

  useEffect(() => {
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setListHeight(entry.contentRect.height)
      }
    })
    if (containerRef.current) {
      observer.observe(containerRef.current)
    }
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (messages.length > VIRTUALIZE_THRESHOLD && listRef.current) {
      listRef.current.scrollToItem(messages.length - 1, 'end')
    } else {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messages, streamingContent])

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (exportMenuRef.current && !exportMenuRef.current.contains(e.target as Node)) {
        setShowExportMenu(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleExport = useCallback(async (format: 'json' | 'markdown' | 'txt') => {
    if (!conversationId) return
    setShowExportMenu(false)
    try {
      const res = await fetch(`/api/conversations/${conversationId}/export?format=${format}`)
      if (!res.ok) throw new Error('Export failed')
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      const disposition = res.headers.get('Content-Disposition') || ''
      const filenameMatch = disposition.match(/filename="(.+)"/)
      a.download = filenameMatch ? filenameMatch[1] : `conversation.${format === 'markdown' ? 'md' : format}`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
      toast('success', t('exportSuccess'))
    } catch (error) {
      console.error('Export error:', error)
      toast('error', t('exportError'))
    }
  }, [conversationId, t, toast])

  const sendMessage = useCallback(async () => {
    if (!input.trim() || !conversationId || isLoading) return

    const userMessage = input.trim()
    setInput('')
    setMessages((prev) => [...prev, { role: 'user', content: userMessage }])
    setIsLoading(true)
    setStreamingContent('')

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ conversationId, message: userMessage }),
      })

      const reader = res.body?.getReader()
      if (!reader) return

      const decoder = new TextDecoder()
      let buffer = ''
      let fullResponse = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split('\n')
        buffer = lines.pop() || ''

        for (const line of lines) {
          if (!line.startsWith('data: ')) continue
          const jsonStr = line.slice(6).trim()
          if (!jsonStr) continue

          try {
            const data = JSON.parse(jsonStr)
            if (data.type === 'token') {
              fullResponse += data.content
              setStreamingContent(fullResponse)
            } else if (data.type === 'context') {
              onContextFound?.(data.count)
            } else if (data.type === 'done') {
              setMessages((prev) => [...prev, { role: 'assistant', content: fullResponse }])
              setStreamingContent('')
            }
          } catch {
            // skip malformed lines
          }
        }
      }
    } catch (error) {
      console.error('Chat error:', error)
    } finally {
      setIsLoading(false)
    }
  }, [input, conversationId, isLoading, onContextFound])

  const Row = useCallback(({ index, style }: { index: number; style: React.CSSProperties }) => {
    const msg = messages[index]
    return (
      <div style={style} className="px-6 py-2">
        <MessageBubble role={msg.role} content={msg.content} />
      </div>
    )
  }, [messages])

  if (!conversationId) {
    return (
      <div className="flex h-full items-center justify-center text-ctp-overlay0">
        <p>{t('noMessages')}</p>
      </div>
    )
  }

  const shouldVirtualize = messages.length > VIRTUALIZE_THRESHOLD

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-ctp-surface1 bg-ctp-mantle px-6 py-3">
        <div className="flex-1" />
        <div className="relative" ref={exportMenuRef}>
          <button
            onClick={() => setShowExportMenu(!showExportMenu)}
            className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs text-ctp-subtext0 hover:bg-ctp-surface0"
            aria-label={t('export')}
            aria-expanded={showExportMenu}
          >
            <Download className="h-3.5 w-3.5" />
            {t('export')}
          </button>
          {showExportMenu && (
            <div className="absolute right-0 top-full z-10 mt-1 w-40 rounded-lg border border-ctp-surface1 bg-ctp-surface0 py-1 shadow-lg">
              <button
                onClick={() => handleExport('markdown')}
                className="w-full px-3 py-2 text-left text-xs text-ctp-text hover:bg-ctp-surface1"
              >
                {t('exportMarkdown')}
              </button>
              <button
                onClick={() => handleExport('json')}
                className="w-full px-3 py-2 text-left text-xs text-ctp-text hover:bg-ctp-surface1"
              >
                {t('exportJson')}
              </button>
              <button
                onClick={() => handleExport('txt')}
                className="w-full px-3 py-2 text-left text-xs text-ctp-text hover:bg-ctp-surface1"
              >
                {t('exportTxt')}
              </button>
            </div>
          )}
        </div>
      </div>

      <div ref={containerRef} className="flex-1 overflow-hidden">
        {messages.length === 0 && !streamingContent ? (
          <div className="flex h-full items-center justify-center text-ctp-overlay0">
            <p>{t('noMessages')}</p>
          </div>
        ) : shouldVirtualize ? (
          <List
            ref={listRef}
            height={listHeight}
            itemCount={messages.length}
            itemSize={MESSAGE_HEIGHT}
            width="100%"
          >
            {Row}
          </List>
        ) : (
          <div className="h-full space-y-4 overflow-y-auto p-6">
            {messages.map((msg, i) => (
              <MessageBubble key={i} role={msg.role} content={msg.content} />
            ))}
          </div>
        )}
        {streamingContent && (
          <div className="px-6 py-2">
            <MessageBubble role="assistant" content={streamingContent} isStreaming />
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <div className="border-t border-ctp-surface1 bg-ctp-mantle p-4">
        <div className="mx-auto flex max-w-3xl gap-3">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && sendMessage()}
            placeholder={t('placeholder')}
            disabled={isLoading}
            className="flex-1 rounded-xl border border-ctp-surface2 bg-ctp-surface0 px-4 py-2.5 text-sm text-ctp-text outline-none placeholder:text-ctp-overlay0 focus:border-ctp-blue focus:ring-2 focus:ring-ctp-blue/20 disabled:opacity-50"
          />
          <button
            onClick={sendMessage}
            disabled={isLoading || !input.trim()}
            className="flex items-center gap-2 rounded-xl bg-ctp-blue px-4 py-2.5 text-sm text-ctp-base hover:bg-ctp-lavender disabled:opacity-50"
            aria-label={t('send')}
          >
            <Send className="h-4 w-4" />
            {t('send')}
          </button>
        </div>
      </div>
    </div>
  )
}
