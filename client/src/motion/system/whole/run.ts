/* The last chapter: the reader's own program on the opened computer, with everything the kernel does for it. */
import type { Control, Input } from '../../compiler/view.ts'
import { system, type Look, type NetLesson, type ThreadsPanel, type Tone, type WholePanel } from '../picture.ts'
import { parse, run, TAP, type Event, type Id, type Op, type Proc } from '../rules/whole.ts'

export interface Told { apps: { name: string; lines: string[] }[]; music: { id: string; name: string; lines: string[] }[]; frames: number; turn: number; disk: number }
export const controls = (d: Told): Control[] => [
  { kind: 'lines', key: 'app', label: 'The program of the app, one line each', tries: d.apps, max: 200 },
  { kind: 'choice', key: 'music', label: 'What Music does', options: d.music.map((m) => [m.id, m.name]), value: d.music[0].id },
  { kind: 'choice', key: 'disk', label: 'Disk', options: [['8', 'Hard disk, 8 ms'], ['1', 'SSD, 1 ms']], value: String(d.disk) },
  { kind: 'number', key: 'frames', label: 'Frames for programs', min: 3, max: 6, value: d.frames },
  { kind: 'number', key: 'turn', label: 'Turn, ms', min: 2, max: 6, value: d.turn },
  { kind: 'tap', key: 'look', label: 'Look into', options: ['all', 'cpu', 'ram', 'disk', 'kernel'], value: 'all' },
]
export const setup = (d: Told, i: Input) => ({ app: parse(i.app), music: parse(d.music.find((m) => m.id === i.music)!.lines.join('\n')), frames: Number(i.frames), turn: Number(i.turn), disk: Number(i.disk) })

const NAME: Record<Id, string> = { Home: 'Home', Music: 'Music', App: 'App', App2: 'App 2' }
/** Where a page lies on the disk: 0 is the outermost track. */
const TRACK: Record<string, number> = { H: 0.08, M: 0.2, A: 0.42, A1: 0.5, A2: 0.57, A3: 0.64, A4: 0.71 }
/** The part of the core a step is about; the registers when somebody else gets the processor. */
const UNIT: Partial<Record<Event['kind'], WholePanel['cpu']['unit']>> = { start: 'work', run: 'work', end: 'work', fault: 'memory', read: 'call', fork: 'call', exec: 'call', print: 'call', lock: 'call', unlock: 'call' }
const isFile = (page: string) => /^[a-z]/.test(page)
const say = (o: Op) => `${o.do}(${o.do === 'work' || o.do === 'use' ? o.n : o.name});`
/** "its code", "page 1 of its data", "the file photo". */
const thing = (page: string) => (isFile(page) ? `the file “${page}”` : page.length > 1 ? `page ${page[1]} of its data` : 'its code')
const and = (xs: string[]) => (xs.length > 1 ? `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}` : (xs[0] ?? ''))

/** What one event is, in words. `again`: the reader has met one of its kind in this run, so the reason is not told twice. */
function words(e: Event, was: Event | undefined, turn: number, trip: number, again: boolean): [title: string, why: string] {
  const who = e.who ? NAME[e.who] : ''
  const next = e.run ? `${NAME[e.run]} runs now.` : 'Nobody is ready, so the processor has nothing to do.'
  const other = e.other ? (NAME[e.other as Id] ?? e.other) : ''
  const ran = e.ran && e.since !== undefined ? `${NAME[e.ran]} has worked for ${e.t - e.since} ms. ` : ''
  switch (e.kind) {
    case 'start': return ['Music plays, and Home waits for your tap', 'Home is the program that shows your icons. It is asleep, so it costs no time at all. The memory holds the kernel (K), Home (H) and Music (M).']
    case 'tap': return ['You tap the icon of the app', `${ran}The screen interrupts the processor. The kernel wakes Home. ${e.run === 'Home' ? 'Nobody else is ready, so it runs at once.' : 'It now stands in the ready line, and Music goes on until its turn is over.'}`]
    case 'run': return [`${who} works for ${e.t - e.since!} ms`, e.lines ? `${e.lines > 1 ? `${e.lines} lines are` : 'One line is'} done. ${again ? 'The kernel has nothing to do with it.' : 'It needs no help from the kernel for that.'}` : 'It is in the middle of a line. A program does not notice that others run in between.']
    case 'timer': return [`The turn of ${who} is over`, `${e.ran && e.t - e.since! === turn ? ran : ''}The clock interrupts after ${turn} ms. ${again ? `${who} goes to the end of the ready line, and ${other} is next.` : `The kernel puts ${who} at the end of the ready line, saves its registers and loads those of ${other}.`}`]
    case 'fault': return [e.what!.length > 1 ? `Page fault: ${e.what} is not in memory` : `Page fault: the code of ${who} is missing`, `The kernel asks the disk for ${thing(e.what!)}${e.disk.length > 1 ? ', behind the requests before it' : ''}. ${e.other ? `No frame is free, so page ${e.other} goes, unused for the longest time. ` : ''}${who} sleeps meanwhile. ${next}`]
    case 'arrived': {
      const idle = was && !was.run ? `For ${e.t - was.t} ms nobody could run. ` : ''
      return [isFile(e.what!) ? `The file “${e.what}” is in memory` : `Page ${e.what} is in memory`, `${idle}${ran}The disk was busy for ${trip} ms and now interrupts. The kernel wakes ${and(was?.disk[0]?.who.map((x) => NAME[x]) ?? [who])}${isFile(e.what!) ? '; the call read() can return.' : ', and the same line is tried again.'}${e.other ? ` ${other} runs at once, because nobody else is ready.` : ''}`]
    }
    case 'fork': return [`${who} calls fork(): there is a new process`, e.who === 'Home' ? 'App is a copy of Home. Not a single page was copied: both use page H, until one of them writes. App goes to the end of the ready line.' : 'App 2 is a copy of App and goes on behind the same fork(). Both use the same pages, as long as they only read.']
    case 'wait': return e.hit ? [`${who} calls wait(), but has no child`, 'The call returns at once with −1, and the program goes on.'] : [`${who} calls wait() and sleeps`, `It has nothing to do until ${NAME[e.what as Id]} ends. ${next}`]
    case 'collect': return [`${who} collects ${NAME[e.what as Id]}`, `wait() returns how ${NAME[e.what as Id]} ended. Only now its last trace, the entry in the process table, is gone.${e.who === 'Home' ? ' Home sleeps until the next tap.' : ''}`]
    case 'exec': return ['App calls exec(): a new program', 'It is still the same process, but Home’s program is taken out and that of the app put in. Nothing of it has been read from the disk yet, not even its first line.']
    case 'read': return e.hit ? [`${who} reads “${e.what}” without the disk`, 'The file is still in memory from the last time. The kernel only copies it, and read() returns at once.'] : [`${who} calls read(${e.what})`, `The file is not in memory, so the kernel asks the disk.${e.other ? ` No frame is free: page ${e.other} goes, unused for the longest time.` : ''} ${who} sleeps meanwhile. ${next}`]
    case 'lock': return e.hit ? [`${who} takes the lock “${e.what}”`, 'It was free. From now on everybody else who wants it has to wait.'] : [`${who} wants the lock “${e.what}” and has to wait`, e.other === e.who ? `It holds this lock itself, so it waits for itself. ${next}` : `${other} holds it. ${who} does not ask again and again, it sleeps in the line of the lock. ${next}`]
    case 'unlock': return e.other ? [`${who} gives the lock back, and ${other} gets it`, `${other} was first in the line. The kernel wakes it, and it already holds “${e.what}” when it runs again.`] : [`${who} gives the lock “${e.what}” back`, e.hit ? 'Nobody waits for it, so it is free.' : 'It did not hold it, so nothing happens.']
    case 'print': return [`${who} prints “${e.what}”`, again ? 'Again a system call: the kernel hands the text to the screen.' : 'print() is a system call. The kernel takes the text and hands it to the screen, because no program may touch a device by itself.']
    case 'exit': return [`${who} ends`, `${e.procs.some((p) => p.image === 'A' && p.at !== 'zombie') ? 'Its pages stay, for its twin still uses them.' : 'All its frames are free again.'}${e.locks.some((l) => l.by === e.who) ? ' It never gave its lock back.' : ''}${e.procs.some((p) => p.id === e.who) ? ' What stays is one entry in the process table, until its parent asks.' : ''}${e.other ? ` The kernel wakes ${other}, who has waited for that.` : ''}`]
    case 'end': return ['Everything is as before your tap', `Home is asleep, and Music plays on.${e.frames.some((f) => f.page && isFile(f.page)) ? ' One thing has changed: the file is still in memory, and the next read() of it is quick.' : ''}`]
    case 'stuck': return e.procs.some((p) => p.at === 'lock') ? ['Nobody can go on any more', `${and(e.locks.filter((l) => l.line.length).map((l) => `“${l.name}” is held by ${l.by ? (NAME[l.by] ?? l.by) : 'nobody'}, and ${and(l.line.map((x) => NAME[x]))} ${l.line.length > 1 ? 'wait' : 'waits'} for it`))}. Nothing will ever wake them.`] : ['Nothing more happens', 'The others sleep, and nobody will wake them.']
    default: return ['The picture stops here', 'The run goes on, but it has become too long for one figure. Take a shorter program, or more frames.']
  }
}

export function tell(d: Told, input: Input): NetLesson {
  const made = setup(d, input)
  const r = run(made)
  const c = system('One program on the whole computer')
  // The look is kept when something else is changed; only a tap in this very run stays at its step.
  const sign = [input.app, input.music, input.disk, input.frames, input.turn].join('|').split('').reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) % 99991, 7).toString(36)
  const [look, at, of] = input.look.split(' ') as [Look, string?, string?]
  const uses = [...new Set(made.app.filter((o) => o.do === 'use').map((o) => `A${o.n}`))].sort()
  const files = [...new Set([...made.app, ...made.music].filter((o) => o.do === 'read').map((o) => o.name))].sort()
  // Two files keep apart, whatever their names are.
  const place = (page: string) => (isFile(page) ? 0.84 + files.indexOf(page) * 0.14 : TRACK[page])
  let head = 0.2
  r.events.forEach((e, i) => {
    const busy = e.disk[0]
    if (busy) head = place(busy.page)
    const asleep = e.procs.filter((p) => p.at !== 'cpu' && p.at !== 'ready')
    const why = (p: Proc) => ({ disk: 'disk', lock: p.lock!, child: 'its child', touch: 'a tap', zombie: 'ended', cpu: '', ready: '' })[p.at]
    const holds = (page: string) => { const k = e.frames.findIndex((f) => f.page === page && !f.coming); return k < 0 ? undefined : String(k + 1) }
    const whole: WholePanel = {
      id: 'pc', kind: 'whole', look, here: `${i} ${sign}`, t: e.t,
      jobs: e.procs.map((p) => ({
        id: p.id, name: NAME[p.id], at: p.at === 'cpu' || p.at === 'ready' ? p.at : 'asleep', slot: p.at === 'ready' ? e.ready.indexOf(p.id) : Math.max(0, asleep.indexOf(p)), why: why(p) || undefined, parent: p.parent,
        tone: p.at === 'zombie' ? 'gone' : p.id === e.who && p.at !== 'cpu' ? 'seen' : undefined, line: p.at === 'zombie' ? '–' : String(p.pc + 1),
        pages: p.at === 'zombie' ? [] : (p.image === 'A' ? ['A', ...uses] : [p.image]).map((page) => ({ name: page, frame: holds(page), tone: page === e.what ? 'now' : undefined })),
      })),
      cpu: { used: e.used, turn: made.turn, mode: !e.run ? 'nothing' : e.kind === 'run' || e.kind === 'start' || e.kind === 'end' ? 'program' : 'kernel', unit: UNIT[e.kind] ?? 'regs' },
      frames: [{ page: 'kernel' }, ...e.frames.map((f) => ({ page: f.page, file: !!f.page && isFile(f.page), coming: f.coming, tone: (e.kind === 'arrived' && f.page === e.what ? 'now' : undefined) as Tone | undefined }))],
      disk: { ssd: made.disk < 8, at: head, left: busy ? e.done - e.t : 0, requests: e.disk.map((q) => ({ page: q.page, file: q.file, who: and(q.who.map((x) => NAME[x])) })), holds: ['H', 'M', 'A', ...uses, ...files].map((page) => ({ page, at: place(page) })) },
      next: e.frames.every((f) => f.page) ? e.frames.filter((f) => !f.coming).sort((a, b) => a.used - b.used)[0]?.page : undefined,
      locks: e.locks.map((l) => ({ name: l.name, by: l.by ?? undefined, line: l.line, tone: l.line.length ? 'bad' : undefined })),
      screen: e.screen,
    }
    const mark = (p: Proc, name?: string): ThreadsPanel['cols'][number]['marks'][number] => ({ id: p.id, name, line: p.at === 'zombie' ? made.app.length : p.pc, tone: p.at === 'cpu' ? 'now' : p.at === 'ready' ? 'seen' : 'gone' })
    const [app, two] = [e.procs.find((p) => p.id === 'App' && p.image === 'A'), e.procs.find((p) => p.id === 'App2')]
    const code: ThreadsPanel = {
      id: 'code', kind: 'threads', beside: true,
      cols: [
        { id: 'app', name: 'App', lines: made.app.map(say), marks: [...(app ? [mark(app)] : []), ...(two ? [mark(two, '2')] : [])] },
        { id: 'mus', name: 'Music', lines: made.music.map(say), again: true, marks: [mark(e.procs.find((p) => p.id === 'Music')!)] },
      ],
    }
    const [title, text] = words(e, r.events[i - 1], made.turn, made.disk, r.events.slice(0, i).some((x) => x.kind === e.kind))
    c.step(title, text, [whole, code])
  })
  const out = c.done()
  const last = out.frames.at(-1)!
  const s = r.spent
  last.note.result = r.ended === undefined ? 'App never comes to its end' : `App ended ${r.ended - TAP} ms after the tap: Home needed ${s.born}, App ran ${s.cpu}, slept ${s.disk + s.lock + s.child} and stood in line ${s.ready}.`
  if (at !== undefined && of === sign) out.at = Math.min(Number(at), out.frames.length - 1)
  return out
}
