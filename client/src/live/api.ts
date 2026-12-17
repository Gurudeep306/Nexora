/*
  Live rooms (server: src/routes/live-rooms.js and src/live/*). A room is a
  study room or a call: video or voice, several screens at once, a whiteboard
  or camera from a tablet joined by QR, chat, raised hands and reactions.
*/
import { api } from '@/lib/api'

export type LiveMode = 'video' | 'voice'
export type Visibility = 'public' | 'link' | 'invite'
export type Face = { username: string; name: string; avatar: string | null; avatarUrl: string | null }

/** Someone you could invite: friends first, then people you message. */
export type Invitee = Face & { online: boolean; inRoom: boolean; invited: boolean; friend: boolean }

export interface LiveRoom {
  code: string
  title: string
  /** The room's name (the same text as title); the host changes it with liveApi.rename. */
  name?: string
  host: string
  mode: LiveMode
  visibility: Visibility
  locked: boolean
  isCall: boolean
  /** lecture: one teaches, many watch. */
  kind?: 'room' | 'lecture'
  about: { kind: 'gate'; target: string; title: string } | null
  createdAt: number
  endedAt: number | null
  people?: number
  faces?: Face[]
  hostInfo?: Face
  isHost?: boolean
  mineHost?: boolean
  /** Before joining: walk in, knock (waiting room) or ended. */
  enter?: 'free' | 'knock' | 'ended'
  spotlight?: string | null
  cohosts?: string[]
  /** A lecture waits ("prelive") until its teacher goes live; null for rooms. */
  stage?: 'prelive' | 'live' | 'ended' | null
  liveAt?: number | null
  /** Recent rooms: how long it ran (first in to last out; running: until now) and how many came. */
  durationMs?: number
  attended?: number
}

export type ScreenInfo = { id: string; label: string; kind: 'screen' | 'board' | 'camera' }

export interface PeerInfo {
  peerId: string
  username: string
  name: string
  avatar: string | null
  avatarUrl: string | null
  device: 'main' | 'tablet'
  /** viewer: watching a lecture (sends no mic, camera or screen) until let in to speak. */
  role: 'host' | 'cohost' | 'member' | 'viewer'
  mic: boolean
  cam: boolean
  screens: ScreenInfo[]
  hand: boolean
  /** When the hand went up (the queue order); null when down. */
  raisedAt?: number | null
  recording?: boolean
  recordingPaused?: boolean
  joinedAt: number
  /** Cloudflare: the device's session, and the publications it sends. */
  cf?: string | null
  pubs?: string[]
}

export interface ChatMsg {
  id: number
  username: string
  name: string
  body: string
  kind: 'text' | 'code'
  at: number
  peerId?: string
}

export interface Knock {
  id: string
  username: string
  name: string
  avatar: string | null
  avatarUrl: string | null
  at: number
}

export type TransportInfo = { kind: 'sfu'; url: string; token: string } | { kind: 'mesh' | 'cf'; iceServers: RTCIceServer[]; simulcast?: boolean }

export interface JoinOk {
  ok: true
  room: LiveRoom
  self: PeerInfo
  peers: PeerInfo[]
  transport: TransportInfo
  messages: ChatMsg[]
  waiting: Knock[]
  poll: Poll | null
  myVote: number | null
  timer: RoomTimer | null
  /** The shared code pad: a Yjs update (base64) and its language. */
  code: { state: string; lang: CodeLang }
}

export type Poll = { id: string; question: string; options: string[]; counts: number[]; voters: number; open: boolean; by: string }
export type RoomTimer = { endsAt: number; minutes: number; label: string; by: string }
export type CodeLang = 'cpp' | 'java' | 'python' | 'javascript' | 'c' | 'plaintext'
export type JoinReply = JoinOk | { ok: false; waiting?: boolean; error?: string; room?: LiveRoom }

const enc = encodeURIComponent

export const liveApi = {
  config: () => api.get<{ ok: true; transport: 'sfu' | 'mesh' | 'cf'; maxDevices: number; recording: boolean; calls: boolean; tablets: boolean }>('/api/live/config'),
  list: () => api.get<{ ok: true; live: LiveRoom[]; invited: LiveRoom[]; mine: LiveRoom[] }>('/api/live/rooms'),
  /** Rooms I hosted or joined, newest first, with how long each ran and who came. */
  recent: () => api.get<{ ok: true; mine: LiveRoom[] }>('/api/live/rooms', { query: { mine: 'recent' } }).then((r) => r.mine),
  /** The host renames the room; everyone inside gets a "room" event with the name. */
  rename: (code: string, name: string) => api.patch<{ ok: true; room: LiveRoom }>(`/api/live/rooms/${enc(code)}`, { name }).then((r) => r.room),
  /** A lecture's teacher starts it (prelive → live); everyone inside gets a "room" event with stage "live". */
  goLive: (code: string) => api.post<{ ok: true; room: LiveRoom }>(`/api/live/rooms/${enc(code)}/golive`).then((r) => r.room),
  create: (b: { title?: string; name?: string; mode: LiveMode; visibility: Visibility; about?: { kind: 'gate'; target: string }; kind?: 'room' | 'lecture' }) => api.post<{ ok: true; room: LiveRoom }>('/api/live/rooms', b).then((r) => r.room),
  room: (code: string) => api.get<{ ok: true; room: LiveRoom }>(`/api/live/rooms/${enc(code)}`).then((r) => r.room),
  end: (code: string) => api.post<{ ok: true }>(`/api/live/rooms/${enc(code)}/end`),
  device: (code: string) => api.post<{ ok: true; token: string; path: string; expiresAt: number }>(`/api/live/rooms/${enc(code)}/device`),
  deviceInfo: (token: string) => api.get<{ ok: true; code: string; title: string; mode: LiveMode; kind?: 'room' | 'lecture'; name: string; expiresAt: number }>(`/api/live/device/${enc(token)}`),
  call: (to: string[], mode: LiveMode) => api.post<{ ok: true; room: LiveRoom }>('/api/live/call', { to, mode }).then((r) => r.room),
  decline: (code: string) => api.post<{ ok: true }>(`/api/live/rooms/${enc(code)}/decline`),
  cancel: (code: string) => api.post<{ ok: true }>(`/api/live/rooms/${enc(code)}/cancel`),
  invitable: (code: string) => api.get<{ ok: true; people: Invitee[] }>(`/api/live/rooms/${enc(code)}/invitable`).then((r) => r.people),
  invite: (code: string, to: string[]) => api.post<{ ok: true; invited: { username: string; rang: boolean; messaged: boolean }[]; link: string }>(`/api/live/rooms/${enc(code)}/invite`, { to }),
}

/* Socket events added for the new room (server: src/live/signal.js). */
/** "hand": the queue is every raised hand, first raised first; `auto` when it lowered itself. */
export type HandEvent = { peerId: string; up: boolean; at: number; raisedAt: number | null; queue: { peerId: string; raisedAt: number }[]; auto?: boolean }
/** "caption": one speaker's own words, never stored. Send with socket.emit('caption', { text, final }). */
export type CaptionEvent = { peerId: string; name: string; text: string; final: boolean; at: number }
/** "laser": board pointer points ([x, y, t], x and y 0…1 of the page), or clear. Send with socket.emit('laser', …). */
export type LaserEvent = { peerId: string; clear: true } | { peerId: string; page: number; stroke: string; pts: [number, number, number][]; end: boolean }
/** "recording": who records, and whether it is paused. */
export type RecordingEvent = { peerId: string; on: boolean; paused: boolean; name: string }
/** Milliseconds of speaking, with the hand up, after which the hand lowers itself (send socket.emit('spoke', { ms })). */
export const SPOKE_TO_LOWER_MS = 3000

export const REACTIONS = ['👍', '👏', '😂', '🎉', '🤔', '❤️', '✅', '❓'] as const

/** "abc-defg-hij" from a pasted link or a typed code, or null. */
export function codeFrom(input: string): string | null {
  const m = input.trim().toLowerCase().match(/([a-z]{3})-?([a-z]{4})-?([a-z]{3})\s*$/)
  return m ? `${m[1]}-${m[2]}-${m[3]}` : null
}
