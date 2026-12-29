/* The states of a process: which moves exist, who causes them, and why the others cannot be. */
export type St = 'new' | 'ready' | 'running' | 'waiting' | 'ended' | 'ready suspend' | 'waiting suspend'
export const FIVE: St[] = ['new', 'ready', 'running', 'waiting', 'ended']
export const SEVEN: St[] = [...FIVE, 'ready suspend', 'waiting suspend']

/** From, to, the word on the arrow, and who does it. */
export const MOVES: [St, St, string, string][] = [
  ['new', 'ready', 'admit', 'The long-term scheduler lets it in: its program lies in memory now, and only the processor is missing.'],
  ['ready', 'running', 'dispatch', 'The short-term scheduler picks it, and the dispatcher loads its registers.'],
  ['running', 'ready', 'timer', 'The timer rings: its time is over. It lacks nothing but the processor, so it is ready, not waiting.'],
  ['running', 'waiting', 'asks', 'It asks for the disk itself, with a system call. Until the data is there, the processor would be of no use to it.'],
  ['waiting', 'ready', 'done', 'The disk is done and sends an interrupt. The process goes back into the line; it does not get the processor at once.'],
  ['running', 'ended', 'exit', 'Its last instruction is exit(). The kernel takes back the memory and the files.'],
]
export const SWAPS: [St, St, string, string][] = [
  ['ready', 'ready suspend', 'out', 'Memory is short: the medium-term scheduler writes it to the disk. It could run, but it is not here.'],
  ['ready suspend', 'ready', 'in', 'There is room in memory again, and it is read back.'],
  ['waiting', 'waiting suspend', 'out', 'It waits anyway and needs no memory for that. So it is the best one to send to the disk.'],
  ['waiting suspend', 'waiting', 'in', 'It is back in memory, but still without its data. So it goes on waiting.'],
  ['waiting suspend', 'ready suspend', 'done', 'Its data has come while it lay on the disk. Now it could run, if it were in memory.'],
]
export const moves = (seven: boolean) => (seven ? [...MOVES, ...SWAPS] : MOVES)
export const move = (a: St, b: St, seven: boolean) => moves(seven).find((m) => m[0] === a && m[1] === b)

/** Why there is no arrow from a to b. */
export function never(a: St, b: St): string {
  const out = (s: St) => s.endsWith('suspend')
  if (a === 'ended') return 'It has ended. Nothing brings it back; a new start is a new process.'
  if (b === 'new') return 'A process is new only once, while it is being made.'
  if (a === 'new') return 'It is not even in memory yet. First it has to be admitted, and then it is ready.'
  if (a === 'ready' && b === 'waiting') return 'To ask for the disk it would have to execute an instruction, and only a running process does that.'
  if (b === 'ended') return 'exit() is an instruction too, and only a running process executes instructions.'
  if (a === 'waiting' && b === 'running') return 'When its data comes, it stands in the ready queue first. Another one may be running, and the scheduler decides.'
  if (out(a) && b === 'running') return 'It lies on the disk. The processor can only run what is in memory.'
  if (a === 'running' && out(b)) return 'Nobody is swapped out in the middle of running. First it has to leave the processor.'
  if (a === 'waiting' && b === 'ready suspend') return 'These are two events: it is swapped out, and its data comes. Each one has its own arrow.'
  if (a === 'waiting suspend' && b === 'ready') return 'These are two events: its data comes, and it is read back into memory. Each one has its own arrow.'
  return 'Whoever is ready waits for nothing. To wait, it has to run first and ask for something.'
}
