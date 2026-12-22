/*
  One atlas language (PLAN §2, parts 20 and 21): the path's stops in order,
  each a short program, what it prints and the one thing that is different.
*/
import { Link } from 'react-router-dom'
import { PageHeader } from '@/components/page/PageHeader'
import { IndexTemplate } from '@/components/page/templates'
import type { PlLang } from '@/learn/content/languages/langs'
import type { AtlasLanguage } from './atlas'
import { pathFor } from './course'
import { HOME } from './slugs'

export function AtlasView({ label, data, lang }: { label: string; data: AtlasLanguage; lang: PlLang }) {
  const stages = pathFor(lang, [])
    .map((s) => ({ ...s, stops: s.stops.filter((x) => data.stops[x.id]) }))
    .filter((s) => s.stops.length > 0)
  return (
    <IndexTemplate variant="narrow" header={<PageHeader title={label} fact={data.line} />}>
      <div className="lh lh-atlas">
        {stages.map((s) => (
          <section key={s.id} className="pm-section" aria-labelledby={`a-${s.id}`}>
            <h2 id={`a-${s.id}`} className="pm-section-title">
              {s.title}
            </h2>
            <ol className="lh-atlas-stops">
              {s.stops.map((x) => {
                const e = data.stops[x.id]
                return (
                  <li key={x.id} id={x.id} className="lh-atlas-stop">
                    <h3 className="lh-diff-h">
                      <span className="lh-stop-n t-num" aria-hidden="true">
                        {x.n}
                      </span>
                      {x.pages ? <Link to={x.to}>{x.title}</Link> : x.title}
                    </h3>
                    {'none' in e ? (
                      <p className="lh-atlas-note">Not in {label}. {e.none}</p>
                    ) : (
                      <>
                        <p className="lh-atlas-note">{e.note}</p>
                        <pre className="lh-atlas-code" translate="no" tabIndex={0} aria-label={`${x.title} in ${label}`}>
                          <code>{e.code}</code>
                        </pre>
                        <pre className="lh-atlas-out">
                          <span className="sr-only">It prints: </span>
                          {e.out}
                        </pre>
                      </>
                    )}
                  </li>
                )
              })}
            </ol>
          </section>
        ))}
        <p className="lh-foot">
          <Link to={HOME}>Learn these ideas step by step in a full course language</Link>
        </p>
      </div>
    </IndexTemplate>
  )
}
