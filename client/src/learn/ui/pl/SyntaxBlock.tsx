import { useMemo, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight } from '@/components/icon/lucide'
import { Icon } from '@/components/icon/Icon'
import { Button } from '@/components/sc/button'
import type { SyntaxPart } from '../../content/languages/pack'
import { plInfo, type PlLang } from '../../content/languages/langs'
import { Span, useTokens } from './Code'
import { Inline } from '../../md'
import { Beat, FromPack } from './packs'

/** One piece of code taken apart: tap a part (or use the arrows) and it says its job. */
export function SyntaxBlock({ id, title = 'Taken apart' }: { id: string; title?: string }) {
  return (
    <FromPack pick={(p) => p.syntax[id]} title={title} height={180}>
      {(parts, pack) => <Card key={pack.lang} parts={parts} lang={pack.lang} title={title} />}
    </FromPack>
  )
}

interface Piece {
  text: string
  line: number
  from: number
  /** Index among the parts that can be tapped. */
  n?: number
}

/** The parts placed on their lines. */
function lay(parts: SyntaxPart[]): { code: string; pieces: Piece[]; jobs: string[] } {
  const pieces: Piece[] = []
  const jobs: string[] = []
  let line = 0
  let from = 0
  let code = ''
  for (const p of parts) {
    const text = typeof p === 'string' ? p : p[0]
    const n = typeof p === 'string' ? undefined : jobs.push(p[1]) - 1
    text.split('\n').forEach((t, i) => {
      if (i) {
        line++
        from = 0
      }
      if (t) pieces.push({ text: t, line, from, n })
      from += t.length
    })
    code += text
  }
  return { code, pieces, jobs }
}

function Card({ parts, lang, title }: { parts: SyntaxPart[]; lang: PlLang; title: string }) {
  const { code, pieces, jobs } = useMemo(() => lay(parts), [parts])
  const tokens = useTokens(code, lang)
  const [at, setAt] = useState(0)
  const box = useRef<HTMLDivElement>(null)
  const go = (n: number, focus = false) => {
    const next = (n + jobs.length) % jobs.length
    setAt(next)
    if (focus) box.current?.querySelector<HTMLElement>(`[data-n="${next}"]`)?.focus()
  }
  const lines = code.split('\n')
  return (
    <Beat title={title} kind="syntax">
      <div className="plb-card">
        <div
          ref={box}
          role="toolbar"
          aria-label={`${plInfo(lang).label}: the parts of this code`}
          className="plb-parts"
          onKeyDown={(e) => {
            const d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0
            if (!d) return
            e.preventDefault()
            go(at + d, true)
          }}
        >
          {lines.map((l, i) => (
            <div key={i} className="plb-parts-line">
              {pieces
                .filter((p) => p.line === i)
                .map((p) => {
                  const body = <Span text={l} tokens={tokens?.[i]} lang={lang} from={p.from} to={p.from + p.text.length} />
                  return p.n === undefined ? (
                    <span key={p.from}>{body}</span>
                  ) : (
                    <button key={p.from} type="button" className="plb-part" data-n={p.n} tabIndex={p.n === at ? 0 : -1} aria-pressed={p.n === at} onClick={() => setAt(p.n!)}>
                      {body}
                    </button>
                  )
                })}
              {!l && ' '}
            </div>
          ))}
        </div>
        <div className="plb-job">
          <p aria-live="polite" key={at} className="plb-job-text">
            <Inline text={jobs[at]} />
          </p>
          <span className="plb-job-nav">
            <Button variant="ghost" size="icon-sm" aria-label="Previous part" onClick={() => go(at - 1)}>
              <Icon icon={ChevronLeft} size={16} />
            </Button>
            <span className="plb-count">
              {at + 1} of {jobs.length}
            </span>
            <Button variant="ghost" size="icon-sm" aria-label="Next part" onClick={() => go(at + 1)}>
              <Icon icon={ChevronRight} size={16} />
            </Button>
          </span>
        </div>
      </div>
    </Beat>
  )
}
