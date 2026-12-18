/*
  Choose what to pin on your profile (GitHub's "Customize your pins"): your
  latest solves, your sets, your Workshop problems and public videos, up to
  six, in the order you tick them. GET /api/profile/pins/candidates, then
  PUT /api/profile/pins (the server checks each one is yours).
*/
import { useState } from 'react'
import { Button } from '@/components/sc/button'
import { Checkbox } from '@/components/sc/checkbox'
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/sc/dialog'
import { ErrorRow } from '@/components/page/ErrorRow'
import { useApi } from '@/hooks/useApi'
import { api } from '@/lib/api'
import { errorText } from '@/components/social/feed/lib'

export interface Pin {
  type: string
  id: string
  title: string
  detail?: string
}

const KIND: Record<string, string> = { problem: 'Solved problems', set: 'Your sets', workshop: 'Your Workshop problems', video: 'Your videos' }
const key = (p: { type: string; id: string }) => `${p.type}:${p.id}`

export function PinEditor({ open, onClose, current, onSaved }: { open: boolean; onClose: () => void; current: Pin[]; onSaved: () => void }) {
  const res = useApi(() => api.get<{ ok: true; max: number; candidates: Pin[] }>('/api/profile/pins/candidates'), [open], { skip: !open })
  const [chosen, setChosen] = useState<string[]>(() => current.map(key))
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const max = res.data?.max ?? 6
  const list = res.data?.candidates ?? []
  // Pins already on the profile stay listed even when they're older than the latest 40 solves.
  const all = [...current.filter((c) => !list.some((x) => key(x) === key(c))), ...list]
  const groups = Object.keys(KIND)
    .map((t) => ({ type: t, items: all.filter((x) => x.type === t) }))
    .filter((g) => g.items.length)
  const toggle = (k: string, on: boolean) => setChosen((c) => (on ? (c.includes(k) || c.length >= max ? c : [...c, k]) : c.filter((x) => x !== k)))
  const save = async () => {
    setSaving(true)
    setError(null)
    try {
      await api.put('/api/profile/pins', { pins: chosen.map((k) => ({ type: k.slice(0, k.indexOf(':')), id: k.slice(k.indexOf(':') + 1) })) })
      onSaved()
      onClose()
    } catch (e) {
      setError(errorText(e, 'Your pins couldn’t be saved. Try again.'))
    } finally {
      setSaving(false)
    }
  }
  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()} guard={false}>
      <DialogContent className="pfx-pins-dialog">
        <DialogHeader>
          <DialogTitle>Pin to your profile</DialogTitle>
          <DialogDescription>
            Choose up to {max}. They show in the order you choose them. {chosen.length} of {max} chosen.
          </DialogDescription>
        </DialogHeader>
        <DialogBody>
          {res.error && !res.data ? (
            <ErrorRow message="What you can pin couldn't load." onRetry={res.refetch} />
          ) : !res.data ? (
            <p className="pfx-quiet">Loading…</p>
          ) : groups.length === 0 ? (
            <p className="pfx-quiet">Nothing to pin yet. Solve a problem, make a set or publish a video first.</p>
          ) : (
            groups.map((g) => (
              <fieldset key={g.type} className="pfx-pin-group">
                <legend className="pfx-h">{KIND[g.type]}</legend>
                {g.items.map((x) => {
                  const k = key(x)
                  const on = chosen.includes(k)
                  return (
                    <label key={k} className="pfx-pin-choice">
                      <Checkbox checked={on} disabled={!on && chosen.length >= max} onCheckedChange={(v) => toggle(k, !!v)} />
                      <span className="pfx-pin-title">{x.title}</span>
                      {on && <span className="pfx-quiet tnum">#{chosen.indexOf(k) + 1}</span>}
                    </label>
                  )
                })}
              </fieldset>
            ))
          )}
          {error && (
            <p className="pfx-error" role="alert">
              {error}
            </p>
          )}
        </DialogBody>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={() => void save()} disabled={saving || !res.data}>
            {saving ? 'Saving…' : 'Save pins'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
