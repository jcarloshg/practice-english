import { createPracticeSettings } from '../domain/practice-settings'
import { reconfigure } from '../domain/practice-session'
import { resolveRange } from '../domain/range'
import { invalidInput } from '../domain/invalid-input'
import { fail, ok } from '../domain/result'
import type { ConfigurePracticeInput, UpdatePracticeUseCase } from '../ports/inbound/use-cases'
import type { PracticeRuntime } from './practice-runtime'

export class UpdatePractice implements UpdatePracticeUseCase {
  private readonly runtime: PracticeRuntime

  constructor(runtime: PracticeRuntime) {
    this.runtime = runtime
  }

  execute({ audio, tws, tra, start, end }: ConfigurePracticeInput) {
    const session = this.runtime.session
    if (!session || (session.state !== 'playing' && session.state !== 'waiting')) return ok(undefined)

    const settings = createPracticeSettings({ tws, tra })
    if (!settings.ok) return settings
    if (audio.duration === undefined) return fail(invalidInput('range', 'Select an audio before setting the range'))
    const range = resolveRange({ start, end }, audio.duration)
    if (!range.ok) return range

    const next = reconfigure(session, { settings: settings.value, range: range.value })
    if (!next.ok) return ok(undefined)
    this.runtime.update(next.value)
    return ok(undefined)
  }
}
