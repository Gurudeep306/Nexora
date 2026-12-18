/*
  "On this page" under Ink (docs/redesign/03-learn.md §E4): a 1px track with
  the section being read marked by a 1.5px ink segment beside its label; h2
  only (at most ten), the h3s under the h2 being read. A click scrolls (smooth
  unless reduced motion) and updates #hash with replaceState; j / k move by
  section. Below the list, one link to the lesson's questions.
*/
import { useEffect, type ReactNode } from 'react'
import { prefersReducedMotion } from '@/lib/inkMotion'
import { visibleOutline, type OutlineEntry } from './readerLogic'

export function InkOutline({ items, active, after }: { items: OutlineEntry[]; active: string | null; after?: ReactNode }) {
  const shown = visibleOutline(items, active)
  const h2s = items.filter((i) => i.level === 2)

  // j / k: next and previous section, unless typing.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.defaultPrevented) return
      if (e.key !== 'j' && e.key !== 'k') return
      const t = e.target as HTMLElement | null
      if (t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable || t.closest('.cm-editor'))) return
      const at = h2s.findIndex((h) => h.id === active)
      const to = h2s[e.key === 'j' ? Math.min(h2s.length - 1, at + 1) : Math.max(0, at - 1)]
      if (!to) return
      e.preventDefault()
      go(to.id)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [h2s, active])

  return (
    <div className="rf-otl">
      <p className="rf-otl-head">On this page</p>
      <ol className="rf-otl-list">
        {shown.map((h) => (
          <li key={h.id} data-level={h.level}>
            <a
              href={`#${h.id}`}
              data-active={active === h.id || undefined}
              aria-current={active === h.id ? 'location' : undefined}
              onClick={(e) => {
                e.preventDefault()
                go(h.id)
              }}
            >
              {h.text}
            </a>
          </li>
        ))}
      </ol>
      {after && <div className="rf-otl-after">{after}</div>}
    </div>
  )
}

function go(id: string) {
  const el = document.getElementById(id)
  if (!el) return
  el.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' })
  history.replaceState(history.state, '', `#${encodeURIComponent(id)}`)
}
