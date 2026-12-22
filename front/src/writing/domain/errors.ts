export type WritingErrorKind = 'validation' | 'model-unavailable' | 'timeout' | 'bad-reply' | 'model-not-enabled' | 'not-found' | 'network'

/** A failure the learner can act on. `message` is plain text, never a raw error (UX-023). */
export interface WritingError {
  kind: WritingErrorKind
  message: string
  /** Set when the API already saved the practice but the model failed, so a retry needs no new grammar. */
  sessionId?: number
}

const DEFAULT_MESSAGES: Record<Exclude<WritingErrorKind, 'validation'>, string> = {
  'model-unavailable': 'The AI model is not available. Make sure it is running and try again.',
  timeout: 'The AI model took too long to answer. Try again.',
  'bad-reply': 'The AI model gave an answer we could not use. Try again.',
  'model-not-enabled': 'That model is not available. Choose another one.',
  'not-found': 'We could not find that practice.',
  network: 'Could not reach the server. Check that the API is running and try again.',
}

export const validationError = (message: string): WritingError => ({ kind: 'validation', message })

export function writingError(kind: Exclude<WritingErrorKind, 'validation'>, sessionId?: number): WritingError {
  return sessionId === undefined ? { kind, message: DEFAULT_MESSAGES[kind] } : { kind, message: DEFAULT_MESSAGES[kind], sessionId }
}

export function isWritingError(value: unknown): value is WritingError {
  return typeof value === 'object' && value !== null && 'kind' in value && 'message' in value
}
