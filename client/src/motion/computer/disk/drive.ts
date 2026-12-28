/* The open hard disk of the figures: its arm goes to a radius, its platter turns, and marks lie on it. */
import type { Panel } from '../../network/picture.ts'
import type { PhotoMark, Tone } from '../picture.ts'
import { armTurn, DRIVE, headAt } from '../rules/disk.ts'

/** The outermost and the innermost track that is drawn, in cm. */
export const [OUT, IN] = [4.3, 1.9]
export const radius = (share: number) => OUT - (OUT - IN) * share
/** A track, or a piece of it between two angles of the platter. `turned`: how far the platter has turned. */
export const track = (id: string, r: number, o: { tone?: Tone; arc?: [number, number]; turned?: number; wide?: number; fill?: boolean; label?: string } = {}): PhotoMark => {
  const w = o.wide ?? 0.11
  const mid = o.arc && ((((o.arc[0] + o.arc[1]) / 2 - (o.turned ?? 0)) * Math.PI) / 180)
  return {
    id, shape: 'ring', c: DRIVE.hub, r: [r - w, r + w], arc: o.arc, tone: o.tone, fill: o.fill, spin: { by: -(o.turned ?? 0), about: DRIVE.hub },
    label: o.label, labelAt: o.label && mid !== undefined ? [DRIVE.hub[0] + (r - 0.75) * Math.sin(mid), DRIVE.hub[1] - (r - 0.75) * Math.cos(mid)] : undefined,
  }
}
export const drive = (r: number, marks: PhotoMark[], more: Partial<{ beside: boolean; max: number }> = {}): Panel => ({
  id: 'x', kind: 'photo', src: 'memory/disk', size: DRIVE.size, max: 400, ...more,
  over: [{ id: 'arm', src: 'memory/arm', spin: { by: armTurn(r), about: DRIVE.pivot } }], marks,
})
/** The place of the platter that is under the head, when it has turned so far. */
export const under = (r: number, turned: number) => headAt(r) + turned
