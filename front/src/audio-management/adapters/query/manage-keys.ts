export const manageKeys = {
  all: ['manage'] as const,
  list: () => [...manageKeys.all, 'list'] as const,
}
