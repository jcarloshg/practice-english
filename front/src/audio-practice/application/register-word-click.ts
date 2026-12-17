import { fail, ok } from '../domain/result'
import { normalizeWord } from '../domain/script'
import type { RegisterWordClickUseCase } from '../ports/inbound/use-cases'
import type { WordClickGateway } from '../ports/outbound/word-click-gateway'
import { clickFailed } from './errors'

export class RegisterWordClick implements RegisterWordClickUseCase {
  private readonly gateway: WordClickGateway

  constructor(gateway: WordClickGateway) {
    this.gateway = gateway
  }

  async execute(audioId: string, rawWord: string) {
    const word = normalizeWord(rawWord)
    if (!word) return fail(clickFailed())
    try {
      return ok(await this.gateway.register(audioId, word))
    } catch {
      return fail(clickFailed())
    }
  }
}
