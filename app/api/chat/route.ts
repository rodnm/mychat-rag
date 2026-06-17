import { NextRequest } from 'next/server'
import type OpenAI from 'openai'
import { getMinimax, MINIMAX_MODEL } from '@/lib/minimax'
import { embedText } from '@/lib/rag/embedder'
import { retrieve } from '@/lib/rag/retriever'
import { getDb } from '@/lib/db'
import { randomUUID } from 'crypto'

export async function POST(request: NextRequest) {
  const { conversationId, message } = await request.json()

  const userMsgId = randomUUID()
  const now = Date.now()

  getDb().prepare(
    'INSERT INTO messages (id, conversation_id, role, content, created_at) VALUES (?, ?, ?, ?, ?)'
  ).run(userMsgId, conversationId, 'user', message, now)

  getDb().prepare('UPDATE conversations SET updated_at = ? WHERE id = ?').run(now, conversationId)

  const history = getDb()
    .prepare(
      'SELECT role, content FROM messages WHERE conversation_id = ? ORDER BY created_at ASC'
    )
    .all(conversationId) as Array<{ role: string; content: string }>

  const queryEmbedding = await embedText(message)
  const results = retrieve(queryEmbedding, 5)

  const contextText =
    results.length > 0
      ? results.map((r, i) => `[Source ${i + 1}]\n${r.chunk.text}`).join('\n\n')
      : 'No relevant context found.'

  const systemPrompt = `You are a helpful assistant that answers questions based on the provided document context. If the context doesn't contain relevant information, say so honestly. Always cite which source you're referencing.

Context from documents:
${contextText}`

  const minimax = getMinimax()
  const messages: OpenAI.ChatCompletionMessageParam[] = [
    { role: 'system', content: systemPrompt },
    ...history.map((m) => ({ role: m.role as 'user' | 'assistant', content: m.content })),
  ]

  const stream = await minimax.chat.completions.create({
    model: MINIMAX_MODEL,
    messages,
    stream: true,
    max_completion_tokens: 4096,
  })

  const encoder = new TextEncoder()
  let fullResponse = ''

  const readableStream = new ReadableStream({
    async start(controller) {
      controller.enqueue(
        encoder.encode(`data: ${JSON.stringify({ type: 'context', count: results.length })}\n\n`)
      )

      for await (const chunk of stream) {
        const content = chunk.choices[0]?.delta?.content || ''
        if (content) {
          fullResponse += content
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify({ type: 'token', content })}\n\n`)
          )
        }
      }

      const assistantMsgId = randomUUID()
      getDb().prepare(
        'INSERT INTO messages (id, conversation_id, role, content, created_at) VALUES (?, ?, ?, ?, ?)'
      ).run(assistantMsgId, conversationId, 'assistant', fullResponse, Date.now())

      controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: 'done' })}\n\n`))
      controller.close()
    },
  })

  return new Response(readableStream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
    },
  })
}
