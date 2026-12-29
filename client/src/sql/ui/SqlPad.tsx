/*
  A place to write and run SQL. The database is a real PostgreSQL in the browser
  (../client.ts); it starts when somebody runs or writes for the first time.
  With a problem the main action is Check; without one it is Run.
*/
import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Button } from '@/components/sc/button'
import { LoadingMark } from '@/components/page/Loading'
import { Bench, halt, warm } from '../client.ts'
import { dataset, type Dataset } from '../data.ts'
import type { Problem, Verdict } from '../judge.ts'
import type { Ran, TableInfo } from '../lab.ts'
import type { Trace } from '../lens/trace.ts'
import { statements } from '../lens/tokens.ts'
import { Results, RowTable } from './Results.tsx'
import { SqlEditor, type SqlEditorHandle } from './SqlEditor.tsx'
import './sql-ui.css'

const HowItRuns = lazy(() => import('./HowItRuns.tsx'))

type Show = { k: 'ran'; ran: Ran } | { k: 'steps'; trace: Trace } | { k: 'say'; text: string } | { k: 'verdict'; v: Verdict }

export interface SqlPadProps {
  db: string
  /** Statements run after the tables are loaded. */
  setup?: string
  start?: string
  /** The accessible name of the editor. */
  label?: string
  problem?: Problem
  onVerdict?: (v: Verdict, sql: string) => void
  /** Draws a verdict (the problem card says more than the pad can). */
  verdict?: (v: Verdict) => React.ReactNode
  /** Keeps what was written on this device. */
  keep?: string
  /** What `start` gives, when that is known already: then nothing has to load before the reader writes. */
  known?: Ran
}

const read = (k?: string) => {
  try {
    return k ? localStorage.getItem(k) : null
  } catch {
    return null
  }
}

export function SqlPad({ db, setup, start = '', label = 'Your SQL', problem, onVerdict, verdict, keep, known }: SqlPadProps) {
  const [set, setSet] = useState<Dataset>()
  const [tables, setTables] = useState<TableInfo[]>()
  const [open, setOpen] = useState<string>()
  const [peek, setPeek] = useState<Ran>()
  const [busy, setBusy] = useState<string>()
  const [slow, setSlow] = useState(false)
  const [show, setShow] = useState<Show | undefined>(known && { k: 'ran', ran: known })
  const [changed, setChanged] = useState(false)
  const editor = useRef<SqlEditorHandle | null>(null)
  const key = keep && `nexora:sql:${keep}`
  const [first] = useState(() => read(key) ?? start)

  useEffect(() => {
    let here = true
    void dataset(db).then((d) => here && setSet(d))
    return () => {
      here = false
    }
  }, [db])
  const bench = useMemo(() => set && new Bench(`${set.sql}\n;${setup ?? ''}`), [set, setup])

  const work = useCallback(async (what: string, f: (b: Bench) => Promise<Show | undefined>) => {
    if (!bench) return
    setBusy(what)
    const timer = setTimeout(() => setSlow(true), 900)
    try {
      const s = await f(bench)
      if (s) setShow(s)
    } catch (e) {
      setShow({ k: 'say', text: (e as Error).message })
    }
    clearTimeout(timer)
    setSlow(false)
    setBusy(undefined)
    setChanged(bench.changed)
  }, [bench])

  const run = useCallback(() => {
    const { sql, from } = editor.current!.chosen()
    if (!statements(sql).length) return setShow({ k: 'say', text: 'Write a statement first.' })
    void work('run', async (b) => {
      const ran = await b.run(sql)
      if (ran.error?.at !== undefined) {
        ran.error.at += from
        editor.current?.wrongAt(ran.error.at)
      }
      // A script may have made or dropped a table.
      setTables(await b.tables())
      // The table that stands open shows its rows after the change.
      if (open) setPeek(await b.run(`TABLE "${open}"`))
      return { k: 'ran', ran }
    })
  }, [work, open])
  const steps = () => {
    const { sql } = editor.current!.chosen()
    const last = statements(sql).at(-1)
    if (!last) return setShow({ k: 'say', text: 'Write a SELECT first.' })
    void work('steps', async (b) => {
      const t = await b.trace(last.text)
      if (!('no' in t)) return { k: 'steps', trace: t }
      // Why not? An error of the reader's own comes first.
      const ran = await b.run(`EXPLAIN ${last.text}`)
      return ran.error && /^\s*(\(|select|with|values|table)/i.test(last.text) ? { k: 'ran', ran: { ...ran, error: { ...ran.error, line: undefined } } } : { k: 'say', text: `This cannot be shown step by step: ${t.no}.` }
    })
  }
  const check = () => {
    const sql = editor.current!.all()
    void work('check', async (b) => {
      const v = await b.check(problem!, sql)
      onVerdict?.(v, sql)
      return { k: 'verdict', v }
    })
  }
  const reset = () => void work('reset', async (b) => (await b.reset(), setTables(await b.tables()), setPeek(undefined), setOpen(undefined), { k: 'say', text: 'The tables are as they were at the start.' }))

  const list = useCallback(() => {
    if (bench && !tables) void bench.tables().then(setTables, (e: Error) => setShow({ k: 'say', text: e.message }))
  }, [bench, tables])
  const look = (name: string) => {
    if (open === name) return setOpen(undefined)
    setOpen(name)
    setPeek(undefined)
    list()
    if (bench) void bench.run(`TABLE "${name}"`).then(setPeek, (e: Error) => setShow({ k: 'say', text: e.message }))
  }

  const info = tables?.find((t) => t.name === open)
  const names = tables?.map((t) => t.name) ?? (set ? [...`${set.sql}\n${setup ?? ''}`.matchAll(/CREATE TABLE (\w+)/gi)].map((m) => m[1]) : [])
  const mac = typeof navigator !== 'undefined' && /Mac|iP(hone|ad)/.test(navigator.platform)
  return (
    <div className="sp" data-busy={busy || undefined}>
      <div className="sp-tables">
        {/* The empty database with tables of the problem's own is not empty. */}
        <span className="sp-db" title={setup && db === 'empty' ? undefined : set?.about}>{(!(setup && db === 'empty') && set?.title) || 'Tables'}</span>
        {names.map((t) => (
          <button key={t} type="button" className="sp-chip" aria-expanded={open === t} onClick={() => look(t)}>{t}</button>
        ))}
        {changed && <button type="button" className="sp-link sp-reset" onClick={reset}>Reset tables</button>}
      </div>
      {open && (
        <div className="sp-peek">
          {info && (
            <p className="sp-cols">
              {info.columns.map((c) => (
                <span key={c.name}>
                  <b>{c.name}</b> {c.type}
                  {c.key && <em>{c.key === 'primary' ? ' key' : c.key === 'foreign' ? ` → ${c.to}` : ` key → ${c.to}`}</em>}
                </span>
              ))}
            </p>
          )}
          {peek?.outcomes[0] ? <RowTable data={peek.outcomes[0]} types={peek.outcomes[0].types} label={`Table ${open}`} /> : <LoadingMark label="Opening the table" size={32} />}
        </div>
      )}
      <SqlEditor start={first} label={label} tables={tables} handle={editor} onRun={run} onFocus={() => (warm(), list())} onChange={(t) => {
        try {
          if (key) localStorage.setItem(key, t)
        } catch { /* a full or closed storage only loses the draft */ }
      }} />
      <div className="sp-bar">
        {problem && <Button size="sm" onClick={check} loading={busy === 'check'} disabled={!bench || !!busy}>Check answer</Button>}
        <Button size="sm" variant={problem ? 'secondary' : 'default'} onClick={run} loading={busy === 'run'} disabled={!bench || !!busy} title={`${mac ? '⌘' : 'Ctrl'} Enter`}>Run</Button>
        <Button size="sm" variant={problem ? 'ghost' : 'secondary'} onClick={steps} loading={busy === 'steps'} disabled={!bench || !!busy}>How it runs</Button>
        {slow && <button type="button" className="sp-link" onClick={halt}>Stop</button>}
        {slow && <span className="sp-count" role="status">Working. The first time, PostgreSQL has to load (about 5 MB).</span>}
      </div>
      <div className="sp-out" aria-live="polite">
        {show?.k === 'ran' && <Results ran={show.ran} onGo={(at) => (editor.current?.wrongAt(at), editor.current?.focus())} />}
        {show?.k === 'say' && <p className="sp-said">{show.text}</p>}
        {show?.k === 'steps' && (
          <Suspense fallback={<LoadingMark label="Drawing the steps" size={32} />}>
            <HowItRuns trace={show.trace} />
          </Suspense>
        )}
        {show?.k === 'verdict' && verdict?.(show.v)}
      </div>
    </div>
  )
}
