/* A line of code and what it gives: the one way this part of the course shows a small example. */
import { Tokens } from './Tokens'

export function CodeLine({ code, result, lang, strong = false }: { code: string | null; result: string; lang: string; /** The result is the news here: it differs from the language you know. */ strong?: boolean }) {
  if (code === null)
    return (
      <span className="lh-code">
        <span className="lh-code-none">Not here</span>
        <span className="lh-code-out">Use {result}</span>
      </span>
    )
  // "nothing to write", "the first line of the file": words, not code.
  const words = /^(nothing|the) /.test(code)
  return (
    <span className="lh-code">
      {words ? (
        <span className="lh-code-none">{code}</span>
      ) : (
        <code className="lh-code-src" translate="no">
          <Tokens code={code} lang={lang} />
        </code>
      )}
      <span className="lh-code-out" data-strong={strong || undefined}>
        <span aria-hidden="true">→ </span>
        <span className="sr-only">gives </span>
        {result}
      </span>
    </span>
  )
}
