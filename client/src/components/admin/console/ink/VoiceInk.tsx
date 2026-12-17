/*
  Admin → Voice recognition under Nexora Ink (docs/redesign/06 §F14).
    The order: "Arrange the order automatically" (saves at once), then a
      numbered chain of services: name, status in words, this month's use as
      a meter of its free limit, results (answers, failures, confidence,
      speed) and ⋯ (Test, Keys…, Free limits…, Move up/down, Turn off, Get a
      key, Remove…). The last row is fixed: the device's own recognition.
      "Add service" opens the same Keys sheet for the new service, with the
      owner's name, the consent sentence and the one note about several
      accounts breaking providers' terms, where the decision is made.
    Fair share: minutes per student a day.
    Natural voice: the voice server, the Azure free tier and a test.
    Record test clips: sentences to read, saved on this device only.
  Every change saves at once through the existing /api/admin/voice-stt and
  /api/admin/voice-tts endpoints (src/voice/stt.js, src/voice/tts.js).
*/
import { useEffect, useRef, useState } from 'react'
import { Ellipsis, ExternalLink, Plus, Trash2 } from '@/components/icon/lucide'
import { Icon } from '@/components/icon/Icon'
import { Button } from '@/components/sc/button'
import { Checkbox } from '@/components/sc/checkbox'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogTitle } from '@/components/sc/dialog'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/sc/dropdown-menu'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/sc/select'
import { SwitchField } from '@/components/sc/switch'
import { useToast } from '@/components/ui'
import { useApi } from '@/hooks/useApi'
import { api, ApiError } from '@/lib/api'
import { startCapture, type Capture } from '@/voice/capture'
import {
  LIMIT_FIELDS,
  addableKinds,
  extraKeyProblem,
  inOrder,
  limitShown,
  limitsFrom,
  mins,
  moved,
  newService,
  resultsLine,
  sttStatus,
  tightest,
  type ExtraKey,
  type Limits,
  type SttKind,
  type SttProvider,
} from './voice'
import './vok-ink.css'

type View = { ok: true; providers: SttProvider[]; autoOrder: boolean; effectiveOrder: string[]; studentDailySeconds: number; kinds: Record<string, SttKind>; defaultOrder: string[] }

const errText = (e: unknown, fallback: string) => (e instanceof ApiError ? e.message : fallback)

/** What the server saves for a row (new keys only when given). */
const toSave = (p: SttProvider) => ({
  id: p.id,
  kind: p.kind,
  label: p.label,
  enabled: p.enabled,
  model: p.model,
  region: p.region,
  url: p.url,
  limits: p.limits,
  newKey: p.newKey || undefined,
  removeKey: p.removeKey || undefined,
  extraKeys: (p.extraKeys ?? []).map((k) => ({ id: k.id, owner: k.owner, newKey: k.newKey || undefined, consent: k.consent || undefined })),
})

export function VoiceInk() {
  const toast = useToast()
  const { data, loading, error, refetch, setData } = useApi(() => api.get<View>('/api/admin/voice-stt'), [])
  const [busy, setBusy] = useState<string | null>(null)
  const [editing, setEditing] = useState<{ p: SttProvider; isNew: boolean } | null>(null)
  const [limitsOf, setLimitsOf] = useState<SttProvider | null>(null)
  const [removing, setRemoving] = useState<SttProvider | null>(null)
  const [daily, setDaily] = useState<string | null>(null)

  if (loading && !data)
    return (
      <div className="vok-ink" aria-busy="true">
        <div className="vok-skel" />
        <div className="vok-skel" />
      </div>
    )
  if (error || !data)
    return (
      <div className="vok-ink">
        <p className="vok-muted">Couldn&rsquo;t load voice recognition. {error}</p>
        <Button variant="secondary" size="sm" onClick={refetch}>
          Try again
        </Button>
      </div>
    )

  /** Saves the whole chain; the answer is the new view. */
  const save = async (providers: SttProvider[], extra: { autoOrder?: boolean; studentDailySeconds?: number } = {}, done?: string) => {
    try {
      const r = await api.put<View>('/api/admin/voice-stt', {
        providers: providers.map(toSave),
        studentDailySeconds: extra.studentDailySeconds ?? data.studentDailySeconds,
        autoOrder: extra.autoOrder ?? data.autoOrder,
      })
      setData(r)
      if (done) toast.success(done)
      return r
    } catch (e) {
      toast.error('Could not save that', errText(e, 'Try again.'))
      return null
    }
  }
  const test = async (id: string, keyId?: string) => {
    setBusy(`test:${id}${keyId ? `~${keyId}` : ''}`)
    try {
      const r = await api.post<{ ok: boolean; ms?: number; error?: string }>('/api/admin/voice-stt/test', { id, keyId })
      if (r.ok) toast.success('It works', `Answered in ${((r.ms ?? 0) / 1000).toFixed(1)} s.`)
      else toast.error('It didn’t work', r.error)
      refetch()
    } catch (e) {
      toast.error('The test didn’t run', errText(e, 'Try again.'))
    } finally {
      setBusy(null)
    }
  }

  const list = data.providers
  const rows = inOrder(list, data.effectiveOrder, data.autoOrder)
  const addable = addableKinds(data.kinds, list)
  const replace = (p: SttProvider, patch: Partial<SttProvider>) => list.map((x) => (x.id === p.id ? { ...x, ...patch } : x))
  const rank = (p: SttProvider) => (data.autoOrder && data.effectiveOrder.includes(p.id) ? data.effectiveOrder.indexOf(p.id) + 1 : list.indexOf(p) + 1)
  const minutes = daily ?? String(Math.round(data.studentDailySeconds / 60))
  const dailyN = Math.max(1, Math.min(1440, Math.round(Number(minutes) || 0)))

  return (
    <div className="vok-ink">
      <section className="vok-part" aria-labelledby="vok-order-h">
        <header className="vok-part-head">
          <div>
            <h2 id="vok-order-h">The order</h2>
            <p>The site uses the first service that is on, has a key and has free room left. Near 85% of any free limit, or after an error, it moves to the next. Nothing is ever charged.</p>
          </div>
          {addable.length > 0 && (
            <Select
              items={addable.map((k) => ({ value: k.id, label: k.label }))}
              value={null}
              onValueChange={(v) => {
                const k = data.kinds[String(v)]
                if (k) setEditing({ p: newService(String(v), k, list), isNew: true })
              }}
            >
              <SelectTrigger className="vok-add" aria-label="Add service">
                <Icon icon={Plus} size={16} />
                <span>Add service</span>
              </SelectTrigger>
              <SelectContent>
                {addable.map((k) => (
                  <SelectItem key={k.id} value={k.id}>
                    {k.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </header>

        <SwitchField
          className="vok-switch"
          label="Arrange the order automatically"
          description="Starts from the most accurate for Indian speech, then moves services by how they really do here: answers without errors, the confidence they report, and speed."
          checked={data.autoOrder}
          disabled={busy === 'auto'}
          onCheckedChange={async (v) => {
            setBusy('auto')
            await save(list, { autoOrder: v }, v ? 'Order set by results' : 'Your order is used exactly')
            setBusy(null)
          }}
        />
        {data.autoOrder && list.length > 1 && <p className="vok-note">Order set by results. Turn this off to arrange it yourself.</p>}

        <ol className="vok-rows" aria-label="Services, in the order they are tried">
          {rows.map((p) => {
            const st = sttStatus(p)
            const t = tightest(p)
            const res = resultsLine(p, data.autoOrder)
            const k = data.kinds[p.kind]
            const i = list.indexOf(p)
            const pct = t ? Math.min(100, Math.round((t.used / t.max) * 100)) : 0
            return (
              <li key={p.id} className="vok-row" data-off={p.enabled ? undefined : ''}>
                <span className="vok-rank tnum" aria-hidden="true">
                  {rank(p)}
                </span>
                <div className="vok-main">
                  <span className="vok-name">{p.label}</span>
                  <span className="vok-sub">{res || k?.why}</span>
                  {t && (
                    <span className="vok-use">
                      <span className="vok-meter" role="meter" aria-label={`${p.label}: free audio used ${t.what}`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} data-high={pct >= 85 ? '' : undefined}>
                        <span style={{ inlineSize: `${pct}%` }} />
                      </span>
                      <span className="vok-use-text tnum">
                        {mins(t.used)} of {mins(t.max)} min {t.what}
                      </span>
                    </span>
                  )}
                </div>
                <span className="vok-status" data-tone={st.tone}>
                  <span className="vok-dot" aria-hidden="true" />
                  {busy === `test:${p.id}` ? 'Testing…' : st.label}
                </span>
                <DropdownMenu>
                  <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" aria-label={`More for ${p.label}`} />}>
                    <Icon icon={Ellipsis} size={16} />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem disabled={busy !== null} onClick={() => void test(p.id)}>
                      Test
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setEditing({ p, isNew: false })}>Keys…</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setLimitsOf(p)}>Free limits…</DropdownMenuItem>
                    {!data.autoOrder && (
                      <>
                        <DropdownMenuItem disabled={i === 0} onClick={() => void save(moved(list, i, -1))}>
                          Move up
                        </DropdownMenuItem>
                        <DropdownMenuItem disabled={i === list.length - 1} onClick={() => void save(moved(list, i, 1))}>
                          Move down
                        </DropdownMenuItem>
                      </>
                    )}
                    <DropdownMenuItem onClick={() => void save(replace(p, { enabled: !p.enabled }), {}, p.enabled ? `${p.label} turned off` : `${p.label} turned on`)}>
                      {p.enabled ? 'Turn off' : 'Turn on'}
                    </DropdownMenuItem>
                    {k?.signup && (
                      <DropdownMenuItem render={<a href={k.signup} target="_blank" rel="noreferrer" />}>
                        Get a key
                        <Icon icon={ExternalLink} size={16} />
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem variant="destructive" onClick={() => setRemoving(p)}>
                      Remove…
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </li>
            )
          })}
          <li className="vok-row vok-row-last">
            <span className="vok-rank tnum" aria-hidden="true">
              {list.length + 1}
            </span>
            <div className="vok-main">
              <span className="vok-name">This device&rsquo;s own recognition</span>
              <span className="vok-sub">When every service above is full or resting, the student&rsquo;s own browser listens, so the mic never stops.</span>
            </div>
            <span className="vok-status" data-tone="ok">
              <span className="vok-dot" aria-hidden="true" />
              Always free
            </span>
            <span className="vok-menu-gap" aria-hidden="true" />
          </li>
        </ol>
        {list.length === 0 && (
          <div className="vok-note vok-empty">
            <p>No services yet. Start with the ones most accurate for Indian speech, then add a key to each.</p>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => void save(data.defaultOrder.filter((k) => data.kinds[k]).map((k) => ({ ...newService(k, data.kinds[k], []), enabled: false })), {}, 'Recommended services added')}
            >
              Add the recommended services
            </Button>
          </div>
        )}
      </section>

      <section className="vok-part" aria-labelledby="vok-share-h">
        <header className="vok-part-head">
          <div>
            <h2 id="vok-share-h">Fair share</h2>
            <p>Each student&rsquo;s server listening a day. Beyond it their own browser listens, so a few heavy users can&rsquo;t use up the free limits for everyone.</p>
          </div>
        </header>
        <form
          className="vok-inline"
          onSubmit={async (e) => {
            e.preventDefault()
            setBusy('daily')
            if (await save(list, { studentDailySeconds: dailyN * 60 }, 'Fair share saved')) setDaily(null)
            setBusy(null)
          }}
        >
          <label className="vok-field">
            <span>Minutes per student per day</span>
            <input inputMode="numeric" value={minutes} onChange={(e) => setDaily(e.target.value)} />
          </label>
          <Button type="submit" variant="secondary" size="sm" loading={busy === 'daily'} disabled={dailyN * 60 === data.studentDailySeconds}>
            Save fair share
          </Button>
        </form>
      </section>

      <NaturalVoice />
      <RecordClips />

      <ServiceDialog
        key={editing ? `${editing.p.id}:${editing.isNew}` : 'none'}
        editing={editing}
        kind={editing ? data.kinds[editing.p.kind] : undefined}
        onClose={() => setEditing(null)}
        onSave={async (p, testAfter) => {
          const next = editing?.isNew ? [...list, p] : replace(p, p)
          const r = await save(next, {}, editing?.isNew ? `${p.label} added` : 'Saved')
          if (!r) return
          setEditing(null)
          if (testAfter) void test(p.id)
        }}
        onTest={(keyId) => editing && void test(editing.p.id, keyId)}
        busy={busy}
      />

      <LimitsDialog
        key={limitsOf?.id ?? 'none'}
        provider={limitsOf}
        onClose={() => setLimitsOf(null)}
        onSave={async (limits) => {
          if (!limitsOf) return
          if (await save(replace(limitsOf, { limits }), {}, 'Free limits saved')) setLimitsOf(null)
        }}
      />

      <Dialog open={!!removing} onOpenChange={(o) => !o && setRemoving(null)}>
        <DialogContent size="sm">
          <DialogTitle>Remove {removing?.label}?</DialogTitle>
          <DialogDescription>Its key and any other people&rsquo;s keys inside it are deleted. The next service in the order takes over.</DialogDescription>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setRemoving(null)}>
              Cancel
            </Button>
            <Button
              variant="danger-solid"
              loading={busy === 'remove'}
              onClick={async () => {
                if (!removing) return
                setBusy('remove')
                if (await save(list.filter((x) => x.id !== removing.id), {}, `${removing.label} removed`)) setRemoving(null)
                setBusy(null)
              }}
            >
              Remove
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

/** Keys… and Add service: the model, the address, the key and other people's keys. */
function ServiceDialog({
  editing,
  kind,
  onClose,
  onSave,
  onTest,
  busy,
}: {
  editing: { p: SttProvider; isNew: boolean } | null
  kind: SttKind | undefined
  onClose: () => void
  onSave: (p: SttProvider, testAfter: boolean) => Promise<void>
  onTest: (keyId: string) => void
  busy: string | null
}) {
  const p0 = editing?.p
  const [model, setModel] = useState(p0?.model ?? '')
  const [region, setRegion] = useState(p0?.region ?? '')
  const [url, setUrl] = useState(p0?.url ?? '')
  const [key, setKey] = useState('')
  const [extras, setExtras] = useState<ExtraKey[]>(p0?.extraKeys ?? [])
  const [adding, setAdding] = useState(false)
  const [owner, setOwner] = useState('')
  const [extraKey, setExtraKey] = useState('')
  const [consent, setConsent] = useState(false)
  const [saving, setSaving] = useState(false)
  if (!editing || !p0) return null
  const problem = extraKeyProblem(owner, extraKey, consent, extras)
  const typed = owner.trim() || extraKey.trim()
  const keyLabel = p0.hasKey ? (p0.keyFromAi ? 'Key (uses the Groq key from AI models; paste one to replace it)' : 'Key (saved; paste a new one to replace it)') : 'Key'
  const submit = async () => {
    setSaving(true)
    const next: SttProvider = { ...p0, model, region, url, extraKeys: extras, newKey: key.trim() || undefined, enabled: key.trim() ? true : p0.enabled }
    await onSave(next, !!key.trim() || (editing.isNew && p0.kind === 'openai_compatible' && !!url.trim()))
    setSaving(false)
  }
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent size="md">
        <DialogTitle>{editing.isNew ? `Add ${p0.label}` : `Keys for ${p0.label}`}</DialogTitle>
        <DialogDescription>{kind?.why ?? 'Keys are sealed on the server and never shown again.'}</DialogDescription>
        <form
          className="vok-form"
          onSubmit={(e) => {
            e.preventDefault()
            void submit()
          }}
        >
          {kind && kind.models.length > 0 ? (
            <div className="vok-field">
              <span id="vok-model-l">Model</span>
              <Select items={kind.models.map((m) => ({ value: m, label: m }))} value={model} onValueChange={(v) => setModel(String(v))}>
                <SelectTrigger className="vok-select" aria-labelledby="vok-model-l">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {kind.models.map((m) => (
                    <SelectItem key={m} value={m}>
                      {m}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          ) : (
            <label className="vok-field">
              <span>Model</span>
              <input value={model} onChange={(e) => setModel(e.target.value)} spellCheck={false} />
            </label>
          )}
          {kind?.needsRegion && (
            <label className="vok-field">
              <span>Region</span>
              <input value={region} onChange={(e) => setRegion(e.target.value)} placeholder="centralindia" spellCheck={false} />
            </label>
          )}
          {kind?.needsUrl && (
            <label className="vok-field">
              <span>Server address</span>
              <input type="url" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://…/v1" spellCheck={false} />
            </label>
          )}
          <label className="vok-field">
            <span className="vok-field-row">
              {keyLabel}
              {kind?.signup && (
                <a className="vok-link" href={kind.signup} target="_blank" rel="noreferrer">
                  Get a key
                  <Icon icon={ExternalLink} size={16} />
                </a>
              )}
            </span>
            <input type="password" value={key} onChange={(e) => setKey(e.target.value)} autoComplete="off" spellCheck={false} placeholder={p0.hasKey ? '••••••••' : 'Paste the key'} />
          </label>

          {kind && !kind.needsUrl && (
            <div className="vok-extra">
              <p className="vok-label">Other people&rsquo;s keys</p>
              {extras.length > 0 && (
                <ul className="vok-extra-list" aria-label={`More keys for ${p0.label}`}>
                  {extras.map((k) => (
                    <li key={k.id}>
                      <span className="vok-name">{k.owner}&rsquo;s key</span>
                      <span className="vok-sub">{k.newKey ? 'New: saved when you save' : k.cooling ? `Resting: ${k.cooling}` : k.hasKey ? 'Saved' : 'No key'}</span>
                      {k.hasKey && !k.newKey && !editing.isNew && (
                        <Button type="button" variant="ghost" size="sm" disabled={busy !== null} loading={busy === `test:${p0.id}~${k.id}`} onClick={() => onTest(k.id)}>
                          Test
                        </Button>
                      )}
                      <Button type="button" variant="ghost" size="icon-sm" aria-label={`Remove ${k.owner}’s key`} onClick={() => setExtras(extras.filter((x) => x.id !== k.id))}>
                        <Icon icon={Trash2} size={16} />
                      </Button>
                    </li>
                  ))}
                </ul>
              )}
              {adding ? (
                <div className="vok-extra-form">
                  <label className="vok-field">
                    <span>Whose account is it?</span>
                    <input value={owner} onChange={(e) => setOwner(e.target.value)} placeholder="Their name" maxLength={40} />
                  </label>
                  <label className="vok-field">
                    <span>Their key</span>
                    <input type="password" value={extraKey} onChange={(e) => setExtraKey(e.target.value)} autoComplete="off" spellCheck={false} placeholder="Paste the key" />
                  </label>
                  <label className="vok-consent">
                    <Checkbox checked={consent} onCheckedChange={(v) => setConsent(!!v)} />
                    <span>This key is from {owner.trim() || 'this person'}&rsquo;s own account, and they agreed to share it. (Not a second account of someone already listed.)</span>
                  </label>
                  {typed && problem && <p className="vok-warn">{problem}</p>}
                  <div className="vok-inline">
                    <Button type="button" variant="ghost" size="sm" onClick={() => setAdding(false)}>
                      Cancel
                    </Button>
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      disabled={!!problem}
                      onClick={() => {
                        setExtras([...extras, { id: Math.random().toString(36).slice(2, 10), owner: owner.trim(), newKey: extraKey.trim(), consent: true }])
                        setAdding(false)
                        setOwner('')
                        setExtraKey('')
                        setConsent(false)
                      }}
                    >
                      Add the key
                    </Button>
                  </div>
                </div>
              ) : (
                extras.length < 10 && (
                  <Button type="button" variant="ghost" size="sm" className="vok-extra-add" onClick={() => setAdding(true)}>
                    <Icon icon={Plus} size={16} />
                    Add another person&rsquo;s key
                  </Button>
                )
              )}
              <p className="vok-note">
                Each service is listed once. Every extra key must be from a different person&rsquo;s own account, with their agreement. Several accounts of the same person break the provider&rsquo;s terms and can get every one of them blocked.
              </p>
            </div>
          )}
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" loading={saving}>
              {key.trim() ? 'Save and test' : 'Save'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function LimitsDialog({ provider, onClose, onSave }: { provider: SttProvider | null; onClose: () => void; onSave: (l: Limits) => Promise<void> }) {
  const [values, setValues] = useState<Partial<Record<keyof Limits, string>>>(() => (provider ? Object.fromEntries(LIMIT_FIELDS.map((f) => [f.k, limitShown(provider.limits, f)])) : {}))
  const [saving, setSaving] = useState(false)
  if (!provider) return null
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent size="md">
        <DialogTitle>Free limits for {provider.label}</DialogTitle>
        <DialogDescription>Check the provider&rsquo;s console: plans change. Empty means no limit of that kind. The site moves on at 85% of any of them.</DialogDescription>
        <form
          className="vok-form"
          onSubmit={async (e) => {
            e.preventDefault()
            setSaving(true)
            await onSave(limitsFrom(values))
            setSaving(false)
          }}
        >
          <div className="vok-grid">
            {LIMIT_FIELDS.map((f) => (
              <label key={f.k} className="vok-field">
                <span>{f.label}</span>
                <input inputMode="numeric" value={values[f.k] ?? ''} placeholder="No limit" onChange={(e) => setValues({ ...values, [f.k]: e.target.value })} />
              </label>
            ))}
          </div>
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" loading={saving}>
              Save limits
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

type TtsView = {
  enabled: boolean
  ownUrl: string
  ownKeySet: boolean
  ownKeyHint: string
  own: boolean
  azureFree: boolean
  monthlyChars: number
  studentDailyChars: number
  freeMonthlyChars: number
  stopAt: number
  usedThisMonth: number
  linked: boolean
  ownVoices: { id: string; label: string }[]
}
type TtsDraft = { enabled: boolean; daily: string; monthly: string; ownUrl: string; newKey: string; azureFree: boolean }
type TtsTest = { ok: boolean; reason?: string; ms: number; cached?: boolean; engine?: string; mime?: string; audio?: string; visemes?: number }

/*
  Natural voice for spoken answers (src/voice/tts.js): our own voice server
  first (deploy/voice-server: Kokoro's Indian voices, free, exact mouth
  shapes for the teacher), Azure Speech's free tier only for non-commercial
  sites.
*/
function NaturalVoice() {
  const toast = useToast()
  const { data, error, loading, refetch } = useApi(() => api.get<TtsView>('/api/admin/voice-tts'), [])
  const [draft, setDraft] = useState<TtsDraft | null>(null)
  const [saving, setSaving] = useState(false)
  const [test, setTest] = useState<{ busy: boolean; result: TtsTest | null }>({ busy: false, result: null })
  const head = (
    <header className="vok-part-head">
      <div>
        <h2 id="vok-tts-h">Natural voice</h2>
        <p>Spoken answers in natural Indian voices that also move the virtual teacher&rsquo;s lips exactly, from your own free voice server (deploy/voice-server/README.md). Without it, students hear their device&rsquo;s own voice.</p>
      </div>
    </header>
  )
  if (error)
    return (
      <section className="vok-part" aria-labelledby="vok-tts-h">
        {head}
        <p className="vok-muted">Couldn&rsquo;t load the natural voice. {error}</p>
      </section>
    )
  if (loading || !data)
    return (
      <section className="vok-part" aria-labelledby="vok-tts-h" aria-busy="true">
        {head}
        <div className="vok-skel" />
      </section>
    )
  const d: TtsDraft = draft ?? { enabled: data.enabled, daily: String(data.studentDailyChars), monthly: String(data.monthlyChars), ownUrl: data.ownUrl, newKey: '', azureFree: data.azureFree }
  const changed = draft !== null && (d.enabled !== data.enabled || Number(d.daily) !== data.studentDailyChars || Number(d.monthly) !== data.monthlyChars || d.ownUrl !== data.ownUrl || d.newKey !== '' || d.azureFree !== data.azureFree)
  const state = !data.enabled ? 'Off' : data.own ? 'Your voice server' : data.azureFree && data.linked ? 'Azure free tier' : 'Not set up'
  const pct = data.stopAt ? Math.min(100, Math.round((data.usedThisMonth / data.stopAt) * 100)) : 0
  const save = async () => {
    setSaving(true)
    try {
      await api.put('/api/admin/voice-tts', {
        enabled: d.enabled,
        studentDailyChars: Number(d.daily) || 0,
        monthlyChars: Math.min(data.freeMonthlyChars, Number(d.monthly) || 0),
        ownUrl: d.ownUrl.trim(),
        newOwnKey: d.newKey.trim(),
        azureFree: d.azureFree,
      })
      setDraft(null)
      refetch()
      toast.success('Natural voice saved')
    } catch (e) {
      toast.error('Could not save that', errText(e, 'Try again.'))
    } finally {
      setSaving(false)
    }
  }
  const runTest = async (lang: 'en-IN' | 'hi-IN') => {
    setTest({ busy: true, result: null })
    try {
      const r = await api.post<TtsTest>('/api/admin/voice-tts/test', {
        lang,
        text: lang === 'hi-IN' ? 'नमस्ते! मैं आपकी NexoraGuru टीचर हूँ। चलिए, साथ में सीखते हैं।' : 'Namaste! I am your NexoraGuru teacher. Let us learn binary search together.',
      })
      setTest({ busy: false, result: r })
      if (r.ok && r.audio && r.mime) void new Audio(`data:${r.mime};base64,${r.audio}`).play().catch(() => {})
    } catch (e) {
      setTest({ busy: false, result: { ok: false, ms: 0, reason: errText(e, 'The test didn’t run.') } })
    }
  }
  const t = test.result
  return (
    <section className="vok-part" aria-labelledby="vok-tts-h">
      {head}
      <SwitchField
        className="vok-switch"
        label="Use the natural voice"
        description={`${state}. Voices: ${data.ownVoices.map((v) => v.label).join(', ') || 'none yet'}. Each speaks English and Hindi.`}
        checked={d.enabled}
        onCheckedChange={(v) => setDraft({ ...d, enabled: v })}
      />
      <div className="vok-grid">
        <label className="vok-field">
          <span>Voice server address</span>
          <input type="url" inputMode="url" placeholder="https://1-2-3-4.sslip.io" value={d.ownUrl} onChange={(e) => setDraft({ ...d, ownUrl: e.target.value })} spellCheck={false} />
        </label>
        <label className="vok-field">
          <span>{data.ownKeySet ? `Password (saved, ends ${data.ownKeyHint})` : 'Password'}</span>
          <input type="password" autoComplete="off" placeholder={data.ownKeySet ? 'Leave empty to keep it' : 'From the setup script'} value={d.newKey} onChange={(e) => setDraft({ ...d, newKey: e.target.value })} />
        </label>
        <label className="vok-field">
          <span>Characters per student per day</span>
          <input inputMode="numeric" value={d.daily} onChange={(e) => setDraft({ ...d, daily: e.target.value })} />
        </label>
      </div>
      <SwitchField
        className="vok-switch"
        label="Azure Speech’s free tier (non-commercial sites only)"
        description={`Microsoft allows commercial use of its voices only on the paid tier, so leave this off for NexoraGuru. When on, it stops at 85% of the free characters a month (${data.usedThisMonth.toLocaleString('en-IN')} used, ${pct}%).`}
        checked={d.azureFree}
        onCheckedChange={(v) => setDraft({ ...d, azureFree: v })}
      />
      {d.azureFree && (
        <label className="vok-field vok-narrow">
          <span>Azure monthly cap (at most {data.freeMonthlyChars.toLocaleString('en-IN')})</span>
          <input inputMode="numeric" value={d.monthly} onChange={(e) => setDraft({ ...d, monthly: e.target.value })} />
        </label>
      )}
      <div className="vok-inline">
        {changed ? (
          <Button variant="secondary" size="sm" onClick={() => void save()} loading={saving}>
            Save natural voice
          </Button>
        ) : (
          <>
            <Button variant="secondary" size="sm" onClick={() => void runTest('en-IN')} loading={test.busy}>
              Test in English
            </Button>
            <Button variant="ghost" size="sm" onClick={() => void runTest('hi-IN')} disabled={test.busy}>
              Test in Hindi
            </Button>
          </>
        )}
        <span className="vok-muted" aria-live="polite">
          {changed
            ? 'Save first, then test.'
            : t
              ? t.ok
                ? `${t.cached ? 'Spoke from memory' : `Spoke in ${(t.ms / 1000).toFixed(1)} s`} with ${t.engine === 'own' ? 'your voice server' : 'Azure'}${t.visemes ? `, ${t.visemes} mouth shapes` : ''}.`
                : `Didn’t speak: ${t.reason ?? 'unknown'}.`
              : ''}
        </span>
      </div>
    </section>
  )
}

type Clip = { id: string; lang: 'en' | 'hinglish' | 'hi'; kind: string; text: string }
const LANG_NAME: Record<Clip['lang'], string> = { en: 'English', hinglish: 'Hinglish', hi: 'Hindi' }

/*
  Record the test clips for scripts/voice/asr-eval.js on any device. Each
  clip is saved to this device as <id>.wav (16 kHz mono, the same capture
  the mic uses); nothing is uploaded or stored here.
*/
function RecordClips() {
  const [open, setOpen] = useState(false)
  const [clips, setClips] = useState<Clip[] | null>(null)
  const [lang, setLang] = useState<Clip['lang']>('hinglish')
  const [at, setAt] = useState(0)
  const [rec, setRec] = useState<'idle' | 'recording' | 'done' | 'empty' | 'blocked'>('idle')
  const [url, setUrl] = useState<string | null>(null)
  const [done, setDone] = useState<Set<string>>(new Set())
  const cap = useRef<Capture | null>(null)
  useEffect(() => {
    if (!open || clips) return
    api
      .get<{ clips: Clip[] }>('/api/admin/voice-stt/clips')
      .then((r) => setClips(r.clips))
      .catch(() => setClips([]))
  }, [open, clips])
  useEffect(
    () => () => {
      cap.current?.cancel()
      if (url) URL.revokeObjectURL(url)
    },
    [url],
  )
  const list = (clips ?? []).filter((c) => c.lang === lang)
  const clip = list[Math.min(at, Math.max(0, list.length - 1))]
  const reset = () => {
    cap.current?.cancel()
    cap.current = null
    if (url) URL.revokeObjectURL(url)
    setUrl(null)
    setRec('idle')
  }
  const start = async () => {
    reset()
    const c = await startCapture()
    if (!c) return setRec('blocked')
    cap.current = c
    setRec('recording')
  }
  const stop = async () => {
    const c = cap.current
    cap.current = null
    const blob = c ? await c.stop() : null
    if (!blob) return setRec('empty')
    setUrl(URL.createObjectURL(blob))
    setRec('done')
  }
  const go = (dir: number) => {
    reset()
    setAt((i) => Math.max(0, Math.min(list.length - 1, i + dir)))
  }
  return (
    <section className="vok-part" aria-labelledby="vok-rec-h">
      <header className="vok-part-head">
        <div>
          <h2 id="vok-rec-h">Record test clips</h2>
          <p>Before turning on a service or a language, measure it on real voices (scripts/voice/asr-eval.js). Each recording is saved to this device only; nothing is uploaded.</p>
        </div>
        <Button variant="secondary" size="sm" aria-expanded={open} onClick={() => (open ? (reset(), setOpen(false)) : setOpen(true))}>
          {open ? 'Close' : 'Start recording'}
        </Button>
      </header>
      {open && !clips && <div className="vok-skel" aria-busy="true" />}
      {open && clips && !clip && <p className="vok-muted">The clip list is missing.</p>}
      {open && clips && clip && (
        <div className="vok-rec">
          <div className="vok-seg" role="group" aria-label="Language">
            {(['en', 'hinglish', 'hi'] as const).map((l) => (
              <button
                key={l}
                type="button"
                className="vok-seg-item"
                aria-pressed={l === lang}
                onClick={() => {
                  reset()
                  setLang(l)
                  setAt(0)
                }}
              >
                {LANG_NAME[l]} · {(clips ?? []).filter((c) => c.lang === l && done.has(c.id)).length}/{(clips ?? []).filter((c) => c.lang === l).length}
              </button>
            ))}
          </div>
          <p className="vok-muted">
            {at + 1} of {list.length} · {clip.id} · {clip.kind}
          </p>
          <p className="vok-rec-text" lang={clip.lang === 'hi' ? 'hi' : 'en'}>
            {clip.text}
          </p>
          <div className="vok-inline">
            {rec !== 'recording' ? (
              <Button variant="secondary" size="sm" onClick={() => void start()}>
                {rec === 'done' ? 'Record again' : 'Record'}
              </Button>
            ) : (
              <Button variant="secondary" size="sm" onClick={() => void stop()}>
                Stop
              </Button>
            )}
            {url && (
              <>
                <audio controls src={url} aria-label={`Your recording of ${clip.id}`} />
                <a className="vok-link" href={url} download={`${clip.id}.wav`} onClick={() => setDone((s) => new Set(s).add(clip.id))}>
                  Save {clip.id}.wav
                </a>
              </>
            )}
          </div>
          <p className="vok-muted" aria-live="polite">
            {rec === 'recording' && 'Recording… press Stop when you have finished the sentence.'}
            {rec === 'empty' && 'No speech was heard. Move closer to the mic and try again.'}
            {rec === 'blocked' && 'The microphone is blocked. Allow it in the browser’s address bar, then try again.'}
            {rec === 'done' && `Save it into the “${clip.lang}” folder, then go to the next one.`}
          </p>
          <div className="vok-inline">
            <Button variant="ghost" size="sm" onClick={() => go(-1)} disabled={at === 0}>
              Previous
            </Button>
            <Button variant="ghost" size="sm" onClick={() => go(1)} disabled={at >= list.length - 1}>
              Next sentence
            </Button>
          </div>
        </div>
      )}
    </section>
  )
}
