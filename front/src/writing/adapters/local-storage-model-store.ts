import type { ModelPreferenceStore } from '../ports/outbound/model-preference-store'

export const MODEL_STORAGE_KEY = 'write.model'

/** Blocked or full storage only loses the memory of the choice, never the page. */
export class LocalStorageModelStore implements ModelPreferenceStore {
  read(): string | undefined {
    try {
      return localStorage.getItem(MODEL_STORAGE_KEY) ?? undefined
    } catch {
      return undefined
    }
  }

  write(model: string): void {
    try {
      localStorage.setItem(MODEL_STORAGE_KEY, model)
    } catch {
      // the choice still applies until the page is reloaded
    }
  }
}
