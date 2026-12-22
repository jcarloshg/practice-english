import type { NewSentenceUseCase } from '../ports/inbound/use-cases'
import type { WritingGateway } from '../ports/outbound/writing-gateway'
import { callGateway } from './call-gateway'

export class NewSentence implements NewSentenceUseCase {
  private readonly gateway: WritingGateway

  constructor(gateway: WritingGateway) {
    this.gateway = gateway
  }

  execute(sessionId: number, model?: string) {
    return callGateway(() => this.gateway.newSentence(sessionId, model))
  }
}
