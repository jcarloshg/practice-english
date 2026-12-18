import { parseParts } from '../writing/domain/parts-of-speech'

export interface ListeningSearch {
  audio?: string
}

/** Typed search params of /listening: an unknown or empty `audio` is dropped instead of failing. */
export function validateListeningSearch(search: Record<string, unknown>): ListeningSearch {
  const audio = typeof search.audio === 'number' ? String(search.audio) : search.audio
  return typeof audio === 'string' && audio !== '' ? { audio } : {}
}

export interface WriteSearch {
  session?: number
  /** Comma list of part-of-speech keys in table order, for example `nouns,verbs` (ADR 001). */
  parts?: string
}

/**
 * Typed search params of /write: only a positive whole number is kept. An invalid value is set to `undefined`
 * (not left out), because the router merges the raw parent search into the validated one.
 */
export function validateWriteSearch(search: Record<string, unknown>): WriteSearch {
  const session = typeof search.session === 'string' ? Number(search.session) : search.session
  const parts = parseParts(search.parts)
  return {
    session: typeof session === 'number' && Number.isInteger(session) && session > 0 ? session : undefined,
    ...(parts.length > 0 ? { parts: parts.join(',') } : {}),
  }
}
