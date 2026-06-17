import { NextRequest, NextResponse } from 'next/server'
import { getDb } from '@/lib/db'

interface Message {
  role: string
  content: string
  created_at: number
}

interface Conversation {
  id: string
  title: string
  created_at: number
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const format = request.nextUrl.searchParams.get('format') || 'markdown'
  const db = getDb()

  const conversation = db
    .prepare('SELECT * FROM conversations WHERE id = ?')
    .get(id) as Conversation | undefined

  if (!conversation) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }

  const messages = db
    .prepare('SELECT role, content, created_at FROM messages WHERE conversation_id = ? ORDER BY created_at ASC')
    .all(id) as Message[]

  let body: string
  let contentType: string
  let ext: string

  switch (format) {
    case 'json':
      body = JSON.stringify(
        {
          conversation: {
            id: conversation.id,
            title: conversation.title,
            created_at: new Date(conversation.created_at).toISOString(),
          },
          messages: messages.map((m) => ({
            role: m.role,
            content: m.content,
            timestamp: new Date(m.created_at).toISOString(),
          })),
        },
        null,
        2
      )
      contentType = 'application/json'
      ext = 'json'
      break

    case 'txt':
      body = messages.map((m) => `[${m.role.toUpperCase()}]\n${m.content}`).join('\n\n---\n\n')
      contentType = 'text/plain'
      ext = 'txt'
      break

    case 'markdown':
    default:
      body = [
        `# ${conversation.title}`,
        '',
        `*Exported: ${new Date().toISOString()}*`,
        '',
        '---',
        '',
        ...messages.map((m) => {
          const label = m.role === 'user' ? '**You**' : '**Assistant**'
          return `${label}\n\n${m.content}\n`
        }),
      ].join('\n')
      contentType = 'text/markdown'
      ext = 'md'
      break
  }

  const filename = sanitizeFilename(conversation.title)
  return new NextResponse(body, {
    headers: {
      'Content-Type': contentType,
      'Content-Disposition': `attachment; filename="${filename}.${ext}"`,
    },
  })
}

function sanitizeFilename(name: string): string {
  return name.replace(/[^a-zA-Z0-9_\-\s]/g, '').trim().replace(/\s+/g, '_').toLowerCase() || 'conversation'
}
