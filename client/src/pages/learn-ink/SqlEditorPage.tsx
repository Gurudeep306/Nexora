/*
  The SQL editor on a page of its own (/learn/sql-editor): a real PostgreSQL in the browser,
  three sample databases, and "How it runs" for any SELECT. `?db=` chooses the
  tables and `?q=` brings a query, so a lesson or a friend can link to one.
*/
import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { PageHeader } from '@/components/page/PageHeader'
import { IndexTemplate } from '@/components/page/templates'
import { ActionMenu, Dropdown } from '@/components/sc/dropdown'
import { Button } from '@/components/sc/button'
import { DATASETS } from '@/sql/data'
import { SqlPad } from '@/sql/ui/SqlPad'
import { EXAMPLES } from '@/sql/examples'

const NAMES: Record<string, string> = { railway: 'Train bookings', busy: 'Two busy years (24,000 bookings)', college: 'College', company: 'Company', shop: 'Shop' }

export default function SqlEditorPage() {
  const [params, setParams] = useSearchParams()
  const asked = params.get('db') ?? ''
  const db = DATASETS.includes(asked) ? asked : 'college'
  const given = params.get('q')?.slice(0, 20_000)
  const [picked, setPicked] = useState<{ n: number; sql: string }>()
  const examples = EXAMPLES[db] ?? []
  const start = picked?.sql ?? given ?? examples[0]?.sql ?? ''
  return (
    <IndexTemplate header={<PageHeader title="SQL editor" />} toolbar={<>
        <Dropdown aria-label="Database" value={db} onChange={(e) => {
          setPicked(undefined)
          setParams({ db: e.target.value }, { replace: true })
        }} options={DATASETS.map((d) => ({ value: d, label: NAMES[d] ?? d }))} />
        <ActionMenu align="start" title="Examples" trigger={<Button variant="secondary">Examples</Button>} items={examples.map((x) => ({ label: x.name, onSelect: () => setPicked({ n: (picked?.n ?? 0) + 1, sql: x.sql }) }))} />
      </>}>
      <div className="sql-page">
        <SqlPad key={`${db}${picked?.n ?? 0}${given ?? ''}`} db={db} start={start} keep={picked || given ? undefined : `page-${db}`} />
      </div>
    </IndexTemplate>
  )
}
