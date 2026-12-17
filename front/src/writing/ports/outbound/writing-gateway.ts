import type { Attempt, Conversation } from '../../domain/writing'

/** Rejects with a `WritingError` when something goes wrong. */
export interface WritingGateway {
  startPractice(grammar: string): Promise<Conversation>
  newSentence(sessionId: number): Promise<Conversation>
  submitAttempt(sentenceId: number, answer: string): Promise<Attempt>
  getConversation(sessionId: number): Promise<Conversation>
  /** The newest saved session, or null when there is none yet. */
  getLatestConversation(): Promise<Conversation | null>
}
