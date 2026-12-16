import type { Audio } from '../../domain/audio'
import type { Range } from '../../domain/range'

export interface AudioPlayer {
  /** Rejects when the audio cannot be loaded or played by the browser. */
  load(audio: Audio): Promise<{ duration: number }>
  /** Resolves when the range ends, or 'aborted' when the signal fires. */
  playRange(range: Range, signal: AbortSignal): Promise<'ended' | 'aborted'>
  pause(): void
  resume(): Promise<void>
  position(): number
}
