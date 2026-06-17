import { parseTxt } from './txt'
import { parseMd } from './md'
import { parseDocx } from './docx'

export type SupportedExtension = 'txt' | 'md' | 'docx'

export function getExtension(filename: string): SupportedExtension | null {
  const ext = filename.toLowerCase().split('.').pop()
  if (ext === 'txt' || ext === 'md' || ext === 'docx') return ext
  return null
}

export async function parseDocument(filename: string, buffer: Buffer): Promise<string> {
  const ext = getExtension(filename)
  if (!ext) throw new Error(`Unsupported file type: ${filename}`)

  switch (ext) {
    case 'txt':
      return parseTxt(buffer)
    case 'md':
      return parseMd(buffer)
    case 'docx':
      return parseDocx(buffer)
  }
}
