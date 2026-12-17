import type { Audio } from '../domain/audio'
import type { AudioCatalog } from '../ports/outbound/audio-catalog'

interface AudioOut {
  id: number
  name: string
  relative_path: string
  script: string
}

type Fetch = (url: string) => Promise<Pick<Response, 'ok' | 'status' | 'json'>>

/** Lists the audios served by the API. Each audio plays from `GET /audios/{id}/file`. */
export class ApiAudioCatalog implements AudioCatalog {
  private readonly baseUrl: string
  private readonly fetchJson: Fetch

  constructor(baseUrl: string, fetchJson: Fetch = (url) => fetch(url)) {
    this.baseUrl = baseUrl.replace(/\/+$/, '')
    this.fetchJson = fetchJson
  }

  async list(): Promise<Audio[]> {
    const response = await this.fetchJson(`${this.baseUrl}/audios`)
    if (!response.ok) throw new Error(`Audio API answered ${response.status}`)
    const items = (await response.json()) as AudioOut[]
    return items.map((item) => this.toAudio(item))
  }

  async get(id: string): Promise<Audio | undefined> {
    const response = await this.fetchJson(`${this.baseUrl}/audios/${encodeURIComponent(id)}`)
    if (response.status === 404 || response.status === 422) return undefined
    if (!response.ok) throw new Error(`Audio API answered ${response.status}`)
    return this.toAudio((await response.json()) as AudioOut)
  }

  private toAudio({ id, name, script }: AudioOut): Audio {
    return { id: String(id), name, script, src: `${this.baseUrl}/audios/${id}/file` }
  }
}
