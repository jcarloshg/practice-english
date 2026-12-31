import { useEffect, useState } from 'react'
import type { Audio } from '../../domain/audio'
import type { Range } from '../../domain/range'
import type { SessionState } from '../../domain/practice-session'
import { errorMessage } from '../../../query/error-message'
import { useUseCases } from '../../../use-cases-context'
import { useAudio } from '../query/use-audio'
import { useAudioList } from '../query/use-audio-list'
import { useRegisterWordClick } from '../query/use-register-word-click'
import { useWaveform } from '../query/use-waveform'
import { Card } from './Card'
import { AudioList } from './AudioList'
import { Message } from './Message'
import { PlaybackRateSlider } from './PlaybackRateSlider'
import { DEFAULT_PLAYBACK_RATE } from '../../domain/playback-rate'
import { PlayerControls } from './PlayerControls'
import { PlayerStatus } from './PlayerStatus'
import { Waveform } from './Waveform'
import { ScriptView } from './ScriptView'
import { PracticeSettingsForm, type SettingsValues } from './PracticeSettingsForm'
import { PageTitle } from '../../../layout/PageTitle'

// Text of the NoAudios error from the application layer.
const emptyMessage = 'Not audios available'
// TWS and TRA start at 3; the range is empty (whole audio).
const defaultSettings: SettingsValues = { tws: '3', tra: '3', start: '', end: '' }

export function ListeningPage({ requestedId }: { requestedId?: string }) {
  const { audioPractice: useCases } = useUseCases()
  const [selected, setSelected] = useState<Audio>()
  const [values, setValues] = useState(defaultSettings)
  const [state, setState] = useState<SessionState>('idle')
  const [message, setMessage] = useState<string>()
  const [rate, setRate] = useState(DEFAULT_PLAYBACK_RATE)
  // A paused session may only be resumed while audio and settings are unchanged.
  const [changed, setChanged] = useState(false)
  const catalog = useAudioList()
  const requested = useAudio(requestedId)
  const waveformQuery = useWaveform(selected)
  const registerWordClick = useRegisterWordClick()
  const audios = catalog.data ?? []
  const waveform = {
    status: waveformQuery.isError ? ('error' as const) : waveformQuery.data ? ('ready' as const) : ('loading' as const),
    peaks: waveformQuery.data ?? [],
  }
  const queryMessage = catalog.isError
    ? errorMessage(catalog.error)
    : requested.isError
      ? errorMessage(requested.error)
      : waveformQuery.isError
        ? errorMessage(waveformQuery.error)
        : undefined
  const shownMessage = message ?? queryMessage

  useEffect(() => useCases.onSessionChange(setState), [useCases])

  // Leaving the page turns the audio off.
  useEffect(() => () => useCases.stopPractice.execute(), [useCases])

  // A link such as /listening?audio=3 selects that audio once it arrives.
  const linked = requested.data
  useEffect(() => {
    if (linked) void select(linked)
    // select only uses stable use cases and state setters
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [linked])

  async function select(audio: Audio) {
    useCases.pausePractice.execute()
    setMessage(undefined)
    setChanged(true)
    const result = await useCases.selectAudio.execute(audio)
    if (result.ok) setSelected(result.value)
    else {
      setSelected(undefined)
      setMessage(result.error.message)
    }
  }

  const running = state === 'playing' || state === 'waiting'
  const position = selected ? audios.findIndex((audio) => audio.id === selected.id) : -1
  const previous = position > 0 ? audios[position - 1] : undefined
  const next = position >= 0 ? audios[position + 1] : undefined
  const controls = (
    <PlayerControls
      state={state}
      disabled={!selected}
      onPlay={play}
      onPause={() => useCases.pausePractice.execute()}
      onPrevious={previous ? () => void select(previous) : undefined}
      onNext={next ? () => void select(next) : undefined}
    />
  )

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
      <header className="z-10 flex flex-col gap-4 border-b border-border bg-background py-4 md:sticky md:top-0">
        <div className="flex flex-col gap-2">
          <PageTitle path="/listening">Listening</PageTitle>
          <p className="max-w-2xl text-foreground">
            Pick an audio, read its script and replay it. Click the words you could not understand.
          </p>
        </div>
      </header>
      {shownMessage && <Message tone={shownMessage === emptyMessage ? 'info' : 'error'} text={shownMessage} />}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[2fr_minmax(280px,1fr)]">
        <div className="flex flex-col gap-6">
        {selected ? (
          <ScriptView
            audioId={selected.id}
            script={selected.script ?? ''}
            registerWordClick={registerWordClick}
            footer={controls}
            action={<PlayerStatus state={state} />}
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
          <Card id="script" title="Read along" emphasis action={<PlayerStatus state={state} />}>
            <p className="text-muted-foreground">The waveform and the script appear here after you select an audio.</p>
            {controls}
          </Card>
        )}
          <Card id="practice" title="Practice settings">
            <PracticeSettingsForm values={values} onChange={applyValues} />
            <PlaybackRateSlider value={rate} onChange={changeRate} />
          </Card>
        </div>
        <div className="lg:sticky lg:top-32">
          <AudioList audios={audios} loading={catalog.isPending} selectedId={selected?.id} onSelect={select} />
        </div>
      </div>
    </section>
  )
}
