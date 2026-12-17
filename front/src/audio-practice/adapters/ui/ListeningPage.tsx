import { useEffect, useRef, useState } from 'react'
import type { Audio } from '../../domain/audio'
import type { Range } from '../../domain/range'
import type { SessionState } from '../../domain/practice-session'
import type { AudioPracticeUseCases } from '../../ports/inbound/use-cases'
import { AudioList } from './AudioList'
import { Message } from './Message'
import { PlayerControls } from './PlayerControls'
import { Waveform } from './Waveform'
import { ScriptView } from './ScriptView'
import { PracticeSettingsForm, type SettingsValues } from './PracticeSettingsForm'

const emptySettings: SettingsValues = { tws: '', tra: '', start: '', end: '' }

export function ListeningPage({ useCases }: { useCases: AudioPracticeUseCases }) {
  const [audios, setAudios] = useState<Audio[]>([])
  const [loaded, setLoaded] = useState(false)
  const [selected, setSelected] = useState<Audio>()
  const [values, setValues] = useState(emptySettings)
  const [state, setState] = useState<SessionState>('idle')
  const [message, setMessage] = useState<string>()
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

  function changeRange(range: Range | undefined) {
    setValues((current) => ({ ...current, start: range ? String(range.start) : '', end: range ? String(range.end) : '' }))
    setChanged(true)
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
      <h1 className="text-[28px] font-bold text-heading">Listening</h1>
      {loaded && audios.length === 0 && <Message tone="info" text="Not audios available" />}
      <AudioList audios={audios} selectedId={selected?.id} onSelect={select} />
      {selected?.duration !== undefined && (
        <Waveform
          status={waveform.status}
          peaks={waveform.peaks}
          duration={selected.duration}
          start={values.start}
          end={values.end}
          onRangeChange={changeRange}
        />
      )}
      {selected && (
        <ScriptView
          audioId={selected.id}
          script={selected.script ?? ''}
          registerWordClick={useCases.registerWordClick}
        />
      )}
      <PracticeSettingsForm
        values={values}
        onChange={(next) => {
          setValues(next)
          setChanged(true)
        }}
      />
      <PlayerControls
        state={state}
        disabled={!selected}
        onPlay={play}
        onPause={() => useCases.pausePractice.execute()}
      />
      {message && message !== 'Not audios available' && <Message text={message} />}
    </section>
  )
}
