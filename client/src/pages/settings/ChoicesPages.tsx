/*
  Notifications (docs/redesign/06 E4) and Privacy (E5). Every row here is
  honoured by the server: notify_<type>_push and quiet hours in
  src/notify-prefs.js, show_online / show_on_boards / hand_default in
  src/member-privacy.js, who can message you in /api/chat/settings and the
  private profile in /api/profile/privacy. Everything saves at once.
*/
import { useEffect, useState } from 'react'
import { SwitchField } from '@/components/sc/switch'
import { Segmented } from '@/components/sc/segmented'
import { api } from '@/lib/api'
import { useAuth } from '@/context/AuthContext'
import { disablePush, enablePush, pushState, type PushState } from '@/lib/push'
import { Note, Row, RowsSkeleton, SavedLine, Section, useSaveState, useSettings } from './kit'
import { Dropdown } from '@/components/sc/dropdown'

const TYPES: { id: string; label: string; on: boolean }[] = [
  { id: 'message', label: 'Messages', on: true },
  { id: 'mention', label: 'Mentions and replies', on: false },
  { id: 'call', label: 'Calls', on: true },
  { id: 'lecture', label: 'Live lectures you follow', on: false },
  { id: 'gate_daily', label: 'GATE daily question', on: false },
  { id: 'review', label: 'Review due', on: false },
  { id: 'job_alert', label: 'Job alerts and last dates', on: true },
  { id: 'announcement', label: 'Announcements', on: false },
  { id: 'friend_request', label: 'Friend requests', on: false },
]

const isIos = () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
const standalone = () => window.matchMedia?.('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true
const TIMES = Array.from({ length: 48 }, (_, i) => `${String(Math.floor(i / 2)).padStart(2, '0')}:${i % 2 ? '30' : '00'}`)

function PushRow() {
  const [state, setState] = useState<PushState | null>(null)
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    void pushState().then(setState)
  }, [])
  const toggle = async (on: boolean) => {
    setBusy(true)
    try {
      setState(on ? await enablePush() : await disablePush())
    } finally {
      setBusy(false)
    }
  }
  return (
    <div id="push" className="st-row st-row-block">
      {state === null ? (
        <span className="st-skel" />
      ) : (
        <SwitchField
          label="Push to this device"
          description="Alerts reach this device even when the site is closed. Your browser asks once."
          checked={state === 'on'}
          disabled={busy || state === 'unsupported' || state === 'denied'}
          onCheckedChange={(v) => void toggle(v)}
        />
      )}
      {state === 'denied' && <Note>Your browser blocks notifications from NexoraGuru. Allow them in the site settings (the icon left of the address), then turn this on.</Note>}
      {state === 'unsupported' && (isIos() && !standalone() ? <Note>On iPhone and iPad, add NexoraGuru to your Home Screen to get alerts (Share → Add to Home Screen).</Note> : <Note>This browser can’t receive push alerts.</Note>)}
    </div>
  )
}

export function NotificationsPage() {
  const { settings, save } = useSettings()
  const what = useSaveState()
  const quiet = useSaveState()
  if (!settings) return <RowsSkeleton rows={4} />
  const pushOn = (t: (typeof TYPES)[number]) => {
    const v = settings[`notify_${t.id}_push`]
    return v === undefined ? t.on : v === '1' || v === 'true'
  }
  const quietOn = settings.quiet_on === '1'
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone
  const saveQuiet = (patch: Record<string, string>) => void quiet.run(() => save({ quiet_tz: tz, ...patch }))
  return (
    <>
      <Section title="Where" line="Alerts on the site are always on.">
        <Row label="On this site" description="The bell in the top bar.">
          <span className="st-muted">Always on</span>
        </Row>
        <PushRow />
      </Section>
      <Section id="what" title="What reaches you" line="Which alerts are pushed to your devices.">
        {TYPES.map((t) => (
          <div key={t.id} className="st-row st-row-block">
            <SwitchField label={t.label} checked={pushOn(t)} onCheckedChange={(v) => void what.run(() => save({ [`notify_${t.id}_push`]: v ? '1' : '0' }))} />
          </div>
        ))}
        <SavedLine state={what.state} />
      </Section>
      <Section id="quiet" title="Quiet hours" line="Nothing is pushed during these hours. Calls from friends still ring.">
        <div className="st-row st-row-block">
          <SwitchField label="Quiet hours" checked={quietOn} onCheckedChange={(v) => saveQuiet({ quiet_on: v ? '1' : '0' })} />
        </div>
        {quietOn && (
          <Row label="From and to" description={`In your time zone (${tz}).`}>
            <Dropdown aria-label="Quiet from" value={settings.quiet_from || '22:00'} onChange={(e) => saveQuiet({ quiet_from: e.target.value })}>
              {TIMES.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </Dropdown>
            <span className="st-muted">to</span>
            <Dropdown aria-label="Quiet to" value={settings.quiet_to || '07:00'} onChange={(e) => saveQuiet({ quiet_to: e.target.value })}>
              {TIMES.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </Dropdown>
          </Row>
        )}
        <SavedLine state={quiet.state} />
      </Section>
    </>
  )
}

type Who = 'everyone' | 'following' | 'nobody'

export function PrivacyPage() {
  const { settings, save } = useSettings()
  const { user } = useAuth()
  const state = useSaveState()
  const [who, setWho] = useState<Who | null>(null)
  const [priv, setPriv] = useState<boolean | null>(null)
  useEffect(() => {
    api
      .get<{ settings: { who: Who } }>('/api/chat/settings')
      .then((r) => setWho(r.settings.who))
      .catch(() => setWho('everyone'))
    if (!user) return
    api
      .get<{ profile?: { private?: boolean } }>(`/api/profile/${encodeURIComponent(user.username)}/summary`)
      .then((r) => setPriv(!!r.profile?.private))
      .catch(() => setPriv(false))
  }, [user])
  if (!settings) return <RowsSkeleton rows={4} />
  const flag = (k: string) => settings[k] !== '0'
  return (
    <>
      <Section title="Your profile" line="Who can see your profile and activity.">
        <div id="profile-visibility" className="st-row st-row-block">
          {priv === null ? (
            <span className="st-skel" />
          ) : (
            <SwitchField
              label="Private profile"
              description="Only you and staff see your profile, solves and activity."
              checked={priv}
              onCheckedChange={(v) =>
                void state.run(async () => {
                  setPriv(v)
                  try {
                    await api.put('/api/profile/privacy', { private: v })
                    return true
                  } catch {
                    setPriv(!v)
                    return false
                  }
                })
              }
            />
          )}
        </div>
        <div id="online" className="st-row st-row-block">
          <SwitchField label="Show when I’m online" description="Off: you appear offline to everyone." checked={flag('show_online')} onCheckedChange={(v) => void state.run(() => save({ show_online: v ? '1' : '0' }))} />
        </div>
        <div id="boards" className="st-row st-row-block">
          <SwitchField label="Show me on leaderboards" checked={flag('show_on_boards')} onCheckedChange={(v) => void state.run(() => save({ show_on_boards: v ? '1' : '0' }))} />
        </div>
      </Section>
      <Section title="Messages" line="Who can start a chat with you.">
        <Row id="messages-from" label="Who can message you">
          {who === null ? (
            <span className="st-skel" />
          ) : (
            <Segmented<Who>
              label="Who can message you"
              value={who}
              options={[
                { value: 'everyone', label: 'Everyone' },
                { value: 'following', label: 'People I follow' },
                { value: 'nobody', label: 'Nobody' },
              ]}
              onValueChange={(v) =>
                void state.run(async () => {
                  const before = who
                  setWho(v)
                  try {
                    await api.put('/api/chat/settings', { who: v })
                    return true
                  } catch {
                    setWho(before)
                    return false
                  }
                })
              }
            />
          )}
        </Row>
      </Section>
      <Section title="Handwritten solutions" line="What happens to a solution you add by hand.">
        <Row id="hand" label="New handwritten solutions are" description="You can change each one later.">
          <Segmented<'private' | 'public'>
            label="New handwritten solutions are"
            value={settings.hand_default === 'public' ? 'public' : 'private'}
            options={[
              { value: 'private', label: 'Private' },
              { value: 'public', label: 'Shared' },
            ]}
            onValueChange={(v) => void state.run(() => save({ hand_default: v }))}
          />
        </Row>
      </Section>
      <SavedLine state={state.state} />
    </>
  )
}

