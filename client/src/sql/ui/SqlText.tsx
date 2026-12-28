/* A statement in the text of a page, in the colours of the drawings. */
import { Fragment, useMemo } from 'react'
import { cn } from '@/lib/utils'
import { bits } from '../lens/bits.ts'
import './sql-ui.css'

export function SqlText({ sql, className }: { sql: string; className?: string }) {
  const parts = useMemo(() => bits(sql), [sql])
  return (
    <pre className={cn('sq-code', className)} tabIndex={0}>
      <code>
        {parts.map((b, i) => (
          <Fragment key={b.from}>
            {sql.slice(i ? parts[i - 1].to : 0, b.from)}
            <span className={b.cls}>{sql.slice(b.from, b.to)}</span>
          </Fragment>
        ))}
      </code>
    </pre>
  )
}
