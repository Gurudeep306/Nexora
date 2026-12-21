/*
  Admin → Jobs → Check (src/jobs/upkeep.js). Openings with signs of a scam or
  a broken posting: money asked to apply, a WhatsApp or personal email
  contact, promises of daily income, a very short description, pay far from
  normal, posted long ago and still open, or one title listed many times.
  Nothing is hidden by a rule on its own: staff open the company's page, then
  Keep (it is fine) or Remove (it leaves the site and never comes back).
*/
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ExternalLink } from '@/components/icon/lucide'
import { Button } from '@/components/sc/button'
import { useApi } from '@/hooks/useApi'
import { api } from '@/lib/api'
import { ago } from '../../format'
import { jobHref } from '@/pages/jobs/jobsData'

interface Flagged {
  id: number
  title: string
  company_id: string
  company: string | null
  flags: { id: string; text: string }[]
  apply_url: string | null
  url: string | null
  posted_at: string | null
  first_seen: string
}

export function CheckTab({ onChange }: { onChange: () => void }) {
  const list = useApi(() => api.get<{ items: Flagged[] }>('/api/jobs/admin/check'), [], { cacheKey: 'admin:jobs:check' })
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const decide = async (id: number, decision: 'keep' | 'remove') => {
    setBusy(`${decision}:${id}`)
    setError(null)
    try {
      await api.post(`/api/jobs/admin/check/${id}`, { decision })
      list.setData((d) => (d ? { items: d.items.filter((x) => x.id !== id) } : d))
      onChange()
    } catch (e) {
      setError(`${(e as Error).message || 'Something went wrong.'} Try again.`)
    } finally {
      setBusy(null)
    }
  }
  const items = list.data?.items ?? []
  return (
    <section className="jbk-part" aria-labelledby="jbc-h">
      <div className="jbk-part-head">
        <div>
          <h2 id="jbc-h">Check these openings</h2>
          <p>Each one shows a sign of a scam or a broken posting. Open the company's page, then keep it or remove it. Removed openings never come back. Expired openings leave by themselves.</p>
        </div>
      </div>
      {error && <p className="jbk-error" role="alert">{error}</p>}
      {list.error ? <p className="jbk-error">Couldn't load them: {list.error}</p> : !list.data ? <div className="jbk-skel" /> : items.length === 0 ? <p className="jbk-muted">Nothing to check. New signs are looked for at every read.</p> : (
        <ul className="jbk-cards">
          {items.map((o) => (
            <li key={o.id} className="jbk-card">
              <div className="jbk-card-main">
                <Link className="jbk-card-title" to={jobHref(o.id, o.title)}>{o.title}</Link>
                <span className="jbk-sub">{o.company ?? o.company_id} · first seen {ago(o.first_seen)}</span>
                <ul className="jbc-flags">
                  {o.flags.map((f) => (
                    <li key={f.id} data-kind={f.id}>{f.text}</li>
                  ))}
                </ul>
              </div>
              <div className="jbk-acts">
                {(o.url || o.apply_url) && (
                  <a className="jbk-link" href={(o.url || o.apply_url)!} target="_blank" rel="noopener noreferrer nofollow">
                    Company's page <ExternalLink aria-hidden="true" />
                  </a>
                )}
                <Button size="sm" variant="outline" disabled={!!busy} onClick={() => void decide(o.id, 'keep')}>
                  {busy === `keep:${o.id}` ? 'Keeping…' : 'Keep'}
                </Button>
                <Button size="sm" variant="destructive" disabled={!!busy} onClick={() => void decide(o.id, 'remove')}>
                  {busy === `remove:${o.id}` ? 'Removing…' : 'Remove'}
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
