export const writeKeys = {
  all: ['write'] as const,
  /** Outside `all`: saving practice data does not change which models are installed. */
  models: () => ['write-models'] as const,
  latest: () => [...writeKeys.all, 'latest'] as const,
  sentences: () => [...writeKeys.all, 'sentences'] as const,
  session: (id: number) => [...writeKeys.all, 'session', id] as const,
}
