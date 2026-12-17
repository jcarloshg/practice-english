export const writeKeys = {
  all: ['write'] as const,
  latest: () => [...writeKeys.all, 'latest'] as const,
  session: (id: number) => [...writeKeys.all, 'session', id] as const,
}
