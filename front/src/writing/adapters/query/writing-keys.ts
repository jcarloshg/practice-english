export const writeKeys = {
  all: ['write'] as const,
  latest: () => [...writeKeys.all, 'latest'] as const,
  sentences: () => [...writeKeys.all, 'sentences'] as const,
  session: (id: number) => [...writeKeys.all, 'session', id] as const,
}
