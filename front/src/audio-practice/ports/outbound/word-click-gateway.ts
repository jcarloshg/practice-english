export interface WordClickGateway {
  /** Counts one click on the word; resolves with the new total. */
  register(audioId: string, word: string): Promise<number>
}
