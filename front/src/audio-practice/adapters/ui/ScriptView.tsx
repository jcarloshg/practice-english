import { useMemo, useState } from 'react'
import { splitScript } from '../../domain/script'
import type { RegisterWordClickUseCase } from '../../ports/inbound/use-cases'
import { Card } from './Card'
import { Message } from './Message'

interface Props {
  audioId: string
  script: string
  registerWordClick: RegisterWordClickUseCase
}

/** Shows the script with every word as a button; a click counts it as a hard word. */
export function ScriptView({ audioId, script, registerWordClick }: Props) {
  const tokens = useMemo(() => splitScript(script), [script])
  const [error, setError] = useState<string>()
  const [saved, setSaved] = useState<string>()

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
      <Card id="script" title="Script">
        <Message tone="info" text="This audio has no script." />
      </Card>
    )

  return (
    <Card id="script" title="Script">
      <p className="text-sm text-muted">Click a word you could not understand. The app counts it as a hard word.</p>
      <p data-testid="script-text" className="max-w-2xl text-lg leading-10 text-text">
        {tokens.map((token, index) =>
          token.kind === 'word' ? (
            <button
              key={index}
              type="button"
              onClick={() => void click(token.text)}
              className="min-h-8 min-w-8 cursor-pointer rounded-lg px-1 hover:bg-tint-info active:bg-tint-primary"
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
    </Card>
  )
}
