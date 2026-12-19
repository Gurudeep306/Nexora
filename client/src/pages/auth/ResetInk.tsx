/*
  Nexora Ink: choose a new password from a reset link (docs/redesign/06 B5).
  Opening the link only reads it (an email scanner can't spend it); saving
  spends it, signs this device in and signs the member's other devices out.
*/
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import { api, ApiError } from '@/lib/api'
import { MIN_PASSWORD } from '@/lib/password'
import { Icon } from '@/components/icon/Icon'
import { Eye, EyeOff } from '@/components/icon/lucide'
import { AuthFrame, AuthTitle, FormError, PrimaryButton } from '@/components/auth/ink/AuthFrame'

type State = { phase: 'checking' } | { phase: 'invalid' } | { phase: 'ready'; username: string } | { phase: 'done'; username: string; signedIn: boolean }

export default function ResetInk() {
  const { token = '' } = useParams()
  const [state, setState] = useState<State>({ phase: 'checking' })
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [slow, setSlow] = useState(false)
  const ref = useRef<HTMLInputElement>(null)
  const { refresh } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    let live = true
    // A skeleton only if checking takes longer than 150 ms.
    const t = window.setTimeout(() => live && setSlow(true), 150)
    api
      .get<{ valid: boolean; username?: string }>(`/api/user/reset/${encodeURIComponent(token)}`)
      .then((r) => live && setState(r.valid && r.username ? { phase: 'ready', username: r.username } : { phase: 'invalid' }))
      .catch(() => live && setState({ phase: 'invalid' }))
    return () => {
      live = false
      window.clearTimeout(t)
    }
  }, [token])
  useEffect(() => {
    if (state.phase === 'ready') ref.current?.focus()
  }, [state.phase])

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (busy || state.phase !== 'ready') return
    if (password.length < MIN_PASSWORD) return setError(`Use ${MIN_PASSWORD} or more characters.`)
    setBusy(true)
    setError(null)
    try {
      const r = await api.post<{ signedIn?: boolean }>('/api/user/reset', { token, password })
      if (r.signedIn) await refresh()
      setState({ phase: 'done', username: state.username, signedIn: !!r.signedIn })
    } catch (err) {
      if (err instanceof ApiError && /expired|already used/i.test(err.message)) setState({ phase: 'invalid' })
      else setError(err instanceof ApiError ? err.message : 'Something went wrong. Try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthFrame colophon={false}>
      {state.phase === 'checking' && (
        <div role="status" aria-label="Checking your link">
          {slow && (
            <div aria-hidden="true">
              <div style={{ inlineSize: '70%', blockSize: 40, borderRadius: 'var(--r-sm)', backgroundColor: 'var(--surface-2)' }} />
              <div style={{ marginBlockStart: 'var(--s6)', inlineSize: '100%', blockSize: 44, borderBlockEnd: '1px solid var(--edge)' }} />
            </div>
          )}
        </div>
      )}

      {state.phase === 'invalid' && (
        <div className="ai-step">
          <AuthTitle>This link has expired</AuthTitle>
          <p className="ai-lead">Reset links work once, for 30 minutes (24 hours when staff make one).</p>
          <p className="ai-hint">Got it from NexoraGuru staff? Ask them for a new one.</p>
          <div className="ai-stack">
            <PrimaryButton type="button" onClick={() => navigate('/auth?mode=forgot')}>
              Send a new link
            </PrimaryButton>
          </div>
        </div>
      )}

      {state.phase === 'ready' && (
        <div className="ai-step">
          <AuthTitle>Choose a new password</AuthTitle>
          <p className="ai-lead">For @{state.username}. Your other devices will be signed out.</p>
          <form className="ai-form ai-stack" onSubmit={submit} noValidate>
            {/* For password managers: the account this password is for. */}
            <input type="text" name="username" autoComplete="username" value={state.username} readOnly hidden />
            <div className="ai-field">
              <label htmlFor="reset-password" className="ai-label">
                New password
              </label>
              <div className="ai-line" data-invalid={error ? true : undefined}>
                <input
                  ref={ref}
                  id="reset-password"
                  name="password"
                  type={show ? 'text' : 'password'}
                  className="ai-input"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="new-password"
                  maxLength={200}
                  {...{ passwordrules: `minlength: ${MIN_PASSWORD}; maxlength: 200;` }}
                  aria-invalid={error ? true : undefined}
                  aria-describedby={error ? 'reset-error' : 'reset-hint'}
                />
                <button type="button" className="ai-eye" aria-pressed={show} aria-label={show ? 'Hide password' : 'Show password'} title={show ? 'Hide password' : 'Show password'} onClick={() => setShow((v) => !v)}>
                  <Icon icon={show ? EyeOff : Eye} size={20} />
                </button>
              </div>
              {error ? (
                <FormError id="reset-error">{error}</FormError>
              ) : (
                <p className="ai-hint" id="reset-hint">
                  {MIN_PASSWORD} or more characters. A short sentence works well.
                </p>
              )}
            </div>
            <PrimaryButton busy={busy}>{busy ? 'Saving' : 'Save password'}</PrimaryButton>
          </form>
        </div>
      )}

      {state.phase === 'done' && (
        <div className="ai-step">
          <AuthTitle placed>Password changed</AuthTitle>
          <p className="ai-lead">{state.signedIn ? "You're signed in on this device. Your other devices were signed out." : 'Your other devices were signed out. Sign in with your new password.'}</p>
          <div className="ai-stack">
            <PrimaryButton type="button" onClick={() => navigate(state.signedIn ? '/hub' : '/auth', { replace: true })}>
              Continue
            </PrimaryButton>
          </div>
        </div>
      )}
    </AuthFrame>
  )
}
