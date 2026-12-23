/* A quick drill: regular or not? Each answer shows its one-line reason at once. */
import { useState } from 'react'
import type { SortItem } from './spec.ts'

export function SortTask({ items }: { items: SortItem[] }) {
  const [said, setSaid] = useState<Record<number, boolean>>({})
  const done = Object.keys(said).length
  const right = items.filter((it, i) => said[i] === it.regular).length
  return (
    <div className="am nm rg">
      <p className="am-ask">Regular or not? Decide each one, then read the reason.</p>
      <ol className="rg-sort">
        {items.map((it, i) => {
          const mine = said[i]
          const open = mine !== undefined
          return (
            <li key={it.text}>
              <span className="rg-lang" id={`rg-sort-${i}`}>
                {it.text}
              </span>
              <span className="am-seg" role="group" aria-labelledby={`rg-sort-${i}`}>
                {[true, false].map((r) => (
                  <button key={String(r)} type="button" aria-pressed={mine === r} disabled={open && mine !== r} onClick={() => setSaid({ ...said, [i]: r })}>
                    {r ? 'Regular' : 'Not'}
                  </button>
                ))}
              </span>
              <p role="status" data-ok={open ? mine === it.regular : undefined}>
                {open && (
                  <>
                    <b>{mine === it.regular ? 'Right.' : `No, it is ${it.regular ? 'regular' : 'not regular'}.`}</b> {it.why}
                  </>
                )}
              </p>
            </li>
          )
        })}
      </ol>
      <div className="am-actions rg-rounds">
        <span>
          {done} of {items.length} answered, {right} right
        </span>
        <button type="button" className="am-btn" disabled={!done} onClick={() => setSaid({})}>
          Start again
        </button>
      </div>
    </div>
  )
}
