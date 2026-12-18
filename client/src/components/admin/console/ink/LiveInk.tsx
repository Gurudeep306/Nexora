/*
  Admin → Live under Nexora Ink (docs/redesign/06 §F11), in five link tabs
  (?tab=):
    Overview     one note when only Direct works (with Set up Cloudflare),
                 rooms open · devices in them · room size, the three services
                 side by side in one table (status, free amount, your limit,
                 used this month with a meter, beyond free, people at once;
                 the header says the order), the estimates footnote, and the
                 month-by-month chart with the free amount as a solid line
    Connections  Cloudflare and LiveKit: sealed keys (last four only), Check
                 keys, Replace keys…, Remove…
    Rules        which services and in what order, the monthly limits and room
                 size, and the parts of Live as switches
    Rooms        every room open now: room · kind · host · people · service ·
                 open for · ⋯ End room… (asks first)
    Test         runs in this browser: a check list, a dot per step
  Every call is the existing /api/admin/live* API; the words come from
  ./live.ts (tested). No native prompt or confirm.
*/
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Bar, BarChart, CartesianGrid, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Ellipsis, ExternalLink, RefreshCw } from '@/components/icon/lucide'
import { Icon } from '@/components/icon/Icon'
import { Button } from '@/components/sc/button'
import { ConfirmDialog } from '@/components/sc/confirm-dialog'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogTitle } from '@/components/sc/dialog'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/sc/dropdown-menu'
import { Segmented } from '@/components/sc/segmented'
import { SwitchField } from '@/components/sc/switch'
import { TabsNav, TabsNavLink } from '@/components/sc/tabs'
import { TextField } from '@/components/sc/text-field'
import { useToast } from '@/components/ui'
import { useApi } from '@/hooks/useApi'
import { api, ApiError } from '@/lib/api'
import { runSelfTest, type Step, type Which } from '@/live/selftest'
import { ago } from '../../format'
import {
  KIND_NAME,
  LIVE_TABS,
  canSaveCf,
  canSaveLk,
  connStatus,
  gbText,
  limitText,
  minsText,
  monthLabel,
  months,
  orderLine,
  overviewNote,
  pct,
  peopleLine,
  place,
  roomKind,
  tabFrom,
  wholeIn,
  type Kind,
  type Provider,
  type Room,
  type Test,
  type Tone,
} from './live'
import './liv-ink.css'

type LiveState = {
  provider: Provider
  active: Kind
  overLimit: boolean
  lkOver: boolean
  cloudflare: { appId: string; last4: string; test: Test } | null
  livekit: { url: string; key: string; last4: string; test: Test; fromEnv?: boolean } | null
  maxPeople: number
  monthlyGb: number
  livekitMinutes: number
  simulcast: boolean
  recording: boolean
  calls: boolean
  tablets: boolean
  usage: { month: string; bytes: number; history: { month: string; bytes: number }[] }
  minutes: Record<Kind, number>
  minutesHistory: { month: string; kind: Kind; minutes: number }[]
  limits: {
    cloudflare: { freeGb: number; pricePerGb: number; note: string }
    livekit: { freeMinutes: number; concurrent: number; note: string }
    direct: { devices: number; note: string }
  }
  live: Room[]
}
type Res = { ok: true } & LiveState
type Act = (id: string, fn: () => Promise<Res>, done?: string) => Promise<boolean>

const errText = (e: unknown) => (e instanceof ApiError ? e.message : 'Try again.')

export function LiveInk() {
  const [params] = useSearchParams()
  const tab = tabFrom(params.get('tab'))
  const { data, loading, error, refetch, setData } = useApi(() => api.get<Res>('/api/admin/live'), [])
  const toast = useToast()
  const [busy, setBusy] = useState<string | null>(null)
  const act: Act = async (id, fn, done) => {
    setBusy(id)
    try {
      setData(await fn())
      if (done) toast.success(done)
      return true
    } catch (e) {
      toast.error('Could not save that', errText(e))
      return false
    } finally {
      setBusy(null)
    }
  }
  const put = (patch: Partial<LiveState>, done = 'Saved') => act('settings', () => api.put<Res>('/api/admin/live', patch), done)
  const href = (id: string) => {
    const p = new URLSearchParams(params)
    if (id === 'overview') p.delete('tab')
    else p.set('tab', id)
    const q = p.toString()
    return q ? `?${q}` : '.'
  }
  return (
    <div className="liv-ink">
      <TabsNav label="Live" className="liv-tabs">
        {LIVE_TABS.map((t) => (
          <TabsNavLink key={t.id} current={t.id === tab} render={<Link to={href(t.id)} replace />}>
            {t.label}
            {t.id === 'rooms' && data && data.live.length > 0 && <span className="liv-count tnum">{data.live.length}</span>}
          </TabsNavLink>
        ))}
      </TabsNav>
      {loading && !data ? (
        <div className="liv-skel" aria-busy="true" />
      ) : error || !data ? (
        <div className="liv-part">
          <p className="liv-muted">Couldn&rsquo;t load Live. {error}</p>
          <Button variant="secondary" size="sm" onClick={refetch}>
            Try again
          </Button>
        </div>
      ) : tab === 'connections' ? (
        <Connections d={data} busy={busy} act={act} />
      ) : tab === 'rules' ? (
        <Rules d={data} busy={busy} put={put} />
      ) : tab === 'rooms' ? (
        <Rooms d={data} busy={busy} act={act} onRefresh={refetch} />
      ) : tab === 'test' ? (
        <SelfTest d={data} onSimulcastOff={() => void put({ simulcast: false }, 'Two camera sizes off')} />
      ) : (
        <Overview d={data} setupHref={href('connections')} onRefresh={refetch} />
      )}
    </div>
  )
}

function Part({ id, title, line, action, children }: { id: string; title: string; line?: React.ReactNode; action?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <section className="liv-part" aria-labelledby={id}>
      <header className="liv-part-head">
        <div>
          <h2 id={id}>{title}</h2>
          {line && <p>{line}</p>}
        </div>
        {action}
      </header>
      {children}
    </section>
  )
}

function Dot({ tone, children }: { tone: Tone; children: React.ReactNode }) {
  return (
    <span className="liv-status" data-tone={tone}>
      <span className="liv-dot" aria-hidden="true" />
      <span>{children}</span>
    </span>
  )
}

function Meter({ value, max, label }: { value: number; max: number; label: string }) {
  const p = pct(value, max)
  return (
    <span className="liv-meter" role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={p} aria-valuetext={`${p}% of the free amount`}>
      <span data-high={p >= 85 ? '' : undefined} style={{ inlineSize: `${p}%` }} />
    </span>
  )
}

/* ── Overview ── */
function Overview({ d, setupHref, onRefresh }: { d: LiveState; setupHref: string; onRefresh: () => void }) {
  const note = overviewNote(d)
  const devices = d.live.reduce((n, r) => n + r.devices, 0)
  const cf = connStatus(d.cloudflare)
  const lk = connStatus(d.livekit)
  const L = d.limits
  const cols: { k: Kind; name: string }[] = [
    { k: 'cf', name: 'Cloudflare' },
    { k: 'sfu', name: 'LiveKit' },
    { k: 'mesh', name: 'Direct' },
  ]
  const rows: { label: string; cells: React.ReactNode[] }[] = [
    { label: 'Status', cells: [<Dot key="a" tone={cf.tone}>{cf.text}</Dot>, <Dot key="b" tone={lk.tone}>{lk.text}</Dot>, <Dot key="c" tone="ok">Always on</Dot>] },
    { label: 'Free amount', cells: [`${L.cloudflare.freeGb.toLocaleString('en-IN')} GB a month`, `About ${L.livekit.freeMinutes.toLocaleString('en-IN')} minutes a month`, 'All of it'] },
    { label: 'Your limit', cells: [limitText(d.monthlyGb, 'GB', 'the next service'), limitText(d.livekitMinutes, 'minutes', 'Direct'), `${L.direct.devices} devices a room`] },
    {
      label: 'Used this month',
      cells: [
        <span key="a" className="liv-used">
          <span className="tnum">{gbText(d.usage.bytes)} GB</span>
          <Meter value={d.usage.bytes} max={L.cloudflare.freeGb * 1e9} label="Cloudflare free traffic used" />
        </span>,
        <span key="b" className="liv-used">
          <span className="tnum">{minsText(d.minutes.sfu)} min</span>
          <Meter value={d.minutes.sfu} max={L.livekit.freeMinutes} label="LiveKit free minutes used" />
        </span>,
        <span key="c" className="tnum">
          {minsText(d.minutes.mesh)} min
        </span>,
      ],
    },
    { label: 'Beyond free', cells: [`$${L.cloudflare.pricePerGb} per GB`, 'Paid plan', 'Free'] },
    { label: 'People at once', cells: [`${d.maxPeople} a room`, `${L.livekit.concurrent} on the free plan`, `${L.direct.devices} devices`] },
  ]
  return (
    <>
      {note && (
        <div className="liv-note" role="note">
          <p>{note.text}</p>
          {note.setup && (
            <Button size="sm" render={<Link to={setupHref} replace />}>
              Set up Cloudflare
            </Button>
          )}
        </div>
      )}
      <Part
        id="liv-now"
        title={`New rooms use ${KIND_NAME[d.active]}`}
        line={`Order: ${orderLine(d.provider)}.`}
        action={
          <Button variant="ghost" size="sm" onClick={onRefresh}>
            <Icon icon={RefreshCw} size={16} /> Refresh
          </Button>
        }
      >
        <dl className="liv-stats">
          <div>
            <dt>Rooms open</dt>
            <dd className="tnum">{d.live.length}</dd>
          </div>
          <div>
            <dt>Devices in them</dt>
            <dd className="tnum">{devices}</dd>
          </div>
          <div>
            <dt>Room size limit</dt>
            <dd className="tnum">{d.active === 'mesh' ? L.direct.devices : d.maxPeople}</dd>
          </div>
        </dl>
      </Part>
      <Part id="liv-compare" title="The three ways rooms connect">
        <div className="liv-scroll" tabIndex={0} role="region" aria-label="The three ways rooms connect, scrolls sideways">
          <table className="liv-table liv-compare">
            <thead>
              <tr>
                <td />
                {cols.map((c) => (
                  <th key={c.k} scope="col">
                    <span className="liv-col-name">{c.name}</span>
                    <span className="liv-col-place">{place(d.provider, c.k)}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.label}>
                  <th scope="row">{r.label}</th>
                  {r.cells.map((c, i) => (
                    <td key={i}>{c}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="liv-foot">
          Estimates from what devices report; each service&rsquo;s own dashboard and bill are the final word. Plans change: check{' '}
          <a href="https://developers.cloudflare.com/realtime/sfu/pricing/" target="_blank" rel="noreferrer">
            Cloudflare&rsquo;s pricing <Icon icon={ExternalLink} size={16} />
          </a>{' '}
          and{' '}
          <a href="https://livekit.com/pricing" target="_blank" rel="noreferrer">
            LiveKit&rsquo;s pricing <Icon icon={ExternalLink} size={16} />
          </a>
          .
        </p>
      </Part>
      <History d={d} />
    </>
  )
}

function History({ d }: { d: LiveState }) {
  const list = months(d.usage.history, d.minutesHistory)
  const free = d.limits.cloudflare.freeGb
  if (list.length < 2) return null
  return (
    <Part id="liv-months" title="Month by month" line={`Cloudflare traffic in GB. The line is the free ${free.toLocaleString('en-IN')} GB.`}>
      <div className="liv-chart" role="img" aria-label={`Cloudflare traffic by month: ${list.map((m) => `${monthLabel(m.month)} ${m.gb} GB`).join(', ')}. Free amount ${free} GB.`}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={list} margin={{ top: 8, right: 8, bottom: 0, left: -12 }}>
            <CartesianGrid vertical={false} stroke="var(--hair)" />
            <XAxis dataKey="month" tickFormatter={monthLabel} tickLine={false} axisLine={false} tick={{ fill: 'var(--text-3)', fontSize: 12 }} dy={6} />
            <YAxis domain={[0, 'auto']} tickLine={false} axisLine={false} width={48} tick={{ fill: 'var(--text-3)', fontSize: 12 }} />
            <Tooltip
              cursor={{ fill: 'var(--hover)' }}
              contentStyle={{ background: 'var(--surface-3)', border: 0, borderRadius: 6, color: 'var(--text)', boxShadow: 'var(--shadow-float)', fontSize: 13 }}
              labelFormatter={(m) => monthLabel(String(m))}
              formatter={(v) => [`${v} GB`, 'Cloudflare']}
            />
            <Bar dataKey="gb" fill="var(--text)" fillOpacity={0.75} radius={[3, 3, 0, 0]} isAnimationActive={false} maxBarSize={36} />
            <ReferenceLine y={free} stroke="var(--warn)" strokeWidth={1.5} ifOverflow="extendDomain" />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <details className="liv-details">
        <summary>Minutes by service</summary>
        <div className="liv-scroll" tabIndex={0} role="region" aria-label="Minutes by service, scrolls sideways">
          <table className="liv-table">
            <thead>
              <tr>
                <th scope="col">Month</th>
                <th scope="col">Cloudflare GB</th>
                <th scope="col">Cloudflare min</th>
                <th scope="col">LiveKit min</th>
                <th scope="col">Direct min</th>
              </tr>
            </thead>
            <tbody>
              {[...list].reverse().map((m) => (
                <tr key={m.month}>
                  <th scope="row">{monthLabel(m.month)}</th>
                  <td className="tnum">{m.gb}</td>
                  <td className="tnum">{minsText(m.cf)}</td>
                  <td className="tnum">{minsText(m.sfu)}</td>
                  <td className="tnum">{minsText(m.mesh)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </Part>
  )
}

/* ── Connections ── */
function testLine(t: Test): string {
  if (!t) return 'Not checked yet'
  return `Checked ${ago(t.at)}${t.ok ? ` · ${(t.ms / 1000).toFixed(1)} s` : ''}${t.error ? ` · ${t.error}` : ''}`
}

function Connections({ d, busy, act }: { d: LiveState; busy: string | null; act: Act }) {
  const [editing, setEditing] = useState<'cloudflare' | 'livekit' | null>(null)
  const [removing, setRemoving] = useState<'cloudflare' | 'livekit' | null>(null)
  const cf = connStatus(d.cloudflare)
  const lk = connStatus(d.livekit)
  const name = (w: 'cloudflare' | 'livekit') => (w === 'cloudflare' ? 'Cloudflare' : 'LiveKit')
  const row = (w: 'cloudflare' | 'livekit') => {
    const c = w === 'cloudflare' ? d.cloudflare : d.livekit
    const st = w === 'cloudflare' ? cf : lk
    if (!c) {
      return (
        <div className="liv-empty-row">
          <p className="liv-muted">Not set up.</p>
          <Button size="sm" variant={w === 'cloudflare' ? 'primary' : 'secondary'} onClick={() => setEditing(w)}>
            Set up {name(w)}
          </Button>
        </div>
      )
    }
    const env = w === 'livekit' && d.livekit?.fromEnv
    const title = w === 'cloudflare' ? `App ${d.cloudflare!.appId.slice(0, 8)}…` : d.livekit!.url
    const sealed = w === 'cloudflare' ? `Token •••• ${d.cloudflare!.last4}` : `${d.livekit!.key} · secret •••• ${d.livekit!.last4}`
    return (
      <div className="liv-row">
        <div className="liv-row-main">
          <span className="liv-row-name">{title}</span>
          <span className="liv-row-sub">{env ? 'Set on the server (LIVEKIT_* settings); change it there.' : `${sealed} · ${testLine(c.test)}`}</span>
        </div>
        <Dot tone={st.tone}>{st.text}</Dot>
        {!env && (
          <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" aria-label={`${name(w)}: more`} />}>
              <Icon icon={Ellipsis} size={16} />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem disabled={busy === `test:${w}`} onClick={() => void act(`test:${w}`, () => api.post<Res>('/api/admin/live/test', { which: w }), 'Checked')}>
                Check keys
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setEditing(w)}>Replace keys…</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive" onClick={() => setRemoving(w)}>
                Remove…
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>
    )
  }
  return (
    <>
      <Part id="liv-cf" title="Cloudflare Realtime" line="Video through Cloudflare's servers, including in India. 1,000 GB a month free.">
        {row('cloudflare')}
      </Part>
      <Part id="liv-lk" title="LiveKit" line="LiveKit Cloud, or your own LiveKit server.">
        {row('livekit')}
      </Part>
      <p className="liv-foot">Keys are sealed on the server. Only the last four characters come back; to change one, replace it.</p>
      {editing === 'cloudflare' && <CfDialog saved={!!d.cloudflare} appId={d.cloudflare?.appId ?? ''} busy={busy === 'cf'} onClose={() => setEditing(null)} act={act} />}
      {editing === 'livekit' && <LkDialog saved={!!d.livekit && !d.livekit.fromEnv} url={d.livekit?.fromEnv ? '' : (d.livekit?.url ?? '')} keyId={d.livekit?.fromEnv ? '' : (d.livekit?.key ?? '')} busy={busy === 'lk'} onClose={() => setEditing(null)} act={act} />}
      <ConfirmDialog
        open={!!removing}
        onOpenChange={(o) => !o && setRemoving(null)}
        title={`Remove ${removing ? name(removing) : ''}?`}
        description="New rooms will use the next service in the order. Rooms already open keep going. The sealed keys are deleted; to use it again you add them."
        actionLabel="Remove"
        onConfirm={async () => {
          if (!removing) return
          const w = removing
          await act(`rm:${w}`, () => api.delete<Res>(`/api/admin/live/${w}`), `${name(w)} removed`)
          setRemoving(null)
        }}
      />
    </>
  )
}

function CfDialog({ saved, appId, busy, onClose, act }: { saved: boolean; appId: string; busy: boolean; onClose: () => void; act: Act }) {
  const [f, setF] = useState({ appId, secret: '' })
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent size="md">
        <DialogTitle>{saved ? 'Replace Cloudflare keys' : 'Set up Cloudflare'}</DialogTitle>
        <DialogDescription>
          In the{' '}
          <a className="liv-link" href="https://dash.cloudflare.com" target="_blank" rel="noreferrer">
            Cloudflare dashboard <Icon icon={ExternalLink} size={16} />
          </a>
          , open Realtime, then Serverless SFU, and create an app. Copy its App ID and App Token (the token is shown once).
        </DialogDescription>
        <div className="liv-form">
          <TextField label="App ID" value={f.appId} onValueChange={(v) => setF({ ...f, appId: v })} autoComplete="off" trimPaste />
          <TextField label="App Token" type="password" value={f.secret} onValueChange={(v) => setF({ ...f, secret: v })} autoComplete="off" description={saved ? 'Leave empty to keep the saved token.' : undefined} trimPaste />
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button loading={busy} disabled={!canSaveCf(f, saved)} onClick={() => void act('cf', () => api.put<Res>('/api/admin/live/cloudflare', f), 'Cloudflare connected').then((ok) => ok && onClose())}>
            Connect and check
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function LkDialog({ saved, url, keyId, busy, onClose, act }: { saved: boolean; url: string; keyId: string; busy: boolean; onClose: () => void; act: Act }) {
  const [f, setF] = useState({ url, key: keyId, secret: '' })
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent size="md">
        <DialogTitle>{saved ? 'Replace LiveKit keys' : 'Set up LiveKit'}</DialogTitle>
        <DialogDescription>
          In{' '}
          <a className="liv-link" href="https://cloud.livekit.io" target="_blank" rel="noreferrer">
            LiveKit Cloud <Icon icon={ExternalLink} size={16} />
          </a>
          , open your project&rsquo;s Settings, then API Keys, and create a key. You don&rsquo;t need an agent.
        </DialogDescription>
        <div className="liv-form">
          <TextField label="URL" placeholder="wss://….livekit.cloud" value={f.url} onValueChange={(v) => setF({ ...f, url: v })} autoComplete="off" trimPaste validate={(v) => (v && !/^wss?:\/\/\S+$/.test(v.trim()) ? 'Starts with wss://' : null)} />
          <TextField label="API key" value={f.key} onValueChange={(v) => setF({ ...f, key: v })} autoComplete="off" trimPaste />
          <TextField label="API secret" type="password" value={f.secret} onValueChange={(v) => setF({ ...f, secret: v })} autoComplete="off" description={saved ? 'Leave empty to keep the saved secret.' : undefined} trimPaste />
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button loading={busy} disabled={!canSaveLk(f, saved)} onClick={() => void act('lk', () => api.put<Res>('/api/admin/live/livekit', f), 'LiveKit connected').then((ok) => ok && onClose())}>
            Connect and check
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

/* ── Rules ── */
const WHICH: { value: Provider; label: string; line: string }[] = [
  { value: 'auto', label: 'Both', line: 'Cloudflare first. When its limit is reached or it fails, LiveKit, then Direct.' },
  { value: 'cloudflare', label: 'Cloudflare', line: 'Cloudflare, then Direct when its limit is reached.' },
  { value: 'livekit', label: 'LiveKit', line: 'LiveKit, then Direct when its limit is reached.' },
  { value: 'direct', label: 'Direct', line: 'Browsers connect to each other. 5 devices a room, no video server.' },
]
const PARTS = [
  ['calls', 'Calls from Messages', 'Voice and video calls that ring friends.'],
  ['tablets', 'Tablets by QR', 'A tablet joins a room without signing in, to share a whiteboard or camera.'],
  ['recording', 'Recording to the device', 'People can save a room to their own device; everyone in it is told.'],
  ['simulcast', 'Two sizes of each camera (Cloudflare)', 'Small tiles get a small copy, which saves data. Turn off if the Test says one size works better.'],
] as const

function Rules({ d, busy, put }: { d: LiveState; busy: string | null; put: (p: Partial<LiveState>, done?: string) => Promise<boolean> }) {
  const line = WHICH.find((w) => w.value === d.provider)?.line
  return (
    <>
      <Part id="liv-which" title="Which to use" line="New rooms follow this. Rooms already open keep the way they started.">
        <Segmented label="Which to use" value={d.provider} options={WHICH.map((w) => ({ value: w.value, label: w.label, disabled: busy === 'settings' }))} onValueChange={(v) => void put({ provider: v })} />
        <p className="liv-muted">{line}</p>
        <ol className="liv-order" aria-label="Order new rooms try">
          {orderLine(d.provider)
            .split(', then ')
            .map((n, i) => (
              <li key={n}>
                <span className="liv-mono tnum">{i + 1}</span>
                {n}
              </li>
            ))}
        </ol>
      </Part>
      <Part id="liv-limits" title="Limits" line="Stay inside the free amounts: past a limit, new rooms move to the next service instead of costing money.">
        <div className="liv-grid">
          <NumberField label="Cloudflare, GB a month" help="Free: 1,000. 0 means no limit." value={d.monthlyGb} min={0} max={100000} onSave={(v) => put({ monthlyGb: v })} />
          <NumberField label="LiveKit, minutes a month" help="Free: about 5,000. 0 means no limit." value={d.livekitMinutes} min={0} max={10000000} onSave={(v) => put({ livekitMinutes: v })} />
          <NumberField label="Devices a room on a video server" help="2 to 200." value={d.maxPeople} min={2} max={200} onSave={(v) => put({ maxPeople: v })} />
        </div>
      </Part>
      <Part id="liv-parts" title="Parts of Live" line="Turn parts of Live on or off for everyone. Saves at once.">
        <div className="liv-switches">
          {PARTS.map(([id, title, text]) => (
            <SwitchField key={id} label={title} description={text} checked={d[id]} disabled={busy === 'settings'} onCheckedChange={(on) => void put({ [id]: on }, `${title} ${on ? 'on' : 'off'}`)} />
          ))}
        </div>
      </Part>
    </>
  )
}

function NumberField({ label, help, value, min, max, onSave }: { label: string; help: string; value: number; min: number; max: number; onSave: (v: number) => Promise<boolean> }) {
  const [text, setText] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const shown = text ?? String(value)
  const n = wholeIn(shown, min, max)
  const changed = text !== null && n !== null && n !== value
  return (
    <form
      className="liv-num"
      onSubmit={async (e) => {
        e.preventDefault()
        if (!changed || n === null) return
        setSaving(true)
        if (await onSave(n)) setText(null)
        setSaving(false)
      }}
    >
      <TextField label={label} description={help} type="number" inputMode="numeric" value={shown} onValueChange={setText} error={text !== null && n === null ? `A whole number from ${min} to ${max}.` : null} />
      <Button type="submit" variant="secondary" size="sm" loading={saving} disabled={!changed}>
        Save
      </Button>
    </form>
  )
}

/* ── Rooms ── */
function Rooms({ d, busy, act, onRefresh }: { d: LiveState; busy: string | null; act: Act; onRefresh: () => void }) {
  const [ending, setEnding] = useState<Room | null>(null)
  return (
    <Part
      id="liv-rooms"
      title="Open now"
      line="Every room with someone in it."
      action={
        <Button variant="ghost" size="sm" onClick={onRefresh}>
          <Icon icon={RefreshCw} size={16} /> Refresh
        </Button>
      }
    >
      {d.live.length === 0 ? (
        <p className="liv-muted">No rooms are open right now.</p>
      ) : (
        <div className="liv-scroll" tabIndex={0} role="region" aria-label="Rooms open now, scrolls sideways">
          <table className="liv-table liv-rooms">
            <thead>
              <tr>
                <th scope="col">Room</th>
                <th scope="col">Kind</th>
                <th scope="col">Host</th>
                <th scope="col">People</th>
                <th scope="col">Service</th>
                <th scope="col">Open</th>
                <td />
              </tr>
            </thead>
            <tbody>
              {d.live.map((r) => (
                <tr key={r.code}>
                  <th scope="row">
                    <span className="liv-row-name">{r.title}</span>
                    <span className="liv-row-sub">{r.code}</span>
                  </th>
                  <td>{roomKind(r)}</td>
                  <td>@{r.host}</td>
                  <td>{peopleLine(r)}</td>
                  <td>{KIND_NAME[r.transport]}</td>
                  <td>{ago(r.startedAt)}</td>
                  <td>
                    <DropdownMenu>
                      <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" aria-label={`${r.title}: more`} />}>
                        <Icon icon={Ellipsis} size={16} />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem render={<Link to={`/live/${r.code}`} />}>Open room</DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem variant="destructive" disabled={busy === `end:${r.code}`} onClick={() => setEnding(r)}>
                          End room…
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <ConfirmDialog
        open={!!ending}
        onOpenChange={(o) => !o && setEnding(null)}
        title={`End “${ending?.title ?? ''}” for everyone?`}
        description={ending ? `${peopleLine(ending)} will be sent out of the room. This can't be undone; they can start a new room.` : ''}
        actionLabel="End room"
        onConfirm={async () => {
          if (!ending) return
          const r = ending
          await act(`end:${r.code}`, () => api.post<Res>(`/api/admin/live/rooms/${r.code}/end`), 'Room ended')
          setEnding(null)
        }}
      />
    </Part>
  )
}

/* ── Test ── */
const STEP_TONE: Record<Step['state'], Tone> = { wait: 'off', run: 'warn', ok: 'ok', bad: 'err' }
const STEP_WORD: Record<Step['state'], string> = { wait: 'Waiting', run: 'Running', ok: 'Passed', bad: 'Failed' }

function SelfTest({ d, onSimulcastOff }: { d: LiveState; onSimulcastOff: () => void }) {
  const [which, setWhich] = useState<Which>(d.cloudflare ? 'cloudflare' : d.livekit ? 'livekit' : 'direct')
  const [steps, setSteps] = useState<Step[]>([])
  const [result, setResult] = useState<boolean | null>(null)
  const [running, setRunning] = useState(false)
  const [single, setSingle] = useState(false)
  const ready: Record<Which, boolean> = { cloudflare: !!d.cloudflare, livekit: !!d.livekit, direct: true }
  const label: Record<Which, string> = { cloudflare: 'Cloudflare', livekit: 'LiveKit', direct: 'Direct' }
  const start = async () => {
    setRunning(true)
    setResult(null)
    setSingle(false)
    setSteps([])
    let ok = await runSelfTest(which, setSteps)
    // Cloudflare with two camera sizes failed: try one size, to tell which part is at fault.
    if (!ok && which === 'cloudflare' && d.simulcast) {
      if (await runSelfTest(which, () => {}, { simulcast: false })) setSingle(true)
    }
    setResult(ok)
    setRunning(false)
  }
  return (
    <Part id="liv-test" title="Test a connection" line="Runs in this browser: a test picture and a tone go through the service and come back on a second connection. No camera or microphone is used.">
      <div className="liv-test-bar">
        <Segmented label="Service to test" value={which} options={(['cloudflare', 'livekit', 'direct'] as Which[]).map((w) => ({ value: w, label: label[w], disabled: running || !ready[w] }))} onValueChange={setWhich} />
        <Button loading={running} onClick={() => void start()}>
          Test {label[which]}
        </Button>
      </div>
      {(!ready.cloudflare || !ready.livekit) && <p className="liv-muted">A service that isn&rsquo;t set up can&rsquo;t be tested; set it up in Connections.</p>}
      {steps.length > 0 && (
        <ol className="liv-steps" aria-live="polite">
          {steps.map((s) => (
            <li key={s.id}>
              <Dot tone={STEP_TONE[s.state]}>
                <span className="liv-step-label">{s.label}</span>
                <span className="sr-only">: {STEP_WORD[s.state]}</span>
              </Dot>
              {s.detail && <span className="liv-row-sub">{s.detail}</span>}
            </li>
          ))}
        </ol>
      )}
      {single && result === false && (
        <div className="liv-note" role="status">
          <p>With one camera size, Cloudflare works. Turn off &ldquo;Two sizes of each camera&rdquo; to use it.</p>
          <Button size="sm" onClick={() => (onSimulcastOff(), setSingle(false), setResult(true))}>
            Turn it off
          </Button>
        </div>
      )}
      {result !== null && !single && (
        <p className="liv-result" data-ok={result ? '' : undefined} role="status">
          {result ? `${label[which]} works from this network.` : 'This test did not pass. The failed step says why. Send a screenshot to fix it.'}
        </p>
      )}
    </Part>
  )
}
