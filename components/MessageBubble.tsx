import { User, Bot } from 'lucide-react'

interface Props {
  role: 'user' | 'assistant'
  content: string
  isStreaming?: boolean
}

export function MessageBubble({ role, content, isStreaming }: Props) {
  const isUser = role === 'user'

  return (
    <div className={`flex gap-3 ${isUser ? 'flex-row-reverse' : ''}`}>
      <div
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
          isUser ? 'bg-blue-600' : 'bg-gray-700'
        }`}
      >
        {isUser ? <User className="h-4 w-4 text-white" /> : <Bot className="h-4 w-4 text-white" />}
      </div>
      <div
        className={`max-w-[80%] rounded-2xl px-4 py-2.5 ${
          isUser ? 'bg-blue-600 text-white' : 'bg-white text-gray-900 shadow-sm ring-1 ring-gray-200'
        }`}
      >
        <p className="whitespace-pre-wrap text-sm leading-relaxed">
          {content}
          {isStreaming && <span className="ml-0.5 inline-block animate-pulse">▊</span>}
        </p>
      </div>
    </div>
  )
}
