import type { GetConversationUseCase } from '../ports/inbound/use-cases'
import type { WritingGateway } from '../ports/outbound/writing-gateway'
import { callGateway } from './call-gateway'

export class GetConversation implements GetConversationUseCase {
  private readonly gateway: WritingGateway

  constructor(gateway: WritingGateway) {
    this.gateway = gateway
  }

  execute(sessionId: number) {
    return callGateway(() => this.gateway.getConversation(sessionId))
  }
}
