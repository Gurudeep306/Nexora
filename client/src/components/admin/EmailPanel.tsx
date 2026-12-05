/* Admin → Site → Email: where password reset links are sent from. Brevo or
   Resend on their free tiers; the key is sealed on the server and only its
   last four characters come back (src/email.js). */
import { useState } from 'react'
import { Button, useToast } from '@/components/ui'
import { api, ApiError } from '@/lib/api'
import { useApi } from '@/hooks/useApi'
import { Panel } from './kit'

type EmailSettings = {
  provider: 'brevo' | 'resend' | null
  fromEmail: string
  fromName: string
  keyLast4: string
  configured: boolean
  providers: { id: 'brevo' | 'resend'; name: string; free: string }[]
}

const STEPS: Record<'brevo' | 'resend', string[]> = {
  brevo: ['Make a free account at brevo.com.', 'Senders, domains → add and verify the address emails come from.', 'SMTP & API → API keys → Generate a new API key, and paste it here.'],
  resend: ['Make a free account at resend.com.', 'Domains → add nexoraguru.in and add the DNS records it shows.', 'API Keys → Create API key (sending access), and paste it here.'],
}

export function EmailPanel() {
  const { data, refetch } = useApi(() => api.get<{ email: EmailSettings }>('/api/admin/site/email'), [])
  const s = data?.email
  // The form starts from what is saved, and starts again after each save.
  return <EmailForm key={s ? `${s.provider}|${s.fromEmail}|${s.fromName}|${s.keyLast4}` : 'loading'} s={s} refetch={refetch} />
}

function EmailForm({ s, refetch }: { s: EmailSettings | undefined; refetch: () => void }) {
  const toast = useToast()
  const [provider, setProvider] = useState<'' | 'brevo' | 'resend'>(s?.provider ?? '')
  const [fromEmail, setFromEmail] = useState(s?.fromEmail ?? '')
  const [fromName, setFromName] = useState(s?.fromName || 'NexoraGuru')
  const [apiKey, setApiKey] = useState('')
  const [testTo, setTestTo] = useState('')
  const [busy, setBusy] = useState<string | null>(null)

  const save = async () => {
    setBusy('save')
    try {
      await api.put('/api/admin/site/email', { provider: provider || null, fromEmail, fromName, apiKey: apiKey || undefined })
      setApiKey('')
      toast.success(provider ? 'Email saved' : 'Email turned off')
      refetch()
    } catch (e) {
      toast.error('Could not save', e instanceof ApiError ? e.message : undefined)
    } finally {
      setBusy(null)
    }
  }
  const test = async () => {
    setBusy('test')
    try {
      await api.post('/api/admin/site/email/test', { to: testTo })
      toast.success('Test sent', `Check ${testTo}.`)
    } catch (e) {
      toast.error('Test failed', e instanceof ApiError ? e.message : undefined)
    } finally {
      setBusy(null)
    }
  }

  const field = 'h-9 w-full rounded-[var(--radius-control)] bg-bg-app px-2.5 text-[13px] text-text-primary shadow-[inset_0_0_0_1px_var(--nx-hair,var(--color-border))] outline-none focus:shadow-[inset_0_0_0_1px_var(--color-accent-brand)]'

  return (
    <Panel
      title="Email"
      icon="mail"
      description={
        s?.configured
          ? `Sending password reset links through ${s.provider === 'brevo' ? 'Brevo' : 'Resend'} from ${s.fromEmail} (key ending ${s.keyLast4}).`
          : 'Not set up: members who forget their password are told to ask the team, and you can make a reset link from their user panel.'
      }
    >
      <div className="space-y-4">
        <div role="radiogroup" aria-label="Email service" className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          {[{ id: '' as const, name: 'Off', free: 'Reset links from Admin only' }, ...(s?.providers ?? [])].map((p) => (
            <button
              key={p.id || 'off'}
              type="button"
              role="radio"
              aria-checked={provider === p.id}
              onClick={() => setProvider(p.id)}
              className={`ui-solid rounded-xl bg-bg-surface p-3 text-left transition-colors ${provider === p.id ? 'ring-1 ring-accent-brand' : 'hover:bg-bg-surface-2'}`}
            >
              <span className="block text-[13.5px] font-medium text-text-primary">{p.name}</span>
              <span className="block text-[12px] text-text-muted">{p.id ? `Free: ${p.free}` : p.free}</span>
            </button>
          ))}
        </div>

        {provider && (
          <>
            <ol className="list-decimal space-y-1 pl-5 text-[12.5px] text-text-secondary">
              {STEPS[provider].map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ol>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <label className="space-y-1 text-xs">
                <span className="block font-medium text-text-secondary">Send from (verified address)</span>
                <input className={field} type="email" value={fromEmail} onChange={(e) => setFromEmail(e.target.value)} placeholder="noreply@nexoraguru.in" />
              </label>
              <label className="space-y-1 text-xs">
                <span className="block font-medium text-text-secondary">Sender name</span>
                <input className={field} value={fromName} onChange={(e) => setFromName(e.target.value)} />
              </label>
              <label className="space-y-1 text-xs">
                <span className="block font-medium text-text-secondary">API key {s?.keyLast4 && s.provider === provider ? `(saved, ends ${s.keyLast4})` : ''}</span>
                <input className={field} type="password" autoComplete="off" value={apiKey} onChange={(e) => setApiKey(e.target.value)} placeholder={s?.keyLast4 && s.provider === provider ? 'Leave empty to keep it' : 'Paste the key'} />
              </label>
            </div>
          </>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3">
          {s?.configured ? (
            <div className="flex flex-wrap items-center gap-2">
              <input className={`${field} w-56`} type="email" value={testTo} onChange={(e) => setTestTo(e.target.value)} placeholder="Send a test to…" aria-label="Test address" />
              <Button variant="secondary" size="sm" onClick={() => void test()} disabled={!testTo || busy !== null}>
                {busy === 'test' ? 'Sending…' : 'Send test'}
              </Button>
            </div>
          ) : (
            <span />
          )}
          <Button variant="primary" size="sm" onClick={() => void save()} disabled={busy !== null}>
            {busy === 'save' ? 'Saving…' : 'Save'}
          </Button>
        </div>
      </div>
    </Panel>
  )
}
