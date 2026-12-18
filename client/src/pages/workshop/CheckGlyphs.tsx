/*
  The five checks of a Workshop problem as 16px glyphs in a row
  (docs/redesign/04-practice-gate.md §2.6): ✓ in ink when done, ✕ in --err
  when started but not right, · when not started. Each has its own tooltip;
  screen readers get the sentence ("4 of 5 checks pass; editorial missing").
*/
import { Icon } from '@/components/icon/Icon'
import { Check as CheckIcon, Dot, X } from '@/components/icon/lucide'
import { checksLine, type Check } from './workshopLogic'

export function CheckGlyphs({ checks }: { checks: Check[] }) {
  return (
    <span className="iws-checks">
      <span className="sr-only">{checksLine(checks)}</span>
      {checks.map((c) => (
        <span key={c.id} className="iws-check" data-state={c.state} title={`${c.label}: ${c.state === 'ok' ? 'done' : c.state === 'none' ? 'not started' : c.why}`} aria-hidden="true">
          <Icon icon={c.state === 'ok' ? CheckIcon : c.state === 'bad' ? X : Dot} size={16} />
        </span>
      ))}
    </span>
  )
}
