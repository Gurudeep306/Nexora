import { Code2 } from '@/components/icon/lucide'
import { PickMenu } from '@/components/sc/dropdown'
import { PL_LANGS, plInfo, setPlLang, usePlLang, type PlLang } from '../content/languages/langs'

/*
 * The Programming Languages course's one choice: the language every page
 * speaks (docs/languages/README.md): a small menu in a lesson's header. Remembered on this device.
 * Drawn by the dropdown pack (PickMenu), each language with its one-line blurb.
 */

/** A lesson's header: the language, changeable without leaving the page. */
export function PlLangMenu({ langs }: { langs?: PlLang[] | null }) {
  const lang = usePlLang()
  const shown = langs?.length ? PL_LANGS.filter((l) => langs.includes(l.id)) : PL_LANGS
  // A topic for some languages only reads in one of them.
  const cur = shown.some((l) => l.id === lang) ? plInfo(lang) : shown[0]
  return (
    <span className="pl-langmenu">
      <PickMenu
        label="Code in"
        value={cur.id}
        onValueChange={(v) => setPlLang(v as PlLang)}
        icon={<Code2 />}
        className="pl-lang-btn"
        options={shown.map((l) => ({ value: l.id, label: l.label, description: l.blurb }))}
      />
    </span>
  )
}
