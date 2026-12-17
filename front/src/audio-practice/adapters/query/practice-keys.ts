export const practiceKeys = {
  all: ['practice'] as const,
  audios: () => [...practiceKeys.all, 'audios'] as const,
  audio: (id: string) => [...practiceKeys.all, 'audio', id] as const,
  waveform: (id: string) => [...practiceKeys.all, 'waveform', id] as const,
}
