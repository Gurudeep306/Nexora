/*
  Solve rooms under Nexora Ink (docs/redesign/05 §5): one list of rows, a
  room's name, its problem, how many are in and when it started, with Join
  (or "Full"). "New room" is the page header's one primary and opens a kit
  dialog; inside a room the existing RoomView (chat plus shared code) runs.
  Data: GET/POST/DELETE /api/rooms (src/server.js), nothing new.
*/
import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Trash2 } from '@/components/icon/lucide'
import type { Socket } from 'socket.io-client'
import { Icon } from '@/components/icon/Icon'
import { Button } from '@/components/sc/button'
import { Dialog, DialogClose, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/sc/dialog'
import { TextField } from '@/components/sc/text-field'
import { NativeSelect, NativeSelectOption } from '@/components/sc/native-select'
import { Delayed } from '@/components/page/Delayed'
import { api, ApiError } from '@/lib/api'
import { toastUndo } from '@/lib/undo'
import { timeAgo } from '@/lib/utils'
import { RoomView } from '../RoomsTab'
import type { useRooms } from './useRooms'
import type { Room } from '../types'
import { Illustrated } from '@/components/page/Illustrated'
import { LoadError, RowsSkeleton } from './FriendsTabInk'
import './people-ink.css'


export function RoomsTabInk({ me, socket, rooms, creating, onCreating }: { me: string; socket: Socket | null; rooms: ReturnType<typeof useRooms>; creating: boolean; onCreating: (open: boolean) => void }) {
  const [params, setParams] = useSearchParams()
  const active = params.get('room')
  const [gone, setGone] = useState<Set<string>>(() => new Set())

  const enter = (id: string | null) => {
    const next = new URLSearchParams(params)
    if (id) next.set('room', id)
    else next.delete('room')
    setParams(next)
  }

  if (active) {
    return (
      <RoomView
        key={active}
        me={me}
        socket={socket}
        roomId={active}
        onExit={() => {
          enter(null)
          rooms.refetch()
        }}
      />
    )
  }

  const list = (rooms.data?.rooms ?? []).filter((r) => !gone.has(r.id))
  const close = (r: Room) => {
    setGone((g) => new Set(g).add(r.id))
    toastUndo(
      `Closed “${r.name}”`,
      () =>
        setGone((g) => {
          const next = new Set(g)
          next.delete(r.id)
          return next
        }),
      { commit: () => api.delete(`/api/rooms/${r.id}`).finally(() => rooms.refetch()) },
    )
  }

  return (
    <div className="ppl">
      {rooms.error ? (
        <LoadError onRetry={rooms.refetch} />
      ) : (
        <Delayed loading={rooms.loading && !rooms.data} fallback={<RowsSkeleton rows={4} />}>
          {list.length === 0 ? (
            <Illustrated scene="code" title="Solve one problem together" text="A room is a shared editor for one problem: everyone sees the code and the runs as they happen. Start one and invite friends.">
              <Button variant="primary" onClick={() => onCreating(true)}>
                New room
              </Button>
            </Illustrated>
          ) : (
            <ul className="ppl-list">
              {list.map((r) => {
                const n = r.member_count ?? 0
                const max = r.max_members ?? 5
                const full = n >= max
                return (
                  <li key={r.id} className="ppl-row">
                    <span className="ppl-text">
                      <span className="ppl-name">{r.name}</span>
                      <span className="ppl-sub">
                        {[r.problem_title, `${n} of ${max} in`, r.created_at ? `Started ${timeAgo(r.created_at)}` : null].filter(Boolean).join(' · ')}
                      </span>
                    </span>
                    <span className="ppl-acts ppl-acts-on">
                      {r.creator === me && (
                        <Button variant="ghost" size="icon-sm" aria-label={`Close room ${r.name}`} title="Close room" onClick={() => close(r)}>
                          <Icon icon={Trash2} size={16} />
                        </Button>
                      )}
                      <Button variant="secondary" size="sm" disabled={full} title={full ? 'Room is full' : undefined} aria-label={full ? `${r.name} is full` : `Join ${r.name}`} onClick={() => enter(r.id)}>
                        {full ? 'Full' : 'Join'}
                      </Button>
                    </span>
                  </li>
                )
              })}
            </ul>
          )}
        </Delayed>
      )}
      <NewRoomDialog me={me} open={creating} onOpenChange={onCreating} onCreated={(id) => {
        rooms.refetch()
        enter(id)
      }} />
    </div>
  )
}

function NewRoomDialog({ me, open, onOpenChange, onCreated }: { me: string; open: boolean; onOpenChange: (o: boolean) => void; onCreated: (id: string) => void }) {
  const [name, setName] = useState('')
  const [problemId, setProblemId] = useState('')
  const [max, setMax] = useState('5')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const create = async () => {
    if (!name.trim() || busy) return
    setBusy(true)
    setError(null)
    try {
      const d = await api.post<{ room: Room }>('/api/rooms', {
        name: name.trim().slice(0, 50),
        creator: me,
        problem_id: problemId.trim() ? Number(problemId) : null,
        is_voice: false,
        max_members: Math.max(2, Math.min(10, Number(max) || 5)),
      })
      setName('')
      setProblemId('')
      onOpenChange(false)
      onCreated(d.room.id)
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Couldn't create the room.")
    } finally {
      setBusy(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New room</DialogTitle>
        </DialogHeader>
        <form
          id="new-room"
          className="ppl-form"
          onSubmit={(e) => {
            e.preventDefault()
            void create()
          }}
        >
          <TextField label="Name" value={name} onValueChange={(v) => setName(v.slice(0, 50))} maxLength={50} required error={error} />
          <TextField label="Problem number" description="Optional. The problem you'll solve together." value={problemId} onValueChange={(v) => setProblemId(v.replace(/\D/g, ''))} inputMode="numeric" />
          <label className="ppl-field">
            <span className="ink-field-label">Up to</span>
            <NativeSelect value={max} onChange={(e) => setMax(e.target.value)}>
              {[2, 3, 4, 5, 6, 8, 10].map((n) => (
                <NativeSelectOption key={n} value={n}>
                  {n} people
                </NativeSelectOption>
              ))}
            </NativeSelect>
          </label>
        </form>
        <DialogFooter>
          <DialogClose render={<Button variant="secondary" />}>Cancel</DialogClose>
          <Button type="submit" form="new-room" disabled={!name.trim() || busy}>
            Create room
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
