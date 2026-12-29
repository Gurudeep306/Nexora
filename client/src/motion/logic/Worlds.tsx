/* All worlds side by side: one column for every way the letters can be true or false, a row for each letter and formula. */
import type { ReactNode } from 'react'
import type { Env } from './rules/tree.ts'

export interface WorldRow { name: ReactNode; /** Read aloud. */ label: string; values: boolean[]; /** What a cell means here. */ tone?: (i: number) => 'bad' | 'good' | 'off' | undefined; strong?: boolean }

export function Worlds({ vars, all, rows, now, off, onPick }: { vars: string[]; all: Env[]; rows: WorldRow[]; now: number; /** This world is out. */ off?: (i: number) => boolean; onPick: (i: number) => void }) {
  const blocks = Array.from({ length: Math.ceil(all.length / 8) }, (_, b) => all.map((_, i) => i).slice(b * 8, b * 8 + 8))
  const letters: WorldRow[] = vars.map((v) => ({ name: v, label: v, values: all.map((e) => e[v]) }))
  const lines = [...letters, ...rows]
  return (
    <div className="lg-worlds" role="group" aria-label="All worlds">
      {blocks.map((block) => (
        <div key={block[0]} className="lg-block">
          <div className="lg-names" aria-hidden="true">{lines.map((r, k) => <span key={k} data-first={k === letters.length || undefined}>{r.name}</span>)}</div>
          {block.map((i) => (
            <button key={i} type="button" className="lg-world" aria-pressed={i === now} data-off={off?.(i) || undefined} onClick={() => onPick(i)}
              aria-label={`${lines.map((r) => (r.values[i] ? 'T' : 'F')).join('')}: ${letters.map((r) => `${r.label} ${r.values[i] ? 'true' : 'false'}`).join(', ')}${off?.(i) ? '. Ruled out' : ''}. ${rows.map((r) => `${r.label}: ${r.values[i] ? 'true' : 'false'}`).join(', ')}`}>
              {lines.map((r, k) => <i key={k} data-first={k === letters.length || undefined} data-one={r.values[i] || undefined} data-letter={k < letters.length || undefined} data-tone={r.tone?.(i)}>{r.values[i] ? 'T' : 'F'}</i>)}
            </button>
          ))}
        </div>
      ))}
    </div>
  )
}
