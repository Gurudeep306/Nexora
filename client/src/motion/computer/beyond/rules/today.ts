/*
  Computer Organisation, beyond: what happens in a computer of today. Which blocks of the chip an app wakes, what wakes
  what after the power button, what lies between a key and the screen, and five machines side by side. No drawing here.
  The parts are those of ../zoom/stops.ts; figures with a source have it in docs/gate/coa/BEYOND.md.
*/

/* ------------------------------------------------------- blocks of a chip */

export const CORES = ['core', 'core2', 'core3', 'core4', 'small', 'small2', 'small3', 'small4']
export const GPU = ['gpu', 'gpu2', 'gpu3', 'gpu4', 'gpu5', 'gpu6', 'gpu7', 'gpu8']
/** Everything that can sleep or be awake on the chip. */
export const BLOCKS = [...CORES, 'l2', 'npu', 'slc', ...GPU, 'media', 'io', 'ram', 'fabric']
/** Blocks that a reader can do without, to see who has to do their work. */
export type Special = 'media' | 'npu' | 'gpu'
export const SPECIAL: Record<Special, string> = { media: 'video block', npu: 'neural engine', gpu: 'GPU' }

export interface Hop { at: string[]; name: string; says: string; /** The block without which the cores have to do this. */ by?: Special }
export type AppId = 'page' | 'film' | 'photo' | 'game' | 'call'
export const APPS: Record<AppId, { name: string; hops: Hop[] }> = {
  page: { name: 'read a page', hops: [
    { at: ['small'], name: 'Small core', says: 'Nothing moves. One small core looks now and then whether you touch something.' },
    { at: ['ram', 'media'], name: 'Display', says: 'The screen wants its picture again and again. The display part reads the old one from memory and sends it. No core is needed for that.', by: 'media' },
  ] },
  film: { name: 'watch a film', hops: [
    { at: ['io'], name: 'Input', says: 'The film comes in packed, a hundred times smaller than its pictures.' },
    { at: ['ram', 'fabric'], name: 'Memory', says: 'It waits in the main memory.' },
    { at: ['media'], name: 'Video block', says: 'A circuit that can do nothing else unpacks picture after picture.', by: 'media' },
    { at: ['small'], name: 'Small core', says: 'One small core only says which piece comes next.' },
    { at: ['ram', 'media'], name: 'Display', says: 'The finished picture goes out to the screen. The large cores have slept all the time.', by: 'media' },
  ] },
  photo: { name: 'blur a background', hops: [
    { at: ['io', 'ram'], name: 'Input', says: 'The photo is fetched from flash into the main memory.' },
    { at: ['core', 'l2'], name: 'Large core', says: 'Your tap must be answered at once. A large core wakes, starts the work and sleeps again.' },
    { at: ['npu', 'slc'], name: 'Neural engine', says: 'It finds out which pixels belong to the person: billions of products.', by: 'npu' },
    { at: ['gpu', 'gpu2', 'gpu3', 'gpu4', 'slc'], name: 'GPU', says: 'The same small sum for each other pixel: mix it with its neighbours.', by: 'gpu' },
    { at: ['ram', 'media'], name: 'Display', says: 'The new picture goes to the screen.', by: 'media' },
  ] },
  game: { name: 'play a game', hops: [
    { at: ['core', 'core2', 'l2'], name: 'Large cores', says: 'Who is where, who hits whom: rules full of questions. That is work for large cores.' },
    { at: ['slc', 'fabric'], name: 'Cache for all', says: 'The list of what must be drawn goes to the GPU without leaving the chip.' },
    { at: [...GPU, 'ram'], name: 'GPU', says: 'All its cores work out the light for millions of pixels. The memory is busy too.', by: 'gpu' },
    { at: ['ram', 'media'], name: 'Display', says: 'Out to the screen, and all over again, 60 times a second or more. That is why the fan starts.', by: 'media' },
  ] },
  call: { name: 'make a video call', hops: [
    { at: ['io', 'ram'], name: 'Input', says: 'Camera and microphone deliver.' },
    { at: ['npu'], name: 'Neural engine', says: 'It takes the noise of the street out of your voice.', by: 'npu' },
    { at: ['media'], name: 'Video block', says: 'It packs your picture, and unpacks those of the others at the same time.', by: 'media' },
    { at: ['small', 'small2', 'io'], name: 'Small cores', says: 'They cut everything into packets for the network. That is easy, but it never ends.' },
  ] },
}
/** Who does one hop, when the blocks in `off` are missing. */
export function worker(hop: Hop, off: ReadonlySet<Special>): { at: string[]; cores: boolean } {
  if (!hop.by || !off.has(hop.by)) return { at: hop.at, cores: false }
  const gone = hop.by === 'gpu' ? GPU : [hop.by]
  // Neural networks and pictures go to the GPU before they go to the cores.
  if (hop.by === 'npu' && !off.has('gpu')) return { at: [...hop.at.filter((b) => b !== 'npu'), ...GPU], cores: false }
  return { at: [...new Set([...hop.at.filter((b) => !gone.includes(b)), ...CORES])], cores: true }
}

/* -------------------------------------------------------- the power button */

export type Fault = 'none' | 'firmware' | 'memory' | 'disk' | 'driver'
export const FAULTS: Record<Fault, string> = { none: 'nothing', firmware: 'the firmware', memory: 'the main memory', disk: 'the system on the disk', driver: 'a driver' }
export type Shows = 'dark' | 'logo' | 'disk' | 'text' | 'panic' | 'desktop'
export interface Stage { id: string; name: string; scene: 'board' | 'package' | 'whole'; lit: string[]; shows: Shows; says: string; /** Missing, it ends here, with this on the screen. */ breaks?: { by: Fault; shows: Shows; says: string } }
export const BOOT: Stage[] = [
  { id: 'power', name: 'Power', scene: 'board', lit: ['power'], shows: 'dark', says: 'The button only asks a small controller. It switches on the voltages, one after the other, and waits until each is steady.' },
  { id: 'reset', name: 'First instruction', scene: 'board', lit: ['firmware', 'package'], shows: 'dark', says: 'One core wakes. It knows nothing, only one fixed address. There lies the firmware, a small program in a chip of its own.', breaks: { by: 'firmware', shows: 'dark', says: 'The core reads empty cells and stops. The fan runs, the screen stays dark, and nobody is there to tell you why.' } },
  { id: 'cache', name: 'Cache as memory', scene: 'whole', lit: ['core', 'l2'], shows: 'dark', says: 'The main memory does not work yet. So the core uses its own cache as a scratch pad.' },
  { id: 'memory', name: 'Main memory', scene: 'package', lit: ['ram1', 'ram2', 'chip'], shows: 'dark', says: 'The firmware tries out at which moment the memory chips can be read safely, and sets them up. Now there is room.', breaks: { by: 'memory', shows: 'dark', says: 'Without main memory there is no room for a picture either. Many machines now blink or beep in a pattern that stands for the fault.' } },
  { id: 'devices', name: 'Devices', scene: 'board', lit: ['usb', 'wifi', 'ssd', 'sound'], shows: 'logo', says: 'It looks who is there: screen, keyboard, storage. The first picture appears.' },
  { id: 'loader', name: 'Loader', scene: 'board', lit: ['ssd', 'package'], shows: 'logo', says: 'The firmware finds a small program on the disk and checks its signature. This loader copies the kernel into the main memory.', breaks: { by: 'disk', shows: 'disk', says: 'The firmware works, so it can at least tell you: there is nothing to start.' } },
  { id: 'kernel', name: 'Kernel', scene: 'whole', lit: [...CORES, 'l2', 'slc', 'ram'], shows: 'text', says: 'The kernel takes over. It wakes the other cores, switches on virtual memory and starts a driver for each device.', breaks: { by: 'driver', shows: 'panic', says: 'The kernel runs, but it cannot read its own disk. It has a picture and a voice, and it uses them to give up.' } },
  { id: 'services', name: 'First programs', scene: 'whole', lit: ['small', 'small2', 'small3', 'small4', 'io', 'fabric'], shows: 'text', says: 'The first process starts all others: network, sound, windows. Those that do not need each other start side by side.' },
  { id: 'desktop', name: 'Desktop', scene: 'whole', lit: ['core', ...GPU, 'media'], shows: 'desktop', says: 'The GPU draws the desktop. Everybody who helped on the way has stepped back, and the computer waits for you.' },
]
/** The stages that are reached; the last one may be the place where it breaks. */
export function boot(fault: Fault): { stage: Stage; broken: boolean }[] {
  const end = BOOT.findIndex((s) => fault !== 'none' && s.breaks?.by === fault)
  return BOOT.slice(0, end < 0 ? undefined : end + 1).map((stage, i) => ({ stage, broken: i === end }))
}

/* ------------------------------------------------------- from key to screen */

export interface Leg { id: string; name: string; ms: number; lit: string[]; says: string }
/** Milliseconds from the finger to the light. `phase`: how much of a picture is still to be waited for. */
export function keyWay(keyboard: number, hertz: number, program: number, phase = 0.5): Leg[] {
  const frame = 1000 / hertz
  return [
    { id: 'keyboard', name: 'Keyboard', ms: keyboard, lit: [], says: 'The key moves, the contact bounces, and a small controller asks all keys in turn. Then it sends a number.' },
    { id: 'interrupt', name: 'Interrupt', ms: 1, lit: ['io', 'small'], says: 'The number arrives and interrupts a core. The kernel looks which window is in front.' },
    { id: 'program', name: 'Program', ms: program, lit: ['core', 'l2'], says: 'Your editor puts the letter into its text and works out what has changed.' },
    { id: 'wait', name: 'Waiting', ms: frame * phase, lit: ['slc'], says: 'Pictures leave only in step with the screen. The letter has just missed one and waits for the next.' },
    { id: 'draw', name: 'Drawing', ms: frame, lit: [...GPU, 'ram'], says: 'The GPU puts all windows together to one new picture.' },
    { id: 'screen', name: 'Screen', ms: frame, lit: ['media'], says: 'The picture goes out line by line, from top to bottom, and the pixels change their light.' },
  ]
}
export const total = (legs: Leg[]) => legs.reduce((n, l) => n + l.ms, 0)

/* ---------------------------------------------------------- five machines */

export type MachineId = 'watch' | 'phone' | 'laptop' | 'server' | 'super'
export interface Machine { name: string; like: string; cores: number; /** GB. */ memory: number; /** GB a second; null: not published. */ speed: number | null; /** Watts, and what they are. */ watt: number; when: string }
/** LineShine: its processors are its cores divided by 304. */
export const LINE_SHINE = 13_789_440 / 304
export const MACHINES: Record<MachineId, Machine> = {
  watch: { name: 'Watch', like: 'Apple Watch Series 10 and 11', cores: 2, memory: 2, speed: null, watt: 1.27 / 18, when: 'over a whole day' },
  phone: { name: 'Phone', like: 'iPhone 17', cores: 6, memory: 8, speed: 68.3, watt: 14.3 / 30, when: 'while a film runs' },
  laptop: { name: 'Laptop', like: 'MacBook Pro 14 with M5', cores: 10, memory: 32, speed: 153, watt: 72.4 / 24, when: 'while a film runs' },
  server: { name: 'Server', like: 'two AMD EPYC 9965', cores: 384, memory: 1536, speed: 2 * 614, watt: 1000, when: 'its two processors alone' },
  super: { name: 'Supercomputer', like: 'LineShine, first of the TOP500 in November 2026', cores: 13_789_440, memory: LINE_SHINE * 288, speed: LINE_SHINE * 4000, watt: 42.2e6, when: 'while it is measured' },
}
