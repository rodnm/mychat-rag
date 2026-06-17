import OpenAI from 'openai'

let _client: OpenAI | null = null

export function getMinimax(): OpenAI {
  if (!_client) {
    _client = new OpenAI({
      apiKey: process.env.MINIMAX_API_KEY,
      baseURL: process.env.MINIMAX_BASE_URL || 'https://api.minimax.io/v1',
    })
  }
  return _client
}

export const MINIMAX_MODEL = process.env.MINIMAX_MODEL || 'MiniMax-M2.7'
