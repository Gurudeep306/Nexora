/*
  Nexora Motion, system: the panel the Operating Systems figures add to those of
  the network and the computer figures. The plan is docs/gate/os/LIVE.md. Panels
  hold data, never pixels. No React here: the notes build loads it in Node.
*/
import { net, type NetLesson, type Tone } from '../network/picture.ts'

export type { NetLesson, Tone }

/** Somewhere a process can be: a queue, the processor, a device, "finished". */
export interface Place {
  id: string
  name: string
  /** How many cards stand side by side; the same through a run. */
  slots: number
  /** cpu: a processor chip under the card. pile: small cards without a bar, for those who are finished. */
  look?: 'cpu' | 'pile'
  /** A few words at the right end of its name line. */
  note?: string
  tone?: Tone
}
/** A process or a thread: the same card in the whole course. */
export interface Job {
  id: string
  name: string
  at: string
  /** 0 is the front, at the right end, next to whatever comes after the place. */
  slot: number
  /** Work it still has, and work it began with: the bar. Left out: no bar. */
  left?: number
  total?: number
  /** Written instead of `left`. */
  v?: string
  /** A small line under the name: "priority 3". */
  sub?: string
  tone?: Tone
}
/** Places with cards that move between them. An arrow runs from each place of a row to the next. */
export interface PlacesPanel {
  id: string
  title?: string
  beside?: boolean
  kind: 'places'
  places: Place[]
  /** Which places stand side by side: on the page, and on a phone. The same through a run. */
  wide: string[][]
  narrow: string[][]
  /** Short rows stand under the left end of the long one, not under the right. */
  left?: boolean
  jobs: Job[]
}
/** Lines of code side by side, with a bar at the line each thread stands at. */
export interface ThreadsPanel {
  id: string
  title?: string
  beside?: boolean
  kind: 'threads'
  /** The lines are the same through a run. `marks`: who stands at which line; a line number past the end is "finished". */
  cols: { id: string; name: string; lines: string[]; /** The last line leads back to the first. */ again?: boolean; tone?: Tone; marks: { id: string; name?: string; line: number; tone?: Tone }[]; /** The key under the lines: a tap moves this thread. Greyed when `set` is left out. */ key?: { text: string; label: string; set?: { key: string; value: string } } }[]
}
/** One thing that is shared: a variable, a semaphore with its line, a buffer, what was printed. */
export interface Cell {
  id: string
  name: string
  v: string
  /** A few small words under the name. */
  note?: string
  tone?: Tone
  /** Belongs to one thread, not shared: drawn quieter. */
  own?: boolean
  /** A semaphore: who sleeps in its line, the front first, in this many places. */
  line?: { slots: number; who: { id: string; name: string; tone?: Tone }[] }
  /** A buffer: its places, the oldest item first. */
  room?: { slots: number; items: { id: string; name: string; tone?: Tone }[] }
}
export interface SharedPanel {
  id: string
  title?: string
  beside?: boolean
  kind: 'shared'
  cells: Cell[]
}
/** Answers the reader can tap: each plays the run that proves it. */
export interface PicksPanel {
  id: string
  title?: string
  beside?: boolean
  kind: 'picks'
  /** `share`: 0 to 1, a bar along the row. */
  rows: { id: string; name: string; say: string; v?: string; /** The tone of `v` alone. */ vTone?: Tone; share?: number; tone?: Tone; set?: { key: string; value: string } }[]
}
/** A dinner table seen from above: a plate for each seat, a fork between every two. */
export interface RoundPanel {
  id: string
  title?: string
  beside?: boolean
  kind: 'round'
  /** Clockwise from the top. `set`: a tap on the plate. */
  seats: { id: string; name: string; eats?: boolean; tone?: Tone; tap?: { label: string; set: { key: string; value: string } } }[]
  /** Fork i lies between seat i - 1 and seat i. `by`: the seat that holds it. */
  forks: { name: string; by?: number }[]
}
/** Things with arrows between them; a small label stands on an arrow. */
export interface GraphPanel {
  id: string
  title?: string
  beside?: boolean
  kind: 'graph'
  /** `at`: column and row; the graph turns on a narrow stage, and there `short` is written. */
  nodes: { id: string; name: string; short?: string; at: [col: number, row: number]; tone?: Tone; tap?: { label: string; set: { key: string; value: string } } }[]
  edges: { id: string; a: string; b: string; label?: string; tone?: Tone; /** The label's own tone. */ mark?: Tone }[]
}
/** Main memory with its frames, and the disk under or beside it. A page on the disk stays there; what lies in a frame is a copy. */
export interface FramesPanel {
  id: string
  title?: string
  beside?: boolean
  kind: 'frames'
  /** The frames in order; the same through a run. `mark`: a small word under the frame ("R 1"). `tap`: this frame is the reader's choice. */
  frames: { id: string; name: string; mark?: string; tone?: Tone; tap?: { label: string; set: { key: string; value: string } } }[]
  /** The clock's hand points at this frame. */
  hand?: number
  /** What lies in a frame. `out`: it is on its way out, drawn above the frame. */
  pages: { id: string; name: string; at: number; sub?: string; dirty?: boolean; out?: boolean; tone?: Tone }[]
  /** Every page there is, always at the same place; ids are those of `pages`. Left out: no disk in the picture. */
  disk?: { id: string; name: string; tone?: Tone; tap?: { label: string; set: { key: string; value: string } } }[]
  diskName?: string
}
/** Memory as an upright strip, true to scale, address 0 at the top; or two beside each other, with lines from a piece to where it lies. */
export interface StripsPanel {
  id: string
  title?: string
  beside?: boolean
  kind: 'strips'
  cols: {
    id: string
    name: string
    /** The strip goes from 0 to here; the same through a run. */
    max: number
    /** Address 0 stands at the bottom, as books draw a process. */
    up?: boolean
    /** What lies in it; the rest is free. An id is one thing in the whole panel: it glides from strip to strip. */
    blocks: Piece[]
    /** Free places the reader may choose, or that are looked at. */
    holes?: { id: string; from: number; to: number; note?: string; tone?: Tone; tap?: Piece['tap'] }[]
    /** One address in it. */
    pointer?: { at: number; label: string; tone?: Tone }
  }[]
  /** It stands beside the strip, as tall as it would be inside. */
  waits?: { id: string; name: string; note?: string; size: number; tone?: Tone }
  /** Lines from a block of the first strip to one of the second. */
  links?: { a: string; b: string; tone?: Tone }[]
}
export interface Piece {
  id: string
  name: string
  /** Small, at its right end: "120 KB". */
  note?: string
  from: number
  to: number
  tone?: Tone
  tap?: { label: string; set: { key: string; value: string } }
}
/** Who holds and who waits: processes above, kinds of resources below with a socket for each piece. */
export interface GrantsPanel {
  id: string
  title?: string
  beside?: boolean
  kind: 'grants'
  /** The same through a run, in this order from the left. */
  processes: { id: string; name: string; /** Small, under the name. */ sub?: string; tone?: Tone; tap?: Piece['tap'] }[]
  /** `n` pieces. The pieces that are held come first, in the order of `arrows`. */
  kinds: { id: string; name: string; n: number; tone?: Tone; tap?: Piece['tap'] }[]
  /** has: from a piece to its owner. wants: from a process to a kind. may: it may ask for it one day. `p` and `k` are places in the lists above. */
  arrows: { p: number; k: number; how: 'has' | 'wants' | 'may'; tone?: Tone }[]
}
/** A family of processes: every child under its parent, always at the same place. */
export interface FamilyPanel {
  id: string
  title?: string
  beside?: boolean
  kind: 'family'
  /** Those who are there by now, in the order of birth. `cut`: the parent has ended, or this one. */
  members: { id: string; name: string; parent?: string; sub?: string; cut?: boolean; tone?: Tone; tap?: Piece['tap'] }[]
}
type Tap = Piece['tap']
/** Blocks of a disk in a grid, or, with `heads`, one column for each disk of an array or each object of a table. */
export interface BlocksPanel {
  id: string
  title?: string
  beside?: boolean
  kind: 'blocks'
  /** Blocks in a row: on the page, and on a phone. Left out with `heads`. */
  per?: [wide: number, narrow: number]
  /** A case with a light over each column: a drive. `look: 'plain'` is a name alone. */
  heads?: { id: string; name: string; sub?: string; tone?: Tone; tap?: Tap }[]
  look?: 'plain'
  /** Names at the left of the rows. */
  rows?: string[]
  /** `no`: its number, small. `name`: what is in it; nothing: free. The same number of cells through a run. */
  cells: { id: string; no?: string; name?: string; tone?: Tone; tap?: Tap }[]
  /** Arrows from cell to cell. */
  ways?: { a: string; b: string; tone?: Tone }[]
}
/** Cards in columns, with arrows from a card to the one it leads to: descriptors, open files, inodes. */
export interface ChainPanel {
  id: string
  title?: string
  beside?: boolean
  kind: 'chain'
  /** `slots`: how many cards a column has room for; the same through a run. A card keeps its slot. */
  cols: { id: string; name: string; slots: number; cards: { id: string; slot: number; name: string; lines?: string[]; tone?: Tone; tap?: Tap }[] }[]
  links: { a: string; b: string; tone?: Tone }[]
}
export type Look = 'all' | 'cpu' | 'ram' | 'disk' | 'kernel'
/** The opened computer with everything that goes on in it; the reader looks at the whole, or into one part. */
export interface WholePanel {
  id: string
  title?: string
  beside?: boolean
  kind: 'whole'
  look: Look
  /** What a tap on a part sends after the name of the part: this step, so that the reader stays here and only looks closer. */
  here: string
  /** ms since the start. */
  t: number
  jobs: { id: string; name: string; at: 'cpu' | 'ready' | 'asleep'; slot: number; /** Why it sleeps, or that it has ended. */ why?: string; parent?: string; tone?: Tone; /** Where it will go on. */ line: string; /** Its pages: name and frame, or nothing when the page is on the disk. */ pages: { name: string; frame?: string; tone?: Tone }[] }[]
  /** How much of its turn is used, in ms, and who has the processor: a program, the kernel, or nobody. */
  cpu: { used: number; turn: number; mode: 'program' | 'kernel' | 'nothing'; /** The part of the core this step is about. */ unit: 'work' | 'regs' | 'memory' | 'call' }
  /** Frame 0 is the kernel's. `coming`: the disk still brings it. */
  frames: { page?: string; file?: boolean; coming?: boolean; tone?: Tone }[]
  /** `at`: where the head is, from the outermost track 0 to the innermost 1. The first request is being served. */
  disk: { ssd: boolean; at: number; left: number; requests: { page: string; file: boolean; who: string }[]; /** What lies on it, and where. */ holds: { page: string; at: number }[] }
  /** The page that has to go when a frame is needed and none is free. */
  next?: string
  locks: { name: string; by?: string; line: string[]; tone?: Tone }[]
  screen: string[]
}
export type SystemPanel = WholePanel | BlocksPanel | ChainPanel | FamilyPanel | GrantsPanel | StripsPanel | FramesPanel | PlacesPanel | ThreadsPanel | SharedPanel | PicksPanel | RoundPanel | GraphPanel

/** Writes a run: `const s = system('…'); s.step(title, why, [panels]); return s.done()`. */
export const system = (title: string) => net(title, 'Operating Systems')
