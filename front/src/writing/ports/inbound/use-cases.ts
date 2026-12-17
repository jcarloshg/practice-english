import type { WritingError } from '../../domain/errors'
import type { Result } from '../../domain/result'
import type { Attempt, Conversation, SentenceSummary } from '../../domain/writing'

export interface StartPracticeUseCase {
  execute(grammar: string): Promise<Result<Conversation, WritingError>>
}
export interface NewSentenceUseCase {
  execute(sessionId: number): Promise<Result<Conversation, WritingError>>
}
export interface SubmitAttemptUseCase {
  execute(sentenceId: number, answer: string): Promise<Result<Attempt, WritingError>>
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

export interface WritingUseCases {
  startPractice: StartPracticeUseCase
  newSentence: NewSentenceUseCase
  submitAttempt: SubmitAttemptUseCase
  getConversation: GetConversationUseCase
  getLatestConversation: GetLatestConversationUseCase
  listSentences: ListSentencesUseCase
}
