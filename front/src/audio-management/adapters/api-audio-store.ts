import type { ManagedAudio } from '../domain/managed-audio'
import { AudioStoreError, type AudioStore } from '../ports/outbound/audio-store'

interface AudioOut {
  id: number
  name: string
  relative_path: string
  script: string
  updated_at?: string | null
}

type Send = (url: string, init?: RequestInit) => Promise<Pick<Response, 'ok' | 'status' | 'json'>>

/** Talks to the audio management endpoints of the API. */
export class ApiAudioStore implements AudioStore {
  private readonly baseUrl: string
  private readonly send: Send

  constructor(baseUrl: string, send: Send = (url, init) => fetch(url, init)) {
    this.baseUrl = baseUrl.replace(/\/+$/, '')
    this.send = send
  }

  async list(): Promise<ManagedAudio[]> {
    const response = await this.call('/audios')
    return ((await response.json()) as AudioOut[]).map((item) => this.toAudio(item))
  }

  async create({ title, file, script }: { title: string; file: File; script: string }): Promise<ManagedAudio> {
    const body = new FormData()
    body.set('title', title)
    body.set('script', script)
    body.set('file', file)
    return this.toAudio((await (await this.call('/audios', { method: 'POST', body })).json()) as AudioOut)
  }

  async update(id: string, { script, file }: { script?: string; file?: File }): Promise<ManagedAudio> {
    const body = new FormData()
    if (script !== undefined) body.set('script', script)
    if (file) body.set('file', file)
    const response = await this.call(`/audios/${encodeURIComponent(id)}`, { method: 'PATCH', body })
    return this.toAudio((await response.json()) as AudioOut)
  }

  private toAudio({ id, name, script, updated_at }: AudioOut): ManagedAudio {
    const audio: ManagedAudio = { id: String(id), name, script, src: `${this.baseUrl}/audios/${id}/file` }
    if (updated_at) audio.updatedAt = updated_at
    return audio
  }

  async remove(id: string): Promise<void> {
    await this.call(`/audios/${encodeURIComponent(id)}`, { method: 'DELETE' })
  }

  private async call(path: string, init?: RequestInit) {
    let response
    try {
      response = await this.send(`${this.baseUrl}${path}`, init)
    } catch {
      throw new AudioStoreError('unavailable')
    }
    if (response.ok) return response
    if (response.status === 409) throw new AudioStoreError('conflict')
    if (response.status === 422) throw new AudioStoreError('invalid')
    if (response.status === 404) throw new AudioStoreError('not-found')
    throw new AudioStoreError('unavailable')
  }
}


