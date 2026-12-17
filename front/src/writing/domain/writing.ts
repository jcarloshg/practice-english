import { fail, ok, type Result } from './result'
import { validationError, type WritingError } from './errors'

export const PASS_SCORE = 90
export const MAX_GRAMMAR = 200
export const MAX_ANSWER = 500

export interface Attempt {
  id: number
  answer: string
  score: number
  feedback: string
  /** The correct English translation the model suggests; null for attempts saved before it existed. */
  rightAnswer: string | null
  passed: boolean
}

export type SentenceStatus = 'pending' | 'passed'

export interface Sentence {
  id: number
  text: string
  passed: boolean
  status?: SentenceStatus
  model?: string | null
  attempts: Attempt[]
}

export interface Conversation {
  id: number
  grammar: string
  sentences: Sentence[]
}

export const isPassed = (attempt: Pick<Attempt, 'score'>): boolean => attempt.score >= PASS_SCORE

/** Points still missing to pass; 0 once the pass mark is reached. */
export const pointsToPass = (score: number): number => Math.max(0, PASS_SCORE - score)

/** The feedback as separate points: one per line, list markers removed, empty lines dropped. Never empty for a non-empty text. */
export const feedbackPoints = (text: string): string[] => {
  const points = text
    .split(/\r?\n/)
    .map((line) => line.replace(/^\s*(?:[-*\u2022]|\d+[.)])\s+/, '').trim())
    .filter((line) => line !== '' && !/^[-*\u2022]+$/.test(line))
  return points.length > 0 ? points : text.trim() === '' ? [] : [text.trim()]
}

/** The sentence the learner is working on: the newest one. */
export const currentSentence = (conversation: Conversation): Sentence | undefined => conversation.sentences.at(-1)

function validateText(text: string, max: number, empty: string, long: string): Result<string, WritingError> {
  const value = text.trim()
  if (value === '') return fail(validationError(empty))
  if (value.length > max) return fail(validationError(long))
  return ok(value)
}

export const validateGrammar = (text: string) =>
  validateText(text, MAX_GRAMMAR, 'Write the grammar you want to practice.', `Use at most ${MAX_GRAMMAR} characters.`)

export const validateAnswer = (text: string) =>
  validateText(text, MAX_ANSWER, 'Write your English translation.', `Use at most ${MAX_ANSWER} characters.`)

/** One row of the Write home list: a practiced sentence with its grammar, state, best score and model. */
export interface SentenceSummary {
  id: number
  sessionId: number
  text: string
  grammar: string
  status: SentenceStatus
  bestScore: number | null
  attemptsCount: number
  model: string | null
  createdAt: string
}

/** The model that generated a sentence; old sentences were saved without one. */
export const modelLabel = (model: string | null | undefined): string => model || 'Unknown model'

/** What the Write home filters by. `status` and `model` use `'all'` for "no filter". */
export interface SentenceFilters {
  query: string
  status: SentenceStatus | 'all'
  model: string
}

export const noFilters: SentenceFilters = { query: '', status: 'all', model: 'all' }

export const hasFilters = (filters: SentenceFilters): boolean =>
  filters.query.trim() !== '' || filters.status !== 'all' || filters.model !== 'all'

/** Keeps the sentences that match every filter; the text matches the sentence or its grammar, ignoring case. */
export function filterSentences(sentences: SentenceSummary[], filters: SentenceFilters): SentenceSummary[] {
  const query = filters.query.trim().toLowerCase()
  return sentences.filter(
    (sentence) =>
      (query === '' || sentence.text.toLowerCase().includes(query) || sentence.grammar.toLowerCase().includes(query)) &&
      (filters.status === 'all' || sentence.status === filters.status) &&
      (filters.model === 'all' || modelLabel(sentence.model) === filters.model),
  )
}

/** The models present in the list, for the model filter. */
export const modelsOf = (sentences: SentenceSummary[]): string[] => [...new Set(sentences.map((s) => modelLabel(s.model)))].sort()
