/*
  Jobs: the filters as one quiet row of pills (the pattern of Airbnb's and
  Linear's filter bars, built on shadcn/ui's Popover over Base UI, MIT). Each
  pill names what it filters, or what you chose ("Internship +1"); it opens a
  small panel with the values and their counts. Changes apply at once and live
  in the address. The phone keeps the full list in a bottom sheet (FilterRail).
*/
import { useMemo, useState, type ReactNode } from 'react'
import { ChevronDown } from '@/components/icon/lucide'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/sc/popover'
import { ListGroup, Option } from './FilterRail'
import type { Facets, FacetValue, JobFilters } from './jobsData'

type ListKey = 'type' | 'level' | 'workplace' | 'city' | 'field' | 'company' | 'kind' | 'skills' | 'country'

function Pill({ label, active, children, onClear, wide }: { label: string; active: boolean; children: ReactNode; onClear?: () => void; wide?: boolean }) {
  const [open, setOpen] = useState(false)
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger className="jp-pill" data-on={active || undefined} aria-label={label}>
        <span>{label}</span>
        <ChevronDown aria-hidden="true" />
      </PopoverTrigger>
      <PopoverContent align="start" sideOffset={8} className="jp-pop" data-wide={wide || undefined}>
        <div className="jp-pop-body">{children}</div>
        {active && onClear && (
          <div className="jp-pop-foot">
            <button
              type="button"
              className="jb-clear"
              onClick={() => {
                onClear()
                setOpen(false)
              }}
            >
              Clear
            </button>
          </div>
        )}
      </PopoverContent>
    </Popover>
  )
}

const named = (values: FacetValue[], chosen: string[], fallback: string) => {
  if (!chosen.length) return fallback
  const first = values.find((v) => v.value === chosen[0])?.label ?? chosen[0]
  return chosen.length > 1 ? `${first} +${chosen.length - 1}` : first
}

export function FilterBar({ f, facets, onChange, hideKind }: { f: JobFilters; facets?: Facets; onChange: (next: JobFilters) => void; hideKind?: boolean }) {
  const toggle = (k: ListKey) => (v: string) => onChange({ ...f, [k]: f[k].includes(v) ? f[k].filter((x) => x !== v) : [...f[k], v] })
  const one = <K extends 'exp' | 'ctcMin' | 'posted' | 'closing'>(k: K, v: JobFilters[K]) => onChange({ ...f, [k]: f[k] === v ? (k === 'exp' ? '' : null) : v })
  const more = f.level.length + f.field.length + (hideKind ? 0 : f.kind.length) + f.skills.length + (f.closing != null ? 1 : 0) + (f.source === 'own' ? 1 : 0)
  const places = useMemo(() => [...f.city, ...f.country], [f.city, f.country])
  // While the first answer loads, the pills stand in their places so nothing jumps.
  if (!facets)
    return (
      <div className="jp-bar" aria-hidden="true">
        {['Job type', 'Experience', 'Location', 'Company', 'Work mode', 'Pay', 'Posted', 'More'].map((l) => (
          <span key={l} className="jp-pill is-wait">
            {l}
            <ChevronDown />
          </span>
        ))}
      </div>
    )
  return (
    <div className="jp-bar" role="toolbar" aria-label="Filters">
      <Pill label={named(facets.type, f.type, 'Job type')} active={f.type.length > 0} onClear={() => onChange({ ...f, type: [] })}>
        <div role="group" aria-label="Job type">
          {facets.type.map((v) => (
            <Option key={v.value} label={v.label} count={v.count} on={f.type.includes(v.value)} onToggle={() => toggle('type')(v.value)} />
          ))}
        </div>
      </Pill>
      <Pill label={f.exp ? facets.exp.find((b) => b.value === f.exp)?.label ?? 'Experience' : 'Experience'} active={!!f.exp || f.expStated} onClear={() => onChange({ ...f, exp: '', expStated: false })}>
        <div role="radiogroup" aria-label="Experience">
          {facets.exp.map((b) => (
            <Option key={b.value} radio label={b.label} count={b.count} on={f.exp === b.value} onToggle={() => one('exp', b.value)} />
          ))}
        </div>
        <div className="jp-sep" />
        <Option label="Only openings that state it" count={facets.expStated} on={f.expStated} onToggle={() => onChange({ ...f, expStated: !f.expStated })} />
      </Pill>
      <Pill label={named([...facets.city, ...facets.country], places, 'Location')} active={places.length > 0} onClear={() => onChange({ ...f, city: [], country: [] })} wide>
        <ListGroup title="City" values={facets.city} chosen={f.city} onToggle={toggle('city')} find="Find a city" top={10} bare={f.where === 'india'} />
        {f.where !== 'india' && <ListGroup title="Country" values={facets.country} chosen={f.country} onToggle={toggle('country')} find="Find a country" top={8} />}
      </Pill>
      <Pill label={named(facets.company, f.company, 'Company')} active={f.company.length > 0} onClear={() => onChange({ ...f, company: [] })} wide>
        <ListGroup title="Company" values={facets.company} chosen={f.company} onToggle={toggle('company')} find="Find a company" top={10} bare />
      </Pill>
      <Pill label={named(facets.workplace, f.workplace, 'Work mode')} active={f.workplace.length > 0} onClear={() => onChange({ ...f, workplace: [] })}>
        <div role="group" aria-label="Work mode">
          {facets.workplace.map((v) => (
            <Option key={v.value} label={v.label} count={v.count} on={f.workplace.includes(v.value)} onToggle={() => toggle('workplace')(v.value)} />
          ))}
        </div>
      </Pill>
      <Pill label={f.ctcMin != null ? `${f.ctcMin}+ LPA` : f.payStated ? 'Pay stated' : 'Pay'} active={f.ctcMin != null || f.payStated} onClear={() => onChange({ ...f, ctcMin: null, payStated: false })}>
        <div role="radiogroup" aria-label="Pay at least">
          {facets.ctc.map((b) => (
            <Option key={b.value} radio label={b.label} count={b.count} on={f.ctcMin === b.value} onToggle={() => one('ctcMin', b.value)} />
          ))}
        </div>
        <div className="jp-sep" />
        <Option label="Only openings that state pay" count={facets.payStated} on={f.payStated} onToggle={() => onChange({ ...f, payStated: !f.payStated })} />
        <p className="jf-hint">Only what the posting states, in rupees a year.</p>
      </Pill>
      <Pill label={f.posted != null ? facets.posted.find((b) => b.value === f.posted)?.label ?? 'Posted' : 'Posted'} active={f.posted != null} onClear={() => onChange({ ...f, posted: null })}>
        <div role="radiogroup" aria-label="Posted">
          {facets.posted.map((b) => (
            <Option key={b.value} radio label={b.label} count={b.count} on={f.posted === b.value} onToggle={() => one('posted', b.value)} />
          ))}
        </div>
      </Pill>
      <Pill
        label={more ? `More · ${more}` : 'More'}
        active={more > 0}
        wide
        onClear={() => onChange({ ...f, level: [], field: [], kind: hideKind ? f.kind : [], skills: [], closing: null, source: 'all' })}
      >
        <ListGroup title="Level" values={facets.level} chosen={f.level} onToggle={toggle('level')} top={8} />
        <ListGroup title="Field" values={facets.field} chosen={f.field} onToggle={toggle('field')} top={6} open={false} />
        {!hideKind && <ListGroup title="Employer type" values={facets.kind ?? []} chosen={f.kind} onToggle={toggle('kind')} open={false} />}
        <ListGroup title="Skills" values={facets.skills} chosen={f.skills} onToggle={toggle('skills')} find="Find a skill" open={false} top={10} />
        <div className="jf-group" data-open>
          <p className="jf-group-head is-static">Last date</p>
          <div role="radiogroup" aria-label="Last date">
            {facets.closing.map((b) => (
              <Option key={b.value} radio label={b.label} count={b.count} on={f.closing === b.value} onToggle={() => one('closing', b.value)} />
            ))}
          </div>
        </div>
        <Option label="Company's own site only" count={facets.source.find((x) => x.value === 'own')?.count ?? 0} on={f.source === 'own'} onToggle={() => onChange({ ...f, source: f.source === 'own' ? 'all' : 'own' })} />
      </Pill>
    </div>
  )
}
