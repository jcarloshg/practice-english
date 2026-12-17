import type { GetLatestConversationUseCase } from '../ports/inbound/use-cases'
import type { WritingGateway } from '../ports/outbound/writing-gateway'
import { callGateway } from './call-gateway'

export class GetLatestConversation implements GetLatestConversationUseCase {
  private readonly gateway: WritingGateway

  constructor(gateway: WritingGateway) {
    this.gateway = gateway
  }

  execute() {
    return callGateway(() => this.gateway.getLatestConversation())
  }
}
