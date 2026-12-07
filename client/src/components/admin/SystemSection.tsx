/*
  Admin → System: the server's health right now (uptime, memory, load,
  sessions, who is online), the database's budget, and owner-only upkeep.
  Every number comes from /api/admin/system; nothing is estimated here.
*/
import { useState } from 'react'
import { Download, LogOut, RefreshCw } from 'lucide-react'
import { useApi } from '@/hooks/useApi'
import { api } from '@/lib/api'
import { formatNumber } from '@/lib/utils'
import { LoadingBlock } from '@/components/ui/EmptyState'
import { Failed } from './kit'
import { DbBudget } from './DbUsageCard'
import type { AdminMe } from './types'

interface SystemInfo {
  node: string
  platform: string
  env: string
  commit: string | null
  uptimeSec: number
  startedAt: string
  cpus: number
  load: number[]
  memory: { rssMb: number; heapUsedMb: number; heapTotalMb: number; freeMb: number; totalMb: number }
  sessions: number | null
  users: number | null
  online: number | null
}

function uptime(sec: number): string {
  const d = Math.floor(sec / 86400)
  const h = Math.floor((sec % 86400) / 3600)
  const m = Math.floor((sec % 3600) / 60)
  return d ? `${d} d ${h} h` : h ? `${h} h ${m} min` : `${m} min`
}

function Meter({ value, of }: { value: number; of: number }) {
  const p = of > 0 ? Math.min(1, value / of) : 0
  return (
    <div className="ac-meter" data-tone={p > 0.9 ? 'danger' : p > 0.75 ? 'warning' : undefined} aria-hidden="true">
      <span style={{ width: `${Math.round(p * 100)}%` }} />
    </div>
  )
}

export function SystemSection({ me }: { me: AdminMe }) {
  const { data, loading, error, refetch } = useApi(() => api.get<{ system: SystemInfo }>('/api/admin/system'), [], { cacheKey: 'admin:system' })
  const [phrase, setPhrase] = useState('')
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState<string | null>(null)
  if (loading && !data) return <LoadingBlock rows={6} />
  if (error || !data) return <Failed message={error ?? 'Could not read the server'} onRetry={refetch} />
  const s = data.system
  const used = s.memory.totalMb - s.memory.freeMb
  const loadPerCpu = s.cpus ? s.load[0]! / s.cpus : 0

  const signOutAll = async () => {
    setBusy(true)
    setDone(null)
    try {
      const r = await api.post<{ removed: number }>('/api/admin/system/signout-all', { confirm: phrase })
      setDone(`Signed out ${formatNumber(r.removed)} sessions. You stay signed in here.`)
      setPhrase('')
      refetch()
    } catch (e) {
      setDone(e instanceof Error ? e.message : 'Could not sign everyone out')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="ac-stats">
        <div className="ac-card ui-solid">
          <div className="ac-card-label">Up for</div>
          <div className="ac-card-value">{uptime(s.uptimeSec)}</div>
          <div className="ac-card-foot">Since {new Date(s.startedAt).toLocaleString()}</div>
        </div>
        <div className="ac-card ui-solid">
          <div className="ac-card-label">Server memory</div>
          <div className="ac-card-value">{formatNumber(s.memory.rssMb)} MB</div>
          <div className="ac-card-foot">
            Machine: {formatNumber(used)} of {formatNumber(s.memory.totalMb)} MB in use
          </div>
          <Meter value={used} of={s.memory.totalMb} />
        </div>
        <div className="ac-card ui-solid">
          <div className="ac-card-label">Load (1 min)</div>
          <div className="ac-card-value">{s.load[0]}</div>
          <div className="ac-card-foot">
            {s.cpus} CPU{s.cpus === 1 ? '' : 's'} · {Math.round(loadPerCpu * 100)}% each
          </div>
          <Meter value={loadPerCpu} of={1} />
        </div>
        <div className="ac-card ui-solid">
          <div className="ac-card-label">Signed-in sessions</div>
          <div className="ac-card-value">{s.sessions === null ? '—' : formatNumber(s.sessions)}</div>
          <div className="ac-card-foot">{s.online === null ? 'Live presence is off' : `${formatNumber(s.online)} online now`}</div>
        </div>
      </div>

      <div className="ac-grid-2">
        <section className="ac-card ui-solid" aria-labelledby="sys-details">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 id="sys-details" className="ac-panel-title">
                The server
              </h2>
              <p className="ac-panel-sub">What is running right now.</p>
            </div>
            <button type="button" className="ac-btn" onClick={refetch}>
              <RefreshCw className="size-3.5" aria-hidden="true" /> Refresh
            </button>
          </div>
          <dl className="ac-kv">
            <div>
              <dt>Version</dt>
              <dd>{s.commit ?? 'local build'}</dd>
            </div>
            <div>
              <dt>Mode</dt>
              <dd>{s.env}</dd>
            </div>
            <div>
              <dt>Node.js</dt>
              <dd>{s.node}</dd>
            </div>
            <div>
              <dt>Machine</dt>
              <dd>{s.platform}</dd>
            </div>
            <div>
              <dt>App heap</dt>
              <dd>
                {formatNumber(s.memory.heapUsedMb)} / {formatNumber(s.memory.heapTotalMb)} MB
              </dd>
            </div>
            <div>
              <dt>Accounts</dt>
              <dd>{s.users === null ? '—' : formatNumber(s.users)}</dd>
            </div>
            <div>
              <dt>Load 1 / 5 / 15 min</dt>
              <dd>{s.load.join(' / ')}</dd>
            </div>
          </dl>
        </section>

        <section className="ac-card ui-solid" aria-labelledby="sys-db">
          <h2 id="sys-db" className="ac-panel-title">
            Database
          </h2>
          <p className="ac-panel-sub">How much of the free database budget is used.</p>
          <div className="mt-3">
            <DbBudget />
          </div>
        </section>
      </div>

      <section className="ac-card ui-solid" aria-labelledby="sys-data">
        <h2 id="sys-data" className="ac-panel-title">
          Data
        </h2>
        <p className="ac-panel-sub">Every account as a spreadsheet: username, name, email, role, verified, joined and last seen. The download is recorded in the audit log.</p>
        <a className="ac-btn mt-3" href="/api/admin/export/users" download>
          <Download className="size-3.5" aria-hidden="true" /> Export users (CSV)
        </a>
      </section>

      {me.isOwner && (
        <section className="ac-card ui-solid" aria-labelledby="sys-danger">
          <h2 id="sys-danger" className="ac-panel-title">
            Sign everyone out
          </h2>
          <p className="ac-panel-sub">
            Ends every signed-in session on every device, for example after a leaked password. You stay signed in here. Everyone else signs in again. Type <strong>SIGN OUT EVERYONE</strong> to confirm.
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <input className="nx-input max-w-xs" value={phrase} onChange={(e) => setPhrase(e.target.value)} placeholder="SIGN OUT EVERYONE" aria-label="Type SIGN OUT EVERYONE to confirm" />
            <button type="button" className="ac-btn" data-tone="danger" disabled={busy || phrase !== 'SIGN OUT EVERYONE'} onClick={signOutAll}>
              <LogOut className="size-3.5" aria-hidden="true" /> Sign everyone out
            </button>
          </div>
          {done && (
            <p className="mt-2 text-[13px] text-text-secondary" role="status">
              {done}
            </p>
          )}
        </section>
      )}
    </div>
  )
}
