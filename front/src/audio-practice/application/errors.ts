export interface NoAudios {
  kind: 'NoAudios'
  message: string
}

export interface LoadFailed {
  kind: 'LoadFailed'
  message: string
}

export const noAudios = (): NoAudios => ({ kind: 'NoAudios', message: 'Not audios available' })

export const loadFailed = (name: string): LoadFailed => ({
  kind: 'LoadFailed',
  message: `Could not load "${name}"`,
})
