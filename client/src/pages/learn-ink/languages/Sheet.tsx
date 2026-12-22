/*
  A language on one page: the code of every syntax card on the path, stop by
  stop. A row opens the lesson page that teaches it. Printed, it fits both
  sides of one A4 sheet: the type size is worked out from what is on it.
*/
import { useEffect, useState, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { ErrorRow } from '@/components/page/ErrorRow'
import { PageLoading } from '@/components/page/Loading'
import { Button } from '@/components/sc/button'
import { findPlTopic, loadPack, packLangs } from '@/learn/content/languages/registry'
import { plInfo, type PlLang } from '@/learn/content/languages/langs'
import type { Stage } from './course'
import { sheetRows, sheetSize, type SheetStop } from './sheetData'
import { Tokens } from './Tokens'

async function loadSheet(lang: PlLang, stages: Stage[]): Promise<SheetStop[]> {
  const stops = stages.flatMap((s) => s.stops).filter((s) => packLangs(s.id).includes(lang))
  const all = await Promise.all(
    stops.map(async (s) => {
      const [topic, pack] = await Promise.all([findPlTopic(s.id)!.load!(), loadPack(s.id, lang)])
      return { id: s.id, title: s.title, rows: sheetRows(topic.pages, pack.syntax) }
    }),
  )
  return all.filter((s) => s.rows.length > 0)
}

export function Sheet({ lang, path }: { lang: PlLang; path: Stage[] }) {
  const label = plInfo(lang).label
  const [got, setGot] = useState<{ stops: SheetStop[] } | { failed: true } | null>(null)
  const [tries, setTries] = useState(0)
  const [stages] = useState(path)
  useEffect(() => {
    let live = true
    loadSheet(lang, stages).then(
      (stops) => live && setGot({ stops }),
      () => live && setGot({ failed: true }),
    )
    return () => {
      live = false
    }
  }, [lang, stages, tries])

  if (!got) return <PageLoading label={`Loading ${label} on one page`} />
  if ('failed' in got)
    return (
      <ErrorRow
        message={`Couldn't load ${label} on one page.`}
        onRetry={() => {
          setGot(null)
          setTries((n) => n + 1)
        }}
      />
    )
  const total = stages.reduce((n, s) => n + s.stops.length, 0)
  const size = sheetSize(got.stops)
  return (
    <div className="lh-sheet" style={{ '--sheet-pt': `${size ?? 5.5}pt` } as CSSProperties}>
      <div className="lh-sheet-bar" data-print="hide">
        <p className="lh-count">
          {got.stops.length < total ? `${got.stops.length} of ${total} stops so far.` : 'The whole path.'} Choose a line to open its lesson.
        </p>
        <Button variant="secondary" onClick={() => window.print()}>
          Print
        </Button>
      </div>
      <div className="lh-sheet-cols">
        {got.stops.map((s) => (
          <section key={s.id} className="lh-sheet-stop" aria-labelledby={`sheet-${s.id}`}>
            <h2 id={`sheet-${s.id}`} className="lh-sheet-h">
              {s.title}
            </h2>
            <ul className="lh-sheet-rows">
              {s.rows.map((r) => (
                <li key={r.page} className="lh-sheet-row" data-long={r.code.length > 1 || r.code[0].includes('\n') || undefined}>
                  <Link to={`/learn/languages/${s.id}/${r.page}`} className="lh-sheet-link">
                    {r.title}
                  </Link>
                  {r.code.map((c) => (
                    <pre key={c} className="lh-sheet-code" translate="no">
                      <code>
                        <Tokens code={c} lang={lang} />
                      </code>
                    </pre>
                  ))}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  )
}
