import { vi } from 'vitest'
import { GetConversation } from '../application/get-conversation'
import { GetLatestConversation } from '../application/get-latest-conversation'
import { ListModels } from '../application/list-models'
import { ListSentences } from '../application/list-sentences'
import { NewSentence } from '../application/new-sentence'
import { GetPreferredModel, SavePreferredModel } from '../application/preferred-model'
import { StartPractice } from '../application/start-practice'
import { SubmitAttempt } from '../application/submit-attempt'
import { writingError } from '../domain/errors'
import type { ModelCatalog } from '../domain/models'
import type { Attempt, Conversation, SentenceSummary } from '../domain/writing'
import type { WritingUseCases } from '../ports/inbound/use-cases'
import type { WritingGateway } from '../ports/outbound/writing-gateway'

/** An in-memory server: the real use cases run against it, so the UI tests cover validation and flow. */
export function createFakeWriting(options: { saved?: Conversation[]; scores?: number[]; models?: ModelCatalog; preferred?: string } = {}) {
  const sessions: Conversation[] = structuredClone(options.saved ?? [])
  const scores = [...(options.scores ?? [62])]
  let nextId = 100
  let catalog: ModelCatalog = options.models ?? { models: ['gemma4:12b', 'llama3.2:3b'], defaultModel: 'llama3.2:3b' }
  let preferred = options.preferred
  const failures: Record<string, unknown[]> = {}
  const gates: Record<string, Promise<void>> = {}

  async function enter(method: string) {
    await gates[method]
    const failure = failures[method]?.shift()
    if (failure) throw failure
  }
  const find = (id: number) => {
    const found = sessions.find((s) => s.id === id)
    if (!found) throw writingError('not-found')
    return found
  }
  const copy = (c: Conversation) => structuredClone(c)
  const sentenceFor = (session: Conversation) => ({ id: nextId++, text: `Frase ${session.sentences.length + 1}`, passed: false, attempts: [] as Attempt[] })

  const gateway: WritingGateway = {
    listModels: vi.fn(async () => {
      await enter('listModels')
      return structuredClone(catalog)
    }),
    startPractice: vi.fn(async (grammar: string, _model?: string) => {
      const session: Conversation = { id: nextId++, grammar, sentences: [] }
      sessions.push(session)
      await enter('startPractice')
      session.sentences.push(sentenceFor(session))
      return copy(session)
    }),
    newSentence: vi.fn(async (id: number, _model?: string) => {
      await enter('newSentence')
      const session = find(id)
      session.sentences.push(sentenceFor(session))
      return copy(session)
    }),
    submitAttempt: vi.fn(async (sentenceId: number, answer: string, _model?: string) => {
      await enter('submitAttempt')
      const sentence = sessions.flatMap((s) => s.sentences).find((s) => s.id === sentenceId)!
      const score = scores.length > 1 ? scores.shift()! : scores[0]
      const attempt: Attempt = { id: nextId++, answer, score, feedback: `Feedback for "${answer}"`, rightAnswer: `Right: ${answer}`, passed: score >= 90 }
      sentence.attempts.push(attempt)
      sentence.passed = sentence.attempts.some((a) => a.passed)
      return { ...attempt }
    }),
    getConversation: vi.fn(async (id: number) => {
      await enter('getConversation')
      return copy(find(id))
    }),
    listSentences: vi.fn(async (): Promise<SentenceSummary[]> => {
      await enter('listSentences')
      return sessions
        .flatMap((session) => session.sentences.map((s) => ({ session, s })))
        .map(({ session, s }) => ({
          id: s.id,
          sessionId: session.id,
          text: s.text,
          grammar: session.grammar,
          status: s.passed ? ('passed' as const) : ('pending' as const),
          bestScore: s.attempts.length ? Math.max(...s.attempts.map((a) => a.score)) : null,
          attemptsCount: s.attempts.length,
          model: s.model ?? null,
          createdAt: '2026-12-17T10:00:00Z',
        }))
        .sort((a, b) => b.id - a.id)
    }),
    getLatestConversation: vi.fn(async () => {
      await enter('getLatestConversation')
      return sessions.length ? copy(sessions.at(-1)!) : null
    }),
  }
  const store = { read: () => preferred, write: (model: string) => void (preferred = model) }
  const useCases: WritingUseCases = {
    listModels: new ListModels(gateway),
    getPreferredModel: new GetPreferredModel(store),
    savePreferredModel: new SavePreferredModel(store),
    startPractice: new StartPractice(gateway),
    newSentence: new NewSentence(gateway),
    submitAttempt: new SubmitAttempt(gateway),
    getConversation: new GetConversation(gateway),
    getLatestConversation: new GetLatestConversation(gateway),
    listSentences: new ListSentences(gateway),
  }
  return {
    gateway,
    useCases,
    /** The remembered model, as the next visit would read it. */
    preferred: () => preferred,
    /** Changes which models are installed, as if on the server. */
    setModels: (next: ModelCatalog) => void (catalog = next),
    /** The id of the newest saved session, if any. */
    latestId: () => sessions.at(-1)?.id,
    /** The next call of `method` rejects with `error`. */
    failNext(method: keyof WritingGateway, error: unknown) {
      ;(failures[method] ??= []).push(error)
    },
    /** Calls of `method` wait until the returned function is called. */
    hold(method: keyof WritingGateway) {
      let release = () => {}
      gates[method] = new Promise<void>((resolve) => (release = resolve))
      return release
    },
  }
}
