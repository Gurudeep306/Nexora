/*
  The Data view (C5; lane A's ask 3): what each of the server's stores holds
  after the step, as one table per store (data.ts). Rows the step wrote are
  marked "New" or "Changed", and a row it removed is marked "Removed" for
  that step, each in words and in colour. A wide table scrolls inside its
  own box, never the page; the box takes keyboard focus so it can be read
  without a mouse. Table parts: shadcn/ui's (components/sc/table, MIT).
*/
import { useMemo } from '../../adapters/react.ts'
import { TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/sc/table'
import type { ViewProps } from '../run.ts'
import { translator } from '../../i18n/index.ts'
import { dataView } from './data.ts'

export function DataView({ events, steps, step, lang }: ViewProps) {
  const t = useMemo(() => translator(lang), [lang])
  const tables = useMemo(() => dataView(events, steps, step), [events, steps, step])
  if (!tables.length) return <p className="ev-empty">{t('eng.ui.data.none')}</p>
  return (
    <div className="ev-data">
      {tables.map((s) => {
        const name = t('eng.ui.data.store-title', { store: s.store })
        return (
          <div key={s.store} className="ev-data-store" role="group" aria-label={name}>
            <p className="ev-data-title">{name}</p>
            {s.rows.length === 0 ? (
              <p className="ev-data-empty">{t('eng.ui.data.empty')}</p>
            ) : (
              <div className="ev-data-scroll" tabIndex={0} role="group" aria-label={name}>
                <table className="w-full caption-bottom text-sm">
                  <TableHeader>
                    <TableRow>
                      {s.columns.map((c) => (
                        <TableHead key={c}>{c === 'id' ? t('eng.ui.data.id') : c}</TableHead>
                      ))}
                      <TableHead>
                        <span className="sr-only">{t('eng.ui.data.state')}</span>
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {s.rows.map((r) => (
                      <TableRow key={r.id} data-state={r.state ?? undefined}>
                        {r.cells.map((c, i) => (
                          <TableCell key={s.columns[i]} className="ev-data-cell">
                            {c}
                          </TableCell>
                        ))}
                        <TableCell className="ev-data-mark">{r.state ? t(`eng.ui.data.${r.state}`) : ''}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </table>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
