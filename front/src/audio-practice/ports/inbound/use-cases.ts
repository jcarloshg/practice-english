import type { LoadFailed, NoAudios } from '../../application/errors'
import type { Audio } from '../../domain/audio'
import type { InvalidInput } from '../../domain/invalid-input'
import type { PracticeSettings } from '../../domain/practice-settings'
import type { Range } from '../../domain/range'
import type { Result } from '../../domain/result'

export interface ListAudiosUseCase {
  execute(): Promise<Result<Audio[], NoAudios>>
}

export interface SelectAudioUseCase {
  /** Returns the audio with its duration filled in. */
  execute(audio: Audio): Promise<Result<Audio, LoadFailed>>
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
