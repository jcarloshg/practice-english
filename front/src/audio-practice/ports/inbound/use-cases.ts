import type { SessionState } from '../../domain/practice-session'
import type { AudioNotFound, CatalogUnavailable, ClickFailed, LoadFailed, NoAudios, WaveformFailed } from '../../application/errors'
import type { Audio } from '../../domain/audio'
import type { InvalidInput } from '../../domain/invalid-input'
import type { PracticeSettings } from '../../domain/practice-settings'
import type { Range } from '../../domain/range'
import type { Result } from '../../domain/result'

export interface ListAudiosUseCase {
  execute(): Promise<Result<Audio[], NoAudios | CatalogUnavailable>>
}

export interface GetAudioUseCase {
  /** Requests one audio by its id (used by deep links such as /listening?audio=3). */
  execute(id: string): Promise<Result<Audio, AudioNotFound | CatalogUnavailable>>
}

export interface SelectAudioUseCase {
  /** Returns the audio with its duration filled in. */
  execute(audio: Audio): Promise<Result<Audio, LoadFailed>>
}

export interface LoadWaveformUseCase {
  /** Peaks between 0 and 1, one per bar of the waveform. */
  execute(audio: Audio): Promise<Result<number[], WaveformFailed>>
}

export interface ConfigurePracticeInput {
  audio: Audio
  tws: unknown
  tra: unknown
  start?: unknown
  end?: unknown
}

export interface ConfigurePracticeUseCase {
  execute(input: ConfigurePracticeInput): Result<{ settings: PracticeSettings; range: Range }, InvalidInput>
}

export interface StartPracticeInput {
  audio: Audio
  range: Range
  settings: PracticeSettings
}

export interface StartPracticeUseCase {
  /** Runs the cycle; resolves once the user pauses. */
  execute(input: StartPracticeInput): Promise<void>
}

export interface PausePracticeUseCase {
  execute(): void
}

export interface ResumePracticeUseCase {
  /** Continues from the paused position; resolves once the user pauses again. */
  execute(): Promise<void>
}

export interface SetPlaybackRateUseCase {
  /** Sets the speed (1 = normal) now, also while playing, and keeps it for the next audios. */
  execute(rate: unknown): Result<number, InvalidInput>
}

export interface UpdatePracticeUseCase {
  /** Applies new TWS, TRA or range to a running cycle without stopping the audio; no-op when not running. */
  execute(input: ConfigurePracticeInput): Result<void, InvalidInput>
}

export interface StopPracticeUseCase {
  /** Silences the audio and drops the session (used when the user leaves the page). */
  execute(): void
}

export interface RegisterWordClickUseCase {
  /** Counts a click on a script word; resolves with the word's new total. */
  execute(audioId: string, rawWord: string): Promise<Result<number, ClickFailed>>
}

/** Everything the UI can call; the composition root builds it. */
export interface AudioPracticeUseCases {
  listAudios: ListAudiosUseCase
  getAudio: GetAudioUseCase
  selectAudio: SelectAudioUseCase
  loadWaveform: LoadWaveformUseCase
  configurePractice: ConfigurePracticeUseCase
  startPractice: StartPracticeUseCase
  pausePractice: PausePracticeUseCase
  resumePractice: ResumePracticeUseCase
  registerWordClick: RegisterWordClickUseCase
  setPlaybackRate: SetPlaybackRateUseCase
  updatePractice: UpdatePracticeUseCase
  stopPractice: StopPracticeUseCase
  /** Calls the listener on every session change; returns an unsubscribe function. */
  onSessionChange(listener: (state: SessionState) => void): () => void
}
