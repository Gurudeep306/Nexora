/*
  A view's step list (UX.md §5): what the picture shows in this step, as
  sentences. It is the screen reader's way through the view and the keyboard
  way to select an event: Tab reaches the list, the arrow keys move between
  its lines, Enter or Space selects one (and every view lights it).
*/
import { useRef, type KeyboardEvent } from '../adapters/react.ts'
import type { Translator } from '../i18n/t.ts'

export interface StepListProps {
  lines: { seq: number; text: string }[]
  selected?: number
  onSelect(seq: number): void
  t: Translator
}

export function StepList({ lines, selected, onSelect, t }: StepListProps) {
  const ref = useRef<HTMLOListElement>(null)
  if (!lines.length) return <p className="ev-empty">{t('eng.ui.stage.steps-empty')}</p>
  const move = (e: KeyboardEvent, i: number) => {
    const to = e.key === 'ArrowDown' ? i + 1 : e.key === 'ArrowUp' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? lines.length - 1 : null
    if (to === null) return
    e.preventDefault()
    e.stopPropagation()
    const buttons = ref.current?.querySelectorAll('button')
    buttons?.[Math.max(0, Math.min(lines.length - 1, to))]?.focus()
  }
  return (
    <ol className="ev-list" ref={ref}>
      {lines.map((l, i) => (
        <li key={l.seq}>
          <button type="button" aria-pressed={selected === l.seq} onClick={() => onSelect(l.seq)} onKeyDown={(e) => move(e, i)}>
            {l.text}
          </button>
        </li>
      ))}
    </ol>
  )
}
