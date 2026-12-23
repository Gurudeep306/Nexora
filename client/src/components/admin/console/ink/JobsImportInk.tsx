/*
  Admin → Jobs → Import (src/jobs/importer.js; owner's ask, 2026-12-21): add
  jobs from links. Drop a CSV, Excel, PDF, Word or text file, or paste links;
  the links are read out in the browser (importFiles.ts), shown for a check,
  and imported. Each company's own job board or job page joins the site and
  is read at once; the results say what was added, what was already there,
  and why a link could not be used.
  Built from the site's kit (shadcn/ui on Base UI, MIT): Button, Textarea.
*/
import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { FileUp, Link2, X } from '@/components/icon/lucide'
import { Button } from '@/components/sc/button'
import { Textarea } from '@/components/sc/textarea'
import { api } from '@/lib/api'
import { companyHref } from '@/pages/jobs/jobsData'
import { linksFromFile, linksIn } from './importFiles'

interface Result {
  url: string
  status: 'added' | 'known' | 'failed' | 'skipped'
  company?: string
  companyId?: string
  job?: string
  note: string
}
const STATUS = { added: 'Added', known: 'Already on the site', failed: 'Not added', skipped: 'Skipped' } as const
const MAX = 200

export function ImportTab({ onChange }: { onChange: () => void }) {
  const [links, setLinks] = useState<string[]>([])
  const [paste, setPaste] = useState('')
  const [reading, setReading] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [results, setResults] = useState<Result[] | null>(null)
  const [drag, setDrag] = useState(false)
  const input = useRef<HTMLInputElement>(null)

  const add = (more: string[]) => setLinks((old) => [...new Set([...old, ...more])].slice(0, MAX))
  const readFile = async (f: File) => {
    setReading(f.name)
    setError(null)
    try {
      const found = await linksFromFile(f)
      if (!found.length) setError(`No links found in ${f.name}.`)
      add(found)
    } catch (e) {
      setError((e as Error).message || `Could not read ${f.name}.`)
    } finally {
      setReading(null)
    }
  }
  const run = async () => {
    setBusy(true)
    setError(null)
    try {
      const r = await api.post<{ results: Result[] }>('/api/jobs/admin/import', { urls: links })
      setResults(r.results)
      setLinks([])
      onChange()
    } catch (e) {
      setError((e as Error).message || 'Could not import. Try again.')
    } finally {
      setBusy(false)
    }
  }
  const counts = results ? { added: results.filter((r) => r.status === 'added').length, known: results.filter((r) => r.status === 'known').length, failed: results.filter((r) => r.status === 'failed' || r.status === 'skipped').length } : null

  return (
    <>
      <section className="jbk-part" aria-labelledby="jbi-h">
        <div className="jbk-part-head">
          <div>
            <h2 id="jbi-h">Import jobs from links</h2>
            <p>Job pages, careers pages or job boards (Greenhouse, Lever, Ashby, SmartRecruiters, Workable, Recruitee, Workday). Each company's own board or page joins the site and is read now, with its logo where its website is known. LinkedIn, Naukri and Indeed are not read: their terms forbid it.</p>
          </div>
        </div>
        <div
          className="jbi-drop"
          data-drag={drag || undefined}
          onDragOver={(e) => {
            e.preventDefault()
            setDrag(true)
          }}
          onDragLeave={() => setDrag(false)}
          onDrop={(e) => {
            e.preventDefault()
            setDrag(false)
            for (const f of Array.from(e.dataTransfer.files)) void readFile(f)
          }}
        >
          <FileUp aria-hidden="true" />
          <p>
            <strong>Drop a file here</strong> or{' '}
            <button type="button" className="jbi-pick" onClick={() => input.current?.click()}>choose one</button>
          </p>
          <small className="jbk-sub">CSV, Excel (.xlsx), PDF, Word (.docx) or text. Only the links in it are used.</small>
          <input
            ref={input}
            type="file"
            hidden
            multiple
            accept=".csv,.tsv,.txt,.md,.html,.json,.xlsx,.docx,.pdf,text/csv,application/pdf"
            onChange={(e) => {
              for (const f of Array.from(e.target.files || [])) void readFile(f)
              e.target.value = ''
            }}
          />
          {reading && <p className="jbt-note" role="status">Reading {reading}…</p>}
        </div>
        <div className="jbf-field">
          <label htmlFor="jbi-paste">Or paste links</label>
          <Textarea id="jbi-paste" rows={3} value={paste} onChange={(e) => setPaste(e.target.value)} placeholder="https://boards.greenhouse.io/company/jobs/123&#10;https://jobs.lever.co/company" />
          <div className="jbt-form-acts">
            <Button
              size="sm"
              variant="outline"
              disabled={!paste.trim()}
              onClick={() => {
                const found = linksIn(paste)
                if (!found.length) setError('No links found. Each link starts with https://')
                else {
                  add(found)
                  setPaste('')
                }
              }}
            >
              <Link2 aria-hidden="true" /> Add these links
            </Button>
          </div>
        </div>
        {error && <p className="jbk-error" role="alert">{error}</p>}
      </section>

      {links.length > 0 && (
        <section className="jbk-part" aria-labelledby="jbi-list">
          <div className="jbk-part-head">
            <div>
              <h2 id="jbi-list">{links.length} {links.length === 1 ? 'link' : 'links'} to import</h2>
              <p>Check them, remove any you don't want, then import.{links.length >= MAX ? ` At most ${MAX} at a time.` : ''}</p>
            </div>
            <div className="jbk-acts">
              <Button size="sm" variant="ghost" disabled={busy} onClick={() => setLinks([])}>Clear</Button>
              <Button size="sm" disabled={busy} onClick={() => void run()}>{busy ? 'Importing… (a few seconds a link)' : `Import ${links.length} ${links.length === 1 ? 'link' : 'links'}`}</Button>
            </div>
          </div>
          <ul className="jbt-rows jbi-links">
            {links.map((l) => (
              <li key={l}>
                <span className="jbi-url">{l}</span>
                <Button size="sm" variant="ghost" disabled={busy} onClick={() => setLinks((x) => x.filter((y) => y !== l))} aria-label={`Remove ${l}`}>
                  <X aria-hidden="true" />
                </Button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {results && counts && (
        <section className="jbk-part" aria-labelledby="jbi-res">
          <div className="jbk-part-head">
            <div>
              <h2 id="jbi-res">Imported</h2>
              <p>
                {counts.added} added · {counts.known} already on the site (read again now) · {counts.failed} not added. New jobs show up within a few minutes; technical roles only.
              </p>
            </div>
          </div>
          <ul className="jbt-rows">
            {results.map((r, i) => (
              <li key={`${r.url}-${i}`}>
                <div className="jbt-row-main">
                  <span className="jbt-row-title">
                    {r.companyId ? <Link to={companyHref(r.companyId)}>{r.company}</Link> : r.company || <span className="jbi-url">{r.url}</span>}
                    {r.job ? ` · ${r.job}` : ''}
                  </span>
                  <span className="jbk-sub" data-warn={r.status === 'failed' || undefined}>{r.note}</span>
                  {r.company && <span className="jbk-sub jbi-url">{r.url}</span>}
                </div>
                <span className="jbt-chip" data-state={r.status === 'added' ? 'posted' : r.status === 'known' ? 'queued' : 'closed'}>{STATUS[r.status]}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  )
}
