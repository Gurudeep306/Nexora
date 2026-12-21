/*
  Welcome under Nexora Ink (docs/redesign/03-learn.md §B2, T6 Flow): the first
  minute after making an account. It sits in the sign-in page's own frame (the
  warm paper, the wordmark, one card), so sign-up → Welcome → the first lesson
  reads as one flow instead of a jump to a bare page (owner, 2026-12-20).

  Four steps, each a history entry (`?step=2`), saved on Continue, skippable
  (Esc or Skip), with Back:
    1 Goal     what the member is here for (`focus`, GATE members `gate_year`;
               GATE members also get the GATE paper store set, gate/shell/examStore)
    2 Pace     problems a day (`daily_goal`, the setting Home counts)
    3 Profile  name, and a picture from the Studio set or a photo
    4 Plan     their answers read back, and the first lesson to open

  The pattern follows the onboarding research (Mobbin's study of 1,460 flows:
  a progress bar from the start with named stages, a few personal questions,
  a "mirror" of the answers and a plan built from them). Personalise content,
  not looks: no theme picker, pronouns or bio here. Choice cards are Base UI
  radios (one tab stop, arrows move), and the number keys pick a card.
*/
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { Radio as RadioPrimitive } from '@base-ui/react/radio'
import { RadioGroup as RadioGroupPrimitive } from '@base-ui/react/radio-group'
import { api, ApiError } from '@/lib/api'
import { useApi } from '@/hooks/useApi'
import { useAuth } from '@/context/AuthContext'
import { useGateExam } from '@/gate/shell/examStore'
import { AVATAR_SET, avatarName, avatarSetUrl, formatAvatar, isImageUrl, resolveAvatarId, type AvatarId } from '@/lib/avatar'
import { AuthFrame, AuthTitle, FormError, PrimaryButton } from '@/components/auth/ink/AuthFrame'
import { Icon } from '@/components/icon/Icon'
import {
  ArrowRight,
  BookOpen,
  ChevronLeft,
  Code2,
  GraduationCap,
  Presentation,
  Sparkles,
  Upload,
  type LucideIcon,
} from '@/components/icon/lucide'
import {
  DEFAULT_PACE,
  FOCUS_CHOICES,
  PACE_CHOICES,
  PHOTO_MAX_BYTES,
  STEP_COUNT,
  STEP_NAMES,
  examFor,
  fitPhoto,
  gateYears,
  goalLine,
  isFocus,
  isPace,
  nameProblem,
  startFor,
  stepFrom,
  type CourseTree,
  type Focus,
  type Step,
} from './welcomeData'
import './welcome.css'
import { visibleTree } from '@/components/courses/tree'

/** Each reason's icon, in the quiet container (neutral tile, grey glyph): colour is kept for the chosen answer. */
const CHOICE_LOOK: Record<Focus, { icon: LucideIcon }> = {
  'gate-cse': { icon: GraduationCap },
  'gate-da': { icon: Sparkles },
  dsa: { icon: Code2 },
  cs: { icon: BookOpen },
  teach: { icon: Presentation },
}

/** The Studio pictures the picker offers (the only group not retired). */
const STUDIO = AVATAR_SET.filter((a) => a.group === 'studio').map((a) => a.id as AvatarId)
const FIRST_FEW = 10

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
  const [, setExam] = useGateExam()

  const settingsApi = useApi<{ settings: Record<string, string> }>(() => api.get('/api/settings'), [], { cacheKey: 'settings' })
  const saved = settingsApi.data?.settings
  const [years] = useState(() => gateYears(new Date()))
  // Already onboarded: the same flow, filled in ("Change what you're here for").
  const [focusChoice, setFocus] = useState<Focus | null>(null)
  const [yearChoice, setYear] = useState<string | null>(null)
  const [paceChoice, setPace] = useState<string | null>(null)
  const focus = focusChoice ?? (isFocus(saved?.focus) ? saved.focus : null)
  const year = yearChoice ?? (saved?.gate_year && years.includes(Number(saved.gate_year)) ? saved.gate_year : String(years[0]))
  const pace = paceChoice ?? (isPace(saved?.daily_goal) ? saved.daily_goal : DEFAULT_PACE)
  const [name, setName] = useState(() => (user?.display_name && user.display_name !== username ? String(user.display_name) : ''))
  const [photo, setPhoto] = useState<string | null>(() => (isImageUrl(user?.avatar_url as string | null) ? (user?.avatar_url as string) : null))
  const [avatar, setAvatar] = useState<AvatarId>(() => resolveAvatarId(user?.avatar as string | null, username))
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [note, setNote] = useState<string | null>(null)
  // Which way the steps slide: forward from the right, back from the left.
  const [dir, setDir] = useState<'fwd' | 'back'>('fwd')

  useEffect(() => {
    if (navigator.onLine) flushPending()
    window.addEventListener('online', flushPending)
    return () => window.removeEventListener('online', flushPending)
  }, [])

  const go = useCallback(
    (n: Step) => {
      setError(null)
      setDir(n > step ? 'fwd' : 'back')
      navigate({ search: `?step=${n}` }, { state: location.state })
    },
    [navigate, location.state, step],
  )
  const back = () => {
    setError(null)
    setDir('back')
    navigate(-1)
  }
  const skip = useCallback(() => navigate(next, { replace: true }), [navigate, next])

  // The step's title takes focus so it is announced; Esc skips.
  const h1 = useRef<HTMLDivElement>(null)
  useEffect(() => {
    h1.current?.querySelector('h1')?.focus()
  }, [step])
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !e.defaultPrevented) skip()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [skip])

  const submitGoal = async () => {
    if (!focus) return setError('Pick the one closest to you. You can change it later.')
    setBusy(true)
    try {
      const where = await saveSettings(focus.startsWith('gate-') ? { focus, gate_year: year } : { focus })
      const exam = examFor(focus)
      if (exam) setExam(exam)
      setNote(where === 'device' ? 'Saved on this device. It will reach your account when you are back online.' : null)
      go(2)
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Could not save. Try again.')
    } finally {
      setBusy(false)
    }
  }

  const submitPace = async () => {
    setBusy(true)
    try {
      const where = await saveSettings({ daily_goal: pace })
      if (where === 'device') setNote('Saved on this device. It will reach your account when you are back online.')
      go(3)
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Could not save. Try again.')
    } finally {
      setBusy(false)
    }
  }

  const submitProfile = async () => {
    const problem = nameProblem(name)
    if (problem) return setError(problem)
    setBusy(true)
    try {
      await api.put('/api/profiles/me', { ...(name.trim() ? { display_name: name.trim() } : {}), avatar: formatAvatar(avatar), avatar_url: photo ?? '' })
      await refresh()
      go(4)
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Could not save. Try again.')
    } finally {
      setBusy(false)
    }
  }

  const first = name.trim().split(/\s+/)[0] || username

  return (
    <AuthFrame wide colophon={false} skip="Skip to the questions" foot={<p>Everything here can be changed later in Settings.</p>}>
      <div className="wlk" data-step={step}>
        <header className="wlk-head">
          {step > 1 ? (
            <button type="button" className="wlk-back" onClick={back} aria-label="Back to the last step">
              <Icon icon={ChevronLeft} size={16} />
              <span>Back</span>
            </button>
          ) : (
            <span />
          )}
          {step < STEP_COUNT && (
            <a
              href={next}
              className="wlk-skip"
              onClick={(e) => {
                e.preventDefault()
                skip()
              }}
            >
              Skip for now
            </a>
          )}
        </header>
        <Progress step={step} />
        <div key={step} className="wlk-step" data-dir={dir} ref={h1}>
          {step === 1 && <StepGoal focus={focus} setFocus={(f) => (setFocus(f), setError(null))} year={year} setYear={setYear} years={years} busy={busy} error={error} onSubmit={submitGoal} />}
          {step === 2 && <StepPace focus={focus} pace={pace} setPace={setPace} busy={busy} error={error} onSubmit={submitPace} />}
          {step === 3 && (
            <StepProfile
              username={username}
              name={name}
              setName={(v) => {
                setName(v)
                setError(null)
              }}
              photo={photo}
              setPhoto={setPhoto}
              avatar={avatar}
              setAvatar={setAvatar}
              busy={busy}
              error={error}
              onSubmit={submitProfile}
            />
          )}
          {step === 4 && <StepPlan first={first} focus={focus} year={year} pace={pace} photo={photo} avatar={avatar} name={name.trim() || username} next={next} edit={go} />}
        </div>
        {note && (
          <p className="wlk-note" role="status">
            {note}
          </p>
        )}
      </div>
    </AuthFrame>
  )
}

/** The named stages; done ones are filled, the current one fills as you arrive. */
function Progress({ step }: { step: Step }) {
  return (
    <div className="wlk-progress">
      <div className="wlk-bars" role="progressbar" aria-label="Setup" aria-valuemin={1} aria-valuemax={STEP_COUNT} aria-valuenow={step} aria-valuetext={`Step ${step} of ${STEP_COUNT}: ${STEP_NAMES[step - 1]}`}>
        {STEP_NAMES.map((n, i) => (
          <span key={n} className="wlk-bar" data-state={i + 1 < step ? 'done' : i + 1 === step ? 'now' : undefined} />
        ))}
      </div>
      <ol className="wlk-stages" aria-hidden="true">
        {STEP_NAMES.map((n, i) => (
          <li key={n} data-state={i + 1 < step ? 'done' : i + 1 === step ? 'now' : undefined}>
            {n}
          </li>
        ))}
      </ol>
    </div>
  )
}

function Heading({ title, lead }: { title: ReactNode; lead?: ReactNode }) {
  return (
    <div className="wlk-heading">
      <AuthTitle>{title}</AuthTitle>
      {lead && <p className="ai-lead">{lead}</p>}
    </div>
  )
}

/**
 * One choice: an icon in a quiet tile, the title and a line, and a radio at the end. After
 * coss ui's (formerly Origin UI, MIT) radio cards comp-160 and comp-166: a neutral surface whose
 * chosen state is an ink ring and a filled radio, never a colour per answer. `row` items join into
 * one stacked list (comp-166); `tile` items stand alone in a grid (comp-163). A Base UI radio.
 */
function ChoiceCard({ value, icon, figure, title, hint, kind = 'row' }: { value: string; icon?: LucideIcon; figure?: string; title: string; hint: string; kind?: 'row' | 'tile' }) {
  return (
    <RadioPrimitive.Root value={value} className="wlk-card" data-kind={kind}>
      {figure ? (
        <span className="wlk-card-figure" aria-hidden="true">
          {figure}
        </span>
      ) : icon ? (
        <span className="wlk-card-icon" aria-hidden="true">
          <Icon icon={icon} size={20} />
        </span>
      ) : null}
      <span className="wlk-card-text">
        <span className="wlk-card-title">{title}</span>
        <span className="wlk-card-hint">{hint}</span>
      </span>
      <span className="wlk-radio" aria-hidden="true">
        <RadioPrimitive.Indicator className="wlk-radio-dot" />
      </span>
    </RadioPrimitive.Root>
  )
}

/** A form step: Enter on a card continues; the number keys pick a card (1–9), unless typing in a field. */
function StepForm({ onSubmit, pick, children }: { onSubmit: () => void; pick?: (i: number) => void; children: ReactNode }) {
  return (
    <form
      className="wlk-form"
      noValidate
      onSubmit={(e) => {
        e.preventDefault()
        onSubmit()
      }}
      onKeyDown={(e) => {
        const t = e.target as HTMLElement
        if (e.key === 'Enter' && t.getAttribute('role') === 'radio') {
          e.preventDefault()
          e.currentTarget.requestSubmit()
          return
        }
        if (pick && /^[1-9]$/.test(e.key) && !e.metaKey && !e.ctrlKey && !e.altKey && t.tagName !== 'INPUT' && t.tagName !== 'SELECT') {
          e.preventDefault()
          pick(Number(e.key) - 1)
        }
      }}
    >
      {children}
    </form>
  )
}

function StepGoal(p: { focus: Focus | null; setFocus: (f: Focus) => void; year: string; setYear: (y: string) => void; years: number[]; busy: boolean; error: string | null; onSubmit: () => void }) {
  const gate = p.focus === 'gate-cse' || p.focus === 'gate-da'
  const group = useRef<HTMLDivElement>(null)
  return (
    <StepForm
      onSubmit={p.onSubmit}
      pick={(i) => {
        const c = FOCUS_CHOICES[i]
        if (!c) return
        p.setFocus(c.id)
        group.current?.querySelectorAll<HTMLElement>('[role=radio]')[i]?.focus()
      }}
    >
      <Heading title="What brings you here" lead="We'll shape your home and your first lesson around it." />
      <RadioGroupPrimitive ref={group} className="wlk-list" aria-label="What brings you here" value={p.focus ?? ''} onValueChange={(v) => isFocus(v) && p.setFocus(v)}>
        {FOCUS_CHOICES.map((c) => (
          <ChoiceCard key={c.id} value={c.id} icon={CHOICE_LOOK[c.id].icon} title={c.title} hint={c.hint} />
        ))}
      </RadioGroupPrimitive>
      {gate && (
        <div className="wlk-year">
          <span className="wlk-year-label" id="wlk-year-label">
            Which GATE are you writing?
          </span>
          <RadioGroupPrimitive className="wlk-pills" aria-labelledby="wlk-year-label" value={p.year} onValueChange={(v) => p.setYear(String(v))}>
            {p.years.map((y) => (
              <RadioPrimitive.Root key={y} value={String(y)} className="wlk-pill">
                GATE {y}
              </RadioPrimitive.Root>
            ))}
          </RadioGroupPrimitive>
        </div>
      )}
      {p.error && <FormError>{p.error}</FormError>}
      <PrimaryButton busy={p.busy} disabled={p.busy}>
        Continue <Icon icon={ArrowRight} size={16} />
      </PrimaryButton>
    </StepForm>
  )
}

function StepPace(p: { focus: Focus | null; pace: string; setPace: (v: string) => void; busy: boolean; error: string | null; onSubmit: () => void }) {
  const group = useRef<HTMLDivElement>(null)
  const lead = p.focus?.startsWith('gate-') ? 'A small daily habit beats a rush before GATE. Home keeps count.' : 'A small daily habit beats a weekend rush. Home keeps count.'
  return (
    <StepForm
      onSubmit={p.onSubmit}
      pick={(i) => {
        const c = PACE_CHOICES[i]
        if (!c) return
        p.setPace(c.value)
        group.current?.querySelectorAll<HTMLElement>('[role=radio]')[i]?.focus()
      }}
    >
      <Heading title="Pick a daily goal" lead={lead} />
      <RadioGroupPrimitive ref={group} className="wlk-tiles" aria-label="Daily goal" value={p.pace} onValueChange={(v) => p.setPace(String(v))}>
        {PACE_CHOICES.map((c) => (
          <ChoiceCard key={c.value} kind="tile" value={c.value} figure={c.value} title={c.title} hint={c.value === '1' ? 'problem a day' : 'problems a day'} />
        ))}
      </RadioGroupPrimitive>
      {p.error && <FormError>{p.error}</FormError>}
      <PrimaryButton busy={p.busy} disabled={p.busy}>
        Continue <Icon icon={ArrowRight} size={16} />
      </PrimaryButton>
    </StepForm>
  )
}

function StepProfile(p: {
  username: string
  name: string
  setName: (v: string) => void
  photo: string | null
  setPhoto: (v: string | null) => void
  avatar: AvatarId
  setAvatar: (v: AvatarId) => void
  busy: boolean
  error: string | null
  onSubmit: () => void
}) {
  const input = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)
  const [photoError, setPhotoError] = useState<string | null>(null)
  const [lastFile, setLastFile] = useState<File | null>(null)
  const [all, setAll] = useState(false)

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

  // The chosen picture always shows in the first row, so "fewer" never hides the choice.
  const few = STUDIO.slice(0, FIRST_FEW)
  const shown = all ? STUDIO : few.includes(p.avatar) ? few : [p.avatar, ...few.slice(0, FIRST_FEW - 1)]
  const problem = nameProblem(p.name)
  const display = p.name.trim() || p.username
  return (
    <StepForm onSubmit={p.onSubmit}>
      <Heading title="Make it yours" lead="How you'll show up in rooms, on leaderboards and in Community." />
      <div className="wlk-me">
        <span className="wlk-me-pic">
          <img src={p.photo ?? avatarSetUrl(p.avatar)} alt="" />
        </span>
        <span className="wlk-me-text">
          <span className="wlk-me-name">{display}</span>
          <span className="wlk-me-user">@{p.username}</span>
        </span>
      </div>
      <div className="ai-field">
        <div className="ai-label-row">
          <label htmlFor="wlk-name" className="ai-label">
            Display name
          </label>
          <span className="ai-aside">Optional</span>
        </div>
        <div className="ai-line" data-invalid={problem ? true : undefined}>
          <input
            id="wlk-name"
            className="ai-input"
            value={p.name}
            placeholder={p.username}
            autoComplete="name"
            maxLength={60}
            aria-invalid={!!problem || undefined}
            aria-describedby={problem ? 'wlk-name-err' : undefined}
            onChange={(e) => p.setName(e.target.value)}
          />
        </div>
        {problem && <FormError id="wlk-name-err">{problem}</FormError>}
      </div>
      <fieldset className="wlk-pics">
        <legend className="ai-label">Picture</legend>
        <RadioGroupPrimitive
          className="wlk-pic-grid"
          aria-label="Choose a picture"
          value={p.photo ? '' : p.avatar}
          onValueChange={(v) => {
            p.setAvatar(v as AvatarId)
            p.setPhoto(null)
          }}
        >
          {shown.map((id) => (
            <RadioPrimitive.Root key={id} value={id} className="wlk-pic" aria-label={avatarName(id)} title={avatarName(id)}>
              <img src={avatarSetUrl(id)} alt="" loading="lazy" decoding="async" draggable={false} />
            </RadioPrimitive.Root>
          ))}
        </RadioGroupPrimitive>
        <div className="wlk-pic-actions">
          <button type="button" className="ai-link" onClick={() => setAll((v) => !v)} aria-expanded={all}>
            {all ? 'Show fewer' : `See all ${STUDIO.length}`}
          </button>
          <span aria-hidden="true">·</span>
          <button type="button" className="ai-link wlk-upload" onClick={() => input.current?.click()} disabled={uploading}>
            <Icon icon={Upload} size={16} />
            {uploading ? 'Uploading…' : p.photo ? 'Use another photo' : 'Upload a photo'}
          </button>
          {p.photo && (
            <>
              <span aria-hidden="true">·</span>
              <button type="button" className="ai-link" onClick={() => p.setPhoto(null)}>
                Remove photo
              </button>
            </>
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
      </fieldset>
      {photoError && (
        <FormError>
          {photoError}{' '}
          {lastFile && photoError.startsWith("Couldn't") && (
            <button type="button" className="ai-link" onClick={() => void upload(lastFile)}>
              Retry
            </button>
          )}
        </FormError>
      )}
      {p.error && !problem && <FormError>{p.error}</FormError>}
      <PrimaryButton busy={p.busy} disabled={p.busy || uploading}>
        Continue <Icon icon={ArrowRight} size={16} />
      </PrimaryButton>
    </StepForm>
  )
}

/** The plan: the answers read back (each with Change), and the first lesson. */
function StepPlan({ first, focus, year, pace, photo, avatar, name, next, edit }: { first: string; focus: Focus | null; year: string; pace: string; photo: string | null; avatar: AvatarId; name: string; next: string; edit: (s: Step) => void }) {
  const navigate = useNavigate()
  const tree = useApi<CourseTree>(() => api.get<CourseTree>('/api/courses/tree').then((t) => visibleTree(t as never) as unknown as CourseTree), [], { cacheKey: 'courses:tree' })
  const start = startFor(focus, tree.data)
  const goal = goalLine(focus, year)
  const paceLine = PACE_CHOICES.find((c) => c.value === pace)
  return (
    <div className="wlk-form">
      <span className="wlk-done" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="28" height="28">
          <path d="M5 12.5l4.5 4.5L19 7.5" pathLength={1} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      <Heading title={`You're all set, ${first}`} lead="Here's your plan. Change anything with one tap." />
      <dl className="wlk-summary">
        <SummaryRow label="Goal" value={goal ?? 'Exploring everything'} onChange={() => edit(1)} />
        <SummaryRow label="Daily goal" value={paceLine ? `${paceLine.title} · ${paceLine.hint}` : `${pace} a day`} onChange={() => edit(2)} />
        <SummaryRow
          label="Profile"
          value={
            <span className="wlk-sum-me">
              <img src={photo ?? avatarSetUrl(avatar)} alt="" />
              {name}
            </span>
          }
          onChange={() => edit(3)}
        />
      </dl>
      {tree.loading && !tree.data ? (
        <div className="wlk-start wlk-start-sk" aria-busy="true" aria-label="Finding your first lesson" />
      ) : start ? (
        <div className="wlk-start">
          <span className="wlk-start-text">
            <span className="wlk-start-crumb">Start here · {start.subject}</span>
            <span className="wlk-start-title">{start.title}</span>
            {start.size && <span className="wlk-start-size">{start.size}</span>}
          </span>
          <span className="wlk-start-go" aria-hidden="true">
            <Icon icon={BookOpen} size={20} />
          </span>
        </div>
      ) : null}
      <PrimaryButton type="button" onClick={() => navigate(start ? start.to : next, { replace: true })}>
        {start ? start.action : next === '/hub' ? 'Go to Home' : 'Back to where you were'} <Icon icon={ArrowRight} size={16} />
      </PrimaryButton>
      {start && (
        <div className="ai-links">
          <button type="button" className="ai-link" onClick={() => navigate(next, { replace: true })}>
            {next === '/hub' ? 'Go to Home instead' : 'Back to where you were'}
          </button>
        </div>
      )}
    </div>
  )
}

function SummaryRow({ label, value, onChange }: { label: string; value: ReactNode; onChange: () => void }) {
  return (
    <div className="wlk-sum-row">
      <dt>{label}</dt>
      <dd>{value}</dd>
      <dd className="wlk-sum-edit">
        <button type="button" className="ai-link" onClick={onChange} aria-label={`Change ${label.toLowerCase()}`}>
          Change
        </button>
      </dd>
    </div>
  )
}
