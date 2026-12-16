import { invalidInput } from '../domain/invalid-input'
import { createPracticeSettings } from '../domain/practice-settings'
import { resolveRange } from '../domain/range'
import { fail, ok } from '../domain/result'
import type { ConfigurePracticeInput, ConfigurePracticeUseCase } from '../ports/inbound/use-cases'

export class ConfigurePractice implements ConfigurePracticeUseCase {
  execute({ audio, tws, tra, start, end }: ConfigurePracticeInput) {
    const settings = createPracticeSettings({ tws, tra })
    if (!settings.ok) return settings

    if (audio.duration === undefined) {
      return fail(invalidInput('range', 'Select an audio before setting the range'))
    }
    const range = resolveRange({ start, end }, audio.duration)
    if (!range.ok) return range

    return ok({ settings: settings.value, range: range.value })
  }
}
