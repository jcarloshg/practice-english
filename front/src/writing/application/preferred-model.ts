import type { GetPreferredModelUseCase, SavePreferredModelUseCase } from '../ports/inbound/use-cases'
import type { ModelPreferenceStore } from '../ports/outbound/model-preference-store'

export class GetPreferredModel implements GetPreferredModelUseCase {
  private readonly store: ModelPreferenceStore

  constructor(store: ModelPreferenceStore) {
    this.store = store
  }

  execute() {
    return this.store.read()
  }
}

export class SavePreferredModel implements SavePreferredModelUseCase {
  private readonly store: ModelPreferenceStore

  constructor(store: ModelPreferenceStore) {
    this.store = store
  }

  execute(model: string) {
    this.store.write(model)
  }
}
