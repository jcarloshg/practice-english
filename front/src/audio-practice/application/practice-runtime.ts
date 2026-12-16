import type { PracticeSession } from '../domain/practice-session'

/** Holds the current session and the handle that cancels its loop. Shared by the practice use cases. */
export class PracticeRuntime {
  session: PracticeSession | undefined
  controller: AbortController | undefined
  private readonly listeners = new Set<(session: PracticeSession) => void>()

  update(session: PracticeSession) {
    this.session = session
    this.listeners.forEach((listener) => listener(session))
  }

  subscribe(listener: (session: PracticeSession) => void) {
    this.listeners.add(listener)
    return () => {
      this.listeners.delete(listener)
    }
  }
}
