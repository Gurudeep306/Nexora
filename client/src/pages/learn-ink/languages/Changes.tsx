/*
  What changes from a language you know to this one, stop by stop. A stop where
  nothing changes shrinks to one line; the others show both lines of code with
  what each gives. The choice and the filter live in the address
  (?from=python&show=traps), so a link opens the same view.
*/
import { Link, useSearchParams } from 'react-router-dom'
import { Dropdown } from '@/components/sc/dropdown'
import { Segmented } from '@/components/sc/segmented'
import { PL_LANGS, plInfo, type PlLang } from '@/learn/content/languages/langs'
import { canCompare, changesAt, tally, type Change, type CompareLang } from './compare'
import { CodeLine } from './CodeLine'
import type { Stage, Stop } from './course'
import { MarkBadge } from './MarkBadge'

type Show = 'all' | 'traps'

export function Changes({ lang, from, path }: { lang: CompareLang; from: CompareLang; path: Stage[] }) {
  const [params, setParams] = useSearchParams()
  const show: Show = params.get('show') === 'traps' ? 'traps' : 'all'
  const t = tally(from, lang)
  const set = (k: string, v: string | null) =>
    setParams(
      (p) => {
        if (v) p.set(k, v)
        else p.delete(k)
        return p
      },
      { replace: true },
    )
  const a = plInfo(from as PlLang).label
  const b = plInfo(lang as PlLang).label
  // "Traps" keeps every row whose result changes: the ones that bite.
  const keep = (c: Change) => show === 'all' || c.mark === 'trap' || c.differs
  const stops = path
    .flatMap((s) => s.stops)
    .map((s) => ({ stop: s, changes: changesAt(s.id, from, lang) }))
    .filter((x) => x.changes.length > 0)
  const rows = stops.map((x) => ({ ...x, shown: x.changes.filter(keep) })).filter((x) => x.shown.length > 0)
  const differs = stops.reduce((n, x) => n + x.changes.filter((c) => c.differs).length, 0)

  return (
    <section className="lh-changes" aria-labelledby="lh-changes-h">
      <h2 id="lh-changes-h" className="sr-only">
        From {a} to {b}
      </h2>
      <div className="lh-changes-bar">
        <label className="lh-switch-field">
          <span>I know</span>
          <Dropdown
            aria-label="The language you know"
            value={from}
            options={PL_LANGS.filter((l) => canCompare(l.id) && l.id !== lang).map((l) => ({ value: l.id, label: l.label, text: l.label }))}
            onValueChange={(v) => set('from', v)}
          />
        </label>
        <Segmented<Show>
          label="Show"
          value={show}
          onValueChange={(v) => set('show', v === 'all' ? null : v)}
          options={[
            { value: 'all', label: `Everything ${t.total}` },
            { value: 'traps', label: `Different result ${differs}` },
          ]}
        />
      </div>
      <p className="lh-switch-sum">
        <MarkBadge mark="same" n={t.same} />
        <MarkBadge mark="words" n={t.words} />
        <MarkBadge mark="trap" n={t.trap} />
        {t.not > 0 && <MarkBadge mark="not" n={t.not} />}
      </p>
      <div className="lh-diff-cols" aria-hidden="true">
        <span>{a}</span>
        <span>{b}</span>
      </div>
      <ol className="lh-diff">
        {rows.map(({ stop, shown }) => (
          <StopChanges key={stop.id} stop={stop} rows={shown} a={a} b={b} from={from} to={lang} />
        ))}
      </ol>
    </section>
  )
}

function StopChanges({ stop, rows, a, b, from, to }: { stop: Stop; rows: Change[]; a: string; b: string; from: CompareLang; to: CompareLang }) {
  const changed = rows.filter((c) => c.mark !== 'same')
  const same = rows.filter((c) => c.mark === 'same')
  return (
    <li className="lh-diff-stop" data-same={changed.length ? undefined : ''}>
      <h3 className="lh-diff-h">
        <span className="lh-stop-n t-num" aria-hidden="true">
          {stop.n}
        </span>
        {stop.pages ? <Link to={stop.to}>{stop.title}</Link> : stop.title}
      </h3>
      {changed.length === 0 ? (
        <span className="lh-diff-same">
          <MarkBadge mark="same" /> as {a}
        </span>
      ) : (
        <ul className="lh-diff-rows">
          {changed.map((c) => (
            <li key={c.id} className="lh-diff-row" data-mark={c.mark}>
              <div className="lh-diff-job">
                <span>{c.job}</span>
                <span className="lh-diff-marks">
                  {c.mark === 'words' && c.differs && <span className="lh-diff-res">Different result</span>}
                  <MarkBadge mark={c.mark} />
                </span>
              </div>
              <div className="lh-diff-pair">
                <div className="lh-diff-side">
                  <span className="lh-diff-lang">{a}</span>
                  <CodeLine code={c.from[0]} result={c.from[1]} lang={from} />
                </div>
                <div className="lh-diff-side">
                  <span className="lh-diff-lang">{b}</span>
                  <CodeLine code={c.to[0]} result={c.to[1]} lang={to} strong={c.differs} />
                </div>
              </div>
            </li>
          ))}
          {same.length > 0 && (
            <li className="lh-diff-rest">
              <MarkBadge mark="same" />
              <span>{same.map((c) => c.job).join(' · ')}</span>
            </li>
          )}
        </ul>
      )}
    </li>
  )
}
