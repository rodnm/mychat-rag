import { memo } from 'react'
import { User, Bot } from 'lucide-react'

interface Props {
  role: 'user' | 'assistant'
  content: string
  isStreaming?: boolean
}

export const MessageBubble = memo(function MessageBubble({ role, content, isStreaming }: Props) {
  const isUser = role === 'user'

  return (
    <div className={`flex gap-3 ${isUser ? 'flex-row-reverse' : ''}`} role="article" aria-label={`${role} message`}>
      <div
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
          isUser ? 'bg-ctp-blue' : 'bg-ctp-mauve'
        }`}
        aria-hidden="true"
      >
        {isUser ? <User className="h-4 w-4 text-ctp-base" /> : <Bot className="h-4 w-4 text-ctp-base" />}
      </div>
      <div
        className={`max-w-[80%] rounded-2xl px-4 py-2.5 ${
          isUser ? 'bg-ctp-blue text-ctp-base' : 'bg-ctp-surface0 text-ctp-text shadow-sm ring-1 ring-ctp-surface1'
        }`}
      >
        <p className="whitespace-pre-wrap text-sm leading-relaxed">
          {content}
          {isStreaming && <span className="ml-0.5 inline-block animate-pulse">▊</span>}
        </p>
      </div>
    </div>
  )
})
