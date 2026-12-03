import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'
import { NOTES_LANGS, langInfo, setNotesLang, useNotesLang } from '@/gate/notes/lang'
import type { NotesLang } from '@/gate/notes/types'

/*
 * The reading language (English · Hinglish · हिंदी), beside width and focus.
 * Languages this lesson isn't written in yet are listed but quiet ("soon"),
 * so students know they are coming.
 */

function Glyph() {
  return (
    <svg viewBox="0 0 20 20" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 5h8M7 3v2M5 5c0 3 2 5.5 5 6.5M9 5c-.6 3-2.6 5.5-5.5 6.5" />
      <path d="M10.5 17l3.25-7.5L17 17M11.6 14.6h4.3" />
    </svg>
  )
}

export function LanguageMenu({ available }: { available: NotesLang[] }) {
  const lang = useNotesLang()
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLSpanElement>(null)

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

  const cur = langInfo(lang)
  return (
    <span className="nr-tools nr-lang" ref={box}>
      <button
        type="button"
        className={cn('nr-icon nr-lang-btn', lang !== 'en' && 'is-on')}
        aria-haspopup="true"
        aria-expanded={open}
        aria-label={`Language: ${cur.label}`}
        title={`Language: ${cur.label}`}
        onClick={() => setOpen((o) => !o)}
      >
        <Glyph />
        {lang !== 'en' && <span className="nr-lang-short" lang={cur.htmlLang}>{cur.short}</span>}
      </button>
      {open && (
        <span className="nr-tools-menu nr-lang-menu" role="group" aria-label="Language">
          {NOTES_LANGS.map((l) => {
            const has = available.includes(l.id)
            return (
              <button
                key={l.id}
                type="button"
                className={cn('nr-tools-opt', l.id === lang && 'is-on', !has && 'is-soon')}
                aria-pressed={l.id === lang}
                lang={l.htmlLang}
                onClick={() => {
                  setNotesLang(l.id)
                  setOpen(false)
                }}
              >
                {l.label}
                {!has && <span className="nr-lang-soon">soon</span>}
              </button>
            )
          })}
        </span>
      )}
    </span>
  )
}
