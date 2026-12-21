/*
  Admin → AI models under Nexora Ink (docs/redesign/06 §F13). A note when AI
  is off, today's use, then four parts:
    Providers: one row each (name, base URL, •••• last four, status in words,
      ⋯ Test / Turn off / Replace key… / Remove…). "Add provider" opens a sheet
      with the presets as choice cards, the base URL filled in, the key, and
      "Test and save". Keys are sealed on the server and never shown again.
    Models: Main, Fast and Fallback, each a model picked from the providers'
      lists, its last test and Test.
    Per feature: a feature uses Main unless it picks its own; Main is shown
      muted so the overrides stand out.
    Budget: tokens per person per day, empty for the server's default.
  Everything calls the existing /api/admin/ai endpoints.
*/
import { useState } from 'react'
import { Ellipsis, ExternalLink, Plus } from '@/components/icon/lucide'
import { Icon } from '@/components/icon/Icon'
import { Button } from '@/components/sc/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogTitle } from '@/components/sc/dialog'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/sc/dropdown-menu'
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectSeparator, SelectTrigger, SelectValue } from '@/components/sc/select'
import { useToast } from '@/components/ui'
import { useApi } from '@/hooks/useApi'
import { api, ApiError } from '@/lib/api'
import { ago } from '../../format'
import { formatTokens, modelGroups, parsePick, pickKey, providerStatus, type AiPick, type AiProvider } from './ai'
import './aik-ink.css'

type Preset = { kind: string; name: string; baseUrl: string; keyUrl: string; free: boolean }
type AiState = {
  presets: Preset[]
  features: { id: string; name: string; hint: string }[]
  providers: AiProvider[]
  slots: Record<string, AiPick>
  assignments: Record<string, AiPick>
  budget: { dailyTokens: number | null; serverDefault?: number }
  today?: { tokens: number; people: number }
  env: { configured: boolean; models: { main: string; fast: string; fallback: string } }
  active: 'admin' | 'env' | 'none'
}
type TryResult = { ok: boolean; ms: number; reply?: string; error?: string | null }

const SLOTS = [
  { id: 'main', name: 'Main', hint: 'Used everywhere unless a feature picks its own.' },
  { id: 'fast', name: 'Fast', hint: 'Quick tasks: completions and short checks.' },
  { id: 'fallback', name: 'Fallback', hint: 'Tried once if the main model fails.' },
] as const

export function AiInk() {
  const toast = useToast()
  const { data, loading, error, refetch, setData } = useApi(() => api.get<AiState>('/api/admin/ai'), [])
  const [adding, setAdding] = useState(false)
  const [rekey, setRekey] = useState<AiProvider | null>(null)
  const [removing, setRemoving] = useState<AiProvider | null>(null)
  const [tries, setTries] = useState<Record<string, TryResult | 'busy'>>({})
  const [budget, setBudget] = useState<string | null>(null)
  const [busy, setBusy] = useState<string | null>(null)

  if (loading && !data) return <div className="aik-ink" aria-busy="true"><div className="aik-skel" /><div className="aik-skel" /></div>
  if (error || !data)
    return (
      <div className="aik-ink">
        <p className="aik-muted">Couldn&rsquo;t load the AI settings. {error}</p>
        <Button variant="secondary" size="sm" onClick={refetch}>
          Try again
        </Button>
      </div>
    )

  /** Sends a change; the answer is the whole new state. */
  const run = async (id: string, fn: () => Promise<AiState>, done?: string) => {
    setBusy(id)
    try {
      const r = await fn()
      setData(r)
      if (done) toast.success(done)
      return r
    } catch (e) {
      toast.error('Could not save that', e instanceof ApiError ? e.message : undefined)
      return null
    } finally {
      setBusy(null)
    }
  }
  const assign = (body: Record<string, unknown>, done = 'Saved') => run('assign', () => api.put<AiState>('/api/admin/ai/assignments', body), done)

  const tryModel = async (p: AiPick) => {
    if (!p) return
    const k = pickKey(p)
    setTries((t) => ({ ...t, [k]: 'busy' }))
    try {
      const r = await api.post<{ result: TryResult }>(`/api/admin/ai/providers/${p.provider}/try`, { model: p.model })
      setTries((t) => ({ ...t, [k]: r.result }))
    } catch (e) {
      setTries((t) => ({ ...t, [k]: { ok: false, ms: 0, error: e instanceof ApiError ? e.message : 'Test failed' } }))
    }
  }

  const groups = modelGroups(data.providers)
  const def = data.budget.serverDefault ?? 200000

  return (
    <div className="aik-ink">
      {data.active !== 'admin' && (
        <div className="aik-note" role="note">
          <p>
            {data.active === 'env'
              ? `The site is using the server's Groq key (${data.env.models.main}). Add a provider to choose models here instead.`
              : 'AI is off: no provider is set. Groq, Gemini, OpenRouter, Cerebras and Mistral have free tiers.'}
          </p>
          <Button variant="secondary" size="sm" onClick={() => setAdding(true)}>
            Add provider
          </Button>
        </div>
      )}

      {data.today && (
        <dl className="aik-today aci-card aci-strip" aria-label="Today">
          <div>
            <dt>Tokens today</dt>
            <dd className="tnum">{formatTokens(data.today.tokens)}</dd>
          </div>
          <div>
            <dt>People using AI today</dt>
            <dd className="tnum">{formatTokens(data.today.people)}</dd>
          </div>
        </dl>
      )}

      <section className="aik-part" aria-labelledby="aik-prov-h">
        <header className="aik-part-head">
          <div>
            <h2 id="aik-prov-h">Providers</h2>
            <p>Any OpenAI-compatible service. Keys are sealed on the server; only their last four characters come back.</p>
          </div>
          {data.active === 'admin' && (
            <Button variant="secondary" size="sm" onClick={() => setAdding(true)}>
              <Icon icon={Plus} size={16} />
              Add provider
            </Button>
          )}
        </header>
        {data.providers.length ? (
          <ul className="aik-rows">
            {data.providers.map((p) => {
              const st = providerStatus(p)
              return (
                <li key={p.id} className="aik-row">
                  <div className="aik-row-main">
                    <span className="aik-row-name">{p.name}</span>
                    <span className="aik-row-sub">
                      <span className="aik-url">{p.baseUrl}</span> · <span aria-label={`Key ending ${p.last4}`}>•••• {p.last4}</span>
                      {p.test?.ok ? ` · ${p.models.length} models` : ''}
                    </span>
                  </div>
                  <span className="aik-status" data-tone={st.tone} title={p.test ? `Tested ${ago(p.test.at)}` : undefined}>
                    <span className="aik-dot" aria-hidden="true" />
                    {busy === `test:${p.id}` ? 'Testing…' : st.label}
                  </span>
                  <DropdownMenu>
                    <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" aria-label={`More for ${p.name}`} />}>
                      <Icon icon={Ellipsis} size={16} />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => void run(`test:${p.id}`, () => api.post<AiState>(`/api/admin/ai/providers/${p.id}/test`))}>Test</DropdownMenuItem>
                      <DropdownMenuItem onClick={() => void run(`en:${p.id}`, () => api.put<AiState>(`/api/admin/ai/providers/${p.id}`, { enabled: !p.enabled }), p.enabled ? `${p.name} turned off` : `${p.name} turned on`)}>
                        {p.enabled ? 'Turn off' : 'Turn on'}
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => setRekey(p)}>Replace key…</DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem variant="destructive" onClick={() => setRemoving(p)}>
                        Remove…
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </li>
              )
            })}
          </ul>
        ) : (
          <p className="aik-muted">No providers yet.</p>
        )}
      </section>

      <section className="aik-part" aria-labelledby="aik-models-h">
        <header className="aik-part-head">
          <div>
            <h2 id="aik-models-h">Models</h2>
            <p>Test sends one tiny request, so you know the model answers.</p>
          </div>
        </header>
        <div className="aik-tablewrap">
          <table className="aik-table">
            <thead>
              <tr>
                <th scope="col">Slot</th>
                <th scope="col">Model</th>
                <th scope="col" className="aik-c-test">
                  Last test
                </th>
                <th scope="col" className="aik-c-btn">
                  <span className="sr-only">Test</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {SLOTS.map((s) => (
                <tr key={s.id}>
                  <th scope="row">
                    <span className="aik-row-name">{s.name}</span>
                    <span className="aik-row-sub">{s.hint}</span>
                  </th>
                  <td>
                    <ModelPick
                      label={`Model for ${s.name}`}
                      value={data.slots[s.id]}
                      groups={groups}
                      none={data.env.configured ? `Server default (${data.env.models[s.id]})` : 'Not set'}
                      onChange={(p) => void assign({ slots: { [s.id]: p } })}
                    />
                  </td>
                  <td className="aik-c-test">
                    <TryWords t={tries[pickKey(data.slots[s.id])]} />
                  </td>
                  <td className="aik-c-btn">
                    {data.slots[s.id] && (
                      <Button variant="ghost" size="sm" loading={tries[pickKey(data.slots[s.id])] === 'busy'} onClick={() => void tryModel(data.slots[s.id])}>
                        Test
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="aik-part" aria-labelledby="aik-feat-h">
        <header className="aik-part-head">
          <div>
            <h2 id="aik-feat-h">Per feature</h2>
            <p>A feature uses Main unless it picks its own model.</p>
          </div>
        </header>
        <div className="aik-tablewrap">
          <table className="aik-table">
            <thead>
              <tr>
                <th scope="col">Feature</th>
                <th scope="col">Model</th>
                <th scope="col" className="aik-c-test">
                  Last test
                </th>
                <th scope="col" className="aik-c-btn">
                  <span className="sr-only">Test</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {data.features.map((f) => {
                const v = data.assignments[f.id]
                return (
                  <tr key={f.id} data-own={v ? '' : undefined}>
                    <th scope="row">
                      <span className="aik-row-name">{f.name}</span>
                      <span className="aik-row-sub">{f.hint}</span>
                    </th>
                    <td>
                      <ModelPick label={`Model for ${f.name}`} value={v} groups={groups} none="Main" onChange={(p) => void assign({ features: { [f.id]: p } })} />
                    </td>
                    <td className="aik-c-test">
                      <TryWords t={tries[pickKey(v)]} />
                    </td>
                    <td className="aik-c-btn">
                      {v && (
                        <Button variant="ghost" size="sm" loading={tries[pickKey(v)] === 'busy'} onClick={() => void tryModel(v)}>
                          Test
                        </Button>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="aik-part" aria-labelledby="aik-budget-h">
        <header className="aik-part-head">
          <div>
            <h2 id="aik-budget-h">Budget</h2>
            <p>Empty = the server default ({formatTokens(def)}).</p>
          </div>
        </header>
        <form
          className="aik-budget"
          onSubmit={(e) => {
            e.preventDefault()
            if (budget === null) return
            void assign({ budget: { dailyTokens: budget ? Number(budget) : null } }, 'Budget saved').then((r) => r && setBudget(null))
          }}
        >
          <label className="aik-field">
            <span>Tokens per person per day</span>
            <input
              inputMode="numeric"
              value={budget ?? (data.budget.dailyTokens != null ? String(data.budget.dailyTokens) : '')}
              placeholder={String(def)}
              onChange={(e) => setBudget(e.target.value.replace(/[^\d]/g, ''))}
            />
          </label>
          <Button type="submit" variant="primary" size="sm" disabled={budget === null} loading={busy === 'assign' && budget !== null}>
            Save budget
          </Button>
        </form>
      </section>

      <AddProvider
        open={adding}
        onOpenChange={setAdding}
        presets={data.presets}
        onSaved={(r, p) => {
          setData(r)
          setAdding(false)
          if (p?.test?.ok) toast.success(`${p.name} connected`, `${p.models.length} models found`)
          else toast.error(`${p?.name ?? 'Provider'} saved, but it didn't answer`, p?.test?.error ?? undefined)
        }}
      />
      <KeyDialog
        provider={rekey}
        onClose={() => setRekey(null)}
        onSave={async (k) => {
          if (!rekey) return
          const r = await run(`key:${rekey.id}`, () => api.put<AiState>(`/api/admin/ai/providers/${rekey.id}`, { apiKey: k }))
          if (!r) return
          setRekey(null)
          await run(`test:${rekey.id}`, () => api.post<AiState>(`/api/admin/ai/providers/${rekey.id}/test`), 'Key replaced and tested')
        }}
      />
      <Dialog open={!!removing} onOpenChange={(o) => !o && setRemoving(null)}>
        <DialogContent size="sm">
          <DialogTitle>Remove {removing?.name}?</DialogTitle>
          <DialogDescription>Its sealed key is deleted. Anything set to one of its models goes back to Main.</DialogDescription>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setRemoving(null)}>
              Cancel
            </Button>
            <Button
              variant="danger-solid"
              loading={busy === 'del'}
              onClick={async () => {
                if (!removing) return
                const r = await run('del', () => api.delete<AiState>(`/api/admin/ai/providers/${removing.id}`), `${removing.name} removed`)
                if (r) setRemoving(null)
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

function TryWords({ t }: { t: TryResult | 'busy' | undefined }) {
  if (!t) return <span className="aik-muted aik-untested">—</span>
  if (t === 'busy') return <span className="aik-muted">Testing…</span>
  return (
    <span className="aik-status" data-tone={t.ok ? 'ok' : 'err'}>
      <span className="aik-dot" aria-hidden="true" />
      {t.ok ? `Answered in ${(t.ms / 1000).toFixed(1)} s` : t.error || 'No answer'}
    </span>
  )
}

const NONE = '__none__'

function ModelPick({ label, value, groups, none, onChange }: { label: string; value: AiPick; groups: ReturnType<typeof modelGroups>; none: string; onChange: (p: AiPick) => void }) {
  const items = [{ value: NONE, label: none }, ...groups.flatMap((g) => g.items.map((i) => ({ value: i.value, label: `${i.label} · ${g.name}` })))]
  const current = pickKey(value) || NONE
  return (
    <Select items={items} value={current} onValueChange={(v) => onChange(v === NONE ? null : parsePick(String(v)))}>
      <SelectTrigger className="aik-pick" aria-label={label} data-none={current === NONE ? '' : undefined}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={NONE}>{none}</SelectItem>
        {groups.map((g) => (
          <SelectGroup key={g.id}>
            <SelectSeparator />
            <SelectLabel>{g.name}</SelectLabel>
            {g.items.map((i) => (
              <SelectItem key={i.value} value={i.value}>
                {i.label}
              </SelectItem>
            ))}
          </SelectGroup>
        ))}
      </SelectContent>
    </Select>
  )
}

function AddProvider({ open, onOpenChange, presets, onSaved }: { open: boolean; onOpenChange: (o: boolean) => void; presets: Preset[]; onSaved: (r: AiState, p: AiProvider | undefined) => void }) {
  const toast = useToast()
  const [kind, setKind] = useState('groq')
  const [name, setName] = useState('')
  const [baseUrl, setBaseUrl] = useState(presets.find((p) => p.kind === 'groq')?.baseUrl ?? '')
  const [apiKey, setApiKey] = useState('')
  const [busy, setBusy] = useState(false)
  const preset = presets.find((p) => p.kind === kind)
  const choose = (k: string) => {
    setKind(k)
    setBaseUrl(presets.find((p) => p.kind === k)?.baseUrl ?? '')
  }
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent size="md">
        <DialogTitle>Add a provider</DialogTitle>
        <DialogDescription>The key is tested, then sealed on the server. It is never shown again.</DialogDescription>
        <form
          className="aik-form"
          onSubmit={async (e) => {
            e.preventDefault()
            if (!apiKey.trim()) return
            setBusy(true)
            try {
              const r = await api.post<AiState & { provider: AiProvider }>('/api/admin/ai/providers', { kind, name: name.trim(), baseUrl: baseUrl.trim(), apiKey: apiKey.trim() })
              setApiKey('')
              setName('')
              onSaved(r, r.provider)
            } catch (err) {
              toast.error('Could not add it', err instanceof ApiError ? err.message : undefined)
            } finally {
              setBusy(false)
            }
          }}
        >
          <fieldset className="aik-presets">
            <legend className="aik-label">Service</legend>
            {presets.map((p) => (
              <label key={p.kind} className="aik-preset" data-on={p.kind === kind ? '' : undefined}>
                <input type="radio" name="aik-kind" value={p.kind} checked={p.kind === kind} onChange={() => choose(p.kind)} />
                <span className="aik-preset-name">{p.name}</span>
                <span className="aik-preset-sub">{p.free ? 'Free tier' : p.kind === 'custom' ? 'Any OpenAI-compatible API' : 'Paid'}</span>
              </label>
            ))}
          </fieldset>
          <label className="aik-field">
            <span>Base URL</span>
            <input value={baseUrl} onChange={(e) => setBaseUrl(e.target.value)} placeholder="https://…/v1" required inputMode="url" autoComplete="off" spellCheck={false} />
          </label>
          <label className="aik-field">
            <span>Name (optional)</span>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder={preset?.name} maxLength={60} />
          </label>
          <label className="aik-field">
            <span className="aik-field-row">
              API key
              {preset?.keyUrl && (
                <a href={preset.keyUrl} target="_blank" rel="noreferrer" className="aik-link">
                  Get a key
                  <Icon icon={ExternalLink} size={16} />
                </a>
              )}
            </span>
            <input type="password" value={apiKey} onChange={(e) => setApiKey(e.target.value)} autoComplete="off" spellCheck={false} required />
          </label>
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={!apiKey.trim() || !baseUrl.trim()} loading={busy}>
              Test and save
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function KeyDialog({ provider, onClose, onSave }: { provider: AiProvider | null; onClose: () => void; onSave: (key: string) => Promise<void> }) {
  const [k, setK] = useState('')
  const [busy, setBusy] = useState(false)
  return (
    <Dialog open={!!provider} onOpenChange={(o) => !o && onClose()}>
      <DialogContent size="sm">
        <DialogTitle>Replace the key for {provider?.name}</DialogTitle>
        <DialogDescription>The old key is overwritten and the new one is tested at once.</DialogDescription>
        <form
          className="aik-form"
          onSubmit={async (e) => {
            e.preventDefault()
            if (!k.trim()) return
            setBusy(true)
            await onSave(k.trim())
            setBusy(false)
            setK('')
          }}
        >
          <label className="aik-field">
            <span>New API key</span>
            <input type="password" value={k} onChange={(e) => setK(e.target.value)} autoComplete="off" spellCheck={false} required />
          </label>
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={!k.trim()} loading={busy}>
              Replace and test
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
