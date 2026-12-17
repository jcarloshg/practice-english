import { useMemo, useState, type ReactNode } from 'react'
import { splitScript } from '../../domain/script'
import type { RegisterWordClickUseCase } from '../../ports/inbound/use-cases'
import { Card } from './Card'
import { Message } from './Message'

interface Props {
  audioId: string
  script: string
  registerWordClick: RegisterWordClickUseCase
  /** Shown above the text, in the same card (the waveform). */
  children?: ReactNode
}

/** Shows the script with every word as a button; a click counts it as a hard word. */
export function ScriptView({ audioId, script, registerWordClick, children }: Props) {
  const tokens = useMemo(() => splitScript(script), [script])
  const [error, setError] = useState<string>()
  const [saved, setSaved] = useState<string>()
  const [blurred, setBlurred] = useState(false)

  async function click(text: string) {
    setError(undefined)
    const result = await registerWordClick.execute(audioId, text)
    if (result.ok) {
      const count = result.value
      setSaved(`Saved "${text}" as a hard word (${count} ${count === 1 ? 'click' : 'clicks'}).`)
    } else {
      setSaved(undefined)
      setError(result.error.message)
    }
  }

  if (tokens.length === 0)
    return (
      <Card id="script" title="Read along" emphasis>
        {children}
        <Message tone="info" text="This audio has no script." />
      </Card>
    )

  return (
    <Card
      id="script"
      title="Read along"
      emphasis
    >
      {children && <div className="flex flex-col gap-2 border-b border-border pb-6">{children}</div>}
      <div className="flex flex-col gap-2">
      <p className="text-sm text-muted">{blurred ? 'Turn off the blur to click words.' : 'Click a word you could not understand.'}</p>
      <p id="script-text" data-testid="script-text" className={`max-w-2xl text-2xl leading-[3rem] text-heading ${blurred ? 'blur-sm select-none' : ''}`}>
        {tokens.map((token, index) =>
          token.kind === 'word' ? (
            <button
              key={index}
              type="button"
              disabled={blurred}
              onClick={() => void click(token.text)}
              className="min-h-10 min-w-10 cursor-pointer rounded-lg px-1 underline decoration-border decoration-2 underline-offset-4 enabled:hover:bg-tint-info enabled:hover:decoration-muted enabled:active:bg-tint-primary disabled:cursor-not-allowed"
            >
              {token.text}
            </button>
          ) : (
            <span key={index}>{token.text}</span>
          ),
        )}
      </p>
      <p role="status" className="min-h-6 text-sm text-muted">
        {saved && <><span aria-hidden="true">&#10003; </span>{saved}</>}
      </p>
      {error && <Message text={error} />}
      </div>
      <div className="flex flex-col gap-4">
        <label className="flex min-h-11 cursor-pointer items-center gap-3 self-start font-semibold text-heading">
          <button
            type="button"
            role="switch"
            aria-checked={blurred}
            aria-controls="script-text"
            aria-label="Blur script"
            onClick={() => setBlurred((current) => !current)}
            className={`relative h-8 w-14 shrink-0 rounded-full border border-border transition-colors ${blurred ? 'bg-primary' : 'bg-bg'}`}
          >
            <span
              aria-hidden="true"
              className={`absolute top-1/2 left-1 h-6 w-6 -translate-y-1/2 rounded-full border border-border bg-surface transition-transform ${blurred ? 'translate-x-6' : ''}`}
            />
          </button>
          <span aria-hidden="true">{blurred ? 'Script blurred' : 'Script clear'}</span>
        </label>
      </div>
    </Card>
  )
}
