export interface Chunk {
  id: string
  text: string
  metadata: Record<string, unknown>
}

export function chunkText(
  text: string,
  options: { chunkSize?: number; overlap?: number } = {}
): Chunk[] {
  const { chunkSize = 500, overlap = 50 } = options
  const chunks: Chunk[] = []
  const sentences = text.match(/[^.!?]+[.!?]+|[^.!?]+$/g) || [text]

  let currentChunk = ''
  let chunkIndex = 0

  for (const sentence of sentences) {
    const trimmed = sentence.trim()
    if (!trimmed) continue

    if (currentChunk.length + trimmed.length > chunkSize && currentChunk.length > 0) {
      chunks.push({
        id: `chunk_${chunkIndex++}`,
        text: currentChunk.trim(),
        metadata: {},
      })

      const words = currentChunk.split(/\s+/)
      const overlapWords = words.slice(-Math.ceil(overlap / 5))
      currentChunk = overlapWords.join(' ') + ' '
    }

    currentChunk += trimmed + ' '
  }

  if (currentChunk.trim().length > 0) {
    chunks.push({
      id: `chunk_${chunkIndex}`,
      text: currentChunk.trim(),
      metadata: {},
    })
  }

  return chunks
}
