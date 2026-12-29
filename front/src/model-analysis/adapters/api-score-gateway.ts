import type { ScoreGateway } from '../ports/model-analysis'

export class ApiScoreGateway implements ScoreGateway {
  private readonly baseUrl: string

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl.replace(/\/+$/, '')
  }

  async listScores() {
    const response = await fetch(`${this.baseUrl}/model-analysis`)
    if (!response.ok) throw new Error('The scores could not be loaded.')
    return response.json()
  }
}
