import { getAllChunks, type Chunk } from './vectorStore'

export interface RetrievalResult {
  chunk: Chunk
  score: number
}

function cosineSimilarity(a: Float32Array, b: Float32Array): number {
  let dotProduct = 0
  let normA = 0
  let normB = 0

  for (let i = 0; i < a.length; i++) {
    dotProduct += a[i] * b[i]
    normA += a[i] * a[i]
    normB += b[i] * b[i]
  }

  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB))
}

export function retrieve(queryEmbedding: number[], topK = 5): RetrievalResult[] {
  const chunks = getAllChunks()
  const queryVec = new Float32Array(queryEmbedding)

  const scored = chunks.map((chunk) => ({
    chunk,
    score: cosineSimilarity(queryVec, chunk.embedding),
  }))

  scored.sort((a, b) => b.score - a.score)

  return scored.slice(0, topK)
}
