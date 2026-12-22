/* One line of code in the site's code colours (lib/shiki.ts): plain text first, the colours a moment later, nothing moves. */
import { useEffect, useState } from 'react'
import { SHIKI_LANG, highlight, type ShikiToken } from '@/lib/shiki'

export function Tokens({ code, lang }: { code: string; lang: string }) {
  const [drawn, setDrawn] = useState<{ code: string; lines: ShikiToken[][] } | null>(null)
  const shiki = (SHIKI_LANG as Partial<Record<string, (typeof SHIKI_LANG)[keyof typeof SHIKI_LANG]>>)[lang]
  useEffect(() => {
    if (!shiki) return
    let live = true
    highlight(code, shiki).then(
      (lines) => live && setDrawn({ code, lines }),
      () => undefined, // the plain text stays
    )
    return () => {
      live = false
    }
  }, [code, shiki])
  if (drawn?.code !== code) return <>{code}</>
  return (
    <>
      {drawn.lines.map((line, i) => (
        <span key={i}>
          {i > 0 && '\n'}
          {line.map((t, k) => (
            <span key={k} data-sk="" style={t.s}>
              {t.t}
            </span>
          ))}
        </span>
      ))}
    </>
  )
}
