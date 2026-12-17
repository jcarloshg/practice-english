export interface Audio {
  id: string
  name: string
  src: string
  /** Transcript of the audio; empty or missing when there is none. */
  script?: string
  duration?: number
}
