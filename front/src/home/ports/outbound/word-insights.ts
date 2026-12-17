import type { HomeAudio, TopWord } from '../../domain/home'

export interface WordInsights {
  topWords(limit: number): Promise<TopWord[]>
  audiosWithWord(word: string): Promise<HomeAudio[]>
}
