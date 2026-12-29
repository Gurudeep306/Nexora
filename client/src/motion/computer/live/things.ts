/*
  The things a reader takes in the hand (docs/ui/live-3d.md): what stands in each file of public/coa/parts, how it comes
  apart, and what happens inside it, step by step. The words of the parts are the ones of the pictures (`photo`), which
  also stand in where there is no 3D. Places: x right, y up, z towards the reader, in the units of the model
  (scripts/coa/parts/things.py). No React here.
*/
import { FAB } from '../beyond/fab/photos.ts'
import { PHOTOS, type Photo } from '../beyond/photo/photos.ts'
import { MACHINE_PHOTOS } from '../beyond/today/machines.ts'

export type Vec = [number, number, number]
export interface Pose { move?: Vec; /** A turn in radians about `axis` through `about`. */ turn?: number; about?: Vec; axis?: 'x' | 'y' | 'z' }
/** Something that runs from place to place: parts by name, or points. */
export interface Way { by: (string | Vec)[]; tone?: Tone; /** How high it arches between two places. */ arch?: number }
export type Tone = 'signal' | 'heat' | 'bad' | 'good' | 'light'
export interface Step { says: string; lit?: string[]; tone?: Tone; ways?: Way[]; pose?: Record<string, Pose>; /** Light that is seen only in some steps. */ show?: string[]; /** The camera goes near this part, or to this place from so far. */ near?: string | [Vec, number] }
export interface Thing {
  file: string
  photo: Photo
  /** The part in the file for each part of the picture, in the same order. */
  ids: string[]
  /** Words that differ from the picture's, because here the thing can be moved. */
  says?: string
  words?: Record<string, string>
  /** Parts that the picture does not name. */
  more?: { id: string; name: string; says: string }[]
  view: { at: Vec; far: number; turn: number; tip: number; /** How far it may be turned to each side, in radians. */ swing?: number; /** How wide it lies for its height; a narrow window steps back for it. */ wide?: number }
  table?: boolean
  /** Where the name of a part stands, if not over its middle: another piece, or a place. */
  pins?: Record<string, string | Vec>
  /** Where a part stands before it is pulled apart, if not where the file has it. */
  home?: Record<string, Vec>
  /** How the parts move when it is pulled apart; k is the number of the piece among its kind. */
  apart?: Record<string, Vec | ((k: number) => Vec)>
  hidden?: string[]
  /** What the steps show, as a title. */
  work: string
  steps: Step[]
}
export type ThingId = 'relay' | 'switches' | 'card' | 'tower' | 'nand' | 'module' | 'sand' | 'euv' | 'chiplets' | 'watch' | 'phone' | 'laptop' | 'server' | 'super'

const PULL: Record<string, Pose> = { plate: { turn: -0.072, about: [2.9, 3.25, 0] } }
const PUSH: Record<string, Pose> = { ...PULL, finger: { turn: -0.072, about: [2.9, 3.25, 0] }, 'contacts~0': { turn: 0.043, about: [-1.85, 3.62, 0] } }
const OPEN: Record<string, Pose> = { 'transistor~1': { move: [0.5, 0.75, 0.2] }, 'chip~1': { move: [0, 0.5, 0.5] } }
const PILLAR = -0.75
const LEVEL = 2.89

export const THINGS: Record<ThingId, Thing> = {
  relay: {
    file: 'relay', photo: PHOTOS.relay, ids: ['coil', 'core', 'plate', 'finger', 'contacts'],
    says: 'A switch that is moved by a current. Watch it switch, turn it round, and tap its parts.',
    pins: { coil: [0.3, 2.7, 0.8], core: [-2.9, 2.1, 0.2], finger: [-0.4, 3.45, 0.2] },
    view: { at: [0, 2.3, 0], far: 13.5, turn: -30, tip: 20 },
    apart: { coil: [0, 0, 3.4], plate: [2.0, 0, 0], finger: [0, 0.7, 0], contacts: (k) => [0, 1.5 + k * 0.75, 0] },
    work: 'One switching, slowed down',
    steps: [
      { says: 'No current in the coil. The springs stand apart, so the second circuit is open.' },
      { says: 'A small current flows through the coil. Coil and iron core are a magnet now.', lit: ['coil', 'core'], tone: 'heat' },
      { says: 'The magnet pulls the plate. It swings on its hinge towards the core.', lit: ['core', 'plate'], tone: 'heat', pose: PULL },
      { says: 'The finger goes along and lifts the lowest springs until the silver points meet.', lit: ['finger'], tone: 'heat', pose: PUSH },
      { says: 'Contact. Now another current can flow, for example into the coil of the next relay. That is how relays compute.', lit: ['contacts~0', 'contacts~1'], pose: PUSH, ways: [{ by: [[-2.7, 3.72, 0.55], [1.85, 3.85, 0.55], [1.85, 4.05, 0.55], [-2.7, 4.05, 0.55]] }] },
      { says: 'Current off: the magnet is gone, and the springs push everything back. All this takes some thousandths of a second.' },
    ],
  },
  switches: {
    file: 'switches', photo: PHOTOS.switches, ids: ['valve', 'transistor', 'chip'],
    says: 'The same job, three times: let a current pass, or hold it back. The ruler is in centimetres. Pull them apart to look inside.',
    words: { transistor: 'One switch in a metal can. The part that works is the dark crumb of germanium or silicon under the can; almost all you see is the housing and the legs.' },
    view: { at: [0.5, 3.5, 0], far: 21, turn: -12, tip: 20 },
    apart: { 'valve~1': [0, 4.6, 0], 'transistor~1': [0, 1.4, 0], 'chip~1': [0, 1.0, 0] },
    work: 'Three ways to switch',
    steps: [
      { says: 'The valve. A hot wire in the middle boils electrons off the metal round it.', lit: ['valve~2'], tone: 'heat', near: 'valve' },
      { says: 'They fly to the plate: a current flows through empty space. The switch is closed.', near: 'valve', ways: [[-3.2, -2.6], [-3.2, -3.8]].flatMap(([a, b]) => [4.3, 5.1, 5.9].map((y): Way => ({ by: [[a, y, -1.2], [b, y, -1.2]] }))) },
      { says: 'Now the wire grid between them gets a negative voltage. It pushes the electrons back, and nothing passes: open.', near: 'valve', lit: ['valve~2'], tone: 'heat' },
      { says: 'The transistor does the same in a crumb of crystal, without heat and without a vacuum. Its can is only a house.', near: 'transistor', pose: OPEN, lit: ['transistor'] },
      { says: 'The chip: thousands of such switches side by side, already wired. In 1971 it was 2,300.', near: 'chip', pose: OPEN, lit: ['chip'] },
      { says: 'And all three in one view. What shrinks is not the idea, but the room and the heat it needs.' },
    ],
  },
  card: {
    file: 'card', photo: PHOTOS.card, ids: ['gpu', 'memory', 'power', 'screens', 'bus', 'plug'],
    pins: { memory: 'memory~3', power: [5, 0.6, 0.6] },
    view: { at: [0, 0.1, 0.2], far: 19, turn: -20, tip: 44, wide: 1.5 },
    apart: { gpu: [0, 1.7, 0], memory: [0, 0.9, 0], power: [0, 0.8, 0], screens: [-1.4, 0.3, 0], plug: [0, 0.9, -0.8], bus: [0, 0, 1.0] },
    work: 'One picture on its way',
    steps: [
      { says: 'The CPU sends a list of work: which shapes to draw, and where they stand.', lit: ['bus'], ways: [{ by: ['bus', 'gpu'] }] },
      { says: 'The graphics chip fetches shapes and surface pictures from its own memory. All eight chips answer at the same time.', lit: ['memory', 'gpu'], ways: Array.from({ length: 8 }, (_, k): Way => ({ by: [`memory~${k}`, 'gpu'] })) },
      { says: 'Thousands of lanes work out the pixels. Now it needs hundreds of amperes, and the coils deliver them.', lit: ['gpu', 'power', 'plug'], tone: 'heat' },
      { says: 'The finished pixels go back into the memory, line by line.', lit: ['memory'], ways: Array.from({ length: 8 }, (_, k): Way => ({ by: ['gpu', `memory~${k}`] })) },
      { says: 'The picture leaves for the screen here, without going back to the CPU. Then it all begins again, 60 times a second or more.', lit: ['screens'], ways: [{ by: ['gpu', 'screens'] }] },
    ],
  },
  tower: {
    file: 'tower', photo: PHOTOS.stack, ids: ['layer', 'wires', 'base', 'gpu', 'slab'],
    says: 'Four towers of memory stand right beside the processor. The front one is cut open in steps. Heights are drawn far too large: a real tower is less than a millimetre high.',
    pins: { layer: [4.35, 1.4, 1.6], wires: [3.3, 0.95, 3.0], base: [4.6, 0.45, 3.95], slab: [-1, 0.3, 4.25] },
    view: { at: [0.7, 0.5, 0.6], far: 16.5, turn: 27, tip: 33 },
    apart: { layer: (k) => [0, 0.55 + k * 0.34, 0], wires: (k) => [0, 0.55 + k * 0.34, 0], base: [0, 0.45, 0], gpu: [0, 2.4, 0], slab: [0, 0.12, 0] },
    work: 'One read',
    steps: [
      { says: 'The processor needs data and asks the nearest tower.', lit: ['gpu'], ways: [{ by: [[2.2, 0.98, 2.15], [2.95, 0.3, 2.15], [3.4, 0.5, 2.15]] }] },
      { says: 'The base chip takes the order and sends it up, through copper that goes straight through every layer.', lit: ['base', 'wires'], near: [[4.0, 0.9, 2.8], 8] },
      { says: 'One layer opens a row of cells and hands over a whole page at once.', lit: ['layer~4'], near: [[4.0, 0.9, 2.8], 8] },
      { says: 'The data fall down through the wires: more than a thousand at the same time.', lit: ['wires'], near: [[4.0, 0.9, 2.8], 8], ways: Array.from({ length: 9 }, (_, i): Way => { const x = 3.4 + i * 0.24; return { by: [[x, 1.45, 2.8], [x, 0.45, 3.85]] } }) },
      { says: 'And they cross the slab of silicon to the processor, a few millimetres. Short and wide: that is the whole secret.', lit: ['slab', 'gpu'], ways: Array.from({ length: 7 }, (_, i): Way => { const z = 0.8 + i * 0.45; return { by: [[3.1, 0.36, z], [2.72, 0.36, z], [2.3, 1.02, z]] } }) },
    ],
  },
  nand: {
    file: 'nand', photo: PHOTOS.nand, ids: ['word', 'channel', 'trap', 'bit', 'stairs'],
    pins: { word: [6.3, 1.0, -0.2], trap: [2.67, 1.7, 0.1], channel: [-3.75, 3.4, 0.1] },
    view: { at: [1.2, 3.2, -1], far: 19, turn: 22, tip: 22, swing: 1.0 },
    apart: { channel: [0, 0, 2.6], trap: [0, 0, 1.4], bit: [0, 1.3, 0], stairs: [0, 1.3, 0] },
    work: 'Write one cell, and read it again',
    steps: [
      { says: 'Write: one plate gets a high voltage, about 20 volts. It is the gate of every cell on its level.', lit: ['word~4'], tone: 'heat' },
      { says: 'It pulls electrons out of the channel, through the thin blue wall, into the yellow trap.', lit: ['word~4'], tone: 'heat', near: 'trap', ways: [0.27, -0.27].map((d): Way => ({ by: [[PILLAR + d, LEVEL, 0.1], [PILLAR + d * 1.7, LEVEL, 0.1]] })) },
      { says: 'Voltage off. The electrons sit in the trap and cannot leave. They stay for years, without any power.', lit: ['trap'], tone: 'good', near: 'trap' },
      { says: 'Read: all other plates open their cells, and this one gets only a small voltage. A current tries to run down the channel.', lit: ['channel', 'word~4'], ways: [{ by: [[PILLAR, 6.7, 0.12], [PILLAR, LEVEL + 0.4, 0.12]] }] },
      { says: 'The trapped electrons hold it back: no current, that is a 0. In a pillar without them it runs through: a 1.', lit: ['bit'], ways: [{ by: [[PILLAR, 6.7, 0.12], [PILLAR, LEVEL + 0.3, 0.12]], tone: 'bad' }, { by: [[PILLAR + 1.5, 6.7, 0.12], [PILLAR + 1.5, 0, 0.12]], tone: 'good' }] },
    ],
  },
  module: {
    file: 'module', photo: PHOTOS.module, ids: ['eight', 'ninth', 'contacts'],
    pins: { eight: 'eight~3' },
    view: { at: [0, 0.3, 0], far: 16.5, turn: -13, tip: 47, wide: 1.62 },
    apart: { eight: (k) => [0, 0.7 + (k % 2) * 0.35, 0], ninth: [0, 1.9, 0], contacts: [0, 0, 0.8] },
    work: 'One word, and one wrong bit',
    steps: [
      { says: 'The processor asks for one word. Each of the eight chips gives 8 bits, all at the same time.', lit: ['eight'], ways: Array.from({ length: 8 }, (_, k): Way => ({ by: [`eight~${k}`, [(k - 4) * 1.42, 0.55, 1.5]] })) },
      { says: 'The ninth chip adds 8 check bits, which were worked out when the word was written.', lit: ['ninth'], tone: 'good', ways: [{ by: ['ninth', [5.7, 0.55, 1.5]], tone: 'good' }] },
      { says: 'Now one bit in the third chip has flipped by itself. Nothing on the outside shows it.', lit: ['eight~2'], tone: 'bad', near: 'eight~2' },
      { says: 'The processor compares word and check bits. The pattern of what does not fit names the wrong bit.', lit: ['contacts', 'eight~2', 'ninth'], tone: 'bad' },
      { says: 'It turns that bit round and goes on with the right word. The program never notices.', lit: ['eight', 'ninth'], tone: 'good' },
    ],
  },
  sand: {
    file: 'sand', photo: FAB.sand, ids: ['sand', 'crystal', 'wafer', 'chip'],
    view: { at: [-0.1, 0.9, -0.3], far: 15, turn: -4, tip: 22 },
    work: 'The way of the matter',
    steps: [
      { says: 'It begins with quartz sand: silicon and oxygen. Heat and carbon take the oxygen away.', near: 'sand' },
      { says: 'Cleaned and melted, the silicon is drawn up slowly and becomes one single crystal.', near: 'crystal', ways: [{ by: ['sand', 'crystal'], arch: 1 }] },
      { says: 'The crystal is sawn into discs and polished. In hundreds of steps the chips are printed on each disc.', near: 'wafer', ways: [{ by: ['crystal', 'wafer'], arch: 0.8 }] },
      { says: 'The disc is cut, and every good piece gets a package with contacts that a board can use.', near: 'chip', ways: [{ by: ['wafer', 'chip'], arch: 0.8 }] },
      { says: 'From sand to a chip it takes several months.' },
    ],
  },
  euv: {
    file: 'euv', photo: FAB.euv, ids: ['tin', 'laser', 'dish', 'mirrors', 'mask', 'wafer'], table: false,
    says: 'The machine that prints the finest layers, much simplified: a real one has more mirrors. Follow the light.',
    pins: { mirrors: [2.0, -1.3, 0.5], laser: [-6.7, -2.9, 0.2] },
    view: { at: [-0.5, 0.3, 0], far: 22, turn: 7, tip: 8, swing: 0.7 },
    hidden: ['light', 'laser', 'spark'],
    work: 'One flash of light',
    steps: [
      { says: 'Drops of molten tin fall from a nozzle, 50,000 every second.', lit: ['tin'], ways: [{ by: [[-5.3, 2.2, 0], [-5.3, -1.3, 0]] }] },
      { says: 'A laser hits a drop. It becomes a plasma, hotter than the surface of the sun, and sends out light of 13.5 nm.', show: ['laser', 'spark'], near: 'spark' },
      { says: 'The dish behind it gathers the light and sends it on its way.', show: ['laser', 'spark', 'light~0'], lit: ['dish'], tone: 'light' },
      { says: 'Mirrors shape it. Each swallows about a third of the light.', show: ['laser', 'spark', 'light~0', 'light~1', 'light~2'], lit: ['mirrors'], tone: 'light' },
      { says: 'The mask is a mirror with a pattern. What comes back from it carries one layer of a chip.', show: ['laser', 'spark', 'light~0', 'light~1', 'light~2', 'light~3'], near: 'mask' },
      { says: 'More mirrors make the pattern four times smaller and lay it on the wafer. Then the table moves on to the next field.', show: ['laser', 'spark', 'light'], pose: { wafer: { move: [0.35, 0, 0] } } },
    ],
  },
  chiplets: {
    file: 'chiplets', photo: FAB.stack, ids: ['cores', 'cache', 'io', 'memory', 'slab', 'carrier'],
    says: 'A processor of today with its lid off. It is made up here, but every part exists in real products. Pull it apart to see what lies below what.',
    words: { cache: 'A chip that is only memory. It lies on the one below, copper on copper, with thousands of connections on each square millimetre.' },
    pins: { cores: 'cores~0', memory: [3.3, 2.05, -1.5], slab: [-3.5, 1.1, 2.9], carrier: [4.6, 0.45, 3.9] },
    view: { at: [0, 0.8, 0], far: 17.5, turn: -28, tip: 36 },
    home: { cache: [0, -1.145, 0] },
    apart: { cache: [0, 1.7, 0], cores: [0, 1.75, 0], io: [0, 1.75, 0], memory: (k) => [0, 1.75 + k * 0.17, 0], slab: [0, 0.95, 0] },
    work: 'Where a number is found',
    steps: [
      { says: 'A core needs a number. First it looks in the memory chip that lies right on top of it: some billionths of a second.', lit: ['cache'], near: 'cache', ways: [{ by: [[1.5, 1.3, 0.2], [1.2, 1.7, -1]] }] },
      { says: 'Not there. The question goes down through copper posts into the silicon plate.', lit: ['cores~1', 'slab'], ways: [{ by: [[1.6, 1.45, -0.4], [2.3, 1.12, -0.4], [2.75, 1.12, -0.6]] }] },
      { says: 'It reaches a memory stack a few millimetres away, and a wide answer comes back.', lit: ['memory'], ways: [-2.2, -1.6, -1.0].map((z): Way => ({ by: [[2.6, 2.05, z], [2.42, 1.12, z], [1.9, 1.45, z]] })) },
      { says: 'Everything else, the drive or the network, goes through the chip for input and output, and out through the carrier to the board.', lit: ['io', 'carrier'], ways: [{ by: [[0, 1.45, 1.7], [0, 1.12, 2.85], [0, 0.45, 3.4], [0, 0.1, 4.4]] }] },
    ],
  },
  watch: {
    file: 'watch', photo: MACHINE_PHOTOS.watch, ids: ['computer', 'battery', 'screen', 'crown'],
    view: { at: [-0.9, 0.35, 0.1], far: 12, turn: -16, tip: 47 },
    apart: { screen: [-0.7, 0.8, 0], battery: [0, 1.6, 0], computer: [0, 2.3, 0], crown: [1.2, 0, 0] },
    work: 'One turn of the crown',
    steps: [
      { says: 'Asleep. Almost everything is switched off, and only a clock runs.', lit: [] },
      { says: 'You turn the crown. A small sensor sees it and wakes the processor.', lit: ['crown'], ways: [{ by: ['crown', 'computer'] }], pose: { crown: { turn: 1.4, about: [2.94, 0.6, -0.95], axis: 'x' } } },
      { says: 'Processor, memory and storage sit in one block, so everything it needs is there within a millimetre.', lit: ['computer'], near: 'computer' },
      { says: 'The new picture goes through a flat ribbon to the screen. Only the pixels that are not black need energy.', lit: ['screen'], ways: [{ by: ['computer', [0.2, 0.75, -0.75], [-1.7, 0.3, -0.7], 'screen'] }] },
      { says: 'Then it goes back to sleep. That is how the small battery lasts for a day.', lit: ['battery'], tone: 'good' },
    ],
  },
  phone: {
    file: 'phone', photo: MACHINE_PHOTOS.phone, ids: ['soc', 'flash', 'modem', 'power', 'battery', 'cameras', 'coil'],
    view: { at: [0, 0.3, -1.4], far: 24, turn: -13, tip: 48 },
    apart: { soc: [0, 1.8, 0], flash: [0, 1.5, 0], modem: [0, 1.2, 0], power: [0, 0.9, 0], battery: [0, 1.0, 0], cameras: [0, 1.6, 0], coil: [0, 1.2, -0.6] },
    work: 'You take a photo and send it',
    steps: [
      { says: 'Light falls through the lens onto a chip with millions of light cells.', lit: ['cameras'], tone: 'light', near: 'cameras', ways: [{ by: [[-5.5, 4.5, -1.2], [-5.5, 0.9, -1.2]], tone: 'light' }] },
      { says: 'The numbers run to the processor. It puts several shots together, takes out the noise and finds the faces.', lit: ['soc'], ways: [{ by: ['cameras', 'soc'] }] },
      { says: 'The finished photo goes into the flash storage, where it stays without power.', lit: ['flash'], ways: [{ by: ['soc', 'flash'] }] },
      { says: 'You send it: the modem turns the bits into radio waves.', lit: ['modem'], ways: [{ by: ['soc', 'flash', 'modem'] }, { by: ['modem', [4.6, 3.4, -3.2]] }] },
      { says: 'All of it from one battery. The power chip makes the voltage that each part needs.', lit: ['battery', 'power'], tone: 'heat', ways: [{ by: ['battery', 'power', 'soc'], tone: 'heat' }] },
      { says: 'And in the evening the coil in the back turns a changing magnetic field into current.', lit: ['coil', 'battery'], tone: 'good' },
    ],
  },
  laptop: {
    file: 'laptop', photo: MACHINE_PHOTOS.laptop, ids: ['board', 'fan', 'battery', 'ports', 'screen'],
    pins: { ports: [-6.7, 0.5, -3.2] },
    view: { at: [0, 3.6, -1.2], far: 33, turn: -24, tip: 34 },
    apart: { battery: [0, 1.0, 0.8], board: [0, 1.5, 0], fan: [0.6, 1.4, 0], ports: [0, 0.8, 0] },
    work: 'You press a key',
    steps: [
      { says: 'You press a key. A signal runs down from the keyboard to the main board.', lit: ['deck'], ways: [{ by: [[1.5, 5.5, -4.2], [0.8, 1.2, -4.3], 'board'] }] },
      { says: 'The processor finds out which letter it is and changes the picture in the memory.', lit: ['board'], near: 'board' },
      { says: 'The new picture goes to the screen: within a few hundredths of a second you see the letter.', lit: ['screen'], ways: [{ by: ['board', [0, 1.4, -4.9], [0, 4.5, -6.3]] }] },
      { says: 'All this makes heat. The fan blows it out, so the chip can keep its speed for hours.', lit: ['fan'], tone: 'heat', near: 'fan' },
      { says: 'The batteries take most of the room. The computer itself is the narrow board above them.', lit: ['battery'], tone: 'good' },
    ],
  },
  server: {
    file: 'server', photo: MACHINE_PHOTOS.server, ids: ['bare', 'cooled', 'memory', 'fans', 'drives', 'supplies', 'network'],
    pins: { memory: [0.2, 0.8, 0.6] },
    view: { at: [-0.1, 0.3, 0.4], far: 23, turn: -26, tip: 47 },
    apart: { cooled: [0, 2.4, 0], bare: [0, 1.6, 0], memory: [0, 1.2, 0], fans: [0, 1.6, 0], drives: [0, 0, 1.8], supplies: [0, 0, -1.8], network: [0, 1.6, -0.8] },
    work: 'Somebody opens your web page',
    steps: [
      { says: 'The question arrives at the network card, together with thousands of others.', lit: ['network'], ways: [{ by: [[-1.0, 0.9, -8.6], 'network'] }] },
      { says: 'One of the many cores takes it. All the others work on other people’s questions.', lit: ['bare'], ways: [{ by: ['network', 'bare'] }] },
      { says: 'It looks in the main memory first. Most answers are there already.', lit: ['memory'], ways: [{ by: [[-2.2, 0.8, 0.5], [-1.2, 0.9, 0.5]] }, { by: [[-2.2, 0.8, 0.5], [-3.5, 0.9, 0.5]] }] },
      { says: 'If not, it fetches them from a flash drive at the front: some ten thousandths of a second.', lit: ['drives'], ways: [{ by: ['drives', 'bare'] }] },
      { says: 'The answer leaves the way it came. You see the page.', lit: ['network'], ways: [{ by: ['bare', 'network', [-1.0, 0.9, -8.6]] }] },
      { says: 'And all the time air blows from front to back over everything that gets hot.', lit: ['fans'], tone: 'heat', ways: [-3.2, -1.1, 1.1, 3.2].map((x): Way => ({ by: [[x, 1.1, 7.5], [x, 1.1, -7.8]] })) },
    ],
  },
  super: {
    file: 'hall', photo: MACHINE_PHOTOS.super, ids: [],
    says: 'Not one large computer, but thousands of ordinary ones in rows of cabinets that work on one task. The ceiling has been taken off for you.',
    more: [
      { id: 'cabinets', name: 'Cabinets', says: 'Each holds dozens of flat computers, one above the other. Every one has its own processors, graphics chips and memory.' },
      { id: 'cables', name: 'Network', says: 'Glass fibre and copper join all of them. In many programs waiting for the others costs more time than computing, so this net is as important as the chips.' },
      { id: 'pipes', name: 'Water pipes', says: 'Cold water goes in through the blue ones and warm water comes back through the red ones. Air alone could not carry so much heat away.' },
    ],
    pins: { cabinets: [-1.75, 2.3, -2.2], pipes: [1.7, 2.9, -8], cables: [-1.09, 2.95, -5] },
    view: { at: [0, 1.4, -5], far: 17, turn: -14, tip: 24 },
    apart: { cables: [0, 1.6, 0], pipes: [0, 2.8, 0] },
    work: 'One weather forecast',
    steps: [
      { says: 'The sky is cut into millions of boxes, and every computer gets a few thousand of them.', lit: ['cabinets'], ways: [{ by: [[0, 2.9, 2], [0, 2.9, -19]] }] },
      { says: 'Each works out what happens in its own boxes during the next minute.', lit: ['cabinets'], tone: 'good' },
      { says: 'Then neighbours tell each other what went on at the edges. Nobody can go on before that is done.', lit: ['cables'], ways: [-4, -9, -14].flatMap((z): Way[] => [{ by: [[-1.7, 2.3, z], [-1.09, 2.95, z], [-1.09, 2.95, z - 4], [-1.7, 2.3, z - 4]] }, { by: [[1.7, 2.3, z], [1.09, 2.95, z], [1.09, 2.95, z - 3], [1.7, 2.3, z - 3]] }]) },
      { says: 'And so on, minute by minute, for ten days ahead. All of the electricity ends as heat, and the water carries it out.', lit: ['pipes'], tone: 'heat' },
    ],
  },
}

export interface Part { id: string; name: string; says: string }
export const partsOf = (t: Thing): Part[] => [...t.ids.map((id, i) => ({ id, name: t.photo.parts[i].name, says: t.words?.[id] ?? t.photo.parts[i].says })), ...(t.more ?? [])]
/** Whether a piece (`memory~3`) belongs to what is named (`memory`, or `memory~3`). */
export const isOf = (piece: string, name: string) => piece === name || piece.startsWith(`${name}~`)
