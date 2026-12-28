/*
  The zoom from a laptop to a transistor: what stands at each stop. Boxes on a plate, y up, x to the right, z towards
  the reader; one part of each stop is the door to the next, and has the shape of its plate, so the way in has no
  jump. Colours are the five parts of every computer. No drawing here (scene.ts draws it).
*/
import { CHIP, COUNT, DOOR_BIT, GATES, side } from './logic.ts'

/** The five parts of every computer, and what only holds, cools or feeds them. */
export type Role = 'input' | 'output' | 'memory' | 'control' | 'arithmetic' | 'other'
export const ROLES: Record<Role, string> = { input: 'Input', output: 'Output', memory: 'Memory', control: 'Control', arithmetic: 'Arithmetic', other: 'Power, cooling, wiring' }

export interface Box { x: number; z: number; w: number; d: number; y: number; h: number; round?: boolean; /** Turned back round its lower far edge, in degrees. */ tilt?: number }
export interface Part extends Box {
  id: string
  name: string
  role: Role
  says: string
  /** How far it rises when the stop is taken apart. */
  up?: number
  /** How far it moves to the back at the same time, so that it does not hide what lay under it. */
  back?: number
  /** Small boxes on it that belong to it: keys, pins. Relative to its centre and its top. */
  extra?: Box[]
  /** Not written in the drawing, because its neighbours look the same; still in the list and on a tap. */
  quiet?: boolean
}
/** `sig` is the signal it carries: an input, or the gate it comes out of. */
export interface Wire { id: string; sig: string; to: string; points: [x: number, z: number][] }
export interface Stop {
  id: string
  name: string
  title: string
  says: string
  /** Metres from side to side, and what else is as wide. */
  size: number
  about: string
  plate: [w: number, d: number]
  parts: Part[]
  door?: string
  wires?: Wire[]
}

const row = (n: number, gap: number) => Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * gap)
const keys: Box[] = row(5, 0.72).flatMap((z, r) => (r === 4 ? [{ x: 0, z, w: 4.6, d: 0.56, y: 0, h: 0.1 }, ...[-4.9, -4, -3.1, 3.1, 4, 4.9].map((x) => ({ x, z, w: 0.74, d: 0.56, y: 0, h: 0.1 }))] : row(12, 0.9).map((x) => ({ x, z, w: 0.74, d: 0.56, y: 0, h: 0.1 }))))

const laptop: Stop = {
  id: 'laptop', name: 'Laptop', title: 'A laptop, opened', size: 0.3, about: 'as long as a ruler',
  says: 'Most of the space is battery. The computer itself is the narrow board at the back.',
  plate: [15, 10], door: 'board',
  parts: [
    { id: 'case', name: 'Bottom case', role: 'other', x: 0, z: 0, w: 15, d: 10, y: 0, h: 0.16, says: 'Holds everything, and carries heat away.', quiet: true },
    { id: 'board', name: 'Main board', role: 'control', x: 0, z: -3.2, w: 7.5, d: 2.5, y: 0.2, h: 0.14, up: 0.9, says: 'Connects every part to every other. The processor and the memory sit on it.' },
    { id: 'fan', name: 'Fan', role: 'other', x: 5.6, z: -3.2, w: 2.4, d: 2.4, y: 0.2, h: 0.3, round: true, up: 0.9, says: 'Blows the heat of the processor out. Some laptops need none.' },
    { id: 'ports', name: 'Ports', role: 'input', x: -5.6, z: -3.2, w: 2.2, d: 2.2, y: 0.2, h: 0.3, up: 0.9, says: 'USB, charging and sound: ways in and ways out.' },
    { id: 'battery', name: 'Battery', role: 'other', x: 0, z: 1.6, w: 12.6, d: 5.4, y: 0.2, h: 0.36, up: 0.5, says: 'Feeds everything when no cable is there. It is the largest and heaviest part.', extra: row(4, 3.1).map((x) => ({ x, z: 0, w: 2.9, d: 5, y: 0, h: 0.05 })) },
    { id: 'keyboard', name: 'Keyboard', role: 'input', x: 0, z: -1.6, w: 13.6, d: 4.4, y: 0.66, h: 0.12, up: 6.6, back: 3.4, says: 'Each key closes a contact. A small controller sends the number of the key to the processor.', extra: keys },
    { id: 'touchpad', name: 'Touchpad', role: 'input', x: 0, z: 2.9, w: 4.8, d: 3, y: 0.66, h: 0.1, up: 6.6, back: 3.4, says: 'Feels where your finger changes the electric field above a grid of wires.' },
    { id: 'screen', name: 'Screen', role: 'output', x: 0, z: -4.95, w: 14.6, d: 0.16, y: 0.5, h: 8.6, tilt: 16, says: 'Millions of pixels, each made of a red, a green and a blue light, set again 60 times a second or more.', extra: [{ x: 0, z: 0.1, w: 14, d: 0.04, y: -8.35, h: 8 }] },
  ],
}
const board: Stop = {
  id: 'board', name: 'Board', title: 'The main board', size: 0.15, about: 'half a ruler',
  says: 'A thin plate with many layers of copper wire. Every chip on it does one job.',
  plate: [12, 4], door: 'package',
  parts: [
    { id: 'plate', name: 'Circuit board', role: 'other', x: 0, z: 0, w: 12, d: 4, y: 0, h: 0.1, says: 'Glass fibre and copper: the wires between the chips lie inside it.', quiet: true },
    { id: 'package', name: 'Processor package', role: 'control', x: -0.6, z: 0, w: 2.4, d: 2.4, y: 0.1, h: 0.26, says: 'The processor chip with the main memory beside it, in one closed part.' },
    { id: 'ssd', name: 'Flash storage', role: 'memory', x: 3, z: -0.85, w: 1.9, d: 1.4, y: 0.1, h: 0.2, says: 'Keeps your files and programs without power. This is what an SSD is made of.' },
    { id: 'ssd2', name: 'Flash storage, second chip', role: 'memory', x: 3, z: 0.85, w: 1.9, d: 1.4, y: 0.1, h: 0.2, says: 'Two chips are read at the same time, so together they are faster.', quiet: true },
    { id: 'firmware', name: 'Firmware chip', role: 'memory', x: -2.9, z: 1.2, w: 0.7, d: 0.5, y: 0.1, h: 0.14, says: 'Holds the first program that runs when you press the power button.' },
    { id: 'power', name: 'Voltage converters', role: 'other', x: -0.6, z: -1.62, w: 3.4, d: 0.44, y: 0.1, h: 0.24, says: 'Turn the battery’s voltage into the much lower one the processor needs, and carry the large current.', extra: row(6, 0.55).map((x) => ({ x, z: 0, w: 0.42, d: 0.36, y: 0, h: 0.08 })) },
    { id: 'wifi', name: 'Wi-Fi and Bluetooth', role: 'input', x: -4.4, z: -0.7, w: 1.5, d: 1.3, y: 0.1, h: 0.18, says: 'A radio: turns bits into waves, and waves into bits.' },
    { id: 'usb', name: 'USB controller', role: 'input', x: 5.1, z: 0, w: 0.9, d: 0.9, y: 0.1, h: 0.16, says: 'Talks to whatever you plug in.' },
    { id: 'sound', name: 'Sound chip', role: 'output', x: -4.6, z: 1.2, w: 0.8, d: 0.6, y: 0.1, h: 0.14, says: 'Turns numbers into a voltage for the speakers, tens of thousands of times a second.' },
  ],
}
const balls: Box[] = row(9, 0.92).flatMap((x) => row(9, 0.92).map((z) => ({ x, z, w: 0.42, d: 0.42, y: -0.92, h: 0.3, round: true })))
const pack: Stop = {
  id: 'package', name: 'Package', title: 'Inside the processor package', size: 0.03, about: 'a little wider than a ₹10 coin',
  says: 'The chip is the bare square of silicon. The rest protects it, cools it and leads its wires out.',
  plate: [9, 9], door: 'chip',
  parts: [
    { id: 'base', name: 'Carrier', role: 'other', x: 0, z: 0, w: 9, d: 9, y: 0, h: 0.4, says: 'A tiny circuit board. It spreads the thousands of contacts of the chip until solder balls fit under them.', extra: balls },
    { id: 'chip', name: 'The chip', role: 'control', x: -1.7, z: 0, w: 3.6, d: 3.6, y: 0.4, h: 0.22, says: `Silicon, about 1 cm on a side, with ${CHIP.transistors / 1e9} billion transistors.` },
    { id: 'ram1', name: 'Main memory', role: 'memory', x: 2.4, z: -1.95, w: 2.6, d: 3.4, y: 0.4, h: 0.4, says: 'Memory chips right beside the processor: short wires need less energy.' },
    { id: 'ram2', name: 'Main memory, second stack', role: 'memory', x: 2.4, z: 1.95, w: 2.6, d: 3.4, y: 0.4, h: 0.4, says: 'Both stacks are read at the same time.', quiet: true },
    { id: 'lid', name: 'Heat spreader', role: 'other', x: 0, z: 0, w: 8.4, d: 8.4, y: 0.92, h: 0.2, up: 3.2, back: 6.5, says: 'Metal that takes the heat of the small chip and spreads it over a larger area.' },
  ],
}
const grid = (id: string, name: string, role: Role, says: string, at: { x: number; z: number; cols: number; rows: number; w: number; d: number; gap?: number }, first?: string): Part[] => {
  const g = at.gap ?? 0.14
  return row(at.rows, at.d + g).flatMap((z, r) => row(at.cols, at.w + g).map((x, c) => ({ id: r + c ? `${id}${r * at.cols + c + 1}` : (first ?? id), name: r + c ? `${name} ${r * at.cols + c + 1}` : name, role, says, x: at.x + x, z: at.z + z, w: at.w, d: at.d, y: 0.2, h: 0.3, quiet: r + c > 0 })))
}
const chip: Stop = {
  id: 'chip', name: 'Chip', title: 'The floor of the chip', size: Math.sqrt(CHIP.area) / 1000, about: 'as wide as a fingernail',
  says: 'Not one processor but many: a few large cores, small ones that save energy, a GPU, and memory between them.',
  plate: [10, 10], door: 'core',
  parts: [
    { id: 'silicon', name: 'Silicon', role: 'other', x: 0, z: 0, w: 10, d: 10, y: 0, h: 0.2, says: 'One piece of silicon. Every block is only a different pattern on it.', quiet: true },
    ...grid('core', 'Large CPU core', 'arithmetic', 'Runs one or two programs as fast as it can. The next stop goes inside this one.', { x: -2.8, z: -3.3, cols: 2, rows: 2, w: 1.75, d: 1.4 }),
    { id: 'l2', name: 'Cache of the large cores', role: 'memory', x: -2.8, z: -1.0, w: 3.64, d: 1.3, y: 0.2, h: 0.3, says: 'Fast memory that the large cores share. What they used last stays here.' },
    ...grid('small', 'Small CPU core', 'arithmetic', 'Slower, but needs far less energy: for everything that only waits or runs in the background.', { x: -3.3, z: 1.05, cols: 4, rows: 1, w: 0.62, d: 0.9, gap: 0.1 }),
    { id: 'npu', name: 'Neural engine', role: 'arithmetic', x: -2.8, z: 3.15, w: 3.64, d: 2.4, y: 0.2, h: 0.3, says: 'Sixteen small units that only multiply and add: for speech, photos and other AI work.' },
    { id: 'slc', name: 'Cache for all', role: 'memory', x: 0.15, z: -0.55, w: 1.6, d: 7, y: 0.2, h: 0.3, says: 'The last fast memory before the long way to main memory. CPU, GPU and neural engine share it.' },
    ...grid('gpu', 'GPU core', 'arithmetic', 'Runs the same small program for many pixels at once.', { x: 2.7, z: -0.9, cols: 2, rows: 4, w: 1.4, d: 1.45, gap: 0.12 }),
    { id: 'media', name: 'Video and display', role: 'output', x: 2, z: 3.75, w: 2.4, d: 1.2, y: 0.2, h: 0.3, says: 'Unpacks video with fixed circuits and sends the finished picture to the screen.' },
    { id: 'io', name: 'Input and output', role: 'input', x: 3.95, z: 3.75, w: 1.2, d: 1.2, y: 0.2, h: 0.3, says: 'The way to storage, USB and the network.' },
    { id: 'ram', name: 'Memory control', role: 'control', x: 4.55, z: -0.9, w: 0.5, d: 6.8, y: 0.2, h: 0.3, says: 'Opens and closes the rows of the memory chips beside this one.' },
    { id: 'fabric', name: 'The network on the chip', role: 'control', x: 0.15, z: 3.95, w: 1.0, d: 0.8, y: 0.2, h: 0.3, says: 'Carries data between all blocks, like roads between houses.' },
  ],
}
const core: Stop = {
  id: 'core', name: 'Core', title: 'Inside one CPU core', size: 0.0018, about: 'about the head of a pin',
  says: 'Only a small part calculates. Most of a core finds work, guesses, sorts and remembers, so that the calculators never wait.',
  plate: [10, 8], door: 'adder',
  parts: [
    { id: 'floor', name: 'Silicon', role: 'other', x: 0, z: 0, w: 10, d: 8, y: 0, h: 0.2, says: 'The same silicon, seen closer.', quiet: true },
    { id: 'icache', name: 'Instruction cache', role: 'memory', x: -3.5, z: -2.7, w: 2.6, d: 2.2, y: 0.2, h: 0.3, says: 'Keeps the instructions of the running program close.' },
    { id: 'guess', name: 'Branch predictor', role: 'control', x: -0.95, z: -2.7, w: 2.1, d: 2.2, y: 0.2, h: 0.3, says: 'Guesses which way the program will go, before it is known.' },
    { id: 'decode', name: 'Decoder', role: 'control', x: 1.35, z: -2.7, w: 2.1, d: 2.2, y: 0.2, h: 0.3, says: 'Reads up to 8 instructions in one cycle and works out what each one needs.' },
    { id: 'window', name: 'Waiting window', role: 'control', x: 3.7, z: -1.65, w: 2.2, d: 4.3, y: 0.2, h: 0.3, says: 'Hundreds of instructions wait here for their inputs. Whatever is ready may go first.' },
    { id: 'regs', name: 'Registers', role: 'memory', x: 1.45, z: -0.55, w: 1.9, d: 1.6, y: 0.2, h: 0.3, says: 'The numbers in use right now.' },
    { id: 'adder', name: 'One adder', role: 'arithmetic', x: -0.45, z: -0.75, w: 1, d: 1, y: 0.2, h: 0.3, says: 'Adds two numbers of 64 bits. In truth it is hundreds of times smaller than the core; here it is drawn large enough to tap.' },
    { id: 'alus', name: 'Other whole-number units', role: 'arithmetic', x: -2.95, z: -0.55, w: 3.7, d: 1.6, y: 0.2, h: 0.3, says: 'More adders, and units that shift, compare and multiply. Six can work in the same cycle.' },
    { id: 'vector', name: 'Units for fractions and vectors', role: 'arithmetic', x: -2.4, z: 2.05, w: 4.8, d: 3, y: 0.2, h: 0.3, says: 'Multiply and add numbers with a point, several with one instruction.' },
    { id: 'load', name: 'Load and store', role: 'control', x: 1.3, z: 2.05, w: 2.2, d: 3, y: 0.2, h: 0.3, says: 'Fetches numbers from memory and writes them back, in an order that nobody can tell from the right one.' },
    { id: 'dcache', name: 'Data cache', role: 'memory', x: 3.7, z: 2.2, w: 2.2, d: 2.7, y: 0.2, h: 0.3, says: 'Keeps the numbers of the running program close.' },
  ],
}
/** The columns run like a snake, so that each carry has only one step to go. */
export const cellAt = (bit: number): [x: number, z: number] => {
  const r = Math.floor(bit / 8)
  const c = bit % 8
  return [((r % 2 ? 7 - c : c) - 3.5) * 1.1, (3.5 - r) * 1.1]
}
const adder: Stop = {
  id: 'adder', name: 'Adder', title: 'An adder for 64 bits', size: side(COUNT.adder), about: 'a hair is about twenty times wider',
  says: `64 equal columns, one for each bit. Each hands its carry to the next. Built this simply it has ${COUNT.adder.toLocaleString('en')} transistors, as many as the whole first microprocessor of 1971. Real adders spend more, to be faster.`,
  plate: [9.2, 9.2], door: `bit${DOOR_BIT}`,
  parts: [
    { id: 'floor', name: 'Silicon', role: 'other', x: 0, z: 0, w: 9.2, d: 9.2, y: 0, h: 0.2, says: 'The same silicon, seen closer.', quiet: true },
    ...Array.from({ length: 64 }, (_, i): Part => {
      const [x, z] = cellAt(i)
      return { id: `bit${i}`, name: `Bit ${i}`, role: 'arithmetic', x, z, w: 0.96, d: 0.96, y: 0.2, h: 0.24, quiet: i !== DOOR_BIT, says: `Adds the two bits of place ${i} and the carry from ${i ? `place ${i - 1}` : 'nowhere: it is the first'}.` }
    }),
  ],
}
const GATE_AT: Record<string, [number, number]> = { g1: [-2.9, 2.6], g2: [-2.9, -0.1], g3: [-2.9, -2.8], g4: [0, -1.5], g5: [0, 1.4], g6: [2.9, -2.8], g7: [2.9, -0.1], g8: [2.9, 2.6], g9: [0, 4] }
const pad = (id: string, x: number, z: number): Part => ({ id, name: id === 'c' ? 'Carry in' : `Input ${id}`, role: 'input', x, z, w: 0.5, d: 0.5, y: 0.2, h: 0.4, says: id === 'c' ? 'The carry of the column before. Tap to change it.' : `This place of the ${id === 'a' ? 'first' : 'second'} number. Tap to change it.` })
const GATE_SAYS: Record<string, string> = {
  g1: '0 only when a and b are both 1. It helps with the sum, and it knows that a carry is made here.', g2: 'Helps to find out whether a and b differ.', g3: 'Helps to find out whether a and b differ.',
  g4: '1 when a and b are different.', g5: '0 when a and b differ and a carry comes in: then the carry is passed on.', g6: 'Helps to add the carry.', g7: 'Helps to add the carry.', g8: 'The sum of this column.', g9: 'The carry for the next column.',
}
const bitStop: Stop = {
  id: 'bit', name: 'One bit', title: 'One column: nine NAND gates', size: side(COUNT.column), about: 'one wave of green light is as long',
  says: 'Two bits and a carry go in, a sum and a carry come out. All nine gates are the same kind.',
  plate: [9.6, 9.6], door: 'g1',
  parts: [
    { id: 'floor', name: 'Silicon', role: 'other', x: 0, z: 0, w: 9.6, d: 9.6, y: 0, h: 0.2, says: 'The same silicon, seen closer.', quiet: true },
    ...GATES.map(([id], i): Part => ({ id, name: id === 'g8' ? 'Sum' : id === 'g9' ? 'Carry out' : `NAND ${i + 1}`, role: 'arithmetic', x: GATE_AT[id][0], z: GATE_AT[id][1], w: 1.5, d: 1.5, y: 0.2, h: 0.4, says: GATE_SAYS[id] })),
    pad('a', -4.4, 3), pad('b', -4.4, -2.4), pad('c', -1.2, -4.4),
  ],
  wires: [
    ['a', 'g1', [-4.4, 3], [-3.65, 3]], ['a', 'g2', [-4.4, 3], [-4, 3], [-4, 0.2], [-3.65, 0.2]],
    ['b', 'g3', [-4.4, -2.4], [-3.65, -2.4]], ['b', 'g1', [-4.4, -2.4], [-3.85, -2.4], [-3.85, 2.2], [-3.65, 2.2]],
    ['g1', 'g2', [-2.15, 2.6], [-1.9, 2.6], [-1.9, -0.4], [-2.15, -0.4]], ['g1', 'g3', [-2.15, 2.6], [-1.9, 2.6], [-1.9, -2.5], [-2.15, -2.5]],
    ['g1', 'g9', [-2.15, 2.6], [-1.6, 2.6], [-1.6, 4], [-0.75, 4]],
    ['g2', 'g4', [-2.15, 0.1], [-1.5, 0.1], [-1.5, -1.2], [-0.75, -1.2]], ['g3', 'g4', [-2.15, -3.1], [-1.5, -3.1], [-1.5, -1.8], [-0.75, -1.8]],
    ['g4', 'g5', [0.75, -1.5], [1.1, -1.5], [1.1, 1.1], [0.75, 1.1]], ['g4', 'g6', [0.75, -1.5], [1.1, -1.5], [1.1, -3.1], [2.15, -3.1]],
    ['g5', 'g6', [0.75, 1.7], [1.4, 1.7], [1.4, -2.5], [2.15, -2.5]], ['g5', 'g7', [0.75, 1.7], [1.4, 1.7], [1.4, 0.2], [2.15, 0.2]],
    ['g5', 'g9', [0.75, 1.7], [1.4, 1.7], [1.4, 3.7], [0.75, 3.7]],
    ['c', 'g5', [-1.2, -4.4], [-1.2, 1.4], [-0.75, 1.4]], ['c', 'g7', [-1.2, -4.4], [-1.2, -4.2], [1.7, -4.2], [1.7, -0.4], [2.15, -0.4]],
    ['g6', 'g8', [3.65, -2.8], [4.1, -2.8], [4.1, 2.3], [3.65, 2.3]], ['g7', 'g8', [3.65, -0.1], [3.9, -0.1], [3.9, 2], [3.65, 2]],
  ].map(([sig, to, ...points]) => ({ id: `${sig}-${to}`, sig, to, points }) as Wire),
}
const gate: Stop = {
  id: 'gate', name: 'Gate', title: 'One NAND gate: four switches', size: side(COUNT.gate), about: 'too small for any light microscope',
  says: 'The output is joined either to the supply (1) or to the ground (0), never to both. The inputs decide which.',
  plate: [9, 9], door: 'na',
  parts: [
    { id: 'floor', name: 'Silicon', role: 'other', x: 0, z: 0, w: 9, d: 9, y: 0, h: 0.2, says: 'The same silicon, seen closer.', quiet: true },
    { id: 'vdd', name: 'Supply', role: 'other', x: 0, z: -3.9, w: 8.4, d: 0.6, y: 0.2, h: 0.3, says: 'The wire that stands for 1.' },
    { id: 'pa', name: 'Upper switch a', role: 'control', x: -2.2, z: -2, w: 2.6, d: 1.8, y: 0.2, h: 0.5, says: 'Closed when a is 0. Then the output is joined to the supply.' },
    { id: 'pb', name: 'Upper switch b', role: 'control', x: 2.2, z: -2, w: 2.6, d: 1.8, y: 0.2, h: 0.5, says: 'Closed when b is 0. One of the two upper switches is enough.' },
    { id: 'out', name: 'Output', role: 'output', x: 0, z: -0.2, w: 7.4, d: 0.6, y: 0.2, h: 0.3, says: 'Joined to the supply it is 1, joined to the ground it is 0.' },
    { id: 'na', name: 'Lower switch a', role: 'control', x: -2.2, z: 1.7, w: 2.6, d: 1.8, y: 0.2, h: 0.5, says: 'Closed when a is 1. Both lower switches must be closed to reach the ground. The next stop goes inside this one.' },
    { id: 'nb', name: 'Lower switch b', role: 'control', x: 2.2, z: 1.7, w: 2.6, d: 1.8, y: 0.2, h: 0.5, says: 'Closed when b is 1.' },
    { id: 'gnd', name: 'Ground', role: 'other', x: 0, z: 3.9, w: 8.4, d: 0.6, y: 0.2, h: 0.3, says: 'The wire that stands for 0.' },
    pad('a', -4.2, 0.75), pad('b', 4.2, 0.75),
  ],
  wires: [
    ['vdd', 'pa', [-2.2, -3.6], [-2.2, -2.9]], ['vdd', 'pb', [2.2, -3.6], [2.2, -2.9]], ['pa', 'out', [-2.2, -1.1], [-2.2, -0.5]], ['pb', 'out', [2.2, -1.1], [2.2, -0.5]],
    ['na', 'out', [-2.2, 0.8], [-2.2, 0.1]], ['nb', 'na', [0.9, 1.7], [-0.9, 1.7]], ['gnd', 'nb', [2.2, 3.6], [2.2, 2.6]],
    ['a', 'pa', [-4.2, 0.75], [-4.2, -2], [-3.5, -2]], ['a', 'na', [-4.2, 0.75], [-4.2, 1.7], [-3.5, 1.7]], ['b', 'pb', [4.2, 0.75], [4.2, -2], [3.5, -2]], ['b', 'nb', [4.2, 0.75], [4.2, 1.7], [3.5, 1.7]],
  ].map(([sig, to, ...points]) => ({ id: `${sig}-${to}`, sig, to, points }) as Wire),
}
const transistor: Stop = {
  id: 'transistor', name: 'Transistor', title: 'One transistor: a switch without moving parts', size: side(1), about: 'a few hundred atoms side by side',
  says: 'The gate lies over two thin fins of silicon. A voltage on it pulls charge into the fins, and current can pass. No voltage, no current.',
  plate: [13, 9],
  parts: [
    { id: 'floor', name: 'Silicon', role: 'other', x: 0, z: 0, w: 13, d: 9, y: 0, h: 0.3, says: 'The ground the switch is built on, with glass between the fins so that nothing leaks.', quiet: true },
    { id: 'fin1', name: 'Fin', role: 'arithmetic', x: 0, z: -1.3, w: 11, d: 0.7, y: 0.3, h: 2, says: 'The way for the current. It stands upright, so that the gate can hold it from three sides.' },
    { id: 'fin2', name: 'Second fin', role: 'arithmetic', x: 0, z: 1.3, w: 11, d: 0.7, y: 0.3, h: 2, says: 'Two fins carry twice the current.', quiet: true },
    { id: 'source', name: 'Source', role: 'input', x: -4.6, z: 0, w: 2, d: 4.6, y: 0.3, h: 2.4, says: 'Here the current comes from.' },
    { id: 'gate', name: 'Gate', role: 'control', x: 0, z: 0, w: 1.8, d: 7, y: 0.3, h: 3, says: 'The handle of the switch. It never touches the fins: a layer of insulator a few atoms thick lies between.' },
    { id: 'drain', name: 'Drain', role: 'output', x: 4.6, z: 0, w: 2, d: 4.6, y: 0.3, h: 2.4, says: 'Here the current leaves.' },
  ],
}

export const STOPS: Stop[] = [laptop, board, pack, chip, core, adder, bitStop, gate, transistor]

/** How many times narrower the next stop really is. The drawing cannot keep that scale: it says so in words. */
export const smaller = (i: number) => STOPS[i].size / STOPS[i + 1].size

/** The door of a stop, and the similarity that lays the next plate exactly on it, both in plates 10 wide. */
export function doorOf(i: number): { x: number; z: number; y: number; s: number } | null {
  const stop = STOPS[i]
  const p = stop.parts.find((q) => q.id === stop.door)
  if (!p) return null
  const k = 10 / stop.plate[0]
  return { x: p.x * k, z: p.z * k, y: (p.y + p.h) * k, s: (p.w * k) / 10 }
}
