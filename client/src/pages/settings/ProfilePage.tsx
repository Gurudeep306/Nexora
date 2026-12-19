/*
  Settings → Profile under Nexora Ink (docs/redesign/06 E1, E2), built from the
  settings kit and components/sc. Three sections:
    Picture    a photo or the monogram (D22: never the cartoon set); upload
               (resized on this device to 512px WebP, at most 2 MB) and
               remove (with Undo). Saves at once.
    About you  display name, bio with a counter, up to four links. Explicit
               "Save profile". Same API as Edit profile (PUT /api/profiles/me).
    Account    username with a live check and a confirm before renaming
               (PUT /api/user/profile, which already moves friends, messages
               and history); the email, with Change email… (the current
               password, then a link to the new address when email is set up:
               POST /api/user/email, src/email-change.js); and "Show points
               and level" (the member setting showPoints).
*/
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Button } from '@/components/sc/button'
import { ConfirmDialog } from '@/components/sc/confirm-dialog'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogTitle } from '@/components/sc/dialog'
import { SwitchField } from '@/components/sc/switch'
import { TextField } from '@/components/sc/text-field'
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/sc/field'
import { Input } from '@/components/sc/input'
import { Textarea } from '@/components/sc/textarea'
import { PersonAvatar } from '@/components/sc/avatar'
import { AvatarPicker } from '@/components/account/AvatarPicker'
import { formatAvatar, isAvatarId, personPicture } from '@/lib/avatar'
import { toast } from '@/components/shell/feedback/toast'
import type { ProfileUser } from '@/components/account/types'
import type { ProfileLink, ProfileResponse } from '@/components/social/feed/types'
import { useAuth } from '@/context/AuthContext'
import { api, ApiError } from '@/lib/api'
import { Row, SavedLine, Section, useSaveState, useSettings } from './kit'

const NAME_MAX = 40
const BIO_MAX = 280
const LINKS_MAX = 4
const PHOTO_PX = 512
const PHOTO_BYTES = 2 * 1024 * 1024
const USERNAME_RE = /^[a-zA-Z0-9_]{2,20}$/

const errText = (e: unknown, fallback: string) => (e instanceof ApiError || e instanceof Error ? e.message || fallback : fallback)

/** The photo, cropped to its centre square and resized to 512px WebP on this device. */
async function squarePhoto(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file).catch(() => {
    throw new Error('This file can’t be read as a photo. Try another one.')
  })
  const side = Math.min(bitmap.width, bitmap.height)
  const out = Math.min(PHOTO_PX, side)
  const canvas = document.createElement('canvas')
  canvas.width = out
  canvas.height = out
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('This browser can’t prepare the photo.')
  ctx.drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side, 0, 0, out, out)
  bitmap.close()
  const webp = canvas.toDataURL('image/webp', 0.9)
  // Old Safari writes PNG when it can't write WebP; both are accepted.
  return webp.startsWith('data:image/webp') ? webp : canvas.toDataURL('image/jpeg', 0.9)
}

function PictureSection({ user }: { user: ProfileUser }) {
  const { refresh } = useAuth()
  const input = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [choosing, setChoosing] = useState(false)
  const name = user.display_name || user.username
  const setId = (() => {
    const m = /^set:([a-z]+)$/.exec(user.avatar ?? '')
    return m && isAvatarId(m[1]) ? m[1] : null
  })()
  const setPhoto = async (url: string) => {
    await api.put('/api/profiles/me', { avatar_url: url })
    await refresh().catch(() => {})
  }
  const upload = async (file: File | undefined) => {
    if (!file) return
    setError(null)
    if (!/^image\/(png|jpe?g|webp)$/.test(file.type)) return setError('Pick a JPEG, PNG or WebP photo.')
    setBusy(true)
    try {
      const image = await squarePhoto(file)
      if (image.length * 0.75 > PHOTO_BYTES) return setError('This photo is too large. Pick one under 2 MB.')
      const r = await api.post<{ ok: boolean; avatar_url?: string }>('/api/user/avatar', { username: user.username, image, stage: true })
      if (!r.avatar_url) throw new Error('The photo didn’t upload. Try again.')
      await setPhoto(r.avatar_url)
    } catch (e) {
      setError(errText(e, 'The photo didn’t upload. Try again.'))
    } finally {
      setBusy(false)
      if (input.current) input.current.value = ''
    }
  }
  const remove = () => {
    const before = user.avatar_url
    if (!before) return
    setError(null)
    void setPhoto('').then(
      () =>
        toast.undo('Photo removed', {
          undo: () => setPhoto(before).catch(() => setError('Couldn’t put the photo back. Upload it again.')),
        }),
      (e) => setError(errText(e, 'Couldn’t remove the photo. Try again.')),
    )
  }
  return (
    <Section id="picture" title="Picture" line="Shown beside your name across the site.">
      {/* The picture people see: the uploaded photo, else the one chosen from the set (personPicture). */}
      <Row label={<PersonAvatar name={name} src={personPicture(user)} id={user.username} size="xl" />} error={error}>
        <input ref={input} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={(e) => void upload(e.target.files?.[0])} />
        <Button variant="secondary" size="sm" loading={busy} onClick={() => input.current?.click()}>
          {user.avatar_url ? 'Change photo' : 'Upload a photo'}
        </Button>
        <Button variant="ghost" size="sm" disabled={busy} aria-expanded={choosing} onClick={() => setChoosing((v) => !v)}>
          {choosing ? 'Close the pictures' : 'Choose a picture'}
        </Button>
        {user.avatar_url && (
          <Button variant="ghost" size="sm" disabled={busy} onClick={remove}>
            Remove photo
          </Button>
        )}
      </Row>
      {choosing && (
        <AvatarPicker
          className="st-avatar-picker"
          value={setId}
          onChange={(id) => {
            const before = { avatar: user.avatar ?? '', avatar_url: user.avatar_url ?? '' }
            setError(null)
            // A set picture replaces an uploaded photo; Undo puts both back.
            void api
              .put('/api/profiles/me', { avatar: formatAvatar(id), avatar_url: '' })
              .then(() => refresh().catch(() => {}))
              .then(
                () => toast.undo('Picture changed', { undo: () => api.put('/api/profiles/me', before).then(() => refresh().catch(() => {})).catch(() => setError('Couldn’t put the old picture back.')) }),
                (e) => setError(errText(e, 'Couldn’t change the picture. Try again.')),
              )
          }}
        />
      )}
    </Section>
  )
}

function AboutSection({ user }: { user: ProfileUser }) {
  const { refresh } = useAuth()
  const [name, setName] = useState(user.display_name ?? '')
  const [bio, setBio] = useState(user.bio ?? '')
  const [links, setLinks] = useState<ProfileLink[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const saved = useSaveState()
  useEffect(() => {
    let live = true
    api
      .get<ProfileResponse>(`/api/profiles/${encodeURIComponent(user.username)}`)
      .then((r) => live && setLinks(r.profile.links ?? []))
      .catch(() => live && setLinks([]))
    return () => {
      live = false
    }
  }, [user.username])
  const setLink = (i: number, patch: Partial<ProfileLink>) => setLinks((l) => (l ?? []).map((x, j) => (j === i ? { ...x, ...patch } : x)))
  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    void saved.run(async () => {
      try {
        await api.put('/api/profiles/me', {
          display_name: name.trim(),
          bio: bio.trim(),
          ...(links ? { links: links.filter((l) => l.url.trim()).map((l) => ({ label: l.label.trim(), url: l.url.trim() })) } : {}),
        })
        await refresh().catch(() => {})
        return true
      } catch (err) {
        setError(errText(err, 'Couldn’t save your profile. Try again.'))
        return false
      }
    })
  }
  return (
    <Section
      id="about"
      title="About you"
      line="Your name, a short bio and your links, as others see them."
      action={
        <Link className="st-btn-link" to={`/u/${encodeURIComponent(user.username)}`}>
          See your public profile
        </Link>
      }
    >
      <form className="st-form-ink" onSubmit={onSubmit} noValidate>
        <Field>
          <FieldLabel htmlFor="st-name">Display name</FieldLabel>
          <Input id="st-name" value={name} maxLength={NAME_MAX} placeholder={user.username} autoComplete="nickname" onChange={(e) => setName(e.target.value)} />
          <FieldDescription>Shown on your profile and on leaderboards.</FieldDescription>
        </Field>
        <Field>
          <FieldLabel htmlFor="st-bio">Bio</FieldLabel>
          <Textarea id="st-bio" value={bio} rows={3} maxLength={BIO_MAX} aria-describedby="st-bio-count" onChange={(e) => setBio(e.target.value.slice(0, BIO_MAX))} />
          <FieldDescription id="st-bio-count" className="tnum">
            {bio.length} of {BIO_MAX}
          </FieldDescription>
        </Field>
        <fieldset className="st-links">
          <legend className="st-row-label">Links</legend>
          {links === null ? (
            <span className="st-skel" />
          ) : (
            <>
              {links.map((l, i) => (
                <div key={i} className="st-link-row">
                  <Input aria-label={`Link ${i + 1} label`} value={l.label} maxLength={24} placeholder="GitHub" onChange={(e) => setLink(i, { label: e.target.value })} />
                  <Input aria-label={`Link ${i + 1} address`} value={l.url} maxLength={200} placeholder="https://…" inputMode="url" onChange={(e) => setLink(i, { url: e.target.value })} />
                  <Button variant="ghost" size="sm" onClick={() => setLinks(links.filter((_, j) => j !== i))}>
                    Remove
                  </Button>
                </div>
              ))}
              {links.length < LINKS_MAX && (
                <Button variant="ghost" size="sm" className="st-link-add" onClick={() => setLinks([...links, { label: '', url: '' }])}>
                  Add a link
                </Button>
              )}
            </>
          )}
        </fieldset>
        {error && <FieldError>{error}</FieldError>}
        <div className="st-form-foot">
          <SavedLine state={saved.state} />
          <Button type="submit" variant="primary" size="sm" loading={saved.state === 'saving'}>
            Save profile
          </Button>
        </div>
      </form>
    </Section>
  )
}

function AccountSection({ user }: { user: ProfileUser }) {
  const { refresh } = useAuth()
  const [next, setNext] = useState(user.username)
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState<string | null>(null)
  const [open, setOpen] = useState(false)
  const changed = next.trim() !== user.username
  const check = async (): Promise<boolean> => {
    const n = next.trim()
    if (!USERNAME_RE.test(n)) {
      setError('Use 2–20 letters, numbers or underscores.')
      return false
    }
    try {
      const r = await api.get<{ available: boolean }>('/api/user/check-username', { query: { username: n } })
      if (!r.available) {
        setError('That username is taken.')
        return false
      }
    } catch (e) {
      setError(errText(e, 'Couldn’t check that username. Try again.'))
      return false
    }
    setError(null)
    return true
  }
  const rename = async () => {
    const n = next.trim()
    try {
      await api.put('/api/user/profile', { currentUsername: user.username, newUsername: n })
      await refresh().catch(() => {})
      setDone(`Saved. Your profile is now at /u/${n}.`)
    } catch (e) {
      setError(errText(e, 'Couldn’t change your username. Try again.'))
    }
  }
  return (
    <Section id="account" title="Account" line="How you sign in and how people find you.">
      <form
        className="st-form-ink"
        noValidate
        onSubmit={(e) => {
          e.preventDefault()
          setDone(null)
          if (changed) void check().then((ok) => ok && setOpen(true))
        }}
      >
        <Field data-invalid={error ? true : undefined}>
          <FieldLabel htmlFor="st-username">Username</FieldLabel>
          <Input
            id="st-username"
            value={next}
            autoComplete="username"
            spellCheck={false}
            aria-invalid={error ? true : undefined}
            onChange={(e) => {
              setNext(e.target.value.trim())
              setError(null)
              setDone(null)
            }}
            onBlur={() => changed && void check()}
          />
          {error ? <FieldError>{error}</FieldError> : <FieldDescription>{done ?? 'Changing it breaks old links to your profile.'}</FieldDescription>}
        </Field>
        <div className="st-form-foot">
          <Button type="submit" variant="secondary" size="sm" disabled={!changed}>
            Change username
          </Button>
        </div>
        <ConfirmDialog
          open={open}
          onOpenChange={setOpen}
          title={`Change your username to ${next.trim()}?`}
          description={`Your profile moves to /u/${next.trim()}. Friends, messages and your history move with you; links to /u/${user.username} stop working.`}
          actionLabel="Change username"
          tone="primary"
          onConfirm={rename}
        />
      </form>
      <EmailRow user={user} />
      <PointsRow />
    </Section>
  )
}

type EmailState = { email: string | null; hasPassword: boolean; pending: { email: string; expiresAt: number } | null; emailOn: boolean }
const EMAIL_BACK: Record<string, [ok: boolean, text: string]> = {
  changed: [true, 'Your email is changed.'],
  expired: [false, 'That link has expired or was already used. Ask for a new one.'],
  taken: [false, 'Another account started using that email, so yours stayed the same.'],
}

/** The email, with Change email… (06 E2). */
function EmailRow({ user }: { user: ProfileUser }) {
  const { refresh } = useAuth()
  const [params, setParams] = useSearchParams()
  const [info, setInfo] = useState<EmailState | null>(null)
  const [open, setOpen] = useState(false)
  const load = () =>
    api
      .get<{ ok: true } & EmailState>('/api/user/email')
      .then((r) => setInfo({ email: r.email, hasPassword: r.hasPassword, pending: r.pending, emailOn: r.emailOn }))
      .catch(() => setInfo({ email: user.email ?? null, hasPassword: true, pending: null, emailOn: false }))
  useEffect(() => {
    void load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  // Back from the link in the email: say how it went once, then clean the address.
  useEffect(() => {
    const back = params.get('email')
    if (!back || !EMAIL_BACK[back]) return
    const [ok, text] = EMAIL_BACK[back]
    toast.event(text)
    if (ok) void refresh()
    const next = new URLSearchParams(params)
    next.delete('email')
    setParams(next, { replace: true })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const email = info?.email ?? user.email ?? null
  const cancel = async () => {
    try {
      await api.delete('/api/user/email/pending')
      toast.event('Change cancelled')
      void load()
    } catch (e) {
      toast.event('Couldn’t cancel it', { description: errText(e, 'Try again.') })
    }
  }
  return (
    <Row
      id="email"
      label="Email"
      description={
        info?.pending ? (
          <>
            Waiting for you to open the link sent to {info.pending.email}.{' '}
            <button type="button" className="st-link" onClick={() => void cancel()}>
              Cancel
            </button>
          </>
        ) : email ? (
          'Used to reset your password.'
        ) : (
          'No email on this account. Password reset links can’t reach you.'
        )
      }
    >
      <span className="st-email">
        <span className="st-muted">{email ?? 'None'}</span>
        <Button variant="secondary" size="sm" onClick={() => setOpen(true)}>
          {email ? 'Change email…' : 'Add email…'}
        </Button>
      </span>
      {open && (
        <EmailDialog
          hasPassword={info?.hasPassword !== false}
          emailOn={!!info?.emailOn}
          onClose={() => setOpen(false)}
          onDone={(r) => {
            setOpen(false)
            if (r.pending) toast.event('Check your new email', { description: `We sent a link to ${r.pending.email}. It works for 24 hours.` })
            else {
              toast.event('Email changed')
              void refresh()
            }
            void load()
          }}
        />
      )}
    </Row>
  )
}

function EmailDialog({ hasPassword, emailOn, onClose, onDone }: { hasPassword: boolean; emailOn: boolean; onClose: () => void; onDone: (r: { pending: EmailState['pending'] }) => void }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      const r = await api.post<{ ok: true; email?: string; pending: EmailState['pending'] }>('/api/user/email', { email, ...(hasPassword ? { currentPassword: password } : {}) })
      onDone({ pending: r.pending })
    } catch (err) {
      setError(errText(err, 'Couldn’t change it. Try again.'))
    } finally {
      setBusy(false)
    }
  }
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent size="sm">
        <form onSubmit={submit} className="st-dialog-form">
          <DialogTitle>Change email</DialogTitle>
          <DialogDescription>
            {emailOn ? 'We send a link to the new address; your email changes when you open it, and the old address is told.' : 'Your email changes at once.'}
          </DialogDescription>
          <TextField label="New email" type="email" autoComplete="email" value={email} onValueChange={setEmail} trimPaste required />
          {hasPassword && <TextField label="Current password" type="password" autoComplete="current-password" value={password} onValueChange={setPassword} required />}
          {error && (
            <p className="st-error" role="alert">
              {error}
            </p>
          )}
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" loading={busy} disabled={!email.trim() || (hasPassword && !password)}>
              {emailOn ? 'Send link' : 'Change email'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

/** "Show points and level" (04 §4.0): the quiet points line on your own Profile. */
function PointsRow() {
  const { settings, save } = useSettings()
  const state = useSaveState()
  if (!settings) return null
  return (
    <div id="points" className="st-row st-row-block">
      <SwitchField
        label="Show points and level"
        description="The one line with your points and level on your own Profile. Only you see it."
        checked={settings.showPoints !== '0'}
        onCheckedChange={(v) => void state.run(() => save({ showPoints: v ? '1' : '0' }))}
      />
      <SavedLine state={state.state} />
    </div>
  )
}

export function ProfilePage({ user }: { user: ProfileUser }) {
  return (
    <>
      <PictureSection user={user} />
      <AboutSection user={user} />
      <AccountSection user={user} />
    </>
  )
}
