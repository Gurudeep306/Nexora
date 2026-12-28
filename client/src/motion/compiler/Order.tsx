/* Steps that the reader moves earlier or later: by dragging, with the two buttons, or with the arrow keys. */
import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import type { Control } from './view.ts'

type OrderControl = Extract<Control, { kind: 'order' }>

export function Order({ c, value, onSet }: { c: OrderControl; value: string; onSet: (v: string) => string }) {
  const [picked, setPicked] = useState<string | null>(null)
  const [said, setSaid] = useState('')
  const row = useRef<HTMLDivElement>(null)
  const dragged = useRef<string | null>(null)
  const ids = value.split(' ')
  const item = (id: string) => c.items.find((x) => x.id === id)!
  const groups = [...new Set(c.items.map((x) => x.group))]

  /** One place earlier (-1) or later (1); false when a step of the same group stands there. */
  const move = (id: string, by: 1 | -1) => {
    const at = ids.indexOf(id)
    const other = ids[at + by]
    if (other === undefined) return false
    if (item(other).group === item(id).group) {
      setSaid(`${item(id).text} cannot pass ${item(other).text}: ${item(id).group} keeps its own order.`)
      return false
    }
    const next = [...ids]
    next[at] = other
    next[at + by] = id
    const error = onSet(next.join(' '))
    setSaid(error || `${item(id).text} is now step ${at + by + 1} of ${ids.length}.`)
    return !error
  }
  const free = (by: 1 | -1) => {
    const other = picked && ids[ids.indexOf(picked) + by]
    return !!other && item(other).group !== item(picked!).group
  }
  const key = (e: KeyboardEvent, id: string) => {
    const by = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0
    if (!by) return
    e.preventDefault()
    setPicked(id)
    move(id, by)
  }
  const drag = (e: PointerEvent) => {
    const id = dragged.current
    if (!id) return
    const over = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>('[data-step]')
    const to = over && row.current?.contains(over) ? ids.indexOf(over.dataset.step!) : -1
    const at = ids.indexOf(id)
    if (to < 0 || to === at) return
    // Past the middle of the other step, or the two would change places back and forth.
    const box = over!.getBoundingClientRect()
    const past = (e.clientX - box.left) / box.width
    const next = Math.abs(to - at) === 1 && over!.getBoundingClientRect().top === row.current!.querySelector(`[data-step="${CSS.escape(id)}"]`)!.getBoundingClientRect().top
    if (next && (to > at ? past < 0.5 : past > 0.5)) return
    move(id, to > at ? 1 : -1)
  }
  const stop = () => {
    dragged.current = null
  }
  return (
    <div className="cp-order">
      <div className="cp-order-row" role="group" aria-label={c.label} ref={row} onPointerMove={drag} onPointerUp={stop} onPointerCancel={stop} onPointerLeave={stop}>
        {ids.map((id) => (
          <button
            key={id}
            type="button"
            className="cp-chip"
            data-step={id}
            data-g={groups.indexOf(item(id).group)}
            aria-pressed={id === picked}
            onClick={() => setPicked(id)}
            onKeyDown={(e) => key(e, id)}
            onPointerDown={(e) => {
              // A touch is held by the step it began on: let the row see where the finger goes.
              if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId)
              dragged.current = id
              setPicked(id)
            }}
          >
            {item(id).text}
          </button>
        ))}
      </div>
      <div className="cp-order-row">
        <button type="button" className="am-btn" disabled={!free(-1)} onClick={() => move(picked!, -1)}>
          Earlier
        </button>
        <button type="button" className="am-btn" disabled={!free(1)} onClick={() => move(picked!, 1)}>
          Later
        </button>
        {c.tries.map((t) => (
          <button key={t.name} type="button" className="am-try cp-name" aria-pressed={t.order === value} onClick={() => { setSaid(''); onSet(t.order) }}>
            {t.name}
          </button>
        ))}
      </div>
      <p className="cp-say cp-order-say" role="status">
        {said || 'Drag a step, or choose it and press Earlier or Later.'}
      </p>
    </div>
  )
}
