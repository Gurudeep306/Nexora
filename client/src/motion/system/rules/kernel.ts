/* What brings the processor into the kernel, what does not, and who runs afterwards. Two processes, P and Q. */
export type Ev = 'add' | 'print' | 'getpid' | 'read' | 'page' | 'halt' | 'timer' | 'disk'
export const EVENTS: { id: Ev; name: string; say: string }[] = [
  { id: 'add', name: 'x = x + 1', say: 'an ordinary instruction' },
  { id: 'print', name: 'printf("hi")', say: 'a function of the C library' },
  { id: 'getpid', name: 'getpid()', say: 'asks the kernel for a number' },
  { id: 'read', name: 'read()', say: 'wants data that lie on the disk' },
  { id: 'page', name: 'a[5000] = 1', say: 'touches a page that is not there yet' },
  { id: 'halt', name: 'HLT', say: 'tries to stop the whole machine' },
  { id: 'timer', name: 'The timer rings', say: 'nobody asked for it' },
  { id: 'disk', name: 'The disk is done', say: 'only while somebody waits for it' },
]
export interface Sys {
  /** Who has the processor. */
  on: 'P' | 'Q'
  other: 'ready' | 'waiting' | 'ended'
  flips: number
  switches: number
}
export const start = (): Sys => ({ on: 'P', other: 'ready', flips: 0, switches: 0 })
/** Not every event can come at any time: somebody has to be left to run, and somebody has to wait for the disk. */
export const can = (s: Sys, e: Ev) => (e === 'read' || e === 'halt' ? s.other === 'ready' : e === 'disk' ? s.other === 'waiting' : true)
export const enters = (e: Ev) => e !== 'add' && e !== 'print'
export function after(s: Sys, e: Ev): Sys {
  if (!enters(e)) return s
  const flips = s.flips + 2
  const turn = { on: s.on === 'P' ? ('Q' as const) : ('P' as const), flips, switches: s.switches + 1 }
  if (e === 'read') return { ...turn, other: 'waiting' }
  if (e === 'halt') return { ...turn, other: 'ended' }
  if (e === 'timer' && s.other === 'ready') return { ...turn, other: 'ready' }
  return { ...s, flips, other: e === 'disk' ? 'ready' : s.other }
}
