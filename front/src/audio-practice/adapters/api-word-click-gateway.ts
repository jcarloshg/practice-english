import type { WordClickGateway } from '../ports/outbound/word-click-gateway'

type Post = (url: string, init: { method: 'POST' }) => Promise<Pick<Response, 'ok' | 'status' | 'json'>>

export class ApiWordClickGateway implements WordClickGateway {
  private readonly baseUrl: string
  private readonly post: Post

  constructor(baseUrl: string, post: Post = (url, init) => fetch(url, init)) {
    this.baseUrl = baseUrl.replace(/\/+$/, '')
    this.post = post
  }

  async register(audioId: string, word: string): Promise<number> {
    const url = `${this.baseUrl}/audios/${encodeURIComponent(audioId)}/words/${encodeURIComponent(word)}/clicks`
    const response = await this.post(url, { method: 'POST' })
    if (!response.ok) throw new Error(`Click API answered ${response.status}`)
    return ((await response.json()) as { clicks: number }).clicks
  }
}
