/*
  Computer Organisation, beyond: the whole story in 14 acts (18-06). One job runs through all of them: a million
  additions. Every speed is a published figure with its key in docs/gate/coa/BEYOND.md; the rest is worked out here.
*/
import { ERAS, human } from './eras.ts'
import { INSTRUCTION_MS } from './baby.ts'

const add = (id: string) => ERAS.find((e) => e.id === id)!.add
/** Two numbers of 32 bits go into each addition. */
export const PAIR = 8
/** GeForce RTX 5090: lanes, clock in Hz, bytes a second from its memory (`5090`). */
export const CARD = { lanes: 21_760, clock: 2.407e9, bytes: 1.792e12 }
/** Apple M1: clock of a large core, its vector units, numbers in one vector, large cores (`m1`, `firestorm`). */
export const CORE = { clock: 3.2e9, units: 4, lanes: 4, cores: 4 }
/** Sums a second of the fastest machine on the list of November 2026 (`top500`). */
export const FASTEST = 2.198e18

export interface Act {
  id: string
  year: string
  name: string
  /** Seconds for one sum, when the machine of this act is at the job. */
  each?: number
  /** What the seconds count, when it is not adding. */
  does?: string
  /** The wall this act breaks through, and what it does not solve. */
  says: string
  /** The lesson that tells it in full. */
  lesson: string
  picture: string
  /** Where the camera looks from and to: x and y in percent, and how near. */
  from: [x: number, y: number, near: number]
  to: [x: number, y: number, near: number]
}

export const ACTS: Act[] = [
  { id: 'wheels', year: '1642', name: 'A wheel that carries', each: 10, says: 'Ten teeth, and after the ninth the next wheel moves on by itself. For the first time a thing does the carry. But a hand must set every number and turn. We reckon 10 seconds for a sum, day and night.', lesson: 'gears-to-switches', picture: 'old/wheels', from: [25, 45, 1.75], to: [70, 50, 1.45] },
  { id: 'relay', year: '1941', name: 'A switch that a current moves', each: add('z3'), says: 'One current closes the way for another. So switches can work switches, and nobody has to turn anything. But iron must move, and iron is slow.', lesson: 'gears-to-switches', picture: 'old/relay', from: [50, 50, 1.15], to: [48, 38, 1.7] },
  { id: 'valve', year: '1945', name: 'Nothing moves but electrons', each: add('eniac'), says: 'In a valve only electrons fly. ENIAC adds 5,000 times a second. But for each new job people plug cables for days.', lesson: 'valve-to-chip', picture: 'old/switches', from: [30, 42, 1.9], to: [28, 30, 2.6] },
  { id: 'program', year: '1948', name: 'The program moves into the memory', each: (4 * INSTRUCTION_MS) / 1000, says: 'The Baby keeps its program beside its numbers, as points of light on a tube. A sum takes four instructions and is slower than on ENIAC. But a new job is only new numbers. Every computer since is built like this.', lesson: 'stored-program', picture: 'old/tube-panel', from: [50, 50, 1.02], to: [40, 38, 1.8] },
  { id: 'rings', year: '1953', name: 'A memory that holds', each: 9e-6, does: 'to read them from the rings', says: 'Each ring keeps one bit as a magnet, even without power. Any number can be reached in 9 millionths of a second. But each ring is threaded by hand.', lesson: 'memory-evolves', picture: 'old/rings', from: [50, 50, 1.05], to: [62, 45, 2.2] },
  { id: 'chip', year: '1971', name: 'A processor on a fingernail', each: 850e-6, says: 'Printed, not soldered: 2,300 transistors on one piece of silicon. It adds more slowly than ENIAC did. But ENIAC filled a hall, and this lies on your finger.', lesson: 'cpu-on-a-chip', picture: 'old/switches', from: [60, 58, 2], to: [66, 64, 3.2] },
  { id: 'wall', year: '2004', name: 'The clock hits a wall', each: 1 / 3.8e9, says: 'For thirty years each new chip was smaller, faster and no hotter. Then it was hotter. At 3.8 billion beats a second it is over. From here on, faster must mean something else than quicker.', lesson: 'the-power-wall', picture: 'zoom/rest-4', from: [50, 50, 1.1], to: [47, 45, 2.3] },
  { id: 'wide', year: '2020', name: 'One core, many hands', each: 1 / (CORE.clock * CORE.units * CORE.lanes), says: 'The clock is no quicker. But one core now starts many instructions at once, guesses which come next, and adds whole rows of numbers: 16 sums in one beat.', lesson: 'vectors', picture: 'zoom/rest-3', from: [30, 35, 1.5], to: [16, 24, 2.9] },
  { id: 'many', year: '2020', name: 'Then take four', each: 1 / (CORE.clock * CORE.units * CORE.lanes * CORE.cores), says: 'Four large cores share the million. This works because no sum waits for another. Where one does, the other three stand by.', lesson: 'many-cores', picture: 'zoom/rest-3', from: [16, 24, 2.9], to: [32, 40, 1.35] },
  { id: 'gpu', year: '2025', name: 'Then take twenty thousand', each: 1 / (CARD.lanes * CARD.clock), says: `A graphics chip gives up everything that is clever and puts ${CARD.lanes.toLocaleString('en')} simple adders in its place. The million is done in ${Math.ceil(1e6 / CARD.lanes)} beats.`, lesson: 'triangle-to-pixels', picture: 'gpu/gpu', from: [50, 50, 1.05], to: [30, 45, 2.3] },
  { id: 'memory', year: '2025', name: 'And they all wait for numbers', each: PAIR / CARD.bytes, does: 'to bring them from memory', says: 'Bringing the two million numbers takes far longer than adding them, even from the quickest memory. So much of a chip today, and much of its power, is there only to feed the adders.', lesson: 'the-cost-of-moving', picture: 'mem/stack', from: [50, 45, 1.1], to: [76, 62, 2.1] },
  { id: 'made', year: 'today', name: 'Printed with light', says: 'Nobody could place billions of switches. So they are printed, layer on layer, with light that must be made from drops of tin. Without this act none of the others after 1971 would exist.', lesson: 'sand-to-chip', picture: 'fab/euv', from: [20, 60, 1.7], to: [72, 60, 1.35] },
  { id: 'laptop', year: 'today', name: 'All of it on your knees', each: PAIR / 68.3e9, does: 'with the way from memory', says: 'Relay, program, memory, cores, graphics: everything from the acts before lies in one flat box. And at its very bottom a switch still closes the way for another.', lesson: 'open-a-laptop', picture: 'zoom/rest-0', from: [50, 40, 1.5], to: [50, 62, 1.9] },
  { id: 'hall', year: '2026', name: 'A hall full again', each: 1 / FASTEST, says: 'The fastest machine of November 2026 fills a hall, as ENIAC did. In the time it has for our million, light travels about a tenth of a millimetre. So it cannot even bring the numbers. It is built for jobs a million million times larger.', lesson: 'phone-to-supercomputer', picture: 'today/hall', from: [50, 50, 1.4], to: [50, 50, 1.02] },
]

/** Seconds this act needs for the job. */
export const jobTime = (a: Act, n: number) => (a.each === undefined ? undefined : a.each * n)
/** The same in words. Below a picosecond too. */
export const words = (s: number) => (s < 1e-12 ? `${Number((s * 1e12).toPrecision(2))} ps` : human(s))
/** How far through the job after `s` seconds, 0 to 1. */
export const progress = (a: Act, n: number, s: number) => Math.min(1, s / jobTime(a, n)!)
/** Metres that light travels. */
export const light = (s: number) => 299_792_458 * s
