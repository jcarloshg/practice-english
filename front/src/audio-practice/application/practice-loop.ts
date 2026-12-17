import { repetitionFinished, waitElapsed } from '../domain/practice-session'
import type { AudioPlayer } from '../ports/outbound/audio-player'
import type { Timer } from '../ports/outbound/timer'
import type { PracticeRuntime } from './practice-runtime'

/** Plays range x TRA, waits TWS, and repeats until the runtime's signal aborts (pause). */
export async function runPracticeLoop(
  runtime: PracticeRuntime,
  player: AudioPlayer,
  timer: Timer,
  signal: AbortSignal,
): Promise<void> {
  while (!signal.aborted && runtime.session) {
    const session = runtime.session

    if (session.state === 'playing') {
      // After a resume, position is mid-range; otherwise it is the range start.
      // The end is read live, so a range changed during playback applies at once.
      const start = session.position
      const outcome = await player.playRange(
        () => ({ start, end: runtime.session?.range.end ?? session.range.end }),
        signal,
      )
      if (outcome === 'aborted' || signal.aborted) return
      const next = repetitionFinished(session)
      if (!next.ok) return
      runtime.update(next.value)
    } else if (session.state === 'waiting') {
      const outcome = await timer.wait(session.settings.tws, signal)
      if (outcome === 'aborted' || signal.aborted) return
      const next = waitElapsed(session)
      if (!next.ok) return
      runtime.update(next.value)
    } else {
      return
    }
  }
}
