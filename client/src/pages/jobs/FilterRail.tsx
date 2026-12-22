/*
  Jobs: the filter rail (docs/jobs/README.md §13.2). Each group lists its
  values with their counts; the counts of a group ignore that group's own
  choices (the server counts them "disjunctively"), so ticking Bengaluru
  still shows how many are in Pune. A value with 0 results stays in place,
  dimmed and not clickable, so the list never jumps. Long groups show their
  top values with "Show all" and a find box. Built on the faceted-filter
  pattern of shadcn/ui's data table (MIT) and TanStack Table's faceting
  counts, drawn as a rail like Linear's filters.
*/
import { useId, useMemo, useRef, useState, type ReactNode } from 'react'
import { Check, ChevronDown } from '@/components/icon/lucide'
import type { Facets, FacetValue, JobFilters } from './jobsData'
import { fmtCount } from './jobsData'

type ListKey = 'type' | 'level' | 'workplace' | 'city' | 'field' | 'company' | 'kind' | 'skills' | 'country'

export function Group({ title, count, children, open: openAtFirst = true }: { title: string; count?: number; children: ReactNode; open?: boolean }) {
  const [open, setOpen] = useState(openAtFirst)
  const id = useId()
  return (
    <section className="jf-group" data-open={open || undefined}>
      <button type="button" className="jf-group-head" aria-expanded={open} aria-controls={id} onClick={() => setOpen((v) => !v)}>
        <span>{title}</span>
        {!!count && <span className="jf-group-n">{count}</span>}
        <ChevronDown aria-hidden="true" />
      </button>
      {open && (
        <div className="jf-group-body" id={id}>
          {children}
        </div>
      )}
    </section>
  )
}

/**
 * Hover intent: while set, a filter change is only a preview, so the page
 * loads that answer in the background instead of applying it. A pointer that
 * rests on an option for 120 ms asks once; the click then answers at once.
 */
export const hoverIntent = { active: false }

export function Option({ label, count, on, onToggle, radio }: { label: string; count: number; on: boolean; onToggle: () => void; radio?: boolean }) {
  const off = count === 0 && !on
  const timer = useRef<number | undefined>(undefined)
  const preview = () => {
    hoverIntent.active = true
    try {
      onToggle()
    } finally {
      hoverIntent.active = false
    }
  }
  return (
    <button
      type="button"
      role={radio ? 'radio' : 'checkbox'}
      aria-checked={on}
      aria-disabled={off || undefined}
      className="jf-opt"
      data-radio={radio || undefined}
      onClick={() => !off && onToggle()}
      onPointerEnter={() => {
        if (off) return
        window.clearTimeout(timer.current)
        timer.current = window.setTimeout(preview, 120)
      }}
      onPointerLeave={() => window.clearTimeout(timer.current)}
    >
      <span className="jf-box" aria-hidden="true">
        {on && <Check />}
      </span>
      <span className="jf-label">{label}</span>
      <span className="jf-count">{fmtCount(count)}</span>
    </button>
  )
}

export function ListGroup({ title, values, chosen, onToggle, top = 6, find, open, bare }: { title: string; values: FacetValue[]; chosen: string[]; onToggle: (v: string) => void; top?: number; find?: string; open?: boolean; bare?: boolean }) {
  const [all, setAll] = useState(false)
  const [q, setQ] = useState('')
  const shown = useMemo(() => {
    let list = values
    if (q.trim()) list = list.filter((v) => v.label.toLowerCase().includes(q.trim().toLowerCase()))
    // Chosen values always show, at the top.
    const picked = chosen.map((c) => list.find((v) => v.value === c) ?? { value: c, label: c, count: 0 })
    const rest = list.filter((v) => !chosen.includes(v.value))
    return [...picked, ...(all || q ? rest : rest.slice(0, Math.max(0, top - picked.length)))]
  }, [values, chosen, all, q, top])
  if (!values.length && !chosen.length) return null
  const body = (
    <>
      {find && values.length > top && (
        <input className="jf-find" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={find} aria-label={find} />
      )}
      <div role="group" aria-label={title}>
        {shown.map((v) => (
          <Option key={v.value} label={v.label} count={v.count} on={chosen.includes(v.value)} onToggle={() => onToggle(v.value)} />
        ))}
        {!shown.length && <p className="jf-hint">Nothing called “{q.trim()}” here.</p>}
      </div>
      {values.length > top && !q && (
        <button type="button" className="jf-more" onClick={() => setAll((v) => !v)}>
          {all ? 'Show fewer' : `Show all ${values.length}`}
        </button>
      )}
    </>
  )
  // Inside a pill's own panel the pill already names it: no second, folding heading.
  if (bare) return body
  return (
    <Group title={title} count={chosen.length} open={open}>
      {body}
    </Group>
  )
}

export interface FilterRailProps {
  f: JobFilters
  facets?: Facets
  onChange: (next: JobFilters) => void
}

export function FilterRail({ f, facets, onChange }: FilterRailProps) {
  if (!facets) return <div className="jf-rail is-loading" aria-hidden="true" />
  const toggle = (k: ListKey) => (v: string) => onChange({ ...f, [k]: f[k].includes(v) ? f[k].filter((x) => x !== v) : [...f[k], v] })
  const one = <K extends 'exp' | 'ctcMin' | 'posted' | 'closing'>(k: K, v: JobFilters[K]) => onChange({ ...f, [k]: f[k] === v ? (k === 'exp' ? '' : null) : v })
  return (
    <div className="jf-rail">
      <ListGroup title="Job type" values={facets.type} chosen={f.type} onToggle={toggle('type')} />
      <ListGroup title="Level" values={facets.level} chosen={f.level} onToggle={toggle('level')} top={8} />
      <Group title="Experience" count={f.exp ? 1 : 0}>
        <div role="radiogroup" aria-label="Experience">
          {facets.exp.map((b) => (
            <Option key={b.value} radio label={b.label} count={b.count} on={f.exp === b.value} onToggle={() => one('exp', b.value)} />
          ))}
        </div>
        <Option label="Only openings that state it" count={facets.expStated} on={f.expStated} onToggle={() => onChange({ ...f, expStated: !f.expStated })} />
      </Group>
      <ListGroup title="Work mode" values={facets.workplace} chosen={f.workplace} onToggle={toggle('workplace')} />
      <ListGroup title={f.where === 'india' ? 'City' : 'City or remote'} values={facets.city} chosen={f.city} onToggle={toggle('city')} find="Find a city" />
      {f.where !== 'india' && <ListGroup title="Country" values={facets.country} chosen={f.country} onToggle={toggle('country')} find="Find a country" open={false} />}
      <ListGroup title="Field" values={facets.field} chosen={f.field} onToggle={toggle('field')} top={8} />
      <Group title="Pay" count={(f.ctcMin != null ? 1 : 0) + (f.payStated ? 1 : 0)}>
        <div role="radiogroup" aria-label="Pay at least">
          {facets.ctc.map((b) => (
            <Option key={b.value} radio label={b.label} count={b.count} on={f.ctcMin === b.value} onToggle={() => one('ctcMin', b.value)} />
          ))}
        </div>
        <Option label="Only openings that state pay" count={facets.payStated} on={f.payStated} onToggle={() => onChange({ ...f, payStated: !f.payStated })} />
        <p className="jf-hint">Pay filters use only what the posting states, in rupees a year.</p>
      </Group>
      <Group title="Posted" count={f.posted != null ? 1 : 0} open={false}>
        <div role="radiogroup" aria-label="Posted">
          {facets.posted.map((b) => (
            <Option key={b.value} radio label={b.label} count={b.count} on={f.posted === b.value} onToggle={() => one('posted', b.value)} />
          ))}
        </div>
      </Group>
      <Group title="Last date" count={f.closing != null ? 1 : 0} open={false}>
        <div role="radiogroup" aria-label="Last date">
          {facets.closing.map((b) => (
            <Option key={b.value} radio label={b.label} count={b.count} on={f.closing === b.value} onToggle={() => one('closing', b.value)} />
          ))}
        </div>
      </Group>
      <ListGroup title="Employer type" values={facets.kind ?? []} chosen={f.kind} onToggle={toggle('kind')} open={false} />
      <ListGroup title="Company" values={facets.company} chosen={f.company} onToggle={toggle('company')} find="Find a company" top={8} />
      <ListGroup title="Skills" values={facets.skills} chosen={f.skills} onToggle={toggle('skills')} find="Find a skill" open={false} top={10} />
      <Group title="Source" count={f.source === 'own' ? 1 : 0} open={false}>
        <div role="radiogroup" aria-label="Source">
          {facets.source.map((b) => (
            <Option key={b.value} radio label={b.label} count={b.count} on={f.source === b.value} onToggle={() => onChange({ ...f, source: b.value === 'own' ? 'own' : 'all' })} />
          ))}
        </div>
      </Group>
    </div>
  )
}
