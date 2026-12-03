import { useEffect, useRef, useState } from 'react'
import { Code2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { PL_LANGS, plInfo, setPlLang, usePlLang, usePlLangChoice, type PlLang } from '../content/languages/langs'

/*
 * The Programming Languages course's one choice: the language every page
 * speaks (docs/languages/README.md). Cards on the course home, a small menu in
 * a lesson's header. Remembered on this device.
 */

/** Course home: every language as a card, the chosen one marked. */
export function PlLangCards({ covers }: { covers?: (l: PlLang) => number }) {
  const choice = usePlLangChoice()
  return (
    <div className="pl-cards" role="radiogroup" aria-label="Your language">
      {PL_LANGS.map((l) => (
        <button key={l.id} type="button" role="radio" aria-checked={choice === l.id} className={cn('pl-card', choice === l.id && 'is-on')} onClick={() => setPlLang(l.id)}>
          <span className="pl-card-name">{l.label}</span>
          <span className="pl-card-blurb">{l.blurb}</span>
          {covers && <span className="pl-card-n">{covers(l.id)} topics</span>}
        </button>
      ))}
    </div>
  )
}

/** A lesson's header: the language, changeable without leaving the page. */
export function PlLangMenu({ langs }: { langs?: PlLang[] | null }) {
  const lang = usePlLang()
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
  const shown = langs?.length ? PL_LANGS.filter((l) => langs.includes(l.id)) : PL_LANGS
  // A topic for some languages only reads in one of them.
  const cur = shown.some((l) => l.id === lang) ? plInfo(lang) : shown[0]
  return (
    <span className="pl-langmenu" ref={box}>
      <button type="button" className="pl-lang-btn" aria-haspopup="true" aria-expanded={open} aria-label={`Code in ${cur.label}`} title={`Code in ${cur.label}`} onClick={() => setOpen((o) => !o)}>
        <Code2 className="size-4" aria-hidden="true" />
        <span>{cur.label}</span>
      </button>
      {open && (
        <span className="nr-tools-menu" role="group" aria-label="Code in">
          {shown.map((l) => (
            <button
              key={l.id}
              type="button"
              className={cn('nr-tools-opt', l.id === cur.id && 'is-on')}
              aria-pressed={l.id === cur.id}
              onClick={() => {
                setPlLang(l.id)
                setOpen(false)
              }}
            >
              {l.label}
            </button>
          ))}
        </span>
      )}
    </span>
  )
}
