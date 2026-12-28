import { useEffect, useState } from 'react'
import { POINTS } from './points'
import { useReducedMotion } from 'motion/react'
import { Check, X } from '@/components/icon/lucide'
import { Icon } from '@/components/icon/Icon'
import { Button } from '@/components/sc/button'
import type { PackBreak } from '../../content/languages/pack'
import type { PlLang } from '../../content/languages/langs'
import { CodeMorph, setIn, Span, useTokens } from './Code'
import { Inline } from '../../md'
import type { Said } from '../../types'
import { saidIn } from '../../ten'
import { Beat, FromPack, useAnswered } from './packs'

const WHAT: Record<PackBreak['kind'], string> = {
  compile: 'It does not compile',
  runtime: 'It stops with an error',
  wrong: 'It runs, and prints the wrong thing',
  forever: 'It never stops: the time limit ended it',
}

/** A common mistake: run it, read what really happens, then see the code become the fixed one. */
export function BreakItBlock({ id, title, say, stdin }: { id: string; title: string; say?: Said; stdin?: string }) {
  return (
    <FromPack pick={(p) => p.breaks[id]} title={title} height={260}>
      {(b, pack) => <BreakIt key={pack.lang} id={id} b={b} lang={pack.lang} title={title} say={say} stdin={stdin} />}
    </FromPack>
  )
}

function BreakIt({ id, b, lang, title, say, stdin }: { id: string; b: PackBreak; lang: PlLang; title: string; say?: Said; stdin?: string }) {
  const [at, setAt] = useState<'code' | 'broken' | 'fixed'>('code')
  const [tapped, setTapped] = useState<number | null>(null)
  const wrong = b.line === undefined ? null : [b.line].flat()
  const still = useReducedMotion()
  const answered = useAnswered()
  const lines = (at === 'fixed' ? b.out : b.shows).replace(/\n$/, '').split('\n')
  // A program that never stops prints line after line, as it would in a terminal.
  const [n, setN] = useState(0)
  const streaming = at === 'broken' && b.kind === 'forever' && !still
  useEffect(() => {
    if (!streaming || n >= lines.length) return
    const t = window.setTimeout(() => setN((x) => x + 1), 110)
    return () => window.clearTimeout(t)
  }, [streaming, n, lines.length])
  const shown = streaming ? lines.slice(0, n) : lines
  const over = !streaming || n >= lines.length

  return (
    <Beat title={title} say={say && <Inline text={saidIn(say, lang)} />} kind="breakit">
      <div className="plb-card">
        {wrong ? (
          <>
            {at === 'code' && (
              <p className="plb-ask">
                {b.missing ? 'A line is missing. Tap the line it should come after, then run the program.' : 'One line is wrong. Tap it, then run the program.'}
              </p>
            )}
            {at !== 'fixed' && <Lines code={b.code} lang={lang} label={title} tapped={tapped} wrong={at === 'broken' ? wrong : null} missing={b.missing} onTap={setTapped} />}
            <div className="plb-gutter" hidden={at !== 'fixed'}>
              <CodeMorph code={at === 'fixed' ? b.fix : b.code} lang={lang} />
            </div>
          </>
        ) : (
          <CodeMorph code={at === 'fixed' ? b.fix : b.code} lang={lang} />
        )}
        {stdin && (
          <p className="plb-quiet">
            Input: <code>{stdin.trim()}</code>
          </p>
        )}
        <div className="plb-actions">
          {at === 'code' ? (
            <Button
              variant={wrong && tapped === null ? 'ghost' : 'secondary'}
              size="sm"
              onClick={() => {
                setN(0)
                setAt('broken')
                if (wrong) answered('break', id, tapped !== null && wrong.includes(tapped), { pick: tapped === null ? 'unsure' : String(tapped) })
              }}
            >
              {wrong && tapped === null ? 'Not sure? Run it' : 'Run it'}
            </Button>
          ) : (
            <Button variant="secondary" size="sm" onClick={() => setAt(at === 'fixed' ? 'broken' : 'fixed')} disabled={!over}>
              {at === 'fixed' ? 'Show the mistake' : 'Show the fix'}
            </Button>
          )}
        </div>
        <div aria-live="polite" className="plb-result" hidden={at === 'code'}>
          {at !== 'code' && (
            <>
              {over && (
                <p className="plb-verdict" data-tone={at === 'fixed' ? 'ok' : 'err'}>
                  <Icon icon={at === 'fixed' ? Check : X} size={16} /> {at === 'fixed' ? 'Fixed' : WHAT[b.kind]}
                </p>
              )}
              <pre className="plb-out" data-points={POINTS.test(shown.join('\n')) || undefined} tabIndex={0} aria-label={at === 'fixed' ? 'Output' : 'What it says'}>
                {shown.join('\n') || (over ? '(nothing printed)' : ' ')}
              </pre>
              {over && at === 'broken' && (
                <p className="plb-say">
                  {wrong && tapped !== null && <span className="plb-strong">{wrong.includes(tapped) ? (b.missing ? 'You found the place.' : 'You found the line.') : b.missing ? `It belongs after line ${wrong[0]}.` : `Look at line ${wrong[0]}.`}</span>} <Inline text={b.why} />
                </p>
              )}
            </>
          )}
        </div>
      </div>
    </Beat>
  )
}

/** The program with every line a button: one is tapped, and once `wrong` is known it is marked. */
export function Lines({ code: source, lang, label, tapped, wrong, missing, onTap }: { code: string; lang: PlLang; label: string; tapped: number | null; wrong: number[] | null; missing?: boolean; onTap: (line: number) => void }) {
  const code = source.trimEnd()
  const tokens = useTokens(code, lang)
  return (
    <div className="plb-taps" role="group" aria-label={`${missing ? 'Which line should the missing one come after?' : 'Which line is wrong?'} ${label}`}>
      <div>
        {code.split('\n').map((l, i) => {
          const n = i + 1
          const state = wrong ? (wrong.includes(n) && (tapped === n || n === wrong[0]) ? (missing ? 'place' : 'wrong') : tapped === n ? 'other' : undefined) : tapped === n ? 'on' : undefined
          const body = (
            <>
              <span className="plb-tap-n">{n}</span>
              <span className="plb-tap-code" style={setIn(l)}>
                <Span text={l} tokens={tokens?.[i]} lang={lang} />
              </span>
            </>
          )
          return l.trim() && !wrong ? (
            <button key={i} type="button" className="plb-tap" data-state={state} aria-pressed={tapped === n} onClick={() => onTap(n)}>
              {body}
            </button>
          ) : (
            <div key={i} className="plb-tap" data-state={state}>
              {body}
            </div>
          )
        })}
      </div>
    </div>
  )
}
