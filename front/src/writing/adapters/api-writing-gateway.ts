import { writingError, type WritingError, type WritingErrorKind } from '../domain/errors'
import type { Attempt, Conversation } from '../domain/writing'
import type { WritingGateway } from '../ports/outbound/writing-gateway'

type Fetch = (url: string, init?: RequestInit) => Promise<Pick<Response, 'ok' | 'status' | 'json'>>

interface ApiAttempt {
  id: number
  answer: string
  score: number
  feedback: string
  passed: boolean
}
interface ApiConversation {
  id: number
  grammar: string
  sentences: { id: number; text: string; passed: boolean; attempts: ApiAttempt[] }[]
}

const KINDS: Record<string, Exclude<WritingErrorKind, 'validation' | 'network'>> = {
  model_unavailable: 'model-unavailable',
  model_timeout: 'timeout',
  invalid_model_reply: 'bad-reply',
  not_found: 'not-found',
}

const toAttempt = ({ id, answer, score, feedback, passed }: ApiAttempt): Attempt => ({ id, answer, score, feedback, passed })
const toConversation = (c: ApiConversation): Conversation => ({
  id: c.id,
  grammar: c.grammar,
  sentences: c.sentences.map((s) => ({ id: s.id, text: s.text, passed: s.passed, attempts: s.attempts.map(toAttempt) })),
})

/** Talks to the Write endpoints of the API. Rejects with a `WritingError`, never with raw server text. */
export class ApiWritingGateway implements WritingGateway {
  private readonly baseUrl: string
  private readonly fetchJson: Fetch

  constructor(baseUrl: string, fetchJson: Fetch = (url, init) => fetch(url, init)) {
    this.baseUrl = baseUrl.replace(/\/+$/, '')
    this.fetchJson = fetchJson
  }

  async startPractice(grammar: string) {
    return toConversation(await this.request<ApiConversation>('POST', '/write/sessions', { grammar }))
  }

  async newSentence(sessionId: number) {
    return toConversation(await this.request<ApiConversation>('POST', `/write/sessions/${sessionId}/sentences`))
  }

  async submitAttempt(sentenceId: number, answer: string) {
    return toAttempt(await this.request<ApiAttempt>('POST', `/write/sentences/${sentenceId}/attempts`, { answer }))
  }

  async getConversation(sessionId: number) {
    return toConversation(await this.request<ApiConversation>('GET', `/write/sessions/${sessionId}`))
  }

  async getLatestConversation() {
    try {
      return toConversation(await this.request<ApiConversation>('GET', '/write/sessions/latest'))
    } catch (error) {
      if ((error as WritingError).kind === 'not-found') return null
      throw error
    }
  }

  private async request<T>(method: 'GET' | 'POST', path: string, body?: unknown): Promise<T> {
    let response: Awaited<ReturnType<Fetch>>
    try {
      response = await this.fetchJson(`${this.baseUrl}${path}`, {
        method,
        ...(body === undefined ? {} : { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }),
      })
    } catch {
      throw writingError('network')
    }
    if (response.ok) return (await response.json()) as T
    throw await this.failure(response)
  }

  private async failure(response: Awaited<ReturnType<Fetch>>): Promise<WritingError> {
    let body: { code?: string; message?: string; session_id?: number } = {}
    try {
      body = await response.json()
    } catch {
      // not a JSON error body: fall through to the generic mapping
    }
    if (body.code === 'validation_error' && typeof body.message === 'string') return { kind: 'validation', message: body.message }
    const kind = (body.code && KINDS[body.code]) || (response.status === 404 ? 'not-found' : 'network')
    return writingError(kind, typeof body.session_id === 'number' ? body.session_id : undefined)
  }
}
