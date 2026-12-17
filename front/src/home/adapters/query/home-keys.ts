export const homeKeys = {
  all: ['home'] as const,
  words: () => [...homeKeys.all, 'words'] as const,
  audiosByWord: (word: string) => [...homeKeys.all, 'audios', word] as const,
}
