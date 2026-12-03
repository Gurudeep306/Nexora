import { useEffect, useRef, useState } from 'react'
import { READER_WIDTHS, type ReaderWidth, useReaderPanels } from './panels'
import { cn } from '@/lib/utils'

/*
 * The reader's layout tools, beside bookmark and read-aloud: the reading
 * width (Standard · Wide · Full, remembered on this device) and Focus, which
 * folds both side panels (key \). Drawn inline: the icon packs have no
 * width or focus glyph.
 */

function WidthGlyph({ width }: { width: ReaderWidth }) {
  const x = width === 'standard' ? 7 : width === 'wide' ? 4.5 : 2
  return (
    <svg viewBox="0 0 20 20" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
      <path d={`M${x} 5h${20 - 2 * x}M${x} 10h${20 - 2 * x}M${x} 15h${(20 - 2 * x) * 0.66}`} />
      <path d="M1 3v14M19 3v14" opacity="0.45" />
    </svg>
  )
}

function FocusGlyph({ on }: { on: boolean }) {
  return (
    <svg viewBox="0 0 20 20" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {on ? <path d="M7 2v5H2M13 2v5h5M7 18v-5H2M13 18v-5h5" /> : <path d="M2 7V2h5M18 7V2h-5M2 13v5h5M18 13v5h-5" />}
    </svg>
  )
}

export function ReaderTools() {
  const panels = useReaderPanels()
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLSpanElement>(null)
  const focused = panels.left && panels.right

  useEffect(() => {
    if (!open) return
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === 'Escape' : !box.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', close)
    document.addEventListener('keydown', close)
    return () => {
      document.removeEventListener('mousedown', close)
      document.removeEventListener('keydown', close)
    }
  }, [open])

  const current = READER_WIDTHS.find((w) => w.id === panels.width)!
  return (
    <span className="nr-tools" ref={box}>
      <button
        type="button"
        className="nr-icon nr-tools-width"
        aria-haspopup="true"
        aria-expanded={open}
        aria-label={`Reading width: ${current.label}`}
        title={`Reading width: ${current.label}`}
        onClick={() => setOpen((o) => !o)}
      >
        <WidthGlyph width={panels.width} />
      </button>
      {open && (
        <span className="nr-tools-menu" role="group" aria-label="Reading width">
          {READER_WIDTHS.map((w) => (
            <button
              key={w.id}
              type="button"
              className={cn('nr-tools-opt', w.id === panels.width && 'is-on')}
              aria-pressed={w.id === panels.width}
              onClick={() => {
                panels.setWidth(w.id)
                setOpen(false)
              }}
            >
              <WidthGlyph width={w.id} />
              {w.label}
            </button>
          ))}
        </span>
      )}
      <button
        type="button"
        className={cn('nr-icon nr-tools-focus', focused && 'is-on')}
        aria-pressed={focused}
        aria-label={focused ? 'Leave focus mode' : 'Focus mode: hide both side panels'}
        title={focused ? 'Leave focus  \\' : 'Focus: hide both panels  \\'}
        onClick={panels.toggleFocus}
      >
        <FocusGlyph on={focused} />
      </button>
    </span>
  )
}
