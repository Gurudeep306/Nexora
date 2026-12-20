import { PickMenu } from '@/components/sc/dropdown'
import { NOTES_LANGS, langInfo, setNotesLang, useNotesLang } from '@/gate/notes/lang'
import type { NotesLang } from '@/gate/notes/types'

/*
 * The reading language (English · Hinglish · हिंदी), beside width and focus.
 * Languages this lesson isn't written in yet are listed but marked "soon",
 * so students know they are coming. Drawn by the dropdown pack (PickMenu).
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
  const cur = langInfo(lang)
  return (
    <span className="nr-tools nr-lang">
      <PickMenu
        label="Language"
        value={lang}
        onValueChange={(v) => setNotesLang(v as NotesLang)}
        icon={<Glyph />}
        compact
        active={lang !== 'en'}
        short={lang !== 'en' ? <span lang={cur.htmlLang}>{cur.short}</span> : undefined}
        className="nr-lang-btn"
        options={NOTES_LANGS.map((l) => ({
          value: l.id,
          label: l.label,
          lang: l.htmlLang,
          hint: available.includes(l.id) ? undefined : 'soon',
        }))}
      />
    </span>
  )
}
