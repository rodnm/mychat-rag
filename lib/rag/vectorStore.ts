import { getDb } from '../db'
import { randomUUID } from 'crypto'

export interface Document {
  id: string
  name: string
  size: number
  chunks_count: number
  created_at: number
}

export interface Chunk {
  id: string
  document_id: string
  text: string
  embedding: Float32Array
  metadata: string | null
}

export function insertDocument(doc: Omit<Document, 'id' | 'created_at'>): string {
  const id = randomUUID()
  const now = Date.now()
  getDb().prepare(
    'INSERT INTO documents (id, name, size, chunks_count, created_at) VALUES (?, ?, ?, ?, ?)'
  ).run(id, doc.name, doc.size, doc.chunks_count, now)
  return id
}

export function insertChunks(
  documentId: string,
  chunks: Array<{ text: string; embedding: number[] }>
): void {
  const stmt = getDb().prepare(
    'INSERT INTO chunks (id, document_id, text, embedding, metadata) VALUES (?, ?, ?, ?, ?)'
  )

  const insertMany = getDb().transaction((items: typeof chunks) => {
    for (const chunk of items) {
      const id = randomUUID()
      const buffer = Buffer.from(new Float32Array(chunk.embedding).buffer)
      stmt.run(id, documentId, chunk.text, buffer, null)
    }
  })

  insertMany(chunks)
}

export function deleteDocument(id: string): void {
  getDb().prepare('DELETE FROM documents WHERE id = ?').run(id)
}

export function getAllDocuments(): Document[] {
  return getDb().prepare('SELECT * FROM documents ORDER BY created_at DESC').all() as Document[]
}

export function getAllChunks(): Chunk[] {
  const rows = getDb().prepare('SELECT * FROM chunks').all() as Array<{
    id: string
    document_id: string
    text: string
    embedding: Buffer
    metadata: string | null
  }>

  return rows.map((row) => ({
    ...row,
    embedding: new Float32Array(row.embedding.buffer, row.embedding.byteOffset, row.embedding.byteLength / 4),
  }))
}

export function getChunksByDocument(documentId: string): Chunk[] {
  const rows = getDb()
    .prepare('SELECT * FROM chunks WHERE document_id = ?')
    .all(documentId) as Array<{
    id: string
    document_id: string
    text: string
    embedding: Buffer
    metadata: string | null
  }>

  return rows.map((row) => ({
    ...row,
    embedding: new Float32Array(row.embedding.buffer, row.embedding.byteOffset, row.embedding.byteLength / 4),
  }))
}
