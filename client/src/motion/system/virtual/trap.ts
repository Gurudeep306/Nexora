/* One instruction of a guest: it runs by itself, or it traps and the hypervisor plays the machine. */
import type { Control, Input } from '../../compiler/view.ts'
import { system, type NetLesson, type SharedPanel, type ThreadsPanel } from '../picture.ts'

type Col = 'app' | 'os' | 'vmm'
interface Stop { at: [Col, number]; title: string; why: string; mode?: 'user' | 'kernel'; guest?: 'user' | 'kernel'; flag?: 'on' | 'off'; trap?: boolean; bad?: boolean }
interface Case { name: string; app: string[]; os: string[]; vmm: string[]; stops: Stop[]; end: string }

const CASES: Record<string, Case> = {
  cli: {
    name: 'The guest’s kernel turns interrupts off', app: ['work'], os: ['save registers', 'CLI', 'touch its list'], vmm: ['why this trap?', 'its flag = off', 'step over CLI', 'back to the guest'],
    stops: [
      { at: ['os', 0], guest: 'kernel', title: 'The guest’s kernel runs, but in user mode', why: 'It believes it is in kernel mode. The real processor is in user mode, because only the hypervisor may have the whole machine.' },
      { at: ['os', 1], trap: true, title: 'CLI is privileged: it traps', why: 'CLI turns interrupts off. If the real processor obeyed, this one guest could stop all the others. In user mode the hardware refuses and calls the hypervisor.' },
      { at: ['vmm', 0], mode: 'kernel', title: 'The hypervisor looks at what happened', why: 'It reads the instruction that failed. The guest was in its own kernel mode, so on a real machine this would have been allowed.' },
      { at: ['vmm', 1], mode: 'kernel', flag: 'off', title: 'It plays the machine: the guest’s own flag is now off', why: 'Only a note in memory changes. From now on the hypervisor holds back interrupts for this guest. The real interrupts stay on for everybody.' },
      { at: ['vmm', 2], mode: 'kernel', title: 'It steps over CLI and returns', why: 'The guest must not try the same instruction again, so it goes on at the next one.' },
      { at: ['os', 2], mode: 'user', title: 'The guest goes on and has noticed nothing', why: 'For the guest it was one instruction. In truth it was a trap, a few hundred instructions of the hypervisor, and the way back.' },
    ], end: 'One trap for one privileged instruction',
  },
  add: {
    name: 'A normal instruction', app: ['load x', 'x = x + 1', 'store x'], os: ['waits'], vmm: ['waits'],
    stops: [
      { at: ['app', 0], title: 'A program in the guest does its work', why: 'Loading, adding and storing touch only its own registers and its own memory. Nobody else can be harmed.' },
      { at: ['app', 1], title: 'The real processor carries it out', why: 'Nothing traps and nothing is translated. The addition runs at full speed, as it would without any virtual machine.' },
      { at: ['app', 2], title: 'The hypervisor was never asked', why: 'Most instructions are of this kind. That is why a virtual machine can be nearly as fast as a real one.' },
    ], end: 'No trap at all',
  },
  call: {
    name: 'A system call inside the guest', app: ['read(file)', 'use the data'], os: ['copy the data', 'return to user'], vmm: ['why this trap?', 'send it to the guest’s kernel', 'guest back to user'],
    stops: [
      { at: ['app', 0], trap: true, title: 'The program calls its kernel', why: 'A system call is a trap, and every trap goes to whoever owns the machine. That is the hypervisor, not the guest’s kernel.' },
      { at: ['vmm', 0], mode: 'kernel', title: 'The hypervisor sees: this call is not for me', why: 'It came from a program of the guest, so the kernel of the guest has to answer it.' },
      { at: ['vmm', 1], mode: 'kernel', guest: 'kernel', title: 'It passes the call on', why: 'It notes that the guest is now in its own kernel mode, and starts the guest’s kernel where that one wants its calls.' },
      { at: ['os', 0], mode: 'user', title: 'The guest’s kernel does the work', why: 'It runs in real user mode, and copies the data for its program.' },
      { at: ['os', 1], trap: true, title: 'Its “return to user” is privileged: a second trap', why: 'Changing the mode is something only the owner of the machine may do. So the hardware calls the hypervisor again.' },
      { at: ['vmm', 2], mode: 'kernel', guest: 'user', title: 'The hypervisor sends the program on', why: 'It notes that the guest is back in its user mode, and returns to the program behind the call.' },
      { at: ['app', 1], mode: 'user', title: 'The program has its data', why: 'Two traps for one system call. Newer processors have a mode of their own for guests, so that such a call no longer needs the hypervisor.' },
    ], end: 'Two traps for one system call',
  },
  popf: {
    name: 'POPF on an old processor', app: ['work'], os: ['CLI was done', 'POPF: flag on again', 'wait for the disk'], vmm: ['waits'],
    stops: [
      { at: ['os', 0], guest: 'kernel', flag: 'off', title: 'The guest has its interrupts off', why: 'The hypervisor has noted it. Now the guest’s kernel wants them on again, with POPF.' },
      { at: ['os', 1], bad: true, title: 'POPF does not trap. It just does nothing', why: 'In user mode the old x86 processor silently ignores this part of POPF. No trap, so the hypervisor never hears of it, and its note still says “off”.' },
      { at: ['os', 2], bad: true, title: 'The guest waits for ever', why: 'It believes that interrupts are on, and none will ever come. An instruction that depends on the mode but does not trap breaks trap-and-emulate.' },
    ], end: 'Sensitive, but not privileged: it cannot work this way',
  },
}
export const trapControls = (): Control[] => [{ kind: 'choice', key: 'what', label: 'The guest does', options: Object.entries(CASES).map(([k, c]): [string, string] => [k, c.name]) }]

export function trapped(_: unknown, input: Input): NetLesson {
  const k = CASES[input.what]
  const c = system('Who really carries it out')
  let mode = 'user'
  let guest = 'user'
  let flag = 'on'
  let traps = 0
  k.stops.forEach((s, i) => {
    const was = [mode, guest, flag]
    mode = s.mode ?? mode
    guest = s.guest ?? guest
    flag = s.flag ?? flag
    traps += Number(!!s.trap)
    const [col, line] = s.at
    const tone = s.bad || s.trap ? ('bad' as const) : ('now' as const)
    const code: ThreadsPanel = {
      id: 'code', kind: 'threads',
      cols: ([['app', 'Guest’s program'], ['os', 'Guest’s kernel'], ['vmm', 'Hypervisor']] as [Col, string][]).map(([id, name]) => ({ id, name, lines: k[id], tone: id === col ? tone : undefined, marks: id === col ? [{ id: 'cpu', line, tone }] : [] })),
    }
    const cell = (id: string, name: string, v: string, j: number, own = false) => ({ id, name, v, own, tone: v !== was[j] ? ('now' as const) : undefined })
    const state: SharedPanel = { id: 'state', kind: 'shared', cells: [cell('mode', 'real mode', mode, 0), cell('guest', 'the guest believes', guest, 1), cell('flag', 'its interrupts', flag, 2, true), { id: 'traps', name: 'traps', v: String(traps), own: true, tone: s.trap ? 'bad' : undefined }] }
    c.step(s.title, s.why, [code, state], { result: i === k.stops.length - 1 ? k.end : undefined })
  })
  return c.done()
}
