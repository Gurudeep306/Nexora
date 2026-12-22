/*
  "Know one language already?": pick the one you know and the one you want, and
  open it on what changes (PLAN §2, "Your next language").
*/
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/sc/button'
import { Dropdown } from '@/components/sc/dropdown'
import { PL_LANGS, plInfo, type PlLang } from '@/learn/content/languages/langs'
import { canCompare, tally } from './compare'
import { MarkBadge } from './MarkBadge'
import { languageHref } from './slugs'

const LANGS = PL_LANGS.filter((l) => canCompare(l.id))

export function NextLanguage({ lang }: { lang: PlLang }) {
  const [from, setFrom] = useState<PlLang>(lang)
  const [to, setTo] = useState<PlLang>(lang === 'go' ? 'rust' : 'go')
  // Choosing the other side's language swaps the two, so they are never the same.
  const pickFrom = (l: PlLang) => {
    if (l === to) setTo(from)
    setFrom(l)
  }
  const pickTo = (l: PlLang) => {
    if (l === from) setFrom(to)
    setTo(l)
  }
  const t = canCompare(from) && canCompare(to) ? tally(from, to) : null
  const options = LANGS.map((l) => ({ value: l.id, label: l.label, text: l.label }))
  return (
    <div className="pm-card lh-switch">
      <div className="lh-switch-pick">
        <label className="lh-switch-field">
          <span>I know</span>
          <Dropdown aria-label="The language you know" value={from} options={options} onValueChange={(v) => pickFrom(v as PlLang)} />
        </label>
        <label className="lh-switch-field">
          <span>I want</span>
          <Dropdown aria-label="The language you want" value={to} options={options} onValueChange={(v) => pickTo(v as PlLang)} />
        </label>
        <Button variant="secondary" nativeButton={false} render={<Link to={`${languageHref(to)}?from=${from}`} />} className="lh-switch-go">
          See what changes
        </Button>
      </div>
      {t && (
        <p className="lh-switch-sum" aria-live="polite">
          <span className="sr-only">
            From {plInfo(from).label} to {plInfo(to).label}, in {t.total} small jobs:{' '}
          </span>
          <MarkBadge mark="same" n={t.same} />
          <MarkBadge mark="words" n={t.words} />
          <MarkBadge mark="trap" n={t.trap} />
          {t.not > 0 && <MarkBadge mark="not" n={t.not} />}
        </p>
      )}
    </div>
  )
}
