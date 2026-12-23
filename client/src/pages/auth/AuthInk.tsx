/*
  Nexora Ink sign-in (docs/redesign/06 B1–B4, B10): sign in, make an account,
  finish a Google/GitHub sign-up, and ask for a reset link, on the bare frame.

  Sign-in is two steps in one form: the account, then the password. Step 2
  always follows step 1 with no server lookup between them, so nothing says
  whether an account exists. Passkeys come up in the account field's autofill
  where the browser supports it, and through "Sign in with a passkey".
  No toasts: what happens is said in place (D36).
*/
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth, takeOAuthResult } from '@/context/AuthContext'
import { useSite } from '@/context/SiteContext'
import { api, apiUrl, ApiError } from '@/lib/api'
import { MIN_PASSWORD } from '@/lib/password'
import { passkeysAvailable, signInWithPasskey, startConditional } from '@/lib/passkeys'
import { Icon } from '@/components/icon/Icon'
import { Check, Eye, EyeOff } from '@/components/icon/lucide'
import { AuthFrame, AuthTitle, Countdown, FormError, Note, PrimaryButton, Signature, useSecondsLeft, clock } from '@/components/auth/ink/AuthFrame'
import { emailTypo, passwordScore, SCORE_WORDS } from './signupChecks'
import { forgetAccount, GitHubIcon, GoogleIcon, readAccount, readLast, rememberUser, safeNext, writeLast, type Provider, type Remembered } from './shared'

type Step = 'account' | 'password' | 'signup' | 'oauthUsername' | 'forgot' | 'forgotSent' | 'paused'

const NAME_RE = /^[a-zA-Z0-9_]{2,20}$/
const LOGIN_FAILED = "That username or password didn't match. Try again, or reset your password."

function initialStep(): Step {
  const m = new URLSearchParams(window.location.search).get('mode')
  if (m === 'signup' || m === 'register') return 'signup'
  if (m === 'forgot') return 'forgot'
  return 'account'
}

const fine = () => typeof window !== 'undefined' && window.matchMedia?.('(pointer: fine)').matches

function Monogram({ account }: { account: Remembered }) {
  const name = account.name || account.username
  return <span className="ai-monogram" aria-hidden="true">{account.avatarUrl ? <img src={account.avatarUrl} alt="" /> : name.slice(0, 1).toUpperCase()}</span>
}

function ProviderButton({ provider, last, onClick }: { provider: Provider; last?: boolean; onClick: () => void }) {
  return (
    <button type="button" className="ai-provider" onClick={onClick}>
      {provider === 'google' ? <GoogleIcon size={18} /> : <GitHubIcon size={18} />}
      <span>Continue with {provider === 'google' ? 'Google' : 'GitHub'}</span>
      {last && <span className="ai-provider-last">Last used</span>}
    </button>
  )
}

function Field({ id, label, aside, hint, children, lineRef, invalid }: { id: string; label: string; aside?: ReactNode; hint?: ReactNode; children: ReactNode; lineRef?: React.Ref<HTMLDivElement>; invalid?: boolean }) {
  return (
    <div className="ai-field">
      <div className="ai-label-row">
        <label htmlFor={id} className="ai-label">
          {label}
        </label>
        {aside}
      </div>
      <div className="ai-line" ref={lineRef} data-invalid={invalid || undefined}>
        {children}
      </div>
      {hint}
    </div>
  )
}

function Hint({ id, tone, children }: { id?: string; tone?: 'ok' | 'err'; children: ReactNode }) {
  return (
    <p className="ai-hint" id={id} data-tone={tone}>
      {children}
    </p>
  )
}

/** Four bars and a word under a new password; the server still checks it against leaked passwords. */
function StrengthMeter({ password }: { password: string }) {
  const score = passwordScore(password, MIN_PASSWORD)
  return (
    <div className="ai-meter" data-score={score}>
      <span className="ai-meter-bars" aria-hidden="true">
        {[1, 2, 3, 4].map((i) => (
          <span key={i} data-on={i <= score || undefined} />
        ))}
      </span>
      <span className="ai-meter-word" aria-live="polite">
        {score === 0 ? `${MIN_PASSWORD - password.length} more character${MIN_PASSWORD - password.length === 1 ? '' : 's'}` : SCORE_WORDS[score]}
        {score > 0 && score < 3 && <span className="ai-meter-tip"> · a longer phrase is stronger</span>}
      </span>
    </div>
  )
}

/** The card's foot: the way to the other form, in a quiet band across the card's bottom edge (Stripe's sign-in). */
function CardFoot({ children }: { children: ReactNode }) {
  return <p className="ai-cardfoot">{children}</p>
}

function EyeButton({ shown, onToggle }: { shown: boolean; onToggle: () => void }) {
  const label = shown ? 'Hide password' : 'Show password'
  return (
    <button type="button" className="ai-eye" aria-pressed={shown} aria-label={label} title={label} onClick={onToggle}>
      <Icon icon={shown ? EyeOff : Eye} size={20} />
    </button>
  )
}

export default function AuthInk() {
  const { user, login, register, refresh, oauthPending } = useAuth()
  const site = useSite()
  const navigate = useNavigate()
  const location = useLocation()

  const [step, setStep] = useState<Step>(() => (oauthPending ? 'oauthUsername' : initialStep()))
  const [account, setAccount] = useState('')
  const [password, setPassword] = useState('')
  const [email, setEmail] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [caps, setCaps] = useState(false)
  const [stay, setStay] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<{ text: string; field?: 'account' | 'password' | 'email' } | null>(null)
  const [until, setUntil] = useState<number | null>(null)
  const [success, setSuccess] = useState(false)
  const [paused, setPaused] = useState<{ reason: string } | null>(null)
  const [providerError, setProviderError] = useState<string | null>(null)
  const [providers, setProviders] = useState<{ github?: boolean; google?: boolean } | null>(null)
  const [remembered, setRemembered] = useState<Remembered | null>(readAccount)
  const [lastUsed] = useState(readLast)
  const [check, setCheck] = useState<{ name: string; available: boolean; suggestions: string[] } | null>(null)
  const [forgot, setForgot] = useState<{ email: boolean } | null>(null)
  const [resendAt, setResendAt] = useState<number | null>(null)
  const [online, setOnline] = useState(() => typeof navigator === 'undefined' || navigator.onLine)
  const [announce, setAnnounce] = useState('')

  const accountRef = useRef<HTMLInputElement>(null)
  const passwordRef = useRef<HTMLInputElement>(null)
  const firstLine = useRef<HTMLDivElement>(null)
  const wait = useSecondsLeft(until)
  const resendWait = useSecondsLeft(resendAt)

  const next = safeNext(new URLSearchParams(location.search).get('next'))
  const fromState = (location.state as { from?: { pathname?: string; search?: string } } | null)?.from
  const from = next ?? (fromState?.pathname && fromState.pathname !== '/auth' ? fromState.pathname + (fromState.search ?? '') : '/hub')

  useEffect(() => {
    const r = takeOAuthResult()
    if (r?.error) setProviderError(r.provider === 'google' ? 'Google' : r.provider === 'github' ? 'GitHub' : 'The provider')
  }, [])
  useEffect(() => {
    if (oauthPending) {
      setStep('oauthUsername')
      setAccount((a) => a || oauthPending.suggestedUsername)
      setEmail((e) => e || oauthPending.email)
    }
  }, [oauthPending])
  useEffect(() => {
    api
      .get<{ github?: boolean; google?: boolean }>('/api/auth/providers')
      .then(setProviders)
      .catch(() => setProviders({}))
  }, [])
  useEffect(() => {
    const on = () => setOnline(true)
    const off = () => setOnline(false)
    window.addEventListener('online', on)
    window.addEventListener('offline', off)
    return () => {
      window.removeEventListener('online', on)
      window.removeEventListener('offline', off)
    }
  }, [])

  // The rate limit is over: the button comes back by itself.
  useEffect(() => {
    if (until && wait === 0) {
      setUntil(null)
      setError(null)
    }
  }, [until, wait])

  const done = (u: Record<string, unknown> | undefined, name: string, to: string, state?: unknown) => {
    rememberUser(u, name)
    setSuccess(true)
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    window.setTimeout(() => navigate(to, { replace: true, state }), reduce ? 0 : 250)
  }

  // Passkeys in the account field's autofill (Chrome, Safari), on the account step only.
  useEffect(() => {
    if (step !== 'account' || !passkeysAvailable()) return
    let live = true
    startConditional()
      .then(async (r) => {
        if (!live || !r) return
        if (r.ok) {
          await refresh()
          writeLast('passkey')
          done(r.user, String(r.user.username ?? ''), from)
        } else if (r.status === 403) setPaused({ reason: r.error })
        else setError({ text: r.error })
      })
      .catch(() => {})
    return () => {
      live = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step])

  // Focus: the field of each step (the account field only with a mouse, so a phone keyboard doesn't cover the providers).
  useEffect(() => {
    if (step === 'password') passwordRef.current?.focus()
    else if ((step === 'account' || step === 'signup' || step === 'oauthUsername' || step === 'forgot') && fine()) accountRef.current?.focus()
  }, [step])

  // Live username check while making an account (400 ms after typing stops).
  const name = account.trim()
  const naming = step === 'signup' || step === 'oauthUsername'
  const validName = NAME_RE.test(name)
  useEffect(() => {
    if (!naming || !validName) return
    let live = true
    const t = window.setTimeout(() => {
      api
        .get<{ available: boolean; suggestions?: string[] }>('/api/user/check-username', { query: { username: name } })
        .then((r) => live && setCheck({ name, available: r.available, suggestions: r.suggestions ?? [] }))
        .catch(() => live && setCheck(null))
    }, 400)
    return () => {
      live = false
      window.clearTimeout(t)
    }
  }, [name, validName, naming])
  const availability = !naming || !name ? 'idle' : !validName ? 'invalid' : check?.name === name ? (check.available ? 'free' : 'taken') : 'checking'

  if (user && !success) return <Navigate to={from} replace />

  const go = (s: Step) => {
    setStep(s)
    setError(null)
    setShowPw(false)
  }

  /** What the server said, in place: a wait, a paused account, or one sentence under the right field. */
  const failed = (e: unknown, field?: 'account' | 'password' | 'email') => {
    if (e instanceof ApiError) {
      const d = (e.data ?? {}) as { retryAfter?: number; code?: string; ban?: { reason?: string } }
      if (e.status === 429) {
        setUntil(Date.now() + Math.max(1, d.retryAfter ?? 60) * 1000)
        setError({ text: 'rate' })
        return
      }
      if (d.code === 'account_banned') {
        setPaused({ reason: d.ban?.reason ?? '' })
        setStep('paused')
        return
      }
      setError({ text: e.message, field })
      return
    }
    setError({ text: 'Something went wrong. Try again.', field })
  }

  const oauth = (p: Provider) => {
    writeLast(p)
    window.location.assign(apiUrl(`/auth/${p}`))
  }

  const passkey = async () => {
    setError(null)
    try {
      const r = await signInWithPasskey()
      if (!r) return
      if (r.ok) {
        await refresh()
        writeLast('passkey')
        done(r.user, String(r.user.username ?? ''), from)
      } else if (r.status === 403) {
        setPaused({ reason: r.error })
        setStep('paused')
      } else setError({ text: r.error })
    } catch {
      setError({ text: "That passkey couldn't be used. Try again, or use your password." })
    }
  }

  const submitAccount = (e: FormEvent) => {
    e.preventDefault()
    // "Continue as Asha" with an empty field means the remembered account.
    const who = account.trim() || remembered?.username || ''
    if (!who) return setError({ text: 'Enter your username or email.', field: 'account' })
    setAccount(who)
    setError(null)
    setStep('password')
    setAnnounce(`Enter your password for ${who}`)
  }

  const submitPassword = async (e: FormEvent) => {
    e.preventDefault()
    if (busy || success || until) return
    if (!password) {
      passwordRef.current?.focus()
      return setError({ text: 'Enter your password.', field: 'password' })
    }
    setBusy(true)
    setError(null)
    try {
      const u = await login(account.trim(), password, stay)
      writeLast('password')
      done(u as unknown as Record<string, unknown>, account.trim(), from)
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) setError({ text: LOGIN_FAILED, field: 'password' })
      else failed(err, 'password')
      window.setTimeout(() => passwordRef.current?.select(), 0)
    } finally {
      setBusy(false)
    }
  }

  const submitSignup = async (e: FormEvent) => {
    e.preventDefault()
    if (busy || success) return
    const oauthStep = step === 'oauthUsername'
    if (!name) return setError({ text: 'Choose a username.', field: 'account' })
    if (availability === 'invalid') return setError({ text: '2–20 letters, numbers or underscores.', field: 'account' })
    if (availability === 'taken') return setError({ text: `${name} is taken.`, field: 'account' })
    if (!oauthStep && password.length < MIN_PASSWORD) return setError({ text: `Use ${MIN_PASSWORD} or more characters.`, field: 'password' })
    setBusy(true)
    setError(null)
    try {
      const u = await register(name, email.trim(), oauthStep ? '' : password)
      if (!oauthStep) writeLast('password')
      done(u as unknown as Record<string, unknown>, name, '/welcome', { next: from })
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : ''
      failed(err, /password|breach|leak|common/i.test(msg) ? 'password' : /email/i.test(msg) ? 'email' : 'account')
    } finally {
      setBusy(false)
    }
  }

  const submitForgot = async (e?: FormEvent) => {
    e?.preventDefault()
    if (busy || until) return
    if (!account.trim()) return setError({ text: 'Enter your username or email.', field: 'account' })
    setBusy(true)
    setError(null)
    try {
      const r = await api.post<{ email: boolean }>('/api/user/forgot', { login: account.trim() })
      setForgot({ email: !!r.email })
      setResendAt(Date.now() + 60_000)
      setStep('forgotSent')
    } catch (err) {
      failed(err, 'account')
    } finally {
      setBusy(false)
    }
  }

  const fieldError = (f: 'account' | 'password' | 'email') =>
    error && error.text !== 'rate' && error.field === f ? (
      <FormError id={`ai-${f}-error`}>{error.text}</FormError>
    ) : null
  const generalError = error && error.text !== 'rate' && !error.field ? <FormError>{error.text}</FormError> : null
  const rateLine = (what: string) =>
    until ? (
      <FormError>
        {what} Try again in <Countdown seconds={wait} />
        {step !== 'forgot' && step !== 'forgotSent' ? ', or reset your password.' : '.'}
      </FormError>
    ) : null

  const showProviders = providers && (providers.github || providers.google) && step !== 'oauthUsername'
  const providerList = (['google', 'github'] as const).filter((p) => providers?.[p])
  const signupsClosed = site.status ? !site.status.registrationsOpen && !site.status.private : false
  const inviteOnly = site.status ? !site.status.registrationsOpen : false
  const offlineLine = !online ? <p className="ai-hint">You're offline. Connect to sign in.</p> : null
  const providerNote = providerError ? <Note>{providerError} sign-in didn't finish. Try again, or use your username.</Note> : null

  let body: ReactNode
  if (step === 'paused') {
    body = (
      <div className="ai-step">
        <AuthTitle>This account is paused</AuthTitle>
        {paused?.reason && <p className="ai-lead">{paused.reason}</p>}
        <p className="ai-lead">If you think this is a mistake, ask a NexoraGuru staff member to look at it.</p>
        <div className="ai-stack">
          <PrimaryButton type="button" onClick={() => go('account')}>
            Back
          </PrimaryButton>
        </div>
      </div>
    )
  } else if (step === 'forgotSent') {
    body = (
      <div className="ai-step">
        <AuthTitle>Check your email</AuthTitle>
        {forgot?.email === false ? (
          <p className="ai-lead">Email isn't set up on this site yet. Ask a NexoraGuru staff member for a reset link.</p>
        ) : (
          <p className="ai-lead">If an account matches, we've sent a link to its email. It works once, for 30 minutes.</p>
        )}
        <div className="ai-links">
          <button type="button" className="ai-link" disabled={resendWait > 0 || busy} onClick={() => void submitForgot()}>
            {resendWait > 0 ? (
              <>
                Send again in <span className="ai-tnum">{clock(resendWait)}</span>
              </>
            ) : (
              "Didn't get it? Send again"
            )}
          </button>
          <button type="button" className="ai-link" onClick={() => go('account')}>
            Back to sign in
          </button>
        </div>
      </div>
    )
  } else if (step === 'forgot') {
    body = (
      <div className="ai-step">
        <Signature to={firstLine} />
        <AuthTitle>Reset your password</AuthTitle>
        <p className="ai-lead">Enter your username or email. If it matches an account, we'll email a link.</p>
        <form className="ai-form ai-stack" onSubmit={submitForgot} noValidate>
          <Field id="forgot-login" label="Username or email" lineRef={firstLine} invalid={error?.field === 'account'} hint={fieldError('account')}>
            <input ref={accountRef} id="forgot-login" name="username" className="ai-input" value={account} onChange={(e) => setAccount(e.target.value)} autoComplete="username" autoCapitalize="none" autoCorrect="off" spellCheck={false} inputMode="email" maxLength={254} aria-invalid={error?.field === 'account' || undefined} aria-describedby={error?.field === 'account' ? 'ai-account-error' : undefined} />
          </Field>
          {rateLine('Too many requests from here.')}
          {generalError}
          <PrimaryButton busy={busy} disabled={!!until || !online}>
            Send reset link
          </PrimaryButton>
        </form>
        <div className="ai-links">
          <button type="button" className="ai-link" onClick={() => go('account')}>
            Back to sign in
          </button>
        </div>
      </div>
    )
  } else if (step === 'signup' || step === 'oauthUsername') {
    const oauthStep = step === 'oauthUsername'
    const typo = emailTypo(email)
    const viaName = oauthPending?.provider === 'google' ? 'Google' : 'GitHub'
    const closed = !oauthStep && signupsClosed
    const nameHint =
      availability === 'free' ? (
        <span className="sr-only">{name} is free</span>
      ) : availability === 'taken' ? (
        <Hint tone="err">
          {name} is taken.
          {check?.suggestions?.[0] && (
            <>
              {' '}
              Try{' '}
              <button type="button" className="ai-link" onClick={() => setAccount(check.suggestions[0])}>
                {check.suggestions[0]}
              </button>
              .
            </>
          )}
        </Hint>
      ) : availability === 'invalid' ? (
        <Hint>2–20 letters, numbers or underscores.</Hint>
      ) : null
    body = (
      <div className="ai-step">
        <Signature to={firstLine} />
        <AuthTitle>{oauthStep ? 'Almost there' : 'Make an account'}</AuthTitle>
        <p className="ai-lead">
          {oauthStep ? `Connected with ${viaName}. Choose your username.` : closed ? 'New accounts are paused right now.' : inviteOnly ? 'Sign-ups are by invitation. Use the name or email you were invited with.' : 'Free, no card. One account for everything.'}
        </p>
        {closed ? (
          <div className="ai-stack">
            <PrimaryButton type="button" onClick={() => go('account')}>
              Sign in
            </PrimaryButton>
          </div>
        ) : (
          <>
            {!oauthStep && showProviders && (
              <>
                <div className="ai-stack">
                  {providerList.map((p) => (
                    <ProviderButton key={p} provider={p} onClick={() => oauth(p)} />
                  ))}
                </div>
                <div className="ai-or" aria-hidden="true">
                  or
                </div>
              </>
            )}
            <form className={`ai-form${!oauthStep && showProviders ? '' : ' ai-stack'}`} onSubmit={submitSignup} noValidate>
              <Field id="new-username" label="Username" lineRef={firstLine} invalid={availability === 'taken' || error?.field === 'account'} hint={<div aria-live="polite">{fieldError('account') ?? nameHint}</div>}>
                <input ref={accountRef} id="new-username" name="username" className="ai-input" value={account} onChange={(e) => setAccount(e.target.value.replace(/\s/g, ''))} autoComplete="username" autoCapitalize="none" autoCorrect="off" spellCheck={false} maxLength={20} aria-invalid={availability === 'taken' || availability === 'invalid' || undefined} />
                {availability === 'free' && (
                  <span className="ai-free" title={`${name} is free`} aria-hidden="true">
                    <Icon icon={Check} size={16} />
                    Available
                  </span>
                )}
              </Field>
              {!oauthStep && (
                <>
                  <Field id="new-email" label="Email" aside={<span className="ai-aside" id="new-email-note">For resets only, never shown</span>} invalid={error?.field === 'email'} hint={fieldError('email') ?? (typo && (
                    <Hint>
                      Did you mean{' '}
                      <button type="button" className="ai-link" onClick={() => setEmail(typo)}>
                        {typo}
                      </button>
                      ?
                    </Hint>
                  ))}>
                    <input id="new-email" name="email" type="email" className="ai-input" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" autoCapitalize="none" spellCheck={false} maxLength={254} aria-describedby="new-email-note" />
                  </Field>
                  <Field id="new-password" label="Password" aside={<span className="ai-aside" id="new-password-note">{MIN_PASSWORD} or more characters</span>} invalid={error?.field === 'password'} hint={fieldError('password') ?? (password && <StrengthMeter password={password} />)}>
                    <input ref={passwordRef} id="new-password" name="password" type={showPw ? 'text' : 'password'} className="ai-input" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" aria-describedby="new-password-note" maxLength={200} {...{ passwordrules: `minlength: ${MIN_PASSWORD}; maxlength: 200;` }} aria-invalid={error?.field === 'password' || undefined} />
                    <EyeButton shown={showPw} onToggle={() => setShowPw((v) => !v)} />
                  </Field>
                </>
              )}
              {rateLine('Too many sign-ups from here.')}
              {generalError}
              <PrimaryButton busy={busy} disabled={success || !!until || !online}>
                {success ? 'Account ready' : oauthStep ? 'Finish' : 'Create account'}
              </PrimaryButton>
              {offlineLine}
            </form>
            {oauthStep ? (
              <div className="ai-links">
                <button type="button" className="ai-link" onClick={() => void api.post('/api/auth/logout').then(() => window.location.reload())}>
                  Use a different account
                </button>
              </div>
            ) : (
              <CardFoot>
                Already have an account?{' '}
                <button type="button" className="ai-link ai-link-strong" onClick={() => go('account')}>
                  Sign in
                </button>
              </CardFoot>
            )}
          </>
        )}
      </div>
    )
  } else {
    // Sign in: step 1 (the account) or step 2 (the password).
    const pw = step === 'password'
    const useRemembered = !pw && remembered && !account
    const greeting = remembered && (!pw || account.trim().toLowerCase() === remembered.username.toLowerCase()) ? `Welcome back, ${remembered.name || remembered.username}` : 'Welcome back'
    body = (
      <div className="ai-step">
        <Signature to={firstLine} />
        <AuthTitle placed={success}>{greeting}</AuthTitle>
        <p className="ai-lead">Sign in to pick up where you stopped.</p>
        {!pw && providerNote}
        {!pw && (
          <div className="ai-stack">
            {useRemembered ? (
              <>
                <button
                  type="button"
                  className="ai-account"
                  onClick={() => {
                    setAccount(remembered.username)
                    setStep('password')
                    setAnnounce(`Enter your password for ${remembered.username}`)
                  }}
                >
                  <Monogram account={remembered} />
                  <span>
                    <span className="ai-account-name">Continue as {remembered.name || remembered.username}</span>
                    <span className="ai-account-sub">@{remembered.username} · used on this device</span>
                  </span>
                </button>
                <div className="ai-links" style={{ marginBlockStart: 0 }}>
                  <button
                    type="button"
                    className="ai-link"
                    onClick={() => {
                      forgetAccount()
                      setRemembered(null)
                    }}
                  >
                    Not you?
                  </button>
                </div>
              </>
            ) : (
              showProviders && providerList.map((p) => <ProviderButton key={p} provider={p} last={lastUsed === p} onClick={() => oauth(p)} />)
            )}
          </div>
        )}
        {!pw && (useRemembered || showProviders) && (
          <div className="ai-or" aria-hidden="true">
            or
          </div>
        )}
        <form className={`ai-form${!pw && (useRemembered || showProviders) ? '' : ' ai-stack'}`} onSubmit={pw ? submitPassword : submitAccount} noValidate>
          {pw ? (
            <>
              <div className="ai-field">
                <span className="ai-label">Account</span>
                <div className="ai-who">
                  <span>{account.trim()}</span>
                  <span aria-hidden="true">·</span>
                  <button
                    type="button"
                    className="ai-link"
                    onClick={() => {
                      go('account')
                      window.setTimeout(() => accountRef.current?.focus(), 0)
                    }}
                  >
                    Change
                  </button>
                </div>
              </div>
              {/* For password managers: the account this password belongs to. */}
              <input type="text" name="username" autoComplete="username" value={account.trim()} readOnly hidden />
              <Field
                id="current-password"
                label="Password"
                lineRef={firstLine}
                invalid={error?.field === 'password'}
                aside={
                  <button type="button" className="ai-link" onClick={() => go('forgot')}>
                    Forgot password?
                  </button>
                }
                hint={
                  <>
                    {caps && <Hint>Caps Lock is on</Hint>}
                    {fieldError('password')}
                  </>
                }
              >
                <input
                  ref={passwordRef}
                  id="current-password"
                  name="password"
                  type={showPw ? 'text' : 'password'}
                  className="ai-input"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onKeyDown={(e) => {
                    setCaps(e.getModifierState?.('CapsLock') ?? false)
                    if (e.key === 'Escape') go('account')
                  }}
                  onKeyUp={(e) => setCaps(e.getModifierState?.('CapsLock') ?? false)}
                  autoComplete="current-password"
                  maxLength={200}
                  readOnly={busy}
                  aria-invalid={error?.field === 'password' || undefined}
                  aria-describedby={error?.field === 'password' ? 'ai-password-error' : undefined}
                />
                <EyeButton shown={showPw} onToggle={() => setShowPw((v) => !v)} />
              </Field>
              <label className="ai-check">
                <input type="checkbox" checked={stay} onChange={(e) => setStay(e.target.checked)} />
                <span>Stay signed in on this computer</span>
                <small>Untick on a shared or lab computer.</small>
              </label>
            </>
          ) : (
            <Field id="username" label="Username or email" lineRef={firstLine} invalid={error?.field === 'account'} hint={fieldError('account')}>
              <input ref={accountRef} id="username" name="username" className="ai-input" value={account} onChange={(e) => setAccount(e.target.value)} autoComplete="username webauthn" autoCapitalize="none" autoCorrect="off" spellCheck={false} inputMode="email" maxLength={254} aria-invalid={error?.field === 'account' || undefined} aria-describedby={error?.field === 'account' ? 'ai-account-error' : undefined} />
            </Field>
          )}
          {rateLine('Too many tries from here.')}
          {generalError}
          <PrimaryButton busy={busy} disabled={success || !!until || !online}>
            {success ? 'Signed in' : until ? (
              <>
                Wait <span className="ai-tnum">{clock(wait)}</span>
              </>
            ) : busy ? 'Signing in' : pw ? 'Sign in' : useRemembered ? `Continue as ${remembered.name || remembered.username}` : 'Continue'}
          </PrimaryButton>
          {offlineLine}
        </form>
        <div className="ai-links">
          {!pw && (
            <button type="button" className="ai-link" onClick={() => go('forgot')}>
              Forgot password?
            </button>
          )}
          {passkeysAvailable() && (
            <button type="button" className="ai-link" onClick={() => void passkey()}>
              Sign in with a passkey
            </button>
          )}
          {!pw && useRemembered && (
            <button
              type="button"
              className="ai-link"
              onClick={() => {
                forgetAccount()
                setRemembered(null)
              }}
            >
              Use another account
            </button>
          )}
        </div>
        {!signupsClosed && (
          <CardFoot>
            New to NexoraGuru?{' '}
            <button type="button" className="ai-link ai-link-strong" onClick={() => go('signup')}>
              Create an account
            </button>
          </CardFoot>
        )}
      </div>
    )
  }

  return (
    <AuthFrame>
      <div
        onKeyDown={(e) => {
          if (e.altKey && (e.key === 'p' || e.key === 'P') && passkeysAvailable()) {
            e.preventDefault()
            void passkey()
          }
        }}
      >
        {body}
      </div>
      <p className="sr-only" aria-live="polite">
        {announce}
      </p>
    </AuthFrame>
  )
}
