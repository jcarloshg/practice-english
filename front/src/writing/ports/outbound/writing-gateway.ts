import type { ModelCatalog } from '../../domain/models'
import type { Attempt, Conversation, SentenceSummary } from '../../domain/writing'

/** Rejects with a `WritingError` when something goes wrong. */
export interface WritingGateway {
  startPractice(grammar: string, model?: string): Promise<Conversation>
  newSentence(sessionId: number, model?: string): Promise<Conversation>
  submitAttempt(sentenceId: number, answer: string, model?: string): Promise<Attempt>
  listModels(): Promise<ModelCatalog>
  getConversation(sessionId: number): Promise<Conversation>
  /** Every practiced sentence, newest first. */
  listSentences(): Promise<SentenceSummary[]>
  /** The newest saved session, or null when there is none yet. */
  getLatestConversation(): Promise<Conversation | null>
}
