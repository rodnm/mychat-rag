import { NextResponse } from 'next/server'
import { getDb } from '@/lib/db'
import { randomUUID } from 'crypto'

export async function GET() {
  const conversations = getDb()
    .prepare('SELECT * FROM conversations ORDER BY updated_at DESC')
    .all()
  return NextResponse.json({ conversations })
}

export async function POST(request: Request) {
  const { title } = await request.json()
  const id = randomUUID()
  const now = Date.now()

  getDb().prepare('INSERT INTO conversations (id, title, created_at, updated_at) VALUES (?, ?, ?, ?)').run(
    id,
    title || 'New conversation',
    now,
    now
  )

  return NextResponse.json({ id, title, created_at: now, updated_at: now })
}
