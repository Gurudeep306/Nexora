/*
  Sign-in and security (docs/redesign/06 E3): every way into the account and
  every signed-in device. Server: /api/me/passkeys, /api/account/identities,
  /api/me/sessions, /api/me/security-events (built in S3/S6, with tests).
*/
import { useCallback, useEffect, useState } from 'react'
import { Button } from '@/components/sc/button'
import { ConfirmDialog } from '@/components/sc/confirm-dialog'
import { TextField } from '@/components/sc/text-field'
import type { ProfileUser, UpdateProfileResponse } from '@/components/account/types'
import { useAuth } from '@/context/AuthContext'
import { SHORT_MESSAGE, passwordTooShort } from '@/lib/password'
import { api, ApiError } from '@/lib/api'
import { createPasskey, passkeysAvailable } from '@/lib/passkeys'
import { inDesktopApp } from '@/lib/desktopApp'
import { ago, Note, Row, RowsSkeleton, SavedLine, Section, useSaveState } from './kit'

const errText = (e: unknown, fallback: string) => (e instanceof ApiError ? e.message : fallback)

function useLoad<T>(path: string) {
  const [data, setData] = useState<T | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [n, setN] = useState(0)
  useEffect(() => {
    let live = true
    api
      .get<T>(path)
      .then((r) => live && (setData(r), setError(null)))
      .catch(() => live && setError('Couldn’t load this.'))
    return () => {
      live = false
    }
  }, [path, n])
  return { data, error, reload: useCallback(() => setN((x) => x + 1), []) }
}

function LoadError({ what, onRetry }: { what: string; onRetry: () => void }) {
  return (
    <Row label={`Couldn’t load your ${what}.`}>
      <Button variant="ghost" size="sm" onClick={onRetry}>
        Try again
      </Button>
    </Row>
  )
}

interface Passkey {
  id: string
  name: string
  synced: boolean
  createdAt: number
  lastUsedAt: number | null
}

function Passkeys() {
  const { data, error, reload } = useLoad<{ passkeys: Passkey[] }>('/api/me/passkeys')
  const [msg, setMsg] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [renaming, setRenaming] = useState<string | null>(null)
  const [name, setName] = useState('')
  const [removing, setRemoving] = useState<Passkey | null>(null)
  const can = passkeysAvailable()
  const add = async () => {
    setBusy(true)
    setMsg(null)
    try {
      const r = await createPasskey()
      if (r && !r.ok) setMsg(r.error)
      if (r?.ok) reload()
    } catch {
      setMsg('That passkey could not be added.')
    } finally {
      setBusy(false)
    }
  }
  const rename = async (id: string) => {
    const n = name.trim()
    setRenaming(null)
    if (!n) return
    try {
      await api.patch(`/api/me/passkeys/${encodeURIComponent(id)}`, { name: n })
      reload()
    } catch (e) {
      setMsg(errText(e, 'Couldn’t rename it.'))
    }
  }
  return (
    <Section
      id="passkeys"
      title="Passkeys"
      line="Sign in with your fingerprint, face or screen lock instead of a password."
      action={
        can ? (
          <Button variant="secondary" size="sm" loading={busy} onClick={() => void add()}>
            Add a passkey
          </Button>
        ) : undefined
      }
    >
      {!can && <Note>{inDesktopApp() ? 'Add passkeys in your browser; the app signs in through it.' : 'This browser can’t make passkeys.'}</Note>}
      {error ? (
        <LoadError what="passkeys" onRetry={reload} />
      ) : !data ? (
        <RowsSkeleton rows={1} />
      ) : data.passkeys.length === 0 ? (
        <Row label="No passkeys yet." />
      ) : (
        data.passkeys.map((p) => (
          <Row
            key={p.id}
            label={
              renaming === p.id ? (
                <input
                  className="st-input"
                  aria-label="Passkey name"
                  autoFocus
                  value={name}
                  maxLength={60}
                  onChange={(e) => setName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') void rename(p.id)
                    if (e.key === 'Escape') setRenaming(null)
                  }}
                  onBlur={() => void rename(p.id)}
                />
              ) : (
                p.name
              )
            }
            description={`Added ${ago(p.createdAt)}${p.lastUsedAt ? ` · Last used ${ago(p.lastUsedAt)}` : ''}${p.synced ? ' · Synced across your devices' : ''}`}
          >
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setName(p.name)
                setRenaming(p.id)
              }}
            >
              Rename
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setRemoving(p)}>
              Remove
            </Button>
          </Row>
        ))
      )}
      {msg && <Row label={<span className="st-row-err">{msg}</span>} />}
      <ConfirmDialog
        open={!!removing}
        onOpenChange={(o) => !o && setRemoving(null)}
        title={`Remove “${removing?.name ?? ''}”?`}
        description="You won’t be able to sign in with it any more."
        actionLabel="Remove passkey"
        onConfirm={async () => {
          if (!removing) return
          try {
            await api.delete(`/api/me/passkeys/${encodeURIComponent(removing.id)}`)
            reload()
          } catch (e) {
            setMsg(errText(e, 'Couldn’t remove it.'))
          }
          setRemoving(null)
        }}
      />
    </Section>
  )
}

interface Identity {
  provider: 'google' | 'github'
  name: string
  email: string | null
  primary: boolean
}

function Connected() {
  const { data, error, reload } = useLoad<{ identities: Identity[]; ways: number; available: { google: boolean; github: boolean } }>('/api/account/identities')
  const [msg, setMsg] = useState<string | null>(null)
  const [cutting, setCutting] = useState<Identity | null>(null)
  const providers = (['google', 'github'] as const).filter((p) => data?.available[p] || data?.identities.some((i) => i.provider === p))
  return (
    <Section id="connected" title="Connected sign-in" line="Accounts you can sign in with.">
      {error ? (
        <LoadError what="connected accounts" onRetry={reload} />
      ) : !data ? (
        <RowsSkeleton rows={2} />
      ) : providers.length === 0 ? (
        <Row label="Google and GitHub sign-in aren’t set up on this site." />
      ) : (
        providers.map((p) => {
          const id = data.identities.find((i) => i.provider === p)
          const name = p === 'google' ? 'Google' : 'GitHub'
          return (
            <Row key={p} label={name} description={id ? `Connected${id.email ? ` as ${id.email}` : ''}` : 'Not connected'}>
              {id ? (
                <Button variant="ghost" size="sm" onClick={() => setCutting(id)}>
                  Disconnect
                </Button>
              ) : (
                <a className="st-btn-link" href={`/auth/${p}/link`}>
                  Connect
                </a>
              )}
            </Row>
          )
        })
      )}
      {msg && <Row label={<span className="st-row-err">{msg}</span>} />}
      <ConfirmDialog
        open={!!cutting}
        onOpenChange={(o) => !o && setCutting(null)}
        title={`Disconnect ${cutting?.name ?? ''}?`}
        description={data && data.ways <= 1 ? 'This is your only way to sign in. Add a password or a passkey first.' : `You won’t be able to sign in with ${cutting?.name ?? 'it'} any more.`}
        actionLabel="Disconnect"
        onConfirm={async () => {
          if (!cutting) return
          try {
            await api.delete(`/api/account/identities/${cutting.provider}`)
            reload()
          } catch (e) {
            setMsg(errText(e, 'Couldn’t disconnect it.'))
          }
          setCutting(null)
        }}
      />
    </Section>
  )
}

interface Device {
  id: string
  browser: string
  os: string
  created: number | null
  lastSeen: number | null
  current: boolean
}

function Devices() {
  const { data, error, reload } = useLoad<{ sessions: Device[] }>('/api/me/sessions')
  const [msg, setMsg] = useState<string | null>(null)
  const [one, setOne] = useState<Device | null>(null)
  const [others, setOthers] = useState(false)
  const count = data?.sessions.filter((s) => !s.current).length ?? 0
  return (
    <Section
      id="devices"
      title="Devices"
      line="Where you are signed in."
      action={
        count > 0 ? (
          <Button variant="secondary" size="sm" onClick={() => setOthers(true)}>
            Sign out of other devices
          </Button>
        ) : undefined
      }
    >
      {error ? (
        <LoadError what="devices" onRetry={reload} />
      ) : !data ? (
        <RowsSkeleton rows={2} />
      ) : (
        data.sessions.map((d) => (
          <Row key={d.id} label={`${d.browser} on ${d.os}`} description={d.current ? 'This device · Active now' : `Last active ${ago(d.lastSeen)}`}>
            {!d.current && (
              <Button variant="ghost" size="sm" onClick={() => setOne(d)}>
                Sign out
              </Button>
            )}
          </Row>
        ))
      )}
      {msg && <Row label={<span className="st-row-err">{msg}</span>} />}
      <ConfirmDialog
        open={!!one}
        onOpenChange={(o) => !o && setOne(null)}
        title={`Sign out ${one ? `${one.browser} on ${one.os}` : ''}?`}
        description="That device will need to sign in again."
        actionLabel="Sign out"
        onConfirm={async () => {
          if (!one) return
          try {
            await api.delete(`/api/me/sessions/${encodeURIComponent(one.id)}`)
            reload()
          } catch (e) {
            setMsg(errText(e, 'Couldn’t sign it out.'))
          }
          setOne(null)
        }}
      />
      <ConfirmDialog
        open={others}
        onOpenChange={setOthers}
        title="Sign out of other devices?"
        description={`${count} other ${count === 1 ? 'device' : 'devices'} will need to sign in again. This one stays signed in.`}
        actionLabel="Sign out others"
        onConfirm={async () => {
          try {
            await api.post('/api/me/sessions/signout-others')
            reload()
          } catch (e) {
            setMsg(errText(e, 'Couldn’t sign them out.'))
          }
          setOthers(false)
        }}
      />
    </Section>
  )
}

const EVENT_TEXT: Record<string, string> = {
  'session.signout': 'Signed out a device',
  'session.signout_others': 'Signed out other devices',
  'passkey.add': 'Added a passkey',
  'passkey.remove': 'Removed a passkey',
  'user.signout': 'Staff signed you out',
  'user.reset_link': 'Staff made you a password reset link',
  'user.reset': 'Password reset',
  'user.role': 'Your role changed',
  'user.unban': 'Your account was restored',
  'system.signout_all': 'Everyone was signed out',
}

function Activity() {
  const { data, error, reload } = useLoad<{ events: { action: string; by: string; at: number; device: string | null }[] }>('/api/me/security-events')
  const list = data?.events.slice(0, 10) ?? []
  return (
    <Section id="activity" title="Recent security activity" line="Changes to how you sign in.">
      {error ? (
        <LoadError what="activity" onRetry={reload} />
      ) : !data ? (
        <RowsSkeleton rows={2} />
      ) : list.length === 0 ? (
        <Row label="Nothing yet." />
      ) : (
        list.map((e, i) => <Row key={i} label={EVENT_TEXT[e.action] ?? e.action} description={`${ago(e.at)}${e.device ? ` · ${e.device}` : ''}`} />)
      )}
    </Section>
  )
}

/** Set or change the password: the fields in the kit, every problem said under the field it belongs to. */
function PasswordInk({ user }: { user: ProfileUser }) {
  const { refresh } = useAuth()
  const hasPassword = user.auth_provider === 'manual'
  const [current, setCurrent] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [problem, setProblem] = useState<{ field: 'current' | 'password' | 'confirm' | 'form'; text: string } | null>(null)
  const saved = useSaveState()

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setProblem(null)
    if (hasPassword && !current) return setProblem({ field: 'current', text: 'Enter your current password.' })
    if (passwordTooShort(password)) return setProblem({ field: 'password', text: SHORT_MESSAGE })
    if (password !== confirm) return setProblem({ field: 'confirm', text: 'The two new passwords are different.' })
    void saved.run(async () => {
      try {
        const res = await api.put<UpdateProfileResponse>('/api/user/profile', { currentUsername: user.username, password, currentPassword: current || undefined })
        if (!res?.ok) throw new Error('rejected')
        await refresh()
        setCurrent('')
        setPassword('')
        setConfirm('')
        return true
      } catch (err) {
        const text = errText(err, 'Couldn’t change the password. Try again.')
        setProblem({ field: err instanceof ApiError && err.status === 401 ? 'current' : 'form', text })
        return false
      }
    })
  }

  const at = (f: 'current' | 'password' | 'confirm') => (problem?.field === f ? problem.text : undefined)
  return (
    <form className="st-form-ink" onSubmit={onSubmit} noValidate>
      {!hasPassword && <p className="st-row-desc">You sign in with Google or GitHub. Set a password to sign in with your username as well.</p>}
      {hasPassword && <TextField label="Current password" type="password" autoComplete="current-password" value={current} onValueChange={setCurrent} error={at('current')} />}
      <TextField label="New password" type="password" autoComplete="new-password" value={password} onValueChange={setPassword} error={at('password')} description="A long phrase is stronger than symbols." />
      <TextField label="Confirm new password" type="password" autoComplete="new-password" value={confirm} onValueChange={setConfirm} error={at('confirm')} />
      {problem?.field === 'form' && (
        <p className="st-row-desc st-danger-text" role="alert">
          {problem.text}
        </p>
      )}
      <div className="st-form-foot">
        {saved.state === 'saved' ? (
          <p className="st-saved" aria-live="polite" data-state="saved">
            Password changed.
          </p>
        ) : (
          saved.state === 'saving' && <SavedLine state="saving" />
        )}
        <Button type="submit" variant="primary" size="sm" loading={saved.state === 'saving'}>
          {hasPassword ? 'Change password' : 'Set password'}
        </Button>
      </div>
    </form>
  )
}

export default function SecurityPage({ user }: { user: ProfileUser }) {
  return (
    <>
      <Section id="password" title="Password" line="At least 8 characters. We check it against known leaked passwords.">
        <PasswordInk user={user} />
      </Section>
      <Passkeys />
      <Connected />
      <Devices />
      <Activity />
    </>
  )
}
