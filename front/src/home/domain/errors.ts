export interface HomeError {
  kind: 'TopWordsFailed' | 'AudiosFailed'
  message: string
}

export const topWordsFailed = (): HomeError => ({
  kind: 'TopWordsFailed',
  message: 'Could not load your hardest words. Check that the API is running and try again.',
})

export const audiosFailed = (word: string): HomeError => ({
  kind: 'AudiosFailed',
  message: `Could not load the audios that contain "${word}". Try again.`,
})
