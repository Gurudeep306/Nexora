/*
  Jobs: the search field with suggestions (research:
  docs/redesign/polish/research/jobs.md, "The second pass"). Base UI's
  Autocomplete (MIT), which follows the WAI-ARIA combobox pattern: typing
  filters the list below as before, nothing is chosen until an arrow key or
  the pointer picks it, Enter alone keeps what was typed, Escape closes.

  A role fills the search; a skill or a city becomes its filter; a company
  opens its page. Before typing: what this device searched for lately.
*/
import { useEffect, useMemo, useRef, useState, type Ref } from 'react'
import { useNavigate } from 'react-router-dom'
import { Autocomplete } from '@base-ui/react/autocomplete'
import { Briefcase, Clock, Code2, MapPin } from '@/components/icon/lucide'
import { SearchInput } from '@/components/ui'
import { ComboboxCollection, ComboboxContent, ComboboxGroup, ComboboxHighlight, ComboboxLabel, ComboboxList } from '@/components/sc/combobox'
import { CompanyLogo } from './parts'
import { jobsApi } from './jobsApi'
import { clearSearched, markSearched, useDevice } from './device'
import { companyHref, fmtCount, type Suggestions } from './jobsData'

type Pick = { id: string; kind: 'recent' | 'role' | 'skill' | 'company' | 'city'; value: string; label: string; hint?: string }
interface Group {
  label: string
  items: Pick[]
}

const inIndia = (n: number) => (n ? `${fmtCount(n)} in India` : undefined)
function groupsOf(s: Suggestions): Group[] {
  return [
    { label: 'Roles', items: s.roles.map((x): Pick => ({ id: `role:${x.label}`, kind: 'role', value: x.label, label: x.label })) },
    { label: 'Skills', items: s.skills.map((x): Pick => ({ id: `skill:${x.id}`, kind: 'skill', value: x.id, label: x.label, hint: inIndia(x.count) })) },
    { label: 'Companies', items: s.companies.map((x): Pick => ({ id: `company:${x.id}`, kind: 'company', value: x.id, label: x.label, hint: inIndia(x.count) ?? `${fmtCount(x.open)} abroad` })) },
    { label: 'Cities', items: s.cities.map((x): Pick => ({ id: `city:${x.id}`, kind: 'city', value: x.id, label: x.label, hint: inIndia(x.count) })) },
  ].filter((g) => g.items.length)
}

// Answers for this tab, so going back a letter asks nothing.
const answers = new Map<string, Group[]>()
const NONE: Group[] = []

function useSuggestions(text: string): Group[] {
  const q = text.trim().toLowerCase()
  // While the next answer is on its way the last one stays, so the list never blinks.
  const [last, setLast] = useState<Group[]>([])
  useEffect(() => {
    if (!q || answers.has(q)) return
    const ctl = new AbortController()
    const t = window.setTimeout(() => {
      jobsApi
        .suggest(q, ctl.signal)
        .then((r) => {
          if (answers.size > 200) answers.clear()
          const got = groupsOf(r)
          answers.set(q, got)
          setLast(got)
        })
        .catch(() => {
          /* the search itself still works without suggestions */
        })
    }, 110)
    return () => {
      ctl.abort()
      window.clearTimeout(t)
    }
  }, [q])
  return q ? (answers.get(q) ?? last) : NONE
}

const ICON = { recent: Clock, role: Briefcase, skill: Code2, city: MapPin }

export function JobSearch({ value, onValue, onSkill, onCity, inputRef, shortcut }: { value: string; onValue: (q: string) => void; onSkill: (id: string) => void; onCity: (id: string) => void; inputRef: Ref<HTMLInputElement>; shortcut?: string }) {
  const navigate = useNavigate()
  const box = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const found = useSuggestions(value)
  const { searched } = useDevice()
  const groups = useMemo<Group[]>(
    () => (value.trim() ? found : searched.length ? [{ label: 'Recent searches', items: searched.slice(0, 5).map((s): Pick => ({ id: `recent:${s}`, kind: 'recent', value: s, label: s })) }] : []),
    [value, found, searched],
  )
  const choose = (p: Pick) => {
    setOpen(false)
    if (p.kind === 'company') navigate(companyHref(p.value))
    else if (p.kind === 'skill') onSkill(p.value)
    else if (p.kind === 'city') onCity(p.value)
    else {
      markSearched(p.value)
      onValue(p.value)
    }
  }
  return (
    <Autocomplete.Root
      items={groups}
      mode="none"
      value={value}
      onValueChange={(v, e) => {
        // A pick sets its own filter or text below, never its label here.
        if (e.reason !== 'item-press') onValue(v)
      }}
      open={open && groups.length > 0}
      onOpenChange={setOpen}
      itemToStringValue={(p: Pick) => p.label}
      openOnInputClick
    >
      <div ref={box} className="jb-search-box">
        <Autocomplete.Input
          ref={inputRef}
          aria-label="Search openings"
          onKeyDown={(e) => {
            // Enter with nothing picked keeps the words: remembered as a search.
            if (e.key === 'Enter' && !e.currentTarget.getAttribute('aria-activedescendant') && value.trim()) {
              markSearched(value)
              setOpen(false)
            }
          }}
          render={<SearchInput containerClassName="jb-search" onClear={() => onValue('')} placeholder="Search roles, companies or skills" shortcut={shortcut} enterKeyHint="search" />}
        />
      </div>
      <ComboboxContent anchor={box} className="js-pop" data-area="career">
        <ComboboxList>
          {(g: Group) => (
            <ComboboxGroup key={g.label} items={g.items}>
              <ComboboxLabel>{g.label}</ComboboxLabel>
              <ComboboxCollection>
                {(p: Pick) => {
                  const Mark = p.kind === 'company' ? null : ICON[p.kind]
                  return (
                    <Autocomplete.Item key={p.id} value={p} data-slot="combobox-item" className="js-item" onClick={() => choose(p)}>
                      {Mark ? <Mark aria-hidden="true" className="js-icon" /> : <CompanyLogo id={p.value} name={p.label} size="sm" className="js-logo" />}
                      <span className="js-label">
                        <ComboboxHighlight text={p.label} query={value} />
                      </span>
                      {p.hint && <span className="js-hint">{p.hint}</span>}
                    </Autocomplete.Item>
                  )
                }}
              </ComboboxCollection>
            </ComboboxGroup>
          )}
        </ComboboxList>
        {!value.trim() && (
          <button type="button" className="jr-clear js-clear" onMouseDown={(e) => e.preventDefault()} onClick={clearSearched}>
            Clear recent searches
          </button>
        )}
      </ComboboxContent>
    </Autocomplete.Root>
  )
}
