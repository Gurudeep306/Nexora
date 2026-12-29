/* The way into the kernel and back: the reader decides what happens next, and the mode bit is watched. */
import type { Control, Input } from '../../compiler/view.ts'
import { system, type NetLesson, type PicksPanel, type SharedPanel, type ThreadsPanel } from '../picture.ts'
import { after, can, EVENTS, start, type Ev, type Sys } from '../rules/kernel.ts'

export interface Told { /** What happens first. */ first: Ev[] }
const MOST = 6
const PROGRAM: Partial<Record<Ev, number>> = Object.fromEntries(EVENTS.slice(0, 6).map((e, i) => [e.id, i]))
const LIB = ['text into a buffer', 'number into a register', 'trap']
const KERNEL = ['save PC and mode', 'look up the table', 'do the work', 'who runs next?', 'back to user mode']

export const controls = (d: Told): Control[] => [{ kind: 'tap', key: 'go', label: 'What happens next', options: ['', d.first.map((e) => EVENTS.findIndex((x) => x.id === e)).join('')], value: '' }]

export function tell(d: Told, input: Input): NetLesson {
  const c = system('Into the kernel and back')
  let s: Sys = start()
  let done = ''
  let bit = 1
  let flips = 0
  type At = [col: 'app' | 'lib' | 'os', line: number]
  const panels = (at: At | null, now: Sys, lit?: string, e?: Ev): [ThreadsPanel, SharedPanel, PicksPanel] => {
    const mark = (col: At[0]) => (at?.[0] === col ? [{ id: 'pc', line: at[1], tone: 'now' as const }] : [])
    return [
      {
        id: 'code', kind: 'threads',
        cols: [
          { id: 'app', name: `Program ${now.on}`, lines: EVENTS.slice(0, 6).map((x) => x.name), marks: mark('app') },
          { id: 'lib', name: 'C library', lines: LIB, marks: mark('lib') },
          { id: 'os', name: 'Kernel', lines: KERNEL, marks: mark('os'), tone: bit ? undefined : 'now' },
        ],
      },
      {
        id: 'mem', kind: 'shared',
        cells: [
          { id: 'bit', name: 'mode bit', v: `${bit} ${bit ? 'user' : 'kernel'}`, tone: lit === 'bit' ? 'now' : bit ? undefined : 'seen' },
          { id: 'on', name: 'on the processor', v: now.on, tone: lit === 'on' ? 'now' : undefined },
          { id: 'o', name: now.on === 'P' ? 'Q is' : 'P is', v: now.other, own: true },
          { id: 'f', name: 'mode changes', v: String(flips), tone: lit === 'bit' ? 'now' : undefined },
          { id: 's', name: 'process switches', v: String(now.switches), tone: lit === 'on' ? 'now' : undefined },
        ],
      },
      {
        id: 'next', kind: 'picks', title: 'What happens next?',
        rows: EVENTS.map((x, i) => {
          const ok = can(s, x.id) && done.length < MOST
          return { id: x.id, name: x.name, say: x.say, tone: x.id === e ? ('now' as const) : ok ? undefined : ('gone' as const), set: ok ? { key: 'go', value: done + i } : undefined }
        }),
      },
    ]
  }
  c.step('P is running, in user mode', 'The mode bit is 1. The processor obeys ordinary instructions and refuses all that could harm others. Choose what happens next.', panels(null, s))
  const mine = /^[0-7]+$/.test(input.go) ? [...input.go].map((x) => EVENTS[Number(x)].id) : null
  const list = mine ?? d.first
  let at = 0
  for (const e of list.slice(0, MOST)) {
    if (!can(s, e)) continue
    const was = s
    const next = after(was, e)
    const me = was.on
    const they = me === 'P' ? 'Q' : 'P'
    const soon = done + EVENTS.findIndex((x) => x.id === e)
    at = c.done().frames.length
    // From now on a tap comes after this event.
    const go = (title: string, why: string, spot: At, now: Sys, lit?: string) => { if (spot[0] === 'os' && spot[1] === 4) { done = soon; s = next } c.step(title, why, panels(spot, now, lit, e)) }
    const flip = (b: number) => { bit = b; flips++ }
    if (e === 'add' || e === 'print') {
      done = soon
      if (e === 'add') c.step(`${me} adds 1 to x`, 'The processor does it at once. No mode change: the kernel does not even notice that this instruction existed.', panels(['app', 0], was, undefined, e))
      else {
        c.step(`${me} calls printf`, 'A call of a function is a jump inside the program. The mode bit stays 1.', panels(['app', 1], was, undefined, e))
        c.step('printf puts the text into a buffer', 'This is memory of the program itself, so no kernel is needed. Only when the buffer is emptied, write() goes into the kernel, once for many texts.', panels(['lib', 0], was, undefined, e))
      }
      continue
    }
    const own = PROGRAM[e]
    if (e === 'getpid' || e === 'read') {
      go(`${me} calls ${e}()`, 'It looks like any other function. But behind it stands something the program may not do itself.', ['app', own!], was)
      go('The library writes down which service it wants', `${e === 'read' ? 'read is number 0' : 'getpid is number 39'} on 64-bit Linux. The number goes into a register, and the arguments into others.`, ['lib', 1], was)
      go('The trap instruction', 'A program cannot set the mode bit itself. It can only knock: this one instruction asks the hardware to go over to the kernel.', ['lib', 2], was)
    } else if (e === 'page') go(`${me} touches a page that is not there`, 'The hardware finds no frame for this address and stops the instruction in the middle. Nobody called the kernel, and still it has to help: an exception.', ['app', own!], was)
    else if (e === 'halt') go(`${me} tries to stop the machine`, 'HLT is privileged. The mode bit is 1, so the processor does not carry it out, but raises an exception.', ['app', own!], was)
    flip(0)
    const why = e === 'timer' || e === 'disk' ? `${e === 'timer' ? 'The timer' : 'The disk'} pulls at a wire of the processor. This has nothing to do with what ${me} is doing. ` : ''
    go(e === 'timer' ? 'The timer rings' : e === 'disk' ? 'The disk is done' : 'The hardware opens the kernel', `${why}In one step the hardware saves where ${me} was, sets the mode bit to 0, and jumps to an address that only the kernel can choose.`, ['os', 0], was, 'bit')
    go('The kernel looks up what this is about', e === 'getpid' || e === 'read' ? 'The number leads to a line in the table of system calls. A number that is not in the table is refused.' : 'Each kind of interrupt and exception has its own entry in a table, the interrupt vector.', ['os', 1], was)
    const work: Record<string, [string, string]> = {
      getpid: ['The kernel reads the number of the process', 'It stands in the process table, where programs cannot look. The answer goes into a register.'],
      read: ['The kernel gives the disk its order', `That will take milliseconds. ${me} could do nothing with the processor until then, so it is put among the waiting ones.`],
      page: ['The kernel gets the page a frame', 'It enters the frame in the page table. The program will not notice anything but a little delay.'],
      halt: [`The kernel ends ${me}`, 'A program that tries this is broken or evil. Its memory and its files are taken back.'],
      timer: ['The kernel counts the time that was used', `The timer is the kernel's insurance: even a program in an endless loop comes back to it.`],
      disk: [`The kernel makes ${they} ready again`, `The data for ${they} have come. ${they} goes from waiting to ready, but it does not run yet.`],
    }
    go(...work[e], ['os', 2], was)
    if (next.on !== was.on) go(`The scheduler chooses ${next.on}`, `All registers of ${me} are put away, and those of ${next.on} are loaded. This is a process switch: much more work than a mode change.`, ['os', 3], next, 'on')
    flip(1)
    const back = next.on !== me ? `${next.on} goes on where it once stopped.` : e === 'page' ? 'The same instruction is done once more, and now it succeeds.' : e === 'timer' ? `Nobody else is ready, so ${me} goes on as if nothing had happened.` : `${me} goes on after the place where it stopped.`
    go('Back to user mode', `The saved place is loaded, and the mode bit is 1 again, in one step. ${back}`, ['os', 4], next, 'bit')
  }
  const out = c.done()
  const end = out.frames.at(-1)!
  end.note = { ...end.note, result: `${flips} mode changes, ${s.switches} process ${s.switches === 1 ? 'switch' : 'switches'}` }
  if (mine) { out.at = Math.min(at, out.frames.length - 1); out.on = true }
  return out
}
