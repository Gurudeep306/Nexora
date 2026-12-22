import { useEffect, useState } from 'react'
import { useReducedMotion } from 'motion/react'
import { Check, X } from '@/components/icon/lucide'
import { Icon } from '@/components/icon/Icon'
import { Button } from '@/components/sc/button'
import type { PackBreak } from '../../content/languages/pack'
import type { PlLang } from '../../content/languages/langs'
import { CodeMorph } from './Code'
import { Inline } from '../../md'
import { Beat, FromPack } from './packs'

const WHAT: Record<PackBreak['kind'], string> = {
  compile: 'It does not compile',
  runtime: 'It stops with an error',
  wrong: 'It runs, and prints the wrong thing',
  forever: 'It never stops: the time limit ended it',
}

/** A common mistake: run it, read what really happens, then see the code become the fixed one. */
export function BreakItBlock({ id, title, say, stdin }: { id: string; title: string; say?: string; stdin?: string }) {
  return (
    <FromPack pick={(p) => p.breaks[id]} title={title} height={260}>
      {(b, pack) => <BreakIt key={pack.lang} b={b} lang={pack.lang} title={title} say={say} stdin={stdin} />}
    </FromPack>
  )
}

function BreakIt({ b, lang, title, say, stdin }: { b: PackBreak; lang: PlLang; title: string; say?: string; stdin?: string }) {
  const [at, setAt] = useState<'code' | 'broken' | 'fixed'>('code')
  const still = useReducedMotion()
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
    <Beat title={title} say={say && <Inline text={say} />} kind="breakit">
      <div className="plb-card">
        <CodeMorph code={at === 'fixed' ? b.fix : b.code} lang={lang} />
        {stdin && (
          <p className="plb-quiet">
            Input: <code>{stdin.trim()}</code>
          </p>
        )}
        <div className="plb-actions">
          {at === 'code' ? (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setN(0)
                setAt('broken')
              }}
            >
              Run it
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
              <pre className="plb-out" tabIndex={0} aria-label={at === 'fixed' ? 'Output' : 'What it says'}>
                {shown.join('\n') || (over ? '(nothing printed)' : ' ')}
              </pre>
              {over && at === 'broken' && <p className="plb-say"><Inline text={b.why} /></p>}
            </>
          )}
        </div>
      </div>
    </Beat>
  )
}
