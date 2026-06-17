import { NextRequest, NextResponse } from 'next/server'
import { getDb } from '@/lib/db'

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get('q')?.trim()
  if (!q) {
    return NextResponse.json({ conversations: [] })
  }

  const pattern = `%${q}%`
  const db = getDb()

  const conversations = db
    .prepare(
      `SELECT DISTINCT c.id, c.title, c.created_at, c.updated_at
       FROM conversations c
       LEFT JOIN messages m ON m.conversation_id = c.id
       WHERE c.title LIKE ? OR m.content LIKE ?
       ORDER BY c.updated_at DESC`
    )
    .all(pattern, pattern) as Array<{
    id: string
    title: string
    created_at: number
    updated_at: number
  }>

  const results = conversations.map((conv) => {
    const match = db
      .prepare(
        `SELECT content, role FROM messages
         WHERE conversation_id = ? AND content LIKE ?
         ORDER BY created_at DESC LIMIT 1`
      )
      .get(conv.id, pattern) as { content: string; role: string } | undefined

    return {
      ...conv,
      preview: match ? truncate(match.content, q) : null,
    }
  })

  return NextResponse.json({ conversations: results })
}

function truncate(text: string, query: string): string {
  const idx = text.toLowerCase().indexOf(query.toLowerCase())
  if (idx === -1) return text.slice(0, 100)
  const start = Math.max(0, idx - 40)
  const end = Math.min(text.length, idx + query.length + 60)
  let snippet = text.slice(start, end)
  if (start > 0) snippet = '...' + snippet
  if (end < text.length) snippet = snippet + '...'
  return snippet
}
