import { describe, expect, test } from 'vitest'
import { FakeAudioPlayer, FakeTimer, flush } from '../fakes'
import { PracticeRuntime } from '../../application/practice-runtime'
import { SelectAudio } from '../../application/select-audio'
import { SetPlaybackRate } from '../../application/set-playback-rate'
import { StartPractice } from '../../application/start-practice'
import { StopPractice } from '../../application/stop-practice'
import { UpdatePractice } from '../../application/update-practice'

const audio = { id: '1', name: 'Once 02', src: '/once.m4a', duration: 30 }
const input = { audio, range: { start: 1, end: 4 }, settings: { tws: 2, tra: 3 } }
const form = { audio, tws: '5', tra: '4', start: '2', end: '6' }

function setup(player: FakeAudioPlayer, timer: FakeTimer) {
  const runtime = new PracticeRuntime()
  return {
    runtime,
    start: new StartPractice(player, timer, runtime),
    update: new UpdatePractice(runtime),
    stop: new StopPractice(player, runtime),
    rate: new SetPlaybackRate(player, runtime),
    select: new SelectAudio(player, runtime),
  }
}

describe('SetPlaybackRate', () => {
  test('sets the player speed and keeps it for the next audio', async () => {
    // Arrange
    const player = new FakeAudioPlayer()
    const app = setup(player, new FakeTimer())

    // Act
    const result = app.rate.execute(1.5)
    await app.select.execute(audio)

    // Assert
    expect(result).toEqual({ ok: true, value: 1.5 })
    expect(player.rates).toEqual([1.5, 1.5])
  })

  test('rejects a speed out of bounds and leaves the player alone', () => {
    // Arrange
    const player = new FakeAudioPlayer()
    const app = setup(player, new FakeTimer())

    // Act
    const result = app.rate.execute(3)

    // Assert
    expect(result.ok).toBe(false)
    expect(player.rates).toEqual([])
  })
})

describe('UpdatePractice', () => {
  test('changes TWS, TRA and range of a running cycle without pausing', async () => {
    // Arrange
    const player = new FakeAudioPlayer({ instantPlays: 0 })
    const app = setup(player, new FakeTimer())
    const running = app.start.execute(input)
    await flush()

    // Act
    const result = app.update.execute(form)

    // Assert
    expect(result.ok).toBe(true)
    expect(app.runtime.session?.state).toBe('playing')
    expect(app.runtime.session?.settings).toEqual({ tws: 5, tra: 4 })
    expect(player.currentRange?.()).toEqual({ start: 1, end: 6 })
    expect(player.pauseCalls).toBe(0)
    app.stop.execute()
    await running
  })

  test('keeps the running wait and uses the new TWS for the next one', async () => {
    // Arrange
    const player = new FakeAudioPlayer()
    const timer = new FakeTimer(0)
    const app = setup(player, timer)
    const running = app.start.execute({ ...input, settings: { tws: 2, tra: 1 } })
    await flush()

    // Act
    app.update.execute({ ...form, tra: '1', tws: '7' })
    await flush()

    // Assert: the wait of 2 s was not restarted; the session now holds 7 s for the next wait
    expect(timer.waits).toEqual([2])
    expect(app.runtime.session?.state).toBe('waiting')
    expect(app.runtime.session?.settings.tws).toBe(7)
    app.stop.execute()
    await running
  })

  test('keeps the old values and returns the error when the input is invalid', async () => {
    // Arrange
    const player = new FakeAudioPlayer({ instantPlays: 0 })
    const app = setup(player, new FakeTimer())
    const running = app.start.execute(input)
    await flush()

    // Act
    const result = app.update.execute({ ...form, tws: '0' })

    // Assert
    expect(result.ok).toBe(false)
    expect(app.runtime.session?.settings).toEqual({ tws: 2, tra: 3 })
    expect(app.runtime.session?.state).toBe('playing')
    app.stop.execute()
    await running
  })

  test('does nothing when no cycle is running', () => {
    // Arrange
    const app = setup(new FakeAudioPlayer(), new FakeTimer())

    // Act
    const result = app.update.execute(form)

    // Assert
    expect(result.ok).toBe(true)
    expect(app.runtime.session).toBeUndefined()
  })
})

describe('StopPractice', () => {
  test('silences the audio, aborts the loop and drops the session', async () => {
    // Arrange
    const player = new FakeAudioPlayer({ instantPlays: 0 })
    const app = setup(player, new FakeTimer())
    const states: string[] = []
    app.runtime.subscribe((s) => states.push(s.state))
    const running = app.start.execute(input)
    await flush()

    // Act
    app.stop.execute()
    await running

    // Assert
    expect(player.pauseCalls).toBe(1)
    expect(app.runtime.session).toBeUndefined()
    expect(states.at(-1)).toBe('idle')
  })
})
