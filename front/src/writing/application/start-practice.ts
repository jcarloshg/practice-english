import { fail } from '../domain/result'
import { validateGrammar } from '../domain/writing'
import type { StartPracticeUseCase } from '../ports/inbound/use-cases'
import type { WritingGateway } from '../ports/outbound/writing-gateway'
import { callGateway } from './call-gateway'

export class StartPractice implements StartPracticeUseCase {
  private readonly gateway: WritingGateway

  constructor(gateway: WritingGateway) {
    this.gateway = gateway
  }

  async execute(grammar: string, model?: string) {
    const valid = validateGrammar(grammar)
    if (!valid.ok) return fail(valid.error)
    return callGateway(() => this.gateway.startPractice(valid.value, model))
  }
}
