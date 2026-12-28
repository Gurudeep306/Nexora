/*
  Disks and virtual memory: where a sector stands, how long the arm and the platter take, how an address is cut and translated.
  The second engine is content/gate-notes/_checks/coa/_disk.py; tests/computer-disk.test.js compares both.
*/
import { lines } from './memory.ts'

export interface Disk { surfaces: number; tracks: number; sectors: number; bytes: number }
export const capacity = (d: Disk) => d.surfaces * d.tracks * d.sectors * d.bytes
export type Place = [cylinder: number, surface: number, sector: number]
/** Sectors first, then surfaces, then the arm moves. Everything counts from 0. */
export const numberOf = ([c, h, s]: Place, d: Pick<Disk, 'surfaces' | 'sectors'>) => (c * d.surfaces + h) * d.sectors + s
export const placeOf = (n: number, d: Pick<Disk, 'surfaces' | 'sectors'>): Place => {
  const track = Math.floor(n / d.sectors)
  return [Math.floor(track / d.surfaces), track % d.surfaces, n % d.sectors]
}

/** Tracks of equal distance, the first with radius `first`: what each holds when the innermost holds `inner`. Same density: more outside. Same angle: all alike. */
export const perTrack = (tracks: number, inner: number, sameDensity: boolean, first = 1, gap = 1) => Array.from({ length: tracks }, (_, i) => (sameDensity ? (inner * (first + i * gap)) / first : inner))

/** One turn in ms. */
export const turn = (rpm: number) => 60000 / rpm
export interface Access { seek: number; wait: number; read: number }
/** One access to `n` sectors that follow each other on a track, with the average wait of half a turn. */
export const access = (rpm: number, seek: number, sectors: number, n = 1): Access => ({ seek, wait: turn(rpm) / 2, read: (turn(rpm) / sectors) * n })
/** The exact wait: the head stands over the start of sector `over` when the arm sets out, and wants the start of `want`. */
export function waitFor(rpm: number, sectors: number, over: number, want: number, seek: number) {
  const one = turn(rpm) / sectors
  const arrived = over + seek / one
  const passed = (((want - arrived) % sectors) + sectors) % sectors
  // Rounding may leave a whole turn where the head is just in time.
  return { arrived: arrived % sectors, wait: (sectors - passed < 1e-9 ? 0 : passed) * one, one }
}
/** A file of `n` sectors: scattered, every sector pays for itself; in a row, the arm moves only from cylinder to cylinder and is there in time. */
export function fileTime(n: number, rpm: number, seek: number, sectors: number, scattered: boolean): number {
  const a = access(rpm, seek, sectors)
  if (scattered) return n * (a.seek + a.wait + a.read)
  return a.seek + a.wait + n * a.read
}
/** The arm visits tracks in this order. */
export const tour = (start: number, stops: number[]) => stops.map((s, i) => Math.abs(s - (i ? stops[i - 1] : start)))

/* ---- the drive in the picture (scripts/coa/parts/models_memory.py, drive()): in cm, y down */
export const DRIVE = { size: [10.1, 14.7] as [number, number], hub: [5.05, 4.95] as [number, number], pivot: [8.1, 11.6] as [number, number], arm: 5.65 }
/** How far the arm is turned from pointing straight up, clockwise, when its head is on radius r. */
export function armTurn(r: number): number {
  const [dx, dy] = [DRIVE.pivot[0] - DRIVE.hub[0], DRIVE.pivot[1] - DRIVE.hub[1]]
  const far = Math.hypot(dx, dy)
  const open = Math.acos((DRIVE.arm ** 2 + far ** 2 - r ** 2) / (2 * DRIVE.arm * far))
  return ((open - Math.atan2(dx, dy)) * 180) / Math.PI
}
/** Where on the platter the head then stands: degrees clockwise from the top. */
export function headAt(r: number): number {
  const t = (armTurn(r) * Math.PI) / 180
  const [x, y] = [DRIVE.pivot[0] + DRIVE.arm * Math.sin(t) - DRIVE.hub[0], DRIVE.pivot[1] - DRIVE.arm * Math.cos(t) - DRIVE.hub[1]]
  return (Math.atan2(x, -y) * 180) / Math.PI
}

/* ---- virtual memory */
/** The offset bits p for which `levels` tables of one page each and the offset fill the address: levels × (p − entry) + p = bits. */
export function pageBits(bits: number, levels: number, entry: number): number | undefined {
  const p = (bits + levels * lines(entry)) / (levels + 1)
  return Number.isInteger(p) ? p : undefined
}
/** Levels needed when every table must fit into one page. */
export const levelsFor = (bits: number, page: number, entry: number) => Math.ceil((bits - lines(page)) / (lines(page) - lines(entry)))
/** An address cut for the cache: its index bits, and how many of them stand above the page offset. */
export function overlap(cache: number, ways: number, block: number, page: number) {
  const [offset, index] = [lines(block), lines(cache / ways / block)]
  const above = Math.max(0, offset + index - lines(page))
  return { offset, index, page: lines(page), above, colours: 2 ** above, waysToFix: ways * 2 ** above }
}
/** Average time with a TLB: a miss walks the table, one trip for each level. */
export const withTlb = (tlb: number, hit: number, memory: number, levels: number) => tlb + (1 - hit) * levels * memory + memory

export type Found = 'tlb' | 'table' | 'disk'
export interface Machine { page: number; tlb: [page: number, frame: number][]; table: Record<number, number | null> }
/** Follows one virtual address. */
export function translate(m: Machine, address: number): { page: number; offset: number; found: Found; frame?: number; physical?: number } {
  const [page, offset] = [Math.floor(address / m.page), address % m.page]
  const quick = m.tlb.find(([p]) => p === page)
  const frame = quick ? quick[1] : m.table[page]
  if (frame === undefined || frame === null) return { page, offset, found: 'disk' }
  return { page, offset, found: quick ? 'tlb' : 'table', frame, physical: frame * m.page + offset }
}
