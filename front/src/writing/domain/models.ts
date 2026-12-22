/** The models the learner can choose from; `defaultModel` is null when the server's default is not enabled. */
export interface ModelCatalog {
  models: string[]
  defaultModel: string | null
}

/** The remembered choice while it is still enabled, else the default, else the first; undefined with no models. */
export function resolveModel(preferred: string | undefined, { models, defaultModel }: ModelCatalog): string | undefined {
  if (preferred !== undefined && models.includes(preferred)) return preferred
  return defaultModel ?? models[0]
}
