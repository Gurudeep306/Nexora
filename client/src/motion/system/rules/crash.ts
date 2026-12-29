/* One block is added to a file, and the power fails after some of the writes. What is on the disk, and what the system makes of it. */
export type Mode = 'none' | 'ordered' | 'data'
export type What = 'inode' | 'bitmap' | 'data' | 'begin' | 'commit'
export interface Write { to: 'home' | 'journal'; what: What }
const w = (to: Write['to'], ...all: What[]): Write[] => all.map((what) => ({ to, what }))
export const PLAN: Record<Mode, Write[]> = {
  none: w('home', 'inode', 'bitmap', 'data'),
  ordered: [...w('home', 'data'), ...w('journal', 'begin', 'inode', 'bitmap', 'commit'), ...w('home', 'inode', 'bitmap')],
  data: [...w('journal', 'begin', 'inode', 'bitmap', 'data', 'commit'), ...w('home', 'inode', 'bitmap', 'data')],
}
export interface Disk { home: What[]; journal: What[] }
export const after = (m: Mode, k: number): Disk => ({ home: PLAN[m].slice(0, k).filter((x) => x.to === 'home').map((x) => x.what), journal: PLAN[m].slice(0, k).filter((x) => x.to === 'journal').map((x) => x.what) })
/** same: as before the change. new: the whole change. garbage: the lists agree, but the block holds old bytes. clash: the lists contradict each other. */
export type State = 'same' | 'new' | 'garbage' | 'clash'
export const judge = (home: What[]): State => {
  const [i, b, d] = (['inode', 'bitmap', 'data'] as const).map((x) => home.includes(x))
  return i !== b ? 'clash' : !i ? 'same' : d ? 'new' : 'garbage'
}
/** What happens when the machine starts again. `did`: the journal is done again, thrown away, or there is none and fsck goes through the disk. */
export function restart(m: Mode, d: Disk): { did: 'replay' | 'drop' | 'fsck'; home: What[] } {
  if (m === 'none') return { did: 'fsck', home: d.home.includes('inode') ? [...new Set<What>([...d.home, 'bitmap'])] : d.home.filter((x) => x !== 'bitmap') }
  if (!d.journal.includes('commit')) return { did: 'drop', home: d.home }
  return { did: 'replay', home: [...new Set([...d.home, ...d.journal.filter((x) => x !== 'begin' && x !== 'commit')])] }
}
