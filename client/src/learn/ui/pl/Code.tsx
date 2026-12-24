import { useEffect, useRef, useState } from 'react'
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

/** One stretch of a line, from character `from` to `to`, in its colours. */
export function Span({ text, tokens, lang, from = 0, to = text.length }: { text: string; tokens?: ShikiToken[]; lang: PlLang; from?: number; to?: number }) {
  if (!tokens) return <>{tokenize(text.slice(from, to), lang).map((t, i) => <span key={i} data-tok={t.k}>{t.t}</span>)}</>
  let at = 0
  return (
    <>
      {tokens.map((t, i) => {
        const a = Math.max(from, at)
        const b = Math.min(to, at + t.t.length)
        const s = t.t.slice(a - at, b - at)
        at += t.t.length
        return s && a < b ? (
          <span key={i} data-sk="" style={t.s}>
            {s}
          </span>
        ) : null
      })}
    </>
  )
}

export function CodeText({ code: source, lang, numbers = true }: { code: string; lang: PlLang; numbers?: boolean }) {
  const code = source.trimEnd()
  const tokens = useTokens(code, lang)
  return (
    <pre className="plb-code" data-numbers={numbers || undefined} tabIndex={0} aria-label={`${plInfo(lang).label} code`}>
      <code>
        {code.split('\n').map((l, i) => (
          <span key={i} className="plb-line">
            <Span text={l} tokens={tokens?.[i]} lang={lang} />
            {'\n'}
          </span>
        ))}
      </code>
    </pre>
  )
}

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
    if (still) return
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
