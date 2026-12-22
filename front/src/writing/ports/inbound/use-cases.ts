import type { WritingError } from '../../domain/errors'
import type { ModelCatalog } from '../../domain/models'
import type { Result } from '../../domain/result'
import type { Attempt, Conversation, SentenceSummary } from '../../domain/writing'

export interface StartPracticeUseCase {
  execute(grammar: string, model?: string): Promise<Result<Conversation, WritingError>>
}
export interface NewSentenceUseCase {
  execute(sessionId: number, model?: string): Promise<Result<Conversation, WritingError>>
}
export interface SubmitAttemptUseCase {
  execute(sentenceId: number, answer: string, model?: string): Promise<Result<Attempt, WritingError>>
}
export interface GetConversationUseCase {
  execute(sessionId: number): Promise<Result<Conversation, WritingError>>
}
export interface GetLatestConversationUseCase {
  execute(): Promise<Result<Conversation | null, WritingError>>
}
export interface ListSentencesUseCase {
  execute(): Promise<Result<SentenceSummary[], WritingError>>
}

export interface ListModelsUseCase {
  execute(): Promise<Result<ModelCatalog, WritingError>>
}
export interface GetPreferredModelUseCase {
  execute(): string | undefined
}
export interface SavePreferredModelUseCase {
  execute(model: string): void
}

export interface WritingUseCases {
  listModels: ListModelsUseCase
  getPreferredModel: GetPreferredModelUseCase
  savePreferredModel: SavePreferredModelUseCase
  startPractice: StartPracticeUseCase
  newSentence: NewSentenceUseCase
  submitAttempt: SubmitAttemptUseCase
  getConversation: GetConversationUseCase
  getLatestConversation: GetLatestConversationUseCase
  listSentences: ListSentencesUseCase
}
