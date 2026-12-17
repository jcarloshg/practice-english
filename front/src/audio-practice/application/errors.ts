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

export interface WaveformFailed {
  kind: 'WaveformFailed'
  message: string
}

export const waveformFailed = (name: string): WaveformFailed => ({
  kind: 'WaveformFailed',
  message: `Could not draw the waveform of "${name}". You can still type the range.`,
})

export interface CatalogUnavailable {
  kind: 'CatalogUnavailable'
  message: string
}

export const catalogUnavailable = (): CatalogUnavailable => ({
  kind: 'CatalogUnavailable',
  message: 'Could not load the audios. Check that the API is running.',
})

export interface ClickFailed {
  kind: 'ClickFailed'
  message: string
}

export const clickFailed = (): ClickFailed => ({
  kind: 'ClickFailed',
  message: 'Could not save your click. Check that the API is running.',
})

export interface AudioNotFound {
  kind: 'AudioNotFound'
  message: string
}

export const audioNotFound = (): AudioNotFound => ({
  kind: 'AudioNotFound',
  message: 'That audio does not exist anymore. Pick another one from the list.',
})
