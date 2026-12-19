/*
  The bulk bar (docs/redesign/05 §7; research 10 §3.5): when rows are
  selected, one bar rises at the bottom of the screen with the count, the
  actions and Esc to clear. It is a toolbar; Esc anywhere clears the
  selection. Shared by every list that selects rows.
*/
import { useEffect, type ReactNode } from 'react'
import { X } from '@/components/icon/lucide'
import { Icon } from '@/components/icon/Icon'
import './bulk-bar.css'

export function BulkBar({ count, onClear, children }: { count: number; onClear: () => void; children: ReactNode }) {
  useEffect(() => {
    if (!count) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !e.defaultPrevented) onClear()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [count, onClear])
  if (!count) return null
  return (
    <div className="ink-bulk" role="toolbar" aria-label={`${count} selected`}>
      <span className="ink-bulk-n tnum" aria-live="polite">
        {count} selected
      </span>
      <span className="ink-bulk-acts">{children}</span>
      <button type="button" className="ink-bulk-clear" onClick={onClear} aria-keyshortcuts="Escape" aria-label="Clear selection">
        <span className="ink-bulk-clear-t">Clear</span> <kbd>Esc</kbd>
        <Icon icon={X} size={16} className="ink-bulk-clear-x" />
      </button>
    </div>
  )
}
