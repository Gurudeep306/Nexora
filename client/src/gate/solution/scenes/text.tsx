/*
  The two solution scenes that are text, not pictures: an equation chain
  (KaTeX lines revealed one by one) and a code trace (the current line, the
  call stack, the output). Every other scene kind is drawn by Nexora Motion
  (client/src/motion/adapt/gate.ts).
*/
import { useMemo } from 'react'
import katex from 'katex'
import { AnimatePresence, motion } from 'motion/react'
import { Inline } from '@/learn/md'
import { tokenize } from '@/learn/engine/code'
import type { Lang } from '@/learn/engine/types'
import type { CodeFrame, EquationFrame } from '../types'
import { Pop } from './common'
import { EASE } from './geometry'

function tex(src: string) {
  try {
    return katex.renderToString(src, { displayMode: true, throwOnError: false, strict: false })
  } catch {
    return src
  }
}

/* ── Equation chain ──────────────────────────────────────────────────────── */

function EqLine({ src }: { src: string }) {
  const html = useMemo(() => tex(src), [src])
  return <div className="md-display min-w-0 [&_.katex-display]:!my-0" dangerouslySetInnerHTML={{ __html: html }} />
}

export function EquationScene({ f }: { f: EquationFrame }) {
  const lines = f.lines.slice(0, f.reveal ?? f.lines.length)
  return (
    <div className="flex flex-col gap-1.5">
      <AnimatePresence initial={false}>
        {lines.map((l, i) => (
          <motion.div
            key={`${i}:${l.tex}`}
            layout
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={EASE}
            data-tone={l.tone ?? (i === lines.length - 1 && (f.reveal ?? 0) > 0 ? 'accent' : 'default')}
            className="grid grid-cols-[1fr_auto] items-center gap-3 rounded-r-xl rounded-l-[3px] border-l-[3px] px-3 py-1"
            style={{ borderColor: 'var(--t)', background: l.tone && l.tone !== 'default' ? 'var(--sc-fill)' : undefined }}
          >
            <EqLine src={l.tex} />
            {l.note && (
              <span className="max-w-[14rem] text-right text-[12px] leading-snug text-[var(--color-text-muted)]">
                <Inline text={l.note} />
              </span>
            )}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}

export function CodeScene({ f }: { f: CodeFrame }) {
  const lines = f.code.replace(/\s+$/, '').split('\n')
  const lang = (f.lang ?? 'c') as Lang
  const hl = new Set(f.hl ?? [])
  const side = (f.callStack && f.callStack.length > 0) || f.output !== undefined
  return (
    <div className={side ? 'grid gap-3 @lg:grid-cols-[minmax(0,1fr)_minmax(10rem,14rem)]' : ''}>
      <div className="sc-code overflow-x-auto ui-solid rounded-xl bg-[var(--color-code-bg)] py-2">
        {lines.map((line, i) => (
          <div key={i} className="sc-code-line">
            {hl.has(i + 1) && <span className="sc-code-hl" />}
            {f.line === i + 1 && <motion.span layoutId="code-cur" transition={EASE} className="sc-code-cur" />}
            <span className="sc-code-ln relative">{i + 1}</span>
            <span className="relative">
              {tokenize(line, lang).map((t, k) => (
                <span key={k} className={t.k ? `tok-${t.k}` : undefined}>
                  {t.t}
                </span>
              ))}
              {line === '' ? ' ' : null}
            </span>
          </div>
        ))}
      </div>
      {side && (
        <div className="flex flex-col gap-2">
          {f.callStack && f.callStack.length > 0 && (
            <div className="ui-solid rounded-xl bg-[var(--color-bg-surface-2)] p-2">
              <div className="mb-1 text-[12px] font-medium text-[var(--color-text-muted)]">Call stack</div>
              <div className="flex flex-col-reverse gap-1">
                {f.callStack.map((fr, i) => (
                  <motion.div
                    key={`${i}-${fr.name}`}
                    layout
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={EASE}
                    className="rounded-lg border px-2 py-1 font-mono text-[11.5px]"
                    data-tone={i === f.callStack!.length - 1 ? 'accent' : 'default'}
                    style={{ borderColor: 'var(--t)', background: 'var(--sc-fill)' }}
                  >
                    <div className="font-bold text-[var(--color-text-primary)]">{fr.name}</div>
                    {fr.vars &&
                      Object.entries(fr.vars).map(([k, v]) => (
                        <div key={k} className="flex justify-between gap-2 text-[var(--color-text-secondary)]">
                          <span>{k}</span>
                          <Pop value={v} className="font-semibold text-[var(--color-text-primary)]" />
                        </div>
                      ))}
                  </motion.div>
                ))}
              </div>
            </div>
          )}
          {f.output !== undefined && (
            <div className="ui-solid rounded-xl bg-[var(--color-bg-app)] p-2">
              <div className="mb-1 text-[12px] font-medium text-[var(--color-text-muted)]">Output</div>
              <pre className="whitespace-pre-wrap font-mono text-[12.5px] font-semibold text-[var(--color-text-primary)]">{f.output || ' '}</pre>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
