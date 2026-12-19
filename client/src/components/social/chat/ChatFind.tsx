/*
  Search inside the open chat (Nexora Ink, docs/redesign/05-social-live-ai.md
  §8.5): a field in the chat's header, "3 of 12", ↑ ↓ (Enter / Shift+Enter),
  Esc closes. The thread owns the search and the jump; this is the bar.
*/
import { useEffect, useId, useRef } from 'react'
import { Button } from '@/components/sc/button'
import { Icon } from '@/components/icon/Icon'
import { ChevronDown, ChevronUp, X } from '@/components/icon/lucide'
import { SearchInput } from '@/components/ui'
import { findLabel } from './chatFindRules'

export function ChatFind({
  q,
  onQ,
  index,
  count,
  busy,
  error,
  onStep,
  onClose,
}: {
  q: string
  onQ: (q: string) => void
  /** The hit on screen (0 = newest), or -1. */
  index: number
  count: number
  busy: boolean
  /** Shown in place of the count when the search failed. */
  error: string | null
  /** 1 = the next older hit, -1 = the next newer one. */
  onStep: (dir: 1 | -1) => void
  onClose: () => void
}) {
  const field = useRef<HTMLDivElement>(null)
  const status = useId()
  useEffect(() => {
    field.current?.querySelector('input')?.focus()
  }, [])
  const label = error ?? findLabel(index, count, q, busy)
  return (
    <div
      ref={field}
      className="chat-find"
      role="search"
      aria-label="Search in this chat"
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          e.preventDefault()
          e.stopPropagation()
          onClose()
        } else if (e.key === 'Enter' && count > 0) {
          e.preventDefault()
          onStep(e.shiftKey ? -1 : 1)
        }
      }}
    >
      <SearchInput value={q} onChange={(e) => onQ(e.target.value)} onClear={() => onQ('')} placeholder="Search in this chat" aria-label="Search in this chat" aria-describedby={status} />
      <span id={status} className="chat-find-count tnum" role="status" aria-live="polite">
        {label}
      </span>
      <Button type="button" variant="ghost" size="icon-sm" aria-label="Newer match (Shift+Enter)" title="Newer match (Shift+Enter)" disabled={count === 0} onClick={() => onStep(-1)}>
        <Icon icon={ChevronUp} size={16} />
      </Button>
      <Button type="button" variant="ghost" size="icon-sm" aria-label="Older match (Enter)" title="Older match (Enter)" disabled={count === 0} onClick={() => onStep(1)}>
        <Icon icon={ChevronDown} size={16} />
      </Button>
      <Button type="button" variant="ghost" size="icon-sm" aria-label="Close search (Esc)" title="Close search (Esc)" onClick={onClose}>
        <Icon icon={X} size={16} />
      </Button>
    </div>
  )
}
