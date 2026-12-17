import type { HomeAudio, TopWord } from '../../domain/home'
import type { HomeError } from '../../domain/errors'
import type { Result } from '../../domain/result'

export interface GetTopWordsUseCase {
  execute(): Promise<Result<TopWord[], HomeError>>
}

export interface ListAudiosByWordUseCase {
  execute(word: string): Promise<Result<HomeAudio[], HomeError>>
}

export interface HomeUseCases {
  getTopWords: GetTopWordsUseCase
  listAudiosByWord: ListAudiosByWordUseCase
}
