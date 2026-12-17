import type { Audio } from '../../domain/audio'
import type { Range } from '../../domain/range'

export interface AudioPlayer {
  /** Rejects when the audio cannot be loaded or played by the browser. */
  load(audio: Audio): Promise<{ duration: number }>
  /**
   * Resolves when the range ends, or 'aborted' when the signal fires.
   * A function is read on every check, so a new end applies while the audio plays.
   */
  playRange(range: Range | (() => Range), signal: AbortSignal): Promise<'ended' | 'aborted'>
  /** 1 is normal speed; the pitch is preserved. */
  setPlaybackRate(rate: number): void
  pause(): void
  position(): number
}
