export interface ListeningSearch {
  audio?: string
}

/** Typed search params of /listening: an unknown or empty `audio` is dropped instead of failing. */
export function validateListeningSearch(search: Record<string, unknown>): ListeningSearch {
  const audio = typeof search.audio === 'number' ? String(search.audio) : search.audio
  return typeof audio === 'string' && audio !== '' ? { audio } : {}
}
