/*
  Reading from the disk that the reader works (disk/DiskLab.tsx): when each sector is under its head. The motor never
  waits, so every wait follows from where the platter stands at that moment. Angles run clockwise from the top.
*/
import { IN, OUT } from '../disk/drive.ts'
import { headAt, turn } from './disk.ts'

/** Drawn with a few wide tracks; a real one has hundreds of thousands. */
export const LAB = { surfaces: 8, tracks: 8, sectors: 8, bytes: 4096, rpm: 7200 }
export interface Spot { c: number; h: number; s: number }
export const TURN = turn(LAB.rpm)
const WIDE = 360 / LAB.sectors
export const at = (c: number) => OUT - ((OUT - IN) * c) / (LAB.tracks - 1)
/** A simple model of the arm: it starts and settles in 1 ms, and each cylinder takes 0.8 ms more. */
export const seekTime = (from: number, to: number) => (from === to ? 0 : 1 + 0.8 * Math.abs(to - from))
const round = (a: number) => ((a % 360) + 360) % 360

export interface Leg extends Spot { from: number; seek: number; wait: number; read: number; /** ms after the start of the whole job. */ start: number }
/** `turned`: degrees the platter has turned when the job starts. */
export function plan(list: Spot[], from: number, turned: number): Leg[] {
  let [arm, t] = [from, 0]
  return list.map((p) => {
    const seek = seekTime(arm, p.c)
    const over = headAt(at(p.c)) + turned + (360 * (t + seek)) / TURN
    const miss = round(p.s * WIDE - over)
    // Rounding may leave a whole turn where the head is just in time.
    const wait = (360 - miss < 1e-6 ? 0 : miss) * (TURN / 360)
    const leg = { ...p, from: arm, seek, wait, read: TURN / LAB.sectors, start: t }
    arm = p.c
    t += seek + wait + leg.read
    return leg
  })
}
export const spent = (legs: Leg[]) => legs.reduce((a, l) => a + l.seek + l.wait + l.read, 0)
/** The sector after this one: the same track, then the next surface, and only then the next cylinder. */
export function next({ c, h, s }: Spot): Spot {
  if (s + 1 < LAB.sectors) return { c, h, s: s + 1 }
  if (h + 1 < LAB.surfaces) return { c, h: h + 1, s: 0 }
  return { c: (c + 1) % LAB.tracks, h: 0, s: 0 }
}
export const row = (p: Spot, n: number) => { const out = [p]; while (out.length < n) out.push(next(out[out.length - 1])); return out }
