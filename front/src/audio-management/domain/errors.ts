export interface ManageError {
  kind: 'Unavailable' | 'AlreadyExists' | 'InvalidInput' | 'NotFound'
  message: string
}

export const unavailable = (): ManageError => ({
  kind: 'Unavailable',
  message: 'Could not reach the audio service. Check that the API is running and try again.',
})
export const alreadyExists = (): ManageError => ({
  kind: 'AlreadyExists',
  message: 'An audio with this title already exists. Choose another title.',
})
export const invalidInput = (): ManageError => ({
  kind: 'InvalidInput',
  message: 'Check the title and use an mp3, wav, ogg or m4a file.',
})
export const notFound = (): ManageError => ({
  kind: 'NotFound',
  message: 'This audio no longer exists. Reload the list.',
})
