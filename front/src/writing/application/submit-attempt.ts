import { fail } from '../domain/result'
import { validateAnswer } from '../domain/writing'
import type { SubmitAttemptUseCase } from '../ports/inbound/use-cases'
import type { WritingGateway } from '../ports/outbound/writing-gateway'
import { callGateway } from './call-gateway'

export class SubmitAttempt implements SubmitAttemptUseCase {
  private readonly gateway: WritingGateway

  constructor(gateway: WritingGateway) {
    this.gateway = gateway
  }

  async execute(sentenceId: number, answer: string, model?: string) {
    const valid = validateAnswer(answer)
    if (!valid.ok) return fail(valid.error)
    return callGateway(() => this.gateway.submitAttempt(sentenceId, valid.value, model))
  }
}
