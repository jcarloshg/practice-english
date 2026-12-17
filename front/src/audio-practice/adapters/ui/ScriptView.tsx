import { useMemo, useState } from 'react'
import { splitScript } from '../../domain/script'
import type { RegisterWordClickUseCase } from '../../ports/inbound/use-cases'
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

  async function click(text: string) {
    setError(undefined)
    const result = await registerWordClick.execute(audioId, text)
    if (!result.ok) setError(result.error.message)
  }

  if (tokens.length === 0) return <Message tone="info" text="This audio has no script." />

  return (
    <section aria-label="Script" className="flex flex-col gap-3">
      <p className="text-lg leading-10 text-text">
        {tokens.map((token, index) =>
          token.kind === 'word' ? (
            <button
              key={index}
              type="button"
              onClick={() => void click(token.text)}
              className="min-h-6 min-w-6 cursor-pointer rounded-md px-1 hover:bg-tint-info focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              {token.text}
            </button>
          ) : (
            <span key={index}>{token.text}</span>
          ),
        )}
      </p>
      {error && <Message text={error} />}
    </section>
  )
}
