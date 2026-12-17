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
               and history); the email the account has, read only (changing
               it needs a server route: LANES §4).
*/
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/sc/button'
import { ConfirmDialog } from '@/components/sc/confirm-dialog'
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/sc/field'
import { Input } from '@/components/sc/input'
import { Textarea } from '@/components/sc/textarea'
import { PersonAvatar } from '@/components/sc/avatar'
import { toast } from '@/components/shell/feedback/toast'
import type { ProfileUser } from '@/components/account/types'
import type { ProfileLink, ProfileResponse } from '@/components/social/feed/types'
import { useAuth } from '@/context/AuthContext'
import { api, ApiError } from '@/lib/api'
import { Row, SavedLine, Section, useSaveState } from './kit'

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
  const name = user.display_name || user.username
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
      <Row label={<PersonAvatar name={name} src={user.avatar_url} id={user.username} size="xl" />} error={error}>
        <input ref={input} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={(e) => void upload(e.target.files?.[0])} />
        <Button variant="secondary" size="sm" loading={busy} onClick={() => input.current?.click()}>
          {user.avatar_url ? 'Change photo' : 'Upload a photo'}
        </Button>
        {user.avatar_url && (
          <Button variant="ghost" size="sm" disabled={busy} onClick={remove}>
            Remove photo
          </Button>
        )}
      </Row>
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
      <Row id="email" label="Email" description={user.email ? 'Used to reset your password.' : 'No email on this account. Password reset links can’t reach you.'}>
        <span className="st-muted">{user.email ?? 'None'}</span>
      </Row>
    </Section>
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
