export interface ManagedAudio {
  id: string
  name: string
  script: string
  /** Where the audio file can be played from. */
  src?: string
  /** ISO-8601 UTC time of the last create or update; missing for audios made before it was recorded. */
  updatedAt?: string
}

/** True when the query (case-insensitive) is the id, part of the title, or part of the script. */
export function matchesQuery(audio: ManagedAudio, query: string): boolean {
  const q = query.trim().toLowerCase()
  if (!q) return true
  return audio.id === q || audio.name.toLowerCase().includes(q) || audio.script.toLowerCase().includes(q)
}
