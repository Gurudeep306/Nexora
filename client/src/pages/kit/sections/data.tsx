/* /kit: data parts (docs/redesign/01 §11.27–11.33). Fake rows are made here. */
import { useMemo, useState } from 'react'
import { Button } from '@/components/sc/button'
import { DataTable, dataColumns } from '@/components/sc/data-table'
import { DropdownMenuItem } from '@/components/sc/dropdown-menu'
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from '@/components/sc/table'
import { PageNumbers, PagePager } from '@/components/sc/pagination'
import { BreadcrumbTrail } from '@/components/sc/breadcrumb'
import { Progress } from '@/components/sc/progress'
import { Skeleton } from '@/components/sc/skeleton'
import { Delayed } from '@/components/sc/delayed'
import { EmptyState } from '@/components/sc/empty-state'
import { TextField } from '@/components/sc/text-field'
import { Segmented } from '@/components/sc/segmented'
import { Cell, Demo, KitSection, Note, StateGrid } from '../kit'

type Member = { id: string; name: string; rating: number; solved: number; seen: string; note: string }

const FIRST = ['Asha', 'Vikram', 'Meera', 'Kiran', 'Ravi', 'Priya', 'Arjun', 'Divya', 'Rahul', 'Sneha', 'Aditya', 'Kavya', 'Rohan', 'Isha', 'Nikhil', 'Pooja']
const LAST = ['Rao', 'Singh', 'Iyer', 'Das', 'Kumar', 'Sharma', 'Nair', 'Gupta', 'Reddy', 'Menon', 'Verma', 'Joshi']
const SEEN = ['just now', '5 min ago', '2 h ago', 'yesterday', '3 days ago', 'last week']

/** Deterministic fake members, so pictures never change. */
function makeMembers(n: number): Member[] {
  let seed = 7
  const rnd = () => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  return Array.from({ length: n }, (_, i) => {
    const name = `${FIRST[Math.floor(rnd() * FIRST.length)]} ${LAST[Math.floor(rnd() * LAST.length)]}`
    return {
      id: `m${i + 1}`,
      name,
      rating: 800 + Math.floor(rnd() * 1600),
      solved: Math.floor(rnd() * 600),
      seen: SEEN[Math.floor(rnd() * SEEN.length)],
      note: i % 5 === 0 ? 'Preparing for GATE 2027 with a focus on algorithms, operating systems and databases' : '',
    }
  })
}

const col = dataColumns<Member>()
const COLUMNS = [
  col.accessor('name', { header: 'Name', size: 200 }),
  col.accessor('rating', { header: 'Rating', size: 100, cell: (c) => c.getValue().toLocaleString('en-IN') }),
  col.accessor('solved', { header: 'Solved', size: 100 }),
  col.accessor('seen', { header: 'Last seen', size: 120, enableSorting: false }),
  col.accessor('note', { header: 'Note', size: 220, enableSorting: false }),
]

export function TableSection() {
  const rows = useMemo(() => makeMembers(4), [])
  return (
    <KitSection title="Table" intro="Many records with columns. No outer box; hairlines between rows; numbers right-aligned." source="shadcn/ui table.tsx (MIT); Ink layer in styles/ink-kit.css.">
      <Demo title="Plain table">
        <Table aria-label="Top members">
          <TableCaption>Top members this week</TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead scope="col">Name</TableHead>
              <TableHead scope="col" numeric>
                Rating
              </TableHead>
              <TableHead scope="col" numeric>
                Solved
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((r, i) => (
              <TableRow key={r.id} data-state={i === 1 ? 'selected' : undefined}>
                <TableCell>{r.name}</TableCell>
                <TableCell numeric>{r.rating.toLocaleString('en-IN')}</TableCell>
                <TableCell numeric>{r.solved}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Demo>
    </KitSection>
  )
}

export function DataTableSection() {
  const big = useMemo(() => makeMembers(2000), [])
  const small = useMemo(() => makeMembers(120), [])
  const [filter, setFilter] = useState('')
  const [state, setState] = useState<'rows' | 'loading' | 'empty' | 'error' | 'slow'>('rows')
  return (
    <KitSection
      title="Data table"
      intro="Sort, filter, choose columns and density, select rows, act on many at once."
      source="shadcn/ui Data Table guide (MIT) on TanStack Table 9.3.1 (MIT) and TanStack Virtual 3.14.26 (MIT)."
    >
      <Demo title="2,000 rows, only the rows in view are drawn">
        <div className="kit-narrow">
          <TextField label="Filter" type="search" value={filter} onValueChange={setFilter} placeholder="Name" />
        </div>
        <DataTable
          id="kit-members"
          label="Members"
          columns={COLUMNS}
          data={big}
          getRowId={(r) => r.id}
          numeric={['rating', 'solved']}
          truncate={['note']}
          phoneMeta={['rating', 'seen']}
          filter={filter}
          onFilterChange={setFilter}
          selectable
          height={420}
          onOpen={() => undefined}
          rowActions={() => (
            <>
              <DropdownMenuItem>Open profile</DropdownMenuItem>
              <DropdownMenuItem>Message</DropdownMenuItem>
              <DropdownMenuItem variant="destructive">Suspend</DropdownMenuItem>
            </>
          )}
          bulkActions={() => (
            <>
              <Button variant="ghost" size="sm">
                Message
              </Button>
              <Button variant="ghost" size="sm">
                Suspend
              </Button>
            </>
          )}
          onExport={() => undefined}
        />
        <Note>Focus the table: j and k move, x selects, Enter opens, Shift-click selects a range, Esc clears.</Note>
      </Demo>
      <Demo title="States, with pages">
        <Segmented
          label="State"
          size="sm"
          value={state}
          onValueChange={setState}
          options={[
            { value: 'rows', label: 'Rows' },
            { value: 'loading', label: 'Loading' },
            { value: 'empty', label: 'Empty' },
            { value: 'error', label: 'Error' },
            { value: 'slow', label: 'Slow' },
          ]}
        />
        <DataTable
          id="kit-members-paged"
          label="Members, paged"
          columns={COLUMNS.slice(0, 4)}
          data={state === 'loading' || state === 'empty' ? [] : small}
          getRowId={(r) => r.id}
          numeric={['rating', 'solved']}
          pageSize={25}
          selectable
          loading={state === 'loading'}
          stale={state === 'slow'}
          error={state === 'error' ? "Couldn't load the members." : null}
          onRetry={() => setState('rows')}
          empty={<EmptyState title="No members yet" description="Invite your class to start." action={<Button variant="secondary">Invite</Button>} as="h3" />}
        />
      </Demo>
    </KitSection>
  )
}

export function PaginationSection() {
  const [page, setPage] = useState(0)
  const [num, setNum] = useState(6)
  return (
    <KitSection title="Pagination" intro="Prefer Load more for feeds. Tables page with ‹ ›; numbers only where people jump." source="shadcn/ui pagination.tsx (MIT) with Ink additions.">
      <StateGrid min={300}>
        <Cell label="Table pager">
          <PagePager pageIndex={page} pageSize={50} total={1204} onPageChange={setPage} onPageSizeChange={() => undefined} label="Table pages" />
        </Cell>
        <Cell label="Numbered pages">
          <PageNumbers page={num} pages={20} onPage={setNum} label="Numbered pages" />
        </Cell>
        <Cell label="Load more">
          <Button variant="secondary">Load more</Button>
        </Cell>
      </StateGrid>
    </KitSection>
  )
}

export function BreadcrumbSection() {
  return (
    <KitSection title="Breadcrumb" intro="Shown two or more levels deep; the middle folds past four; a back link on phones." source="shadcn/ui breadcrumb.tsx (MIT) with Ink additions.">
      <StateGrid min={320}>
        <Cell label="Three levels">
          <BreadcrumbTrail
            items={[
              { label: 'Courses', href: '#courses' },
              { label: 'Data structures', href: '#dsa' },
              { label: 'Binary search' },
            ]}
          />
        </Cell>
        <Cell label="Six levels (middle folds)">
          <BreadcrumbTrail
            label="Breadcrumb, six levels"
            items={[
              { label: 'GATE', href: '#gate' },
              { label: 'Past questions', href: '#pyqs' },
              { label: 'Operating systems', href: '#os' },
              { label: 'Scheduling', href: '#sched' },
              { label: 'Round robin', href: '#rr' },
              { label: 'GATE 2019 Q14' },
            ]}
          />
        </Cell>
      </StateGrid>
    </KitSection>
  )
}

export function ProgressSection() {
  return (
    <KitSection title="Progress" intro="Every bar is the progress rule: a line of ink ending where you are." source="components/ink/ProgressRule; sc/progress re-exports it under Ink.">
      <div className="kit-stack">
        <Progress value={0} aria-label="Not started" />
        <Progress value={37} aria-label="Lesson progress" />
        <Progress value={100} aria-label="Finished" />
        <Progress value={null} aria-label="Uploading" />
      </div>
    </KitSection>
  )
}

export function SkeletonSection() {
  const [loading, setLoading] = useState(true)
  return (
    <KitSection title="Skeleton" intro="Mirrors the final layout exactly. Shows after 200ms, stays at least 400ms; still under reduced motion." source="shadcn/ui skeleton.tsx (MIT); sc/delayed.tsx.">
      <StateGrid min={260}>
        <Cell label="A row">
          <div className="kit-skel-row">
            <Skeleton className="kit-skel-avatar" />
            <div className="kit-stack">
              <Skeleton className="kit-skel-line" />
              <Skeleton className="kit-skel-line kit-skel-short" />
            </div>
          </div>
        </Cell>
        <Cell label="A card">
          <Skeleton className="kit-skel-card" />
        </Cell>
        <Cell label="Delayed">
          <Delayed loading={loading} fallback={<Skeleton className="kit-skel-line" />}>
            <p className="kit-p">Loaded.</p>
          </Delayed>
          <Button size="sm" variant="secondary" onClick={() => setLoading((v) => !v)}>
            {loading ? 'Finish loading' : 'Load again'}
          </Button>
        </Cell>
      </StateGrid>
    </KitSection>
  )
}

export function EmptySection() {
  return (
    <KitSection title="Empty states" intro="Say what lives here and give one next step. No box, no illustration." source="Primer Blankslate pattern; sc/empty-state.tsx.">
      <StateGrid min={280}>
        <Cell label="First use">
          <EmptyState title="No highlights yet" description="Select text in any lesson and press H." action={<Button variant="secondary">Open a lesson</Button>} link={<a href="#notes">Learn about notes →</a>} as="h2" />
        </Cell>
        <Cell label="No results">
          <EmptyState kind="no-results" query="asha" onClear={() => undefined} as="h2" />
        </Cell>
        <Cell label="Error">
          <EmptyState kind="error" description="The list did not load." onRetry={() => undefined} code={502} as="h2" />
        </Cell>
        <Cell label="Offline">
          <EmptyState kind="offline" as="h2" />
        </Cell>
        <Cell label="Denied">
          <EmptyState kind="denied" action={<Button variant="secondary">Go home</Button>} as="h2" />
        </Cell>
        <Cell label="Signed out">
          <EmptyState kind="signed-out" action={<Button>Sign in</Button>} as="h2" />
        </Cell>
      </StateGrid>
    </KitSection>
  )
}
