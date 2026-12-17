import { DEFAULT_PLAYBACK_RATE } from '../domain/playback-rate'
import type { PracticeSession } from '../domain/practice-session'

/** Holds the current session and the handle that cancels its loop. Shared by the practice use cases. */
export class PracticeRuntime {
  session: PracticeSession | undefined
  controller: AbortController | undefined
  playbackRate = DEFAULT_PLAYBACK_RATE
  private readonly listeners = new Set<(session: PracticeSession) => void>()

  update(session: PracticeSession) {
    this.session = session
    this.listeners.forEach((listener) => listener(session))
  }

  /** Drops the session; the listeners see it as idle. */
  clear() {
    const session = this.session
    this.session = undefined
    if (session) this.listeners.forEach((listener) => listener({ ...session, state: 'idle' }))
  }

  subscribe(listener: (session: PracticeSession) => void) {
    this.listeners.add(listener)
    return () => {
      this.listeners.delete(listener)
    }
  }
}
