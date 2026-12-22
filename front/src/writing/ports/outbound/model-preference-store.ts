/** Remembers the learner's model between visits. Never throws. */
export interface ModelPreferenceStore {
  read(): string | undefined
  write(model: string): void
}
