import { describe, expect, test } from 'vitest'
import { FakeAudioPlayer, FakeTimer, flush } from '../fakes'
import { PausePractice } from '../../application/pause-practice'
import { PracticeRuntime } from '../../application/practice-runtime'
import { ResumePractice } from '../../application/resume-practice'
import { StartPractice } from '../../application/start-practice'

const input = {
  audio: { id: '1', name: 'Once 02', src: '/once.m4a', duration: 30 },
  range: { start: 1, end: 4 },
  settings: { tws: 2, tra: 3 },
}

function setup(player: FakeAudioPlayer, timer: FakeTimer) {
  const runtime = new PracticeRuntime()
  return {
    runtime,
    start: new StartPractice(player, timer, runtime),
    pause: new PausePractice(player, runtime),
    resume: new ResumePractice(player, timer, runtime),
  }
}

describe('practice loop', () => {
  test('plays the range TRA times then waits TWS', async () => {
    // Arrange
    const player = new FakeAudioPlayer()
    const timer = new FakeTimer(0)
    const app = setup(player, timer)

    // Act
    const running = app.start.execute(input)
    await flush()

    // Assert
    expect(player.played).toHaveLength(3)
    expect(player.played[0]).toEqual({ start: 1, end: 4 })
    expect(timer.waits).toEqual([2])
    expect(app.runtime.session?.state).toBe('waiting')
    app.pause.execute()
    await running
  })

  test('keeps cycling without any input until paused', async () => {
    // Arrange
    const player = new FakeAudioPlayer()
    const timer = new FakeTimer(2)
    const app = setup(player, timer)

    // Act
    const running = app.start.execute(input)
    await flush()

    // Assert: 3 cycles started (third wait still pending), nothing stopped it
    expect(player.played).toHaveLength(9)
    expect(timer.waits).toHaveLength(3)
    app.pause.execute()
    await running
  })

  test('pausing during a wait cancels it and plays nothing afterward', async () => {
    // Arrange
    const player = new FakeAudioPlayer()
    const timer = new FakeTimer(0)
    const app = setup(player, timer)
    const running = app.start.execute(input)
    await flush()

    // Act
    app.pause.execute()
    await running
    await flush()

    // Assert
    expect(app.runtime.session?.state).toBe('paused')
    expect(player.played).toHaveLength(3)
  })

  test('pausing during playback aborts the play and pauses the player', async () => {
    // Arrange
    const player = new FakeAudioPlayer({ instantPlays: 0, position: 2.5 })
    const timer = new FakeTimer()
    const app = setup(player, timer)
    const running = app.start.execute(input)
    await flush()

    // Act
    app.pause.execute()
    await running

    // Assert
    expect(player.pauseCalls).toBe(1)
    expect(timer.waits).toHaveLength(0)
    expect(app.runtime.session).toMatchObject({ state: 'paused', position: 2.5 })
  })

  test('resumes playback from the paused position', async () => {
    // Arrange
    const player = new FakeAudioPlayer({ instantPlays: 0, position: 2.5 })
    const app = setup(player, new FakeTimer())
    const running = app.start.execute(input)
    await flush()
    app.pause.execute()
    await running

    // Act
    const resumed = app.resume.execute()
    await flush()

    // Assert
    expect(player.played.at(-1)).toEqual({ start: 2.5, end: 4 })
    expect(app.runtime.session?.state).toBe('playing')
    app.pause.execute()
    await resumed
  })

  test('resuming a paused wait waits the full TWS again', async () => {
    // Arrange
    const player = new FakeAudioPlayer()
    const timer = new FakeTimer(0)
    const app = setup(player, timer)
    const running = app.start.execute(input)
    await flush()
    app.pause.execute()
    await running

    // Act
    const resumed = app.resume.execute()
    await flush()

    // Assert
    expect(timer.waits).toEqual([2, 2])
    app.pause.execute()
    await resumed
  })
})
