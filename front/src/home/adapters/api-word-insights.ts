import type { HomeAudio, TopWord } from '../domain/home'
import type { WordInsights } from '../ports/outbound/word-insights'

type Fetch = (url: string) => Promise<Pick<Response, 'ok' | 'status' | 'json'>>

export class ApiWordInsights implements WordInsights {
  private readonly baseUrl: string
  private readonly fetchJson: Fetch

  constructor(baseUrl: string, fetchJson: Fetch = (url) => fetch(url)) {
    this.baseUrl = baseUrl.replace(/\/+$/, '')
    this.fetchJson = fetchJson
  }

  async topWords(limit: number): Promise<TopWord[]> {
    const items = await this.get<TopWord[]>(`/words/top?limit=${limit}`)
    return items.map(({ word, clicks }) => ({ word, clicks }))
  }

  async audiosWithWord(word: string): Promise<HomeAudio[]> {
    const items = await this.get<{ id: number; name: string }[]>(`/words/${encodeURIComponent(word)}/audios`)
    return items.map(({ id, name }) => ({ id: String(id), name }))
  }

  private async get<T>(path: string): Promise<T> {
    const response = await this.fetchJson(`${this.baseUrl}${path}`)
    if (!response.ok) throw new Error(`Words API answered ${response.status}`)
    return (await response.json()) as T
  }
}
