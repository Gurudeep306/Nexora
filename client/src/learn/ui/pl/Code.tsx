import { Fragment, useEffect, useRef, useState, type CSSProperties } from 'react'
import { useReducedMotion } from 'motion/react'
import { highlight, SHIKI_LANG, type ShikiToken } from '@/lib/shiki'
import { tokenize } from '../../engine/code'
import { plInfo, type PlLang } from '../../content/languages/langs'

/*
  Code in the lesson blocks. `CodeText` draws a snippet at once and swaps the
  highlighter's colours in when they arrive. `CodeMorph` changes one snippet
  into another piece by piece: tokens both share glide to their new places,
  the rest fade (@shikijs/magic-move, MIT, fed with our own Shiki worker's
  tokens). It loads on first use, and with reduced motion it just swaps.
*/

/** The highlighter's tokens per line, or null until they arrive (and for languages it doesn't have). */
export function useTokens(code: string, lang: PlLang): ShikiToken[][] | null {
  const [got, setGot] = useState<{ key: string; lines: ShikiToken[][] } | null>(null)
  const key = `${lang}\u0000${code}`
  useEffect(() => {
    const l = SHIKI_LANG[lang]
    if (!l) return
    let live = true
    highlight(code, l).then((lines) => live && setGot({ key, lines }), () => {})
    return () => {
      live = false
    }
  }, [code, lang, key])
  return got?.key === key ? got.lines : null
}

const LONG_WORD = 20

/** Where a narrow box may break inside a word too long for a row: after `::`, `(`, `<` or `.`, and never between a line's indent and its first word. */
export function softBreaks(line: string): Map<number, 'keep' | 'cut'> {
  const at = new Map<number, 'keep' | 'cut'>()
  for (const word of line.matchAll(/\S+/g)) {
    if (word[0].length < LONG_WORD || /["'`]/.test(word[0])) continue
    for (const m of word[0].matchAll(/::|[(<.](?=\w)/g)) at.set(word.index + m.index + m[0].length, 'cut')
  }
  const indent = line.length - line.trimStart().length
  if (indent && indent < line.length) at.set(indent, 'keep')
  return at
}

/** A piece of a line that starts at character `from`, with empty marks at its soft breaks: they hold no text, so copied code stays as it is. */
export function Soft({ text, from, breaks }: { text: string; from: number; breaks: Map<number, 'keep' | 'cut'> }) {
  const cuts = [...breaks].filter(([p]) => p >= from && p < from + text.length).sort((a, b) => a[0] - b[0])
  if (!cuts.length) return <>{text}</>
  return (
    <>
      {text.slice(0, cuts[0][0] - from)}
      {cuts.map(([p, kind], i) => (
        <Fragment key={p}>
          <span className="pl-soft" data-soft={kind} />
          {text.slice(p - from, cuts[i + 1] ? cuts[i + 1][0] - from : undefined)}
        </Fragment>
      ))}
    </>
  )
}

/** One stretch of a line, from character `from` to `to`, in its colours. */
export function Span({ text, tokens, lang, from = 0, to = text.length }: { text: string; tokens?: ShikiToken[]; lang: PlLang; from?: number; to?: number }) {
  const breaks = softBreaks(text)
  let at = tokens ? 0 : from
  if (!tokens)
    return (
      <>
        {tokenize(text.slice(from, to), lang).map((t, i) => {
          const start = at
          at += t.t.length
          return (
            <span key={i} data-tok={t.k}>
              <Soft text={t.t} from={start} breaks={breaks} />
            </span>
          )
        })}
      </>
    )
  return (
    <>
      {tokens.map((t, i) => {
        const a = Math.max(from, at)
        const b = Math.min(to, at + t.t.length)
        const s = t.t.slice(a - at, b - at)
        at += t.t.length
        return s && a < b ? (
          <span key={i} data-sk="" style={t.s}>
            <Soft text={s} from={a} breaks={breaks} />
          </span>
        ) : null
      })}
    </>
  )
}

/** How far a line is set in, for its wrapped rows on a narrow screen (pl-ink.css, lab-ink.css). */
export const setIn = (line: string) => ({ '--in': (line.match(/^\s*/)?.[0] ?? '').replace(/\t/g, '    ').length }) as CSSProperties

export function CodeText({ code: source, lang, numbers = true }: { code: string; lang: PlLang; numbers?: boolean }) {
  const code = source.trimEnd()
  const tokens = useTokens(code, lang)
  return (
    <pre className="plb-code" data-numbers={numbers || undefined} tabIndex={0} aria-label={`${plInfo(lang).label} code`}>
      <code>
        {code.split('\n').map((l, i) => (
          <span key={i} className="plb-line" style={setIn(l)}>
            <Span text={l} tokens={tokens?.[i]} lang={lang} />
            {'\n'}
          </span>
        ))}
      </code>
    </pre>
  )
}

/** Boxes narrower than this wrap long lines; the same width as in pl-ink.css and lab-ink.css. */
const WRAP_BELOW = 560

/** The highlighter's tokens in the mover's shape. */
async function keyed(source: string, lang: PlLang) {
  const code = source.trimEnd()
  const l = SHIKI_LANG[lang]
  if (!l) throw new Error('no highlighter')
  const [{ toKeyedTokens }, lines] = await Promise.all([import('@shikijs/magic-move/core'), highlight(code, l)])
  let offset = 0
  const tokens = lines.map((line) => {
    const out = line.map((t) => {
      const o = { content: t.t, offset, htmlStyle: t.s, htmlClass: 'plb-tok' }
      offset += t.t.length
      return o
    })
    offset += 1
    return out
  })
  return toKeyedTokens(code, tokens, lang)
}

/** Shows `code`; when it changes, the old code turns into the new one. */
export function CodeMorph({ code, lang }: { code: string; lang: PlLang }) {
  const box = useRef<HTMLSpanElement>(null)
  const shown = useRef({ code, lang })
  const [moving, setMoving] = useState(false)
  const still = useReducedMotion()

  useEffect(() => {
    const was = shown.current
    if (was.code === code && was.lang === lang) return
    shown.current = { code, lang }
    // In a narrow find-the-fault box long lines wrap, and the mover knows only whole lines.
    if (still || (box.current?.closest('.plb-gutter')?.clientWidth ?? WRAP_BELOW) < WRAP_BELOW) return
    let live = true
    const run = async () => {
      const [{ MagicMoveRenderer }, { syncTokenKeys }, a, b] = await Promise.all([import('@shikijs/magic-move/renderer'), import('@shikijs/magic-move/core'), keyed(was.code, was.lang), keyed(code, lang)])
      if (!live || !box.current) return
      box.current.replaceChildren()
      const { from, to } = syncTokenKeys(a, b, { splitTokens: true, enhanceMatching: true })
      const mover = new MagicMoveRenderer(box.current, { duration: 620, containerStyle: false })
      mover.replace(from)
      setMoving(true)
      await mover.render(to)
      if (live) setMoving(false)
    }
    run().catch(() => live && setMoving(false))
    return () => {
      live = false
      setMoving(false)
    }
  }, [code, lang, still])

  return (
    <div className="plb-morph" data-moving={moving || undefined}>
      <CodeText code={code} lang={lang} numbers={false} />
      <pre className="plb-code plb-mover" aria-hidden="true">
        <span ref={box} className="shiki-magic-move-container" />
      </pre>
    </div>
  )
}
