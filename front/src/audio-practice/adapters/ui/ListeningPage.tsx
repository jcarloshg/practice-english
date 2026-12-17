import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import type { Audio } from '../../domain/audio'
import type { Range } from '../../domain/range'
import type { SessionState } from '../../domain/practice-session'
import type { AudioPracticeUseCases } from '../../ports/inbound/use-cases'
import { Card } from './Card'
import { AudioList } from './AudioList'
import { Message } from './Message'
import { PlaybackRateSlider } from './PlaybackRateSlider'
import { DEFAULT_PLAYBACK_RATE } from '../../domain/playback-rate'
import { PlayerControls } from './PlayerControls'
import { Waveform } from './Waveform'
import { ScriptView } from './ScriptView'
import { PracticeSettingsForm, type SettingsValues } from './PracticeSettingsForm'

// Text of the NoAudios error from the application layer.
const emptyMessage = 'Not audios available'
// TWS and TRA start at 3; the range is empty (whole audio).
const defaultSettings: SettingsValues = { tws: '3', tra: '3', start: '', end: '' }

export function ListeningPage({ useCases }: { useCases: AudioPracticeUseCases }) {
  const [params] = useSearchParams()
  const requestedId = params.get('audio')
  const [audios, setAudios] = useState<Audio[]>([])
  const [loaded, setLoaded] = useState(false)
  const [selected, setSelected] = useState<Audio>()
  const [values, setValues] = useState(defaultSettings)
  const [state, setState] = useState<SessionState>('idle')
  const [message, setMessage] = useState<string>()
  const [rate, setRate] = useState(DEFAULT_PLAYBACK_RATE)
  // A paused session may only be resumed while audio and settings are unchanged.
  const [changed, setChanged] = useState(false)
  const [waveform, setWaveform] = useState<{ status: 'loading' | 'ready' | 'error'; peaks: number[] }>({
    status: 'loading',
    peaks: [],
  })

  useEffect(() => {
    void useCases.listAudios.execute().then((result) => {
      if (result.ok) setAudios(result.value)
      else setMessage(result.error.message)
      setLoaded(true)
    })
    return useCases.onSessionChange(setState)
  }, [useCases])

  // Leaving the page turns the audio off.
  useEffect(() => () => useCases.stopPractice.execute(), [useCases])

  // A link such as /listening?audio=3 requests that audio by its id and selects it.
  useEffect(() => {
    if (!requestedId) return
    let current = true
    void useCases.getAudio.execute(requestedId).then((result) => {
      if (!current) return
      if (result.ok) void select(result.value)
      else setMessage(result.error.message)
    })
    return () => {
      current = false
    }
    // select only uses stable use cases and state setters
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [requestedId, useCases])

  async function select(audio: Audio) {
    useCases.pausePractice.execute()
    setMessage(undefined)
    setChanged(true)
    const result = await useCases.selectAudio.execute(audio)
    if (result.ok) {
      setSelected(result.value)
      void showWaveform(result.value)
    } else {
      setSelected(undefined)
      setMessage(result.error.message)
    }
  }

  // Ignores a late answer when another audio was selected meanwhile.
  const latest = useRef<string>(undefined)
  async function showWaveform(audio: Audio) {
    latest.current = audio.id
    setWaveform({ status: 'loading', peaks: [] })
    const result = await useCases.loadWaveform.execute(audio)
    if (latest.current !== audio.id) return
    if (result.ok) setWaveform({ status: 'ready', peaks: result.value })
    else {
      setWaveform({ status: 'error', peaks: [] })
      setMessage(result.error.message)
    }
  }

  const running = state === 'playing' || state === 'waiting'

  // While the cycle runs, new TWS, TRA or range apply at once without stopping the audio.
  function applyValues(next: SettingsValues) {
    setValues(next)
    setChanged(true)
    if (!running || !selected) return
    const result = useCases.updatePractice.execute({ audio: selected, ...next })
    setMessage(result.ok ? undefined : result.error.message)
  }

  function changeRate(next: number) {
    const result = useCases.setPlaybackRate.execute(next)
    if (result.ok) setRate(result.value)
    else setMessage(result.error.message)
  }

  function changeRange(range: Range | undefined) {
    applyValues({ ...values, start: range ? String(range.start) : '', end: range ? String(range.end) : '' })
  }

  async function play() {
    setMessage(undefined)
    try {
      if (state === 'paused' && !changed) {
        await useCases.resumePractice.execute()
        return
      }
      if (!selected) return
      const config = useCases.configurePractice.execute({ audio: selected, ...values })
      if (!config.ok) return setMessage(config.error.message)
      setChanged(false)
      await useCases.startPractice.execute({ audio: selected, ...config.value })
    } catch {
      useCases.pausePractice.execute()
      setMessage('Playback was blocked or failed. Press Play again.')
    }
  }

  return (
    <section className="flex flex-col gap-6">
      <header className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <h1 className="text-[28px] leading-tight font-bold text-heading">Listening</h1>
          <p className="max-w-2xl text-text">
            Pick an audio, read its script and replay it. Click the words you could not understand.
          </p>
        </div>
      </header>
      {message && <Message tone={message === emptyMessage ? 'info' : 'error'} text={message} />}
      <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-[2fr_minmax(280px,1fr)]">
      {selected ? (
        <ScriptView
          audioId={selected.id}
          script={selected.script ?? ''}
          registerWordClick={useCases.registerWordClick}
        >
          {selected.duration !== undefined && (
            <Waveform
              status={waveform.status}
              peaks={waveform.peaks}
              duration={selected.duration}
              start={values.start}
              end={values.end}
              onRangeChange={changeRange}
            />
          )}
        </ScriptView>
      ) : (
        <Card id="script" title="Read along" emphasis>
          <p className="text-muted">The waveform and the script appear here after you select an audio.</p>
        </Card>
      )}
      <Card id="practice" title="Practice settings">
        <PracticeSettingsForm values={values} onChange={applyValues} />
        <PlaybackRateSlider value={rate} onChange={changeRate} />
        <PlayerControls
          state={state}
          disabled={!selected}
          onPlay={play}
          onPause={() => useCases.pausePractice.execute()}
        />
      </Card>
      </div>
      <AudioList audios={audios} loading={!loaded} selectedId={selected?.id} onSelect={select} />
    </section>
  )
}
