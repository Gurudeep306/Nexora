/*
  Welcome under Nexora Ink (docs/redesign/03-learn.md §B2, T6 Flow): in under
  a minute, learn why the member came, set their name and picture, and send
  them to their first lesson. Three steps, one 560px column; each step is a
  history entry (`?step=2`), saves on Continue, and can be skipped (Esc).
  Personalise content, not looks: no theme picker, pronouns or bio here.

  Members see the old Welcome until the flip: WelcomePage picks this with useInk().
*/
import { useCallback, useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { api, ApiError } from '@/lib/api'
import { useApi } from '@/hooks/useApi'
import { useAuth } from '@/context/AuthContext'
import { Button } from '@/components/sc/button'
import { RadioGroup, RadioChoice } from '@/components/sc/radio-group'
import { NativeSelect, NativeSelectOption } from '@/components/sc/native-select'
import { Field, FieldDescription, FieldLabel } from '@/components/sc/field'
import { Input } from '@/components/sc/input'
import { PersonAvatar } from '@/components/sc/avatar'
import { Card } from '@/components/sc/card'
import { Skeleton } from '@/components/sc/skeleton'
import { FOCUS_CHOICES, PHOTO_MAX_BYTES, fitPhoto, gateYears, isFocus, nameProblem, startFor, stepFrom, type CourseTree, type Focus } from './welcomeData'
import './welcome.css'

/** Each reason's area colour (styles/ink-premium.css hues): GATE amber, placements jade, CS blue, teaching ruby. */
const CHOICE_AREA: Record<string, string> = { 'gate-cse': 'gate', 'gate-da': 'gate', dsa: 'practice', cs: 'learn', teach: 'live' }

const PENDING_KEY = 'nx.welcome.pending'

/** Saves settings now, or keeps them on this device and sends them when the connection is back. */
async function saveSettings(body: Record<string, string>): Promise<'saved' | 'device'> {
  try {
    await api.post('/api/settings', body)
    return 'saved'
  } catch (e) {
    if (e instanceof ApiError && e.status && e.status < 500) throw e
    try {
      const prev = JSON.parse(localStorage.getItem(PENDING_KEY) || '{}') as Record<string, string>
      localStorage.setItem(PENDING_KEY, JSON.stringify({ ...prev, ...body }))
    } catch {
      /* storage blocked */
    }
    return 'device'
  }
}

function flushPending() {
  let body: Record<string, string> | null = null
  try {
    body = JSON.parse(localStorage.getItem(PENDING_KEY) || 'null')
  } catch {
    body = null
  }
  if (!body) return
  void api
    .post('/api/settings', body)
    .then(() => localStorage.removeItem(PENDING_KEY))
    .catch(() => {})
}

/** Resizes a photo to at most 512px a side, as WebP. */
async function shrinkPhoto(file: File): Promise<string> {
  const bmp = await createImageBitmap(file)
  const { w, h } = fitPhoto(bmp.width, bmp.height)
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  canvas.getContext('2d')?.drawImage(bmp, 0, 0, w, h)
  bmp.close()
  return canvas.toDataURL('image/webp', 0.86)
}

function dataUrlBytes(url: string): number {
  const b64 = url.slice(url.indexOf(',') + 1)
  return Math.floor((b64.length * 3) / 4)
}

export default function InkWelcome() {
  const { user, refresh } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [params] = useSearchParams()
  const step = stepFrom(params.get('step'))
  const next = (location.state as { next?: string } | null)?.next || '/hub'
  const username = user?.username ?? ''

  const settingsApi = useApi<{ settings: Record<string, string> }>(() => api.get('/api/settings'), [], { cacheKey: 'settings' })
  const saved = settingsApi.data?.settings
  const [years] = useState(() => gateYears(new Date()))
  // Already onboarded: the same flow, filled in ("Change what you're here for").
  const [focusChoice, setFocus] = useState<Focus | null>(null)
  const [yearChoice, setYear] = useState<string | null>(null)
  const focus = focusChoice ?? (isFocus(saved?.focus) ? saved.focus : null)
  const year = yearChoice ?? (saved?.gate_year && years.includes(Number(saved.gate_year)) ? saved.gate_year : String(years[0]))
  const [name, setName] = useState(() => (user?.display_name && user.display_name !== username ? String(user.display_name) : ''))
  const [photo, setPhoto] = useState<string | null>(() => (typeof user?.avatar_url === 'string' && user.avatar_url ? user.avatar_url : null))
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [note, setNote] = useState<string | null>(null)

  useEffect(() => {
    if (navigator.onLine) flushPending()
    window.addEventListener('online', flushPending)
    return () => window.removeEventListener('online', flushPending)
  }, [])

  const go = useCallback(
    (n: 1 | 2 | 3) => {
      setError(null)
      navigate({ search: `?step=${n}` }, { state: location.state })
    },
    [navigate, location.state],
  )
  const skip = useCallback(() => navigate(next, { replace: true }), [navigate, next])

  // The step's title takes focus so it is announced; Esc skips.
  const h1 = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    h1.current?.focus()
  }, [step])
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !e.defaultPrevented) skip()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [skip])

  const submitGoal = async () => {
    if (!focus) return go(2)
    setBusy(true)
    try {
      const where = await saveSettings(focus.startsWith('gate-') ? { focus, gate_year: year } : { focus })
      setNote(where === 'device' ? 'Saved on this device' : null)
      go(2)
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Could not save. Try again.')
    } finally {
      setBusy(false)
    }
  }

  const submitName = async () => {
    const problem = nameProblem(name)
    if (problem) return setError(problem)
    setBusy(true)
    try {
      await api.put('/api/profiles/me', { ...(name.trim() ? { display_name: name.trim() } : {}), avatar_url: photo ?? '' })
      await refresh()
      go(3)
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Could not save. Try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="wlk">
      <div className="wlk-top">
        <a
          href={next}
          className="wlk-skip"
          onClick={(e) => {
            e.preventDefault()
            skip()
          }}
        >
          Skip
        </a>
      </div>
      <p id="wlk-count" className="wlk-count t-num">
        {step} of 3
      </p>
      {step === 1 && (
        <StepGoal h1={h1} focus={focus} setFocus={setFocus} year={year} setYear={setYear} years={years} busy={busy} error={error} onSubmit={submitGoal} />
      )}
      {step === 2 && (
        <StepName
          h1={h1}
          username={username}
          name={name}
          setName={(v) => {
            setName(v)
            setError(null)
          }}
          photo={photo}
          setPhoto={setPhoto}
          busy={busy}
          error={error}
          onSubmit={submitName}
        />
      )}
      {step === 3 && <StepStart h1={h1} focus={focus} next={next} />}
      {note && (
        <p className="wlk-note" role="status">
          {note}
        </p>
      )}
    </main>
  )
}

type H1 = React.RefObject<HTMLHeadingElement | null>

function Title({ h1, children }: { h1: H1; children: React.ReactNode }) {
  return (
    <h1 ref={h1} tabIndex={-1} className="wlk-h1" aria-describedby="wlk-count">
      {children}
    </h1>
  )
}

function StepGoal(p: {
  h1: H1
  focus: Focus | null
  setFocus: (f: Focus) => void
  year: string
  setYear: (y: string) => void
  years: number[]
  busy: boolean
  error: string | null
  onSubmit: () => void
}) {
  const gate = p.focus === 'gate-cse' || p.focus === 'gate-da'
  return (
    <form
      className="wlk-step"
      onSubmit={(e) => {
        e.preventDefault()
        p.onSubmit()
      }}
      onKeyDown={(e) => {
        // The choices are buttons (Base UI radios), so Enter on one submits by hand.
        if (e.key === 'Enter' && (e.target as HTMLElement).getAttribute('role') === 'radio') {
          e.preventDefault()
          e.currentTarget.requestSubmit()
        }
      }}
    >
      <Title h1={p.h1}>What are you here for?</Title>
      <p className="wlk-lead">We'll order your home around it. You can change it later in Settings.</p>
      <RadioGroup className="wlk-choices" aria-label="What are you here for?" value={p.focus ?? ''} onValueChange={(v) => isFocus(v) && p.setFocus(v)}>
        {FOCUS_CHOICES.map((c) => (
          <RadioChoice key={c.id} value={c.id} label={c.title} description={c.hint} className={`wlk-choice wlk-c-${CHOICE_AREA[c.id] ?? 'home'}`} />
        ))}
      </RadioGroup>
      {gate && (
        <Field className="wlk-year">
          <FieldLabel htmlFor="wlk-year">Which GATE?</FieldLabel>
          <NativeSelect id="wlk-year" value={p.year} onChange={(e) => p.setYear(e.target.value)}>
            {p.years.map((y) => (
              <NativeSelectOption key={y} value={String(y)}>
                GATE {y}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </Field>
      )}
      {p.error && (
        <p className="wlk-error" role="alert">
          {p.error}
        </p>
      )}
      <div className="wlk-actions">
        <Button type="submit" variant="primary" size="lg" loading={p.busy}>
          Continue
        </Button>
      </div>
    </form>
  )
}

function StepName(p: {
  h1: H1
  username: string
  name: string
  setName: (v: string) => void
  photo: string | null
  setPhoto: (v: string | null) => void
  busy: boolean
  error: string | null
  onSubmit: () => void
}) {
  const input = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)
  const [photoError, setPhotoError] = useState<string | null>(null)
  const [lastFile, setLastFile] = useState<File | null>(null)

  const upload = async (file: File) => {
    setLastFile(file)
    setPhotoError(null)
    setUploading(true)
    try {
      const image = await shrinkPhoto(file)
      if (dataUrlBytes(image) > PHOTO_MAX_BYTES) {
        setPhotoError('This photo is too large. Pick one under 2 MB.')
        return
      }
      const r = await api.post<{ ok: boolean; avatar_url?: string }>('/api/user/avatar', { username: p.username, image, stage: true })
      if (!r?.avatar_url) throw new Error('The upload did not finish')
      p.setPhoto(r.avatar_url)
    } catch {
      setPhotoError("Couldn't upload the photo.")
    } finally {
      setUploading(false)
    }
  }

  const problem = nameProblem(p.name)
  return (
    <form
      className="wlk-step"
      onSubmit={(e) => {
        e.preventDefault()
        p.onSubmit()
      }}
    >
      <Title h1={p.h1}>Your name and picture</Title>
      <Field data-invalid={!!problem || undefined}>
        <FieldLabel htmlFor="wlk-name">Display name</FieldLabel>
        <Input id="wlk-name" value={p.name} autoComplete="name" maxLength={60} aria-invalid={!!problem || undefined} aria-describedby={problem ? 'wlk-name-err' : 'wlk-name-hint'} onChange={(e) => p.setName(e.target.value)} />
        {problem ? (
          <p id="wlk-name-err" className="wlk-error">
            {problem}
          </p>
        ) : (
          <FieldDescription id="wlk-name-hint">Shown on your profile and in rooms. Leave it empty to use your initials.</FieldDescription>
        )}
      </Field>
      <div className="wlk-picture">
        <PersonAvatar name={p.name.trim() || p.username} src={p.photo} id={p.username} size="xl" />
        <div className="wlk-picture-actions">
          <Button type="button" variant="secondary" loading={uploading} onClick={() => input.current?.click()}>
            {p.photo ? 'Use another photo' : 'Upload a photo'}
          </Button>
          {p.photo && (
            <Button type="button" variant="link" onClick={() => p.setPhoto(null)}>
              Keep the initials
            </Button>
          )}
          <input
            ref={input}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            hidden
            onChange={(e) => {
              const f = e.target.files?.[0]
              e.target.value = ''
              if (f) void upload(f)
            }}
          />
        </div>
      </div>
      {photoError && (
        <p className="wlk-error" role="alert">
          {photoError}{' '}
          {lastFile && photoError.startsWith("Couldn't") && (
            <Button type="button" variant="link" onClick={() => void upload(lastFile)}>
              Retry
            </Button>
          )}
        </p>
      )}
      {p.error && !problem && (
        <p className="wlk-error" role="alert">
          {p.error}
        </p>
      )}
      <div className="wlk-actions">
        <Button type="submit" variant="primary" size="lg" loading={p.busy} disabled={uploading}>
          Continue
        </Button>
      </div>
    </form>
  )
}

function StepStart({ h1, focus, next }: { h1: H1; focus: Focus | null; next: string }) {
  const navigate = useNavigate()
  const tree = useApi<CourseTree>(() => api.get('/api/courses/tree'), [], { cacheKey: 'courses:tree' })
  const start = startFor(focus, tree.data)
  return (
    <div className="wlk-step">
      <Title h1={h1}>Start here</Title>
      {tree.loading && !tree.data ? (
        <Skeleton className="wlk-start-sk" />
      ) : start ? (
        <Card className="wlk-start">
          <p className="wlk-start-crumb">{start.subject}</p>
          <p className="wlk-start-title">{start.title}</p>
          {start.size && <p className="wlk-start-size t-num">{start.size}</p>}
        </Card>
      ) : (
        <p className="wlk-lead">Your home has every course, in teaching order.</p>
      )}
      <div className="wlk-actions wlk-actions-split">
        {start && (
          <Button variant="primary" size="lg" onClick={() => navigate(start.to, { replace: true })}>
            {start.action}
          </Button>
        )}
        <Button variant={start ? 'ghost' : 'primary'} size="lg" onClick={() => navigate(next, { replace: true })}>
          {next === '/hub' ? 'Go to Home' : 'Back to where you were'}
        </Button>
      </div>
    </div>
  )
}
