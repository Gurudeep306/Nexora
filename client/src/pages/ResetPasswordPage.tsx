/*
 * Choose a new password from a reset link (/reset/<token>). The link works
 * once and expires (src/password-reset.js); it opens without signing in and
 * passes private mode. Same card as sign-in (AuthShell).
 */
import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { MotionConfig } from 'motion/react'
import { ArrowLeft, Check, Eye, EyeOff, Info, KeyRound, Loader2 } from 'lucide-react'
import { AuthShell, CardHead } from '@/components/auth/AuthShell'
import { ErrorLine, Field, Strength } from '@/pages/AuthPage'
import { useAuth } from '@/context/AuthContext'
import { api, ApiError } from '@/lib/api'
import { SHORT_MESSAGE, passwordTooShort } from '@/lib/password'

type State = { phase: 'checking' } | { phase: 'invalid' } | { phase: 'ready'; username: string } | { phase: 'done'; username: string }

export default function ResetPasswordPage() {
  const { token = '' } = useParams()
  const [state, setState] = useState<State>({ phase: 'checking' })
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [show, setShow] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const ref = useRef<HTMLInputElement>(null)
  const { login } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    let live = true
    api
      .get<{ valid: boolean; username?: string }>(`/api/user/reset/${encodeURIComponent(token)}`)
      .then((r) => live && setState(r.valid && r.username ? { phase: 'ready', username: r.username } : { phase: 'invalid' }))
      .catch(() => live && setState({ phase: 'invalid' }))
    return () => {
      live = false
    }
  }, [token])
  useEffect(() => {
    if (state.phase === 'ready') ref.current?.focus()
  }, [state.phase])

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (busy || state.phase !== 'ready') return
    if (passwordTooShort(password)) return setError(SHORT_MESSAGE)
    if (password !== confirm) return setError("The two passwords don't match.")
    setBusy(true)
    setError(null)
    try {
      await api.post('/api/user/reset', { token, password })
      setState({ phase: 'done', username: state.username })
      // Sign straight in with the new password.
      await login(state.username, password).catch(() => {})
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Something went wrong — try again')
    } finally {
      setBusy(false)
    }
  }

  return (
    <MotionConfig reducedMotion="user">
      <AuthShell
        below={
          <Link to="/auth" className="au-link-quiet inline-flex items-center gap-1.5 !no-underline">
            <ArrowLeft className="size-3.5" aria-hidden="true" /> Back to sign in
          </Link>
        }
      >
        {state.phase === 'checking' && (
          <div className="flex min-h-[220px] items-center justify-center text-text-muted" role="status">
            <Loader2 className="size-5 animate-spin" aria-hidden="true" />
            <span className="sr-only">Checking your link</span>
          </div>
        )}

        {state.phase === 'invalid' && (
          <>
            <CardHead title="This link has expired" lead="Reset links work once and for a short time. Ask for a new one and use it soon." />
            <div className="au-note">
              <Info className="size-4 text-state-info" aria-hidden="true" />
              <span>If you were sent this link by the NexoraGuru team, ask them for a new one.</span>
            </div>
            <Link to="/auth?mode=forgot" className="au-submit mt-6 !no-underline">
              Ask for a new link
            </Link>
          </>
        )}

        {state.phase === 'ready' && (
          <>
            <CardHead title="Choose a new password" lead={<>For <span className="font-medium text-text-primary">@{state.username}</span>. Other devices will need to sign in again.</>} />
            <form onSubmit={submit} noValidate className="mt-6 space-y-4">
              <Field
                id="reset-password"
                label="New password"
                trailing={
                  <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? 'Hide password' : 'Show password'} aria-pressed={show} className="au-icon-btn">
                    {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                }
                hint={<Strength password={password} />}
              >
                <KeyRound className="au-field-icon" aria-hidden="true" />
                <input ref={ref} id="reset-password" type={show ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" placeholder="At least 8 characters" className="au-input" />
              </Field>
              <Field id="reset-confirm" label="Type it again">
                <KeyRound className="au-field-icon" aria-hidden="true" />
                <input id="reset-confirm" type={show ? 'text' : 'password'} value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="new-password" className="au-input" aria-invalid={(confirm.length > 0 && confirm !== password.slice(0, confirm.length)) || undefined} />
              </Field>
              <ErrorLine error={error} />
              <button type="submit" className="au-submit" disabled={busy} aria-busy={busy || undefined}>
                {busy && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
                Save new password
              </button>
            </form>
          </>
        )}

        {state.phase === 'done' && (
          <>
            <CardHead title="Password changed" lead={<>You're signed in as <span className="font-medium text-text-primary">@{state.username}</span>.</>} />
            <div className="au-note" role="status">
              <Check className="size-4 text-state-success" aria-hidden="true" />
              <span>Your new password works from now on. Any other device was signed out.</span>
            </div>
            <button type="button" className="au-submit mt-6" onClick={() => navigate('/hub', { replace: true })}>
              Continue to NexoraGuru
            </button>
          </>
        )}
      </AuthShell>
    </MotionConfig>
  )
}
