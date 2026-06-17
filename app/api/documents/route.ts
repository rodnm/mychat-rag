import { NextRequest, NextResponse } from 'next/server'
import { parseDocument, getExtension } from '@/lib/parsers'
import { chunkText } from '@/lib/rag/chunker'
import { embedBatch } from '@/lib/rag/embedder'
import { insertDocument, insertChunks, getAllDocuments } from '@/lib/rag/vectorStore'

export async function GET() {
  const documents = getAllDocuments()
  return NextResponse.json({ documents })
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const files = formData.getAll('files') as File[]

    if (!files || files.length === 0) {
      return NextResponse.json({ error: 'No files provided' }, { status: 400 })
    }

    const results = []

    for (const file of files) {
      const ext = getExtension(file.name)
      if (!ext) {
        results.push({ name: file.name, status: 'error', error: 'Unsupported file type' })
        continue
      }

      const buffer = Buffer.from(await file.arrayBuffer())
      const text = await parseDocument(file.name, buffer)
      const chunks = chunkText(text)

      if (chunks.length === 0) {
        results.push({ name: file.name, status: 'error', error: 'No content extracted' })
        continue
      }

      const batchSize = 100
      const allEmbeddings: number[][] = []

      for (let i = 0; i < chunks.length; i += batchSize) {
        const batch = chunks.slice(i, i + batchSize).map((c) => c.text)
        const embeddings = await embedBatch(batch)
        allEmbeddings.push(...embeddings)
      }

      const docId = insertDocument({
        name: file.name,
        size: file.size,
        chunks_count: chunks.length,
      })

      const chunksWithEmbeddings = chunks.map((chunk, idx) => ({
        text: chunk.text,
        embedding: allEmbeddings[idx],
      }))

      insertChunks(docId, chunksWithEmbeddings)

      results.push({ name: file.name, status: 'success', documentId: docId, chunks: chunks.length })
    }

    return NextResponse.json({ results })
  } catch (error) {
    console.error('Upload error:', error)
    return NextResponse.json({ error: 'Upload failed' }, { status: 500 })
  }
}
