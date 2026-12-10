import { trace } from '../../../engine/tracer'
import type { Algorithm, GraphNode } from '../../../engine/types'
import { rint } from '../../../algorithms/util'

/*
 * Reading input and printing output — the three standard streams, the
 * newline that a number read leaves behind, and output buffering.
 */

const pick = <T,>(xs: T[]): T => xs[rint(0, xs.length - 1)]
const shown = (c: string) => (c === '\n' ? '⏎' : c === ' ' ? '␣' : c)

/* ───────────── stdin, stdout and stderr ───────────── */

const STREAM_NODES: GraphNode[] = [
  { id: 'in', label: 'stdin', x: 10, y: 50 },
  { id: 'prog', label: 'program', x: 50, y: 50 },
  { id: 'out', label: 'stdout', x: 90, y: 30 },
  { id: 'err', label: 'stderr', x: 90, y: 70 },
]

export const streams: Algorithm = {
  id: 'pl-io-streams',
  title: 'Three streams every program gets',
  blurb: 'Input arrives on stdin; results go to stdout; problems go to stderr, which still reaches the screen when stdout is sent to a file.',
  legend: { active: 'data moving now', done: 'used already', found: 'connected to a file' },
  inputs: [{ name: 'name', label: 'The name typed in', type: 'string', default: 'Asha Rao' }],
  random: () => ({ name: pick(['Asha Rao', 'Vikram', 'Meera Iyer', 'Kabir']) }),
  code: {
    pseudo: `
program starts: stdin, stdout, stderr are open   // @start
name ← read one line from stdin                  // @read
write "Hello, " + name + "!" to stdout           // @write
write "note: …" to stderr                        // @err
run as: prog < in.txt > out.txt                  // @redirect`,
    c: `
char name[100];                                  // @start
fgets(name, sizeof name, stdin);                 // @read
printf("Hello, %s!\\n", name);                    // @write
fprintf(stderr, "note: greeted 1 person\\n");     // @err
// ./hello < in.txt > out.txt                       @redirect`,
    python: `
import sys                                       # @start
name = input()                                   # @read
print(f"Hello, {name}!")                         # @write
print("note: greeted 1 person", file=sys.stderr) # @err
# python3 hello.py < in.txt > out.txt              @redirect`,
  },
  run: (inp) => {
    const raw = typeof inp.name === 'string' ? inp.name.trim() : ''
    const name = (raw || 'Asha Rao').slice(0, 24)
    return trace((t) => {
      const g = t.graph(
        'streams',
        STREAM_NODES,
        [
          { from: 'in', to: 'prog' },
          { from: 'prog', to: 'out' },
          { from: 'prog', to: 'err' },
        ],
        { label: 'Where the data flows', directed: true },
      )
      g.role('prog', 'active')
      t.step('start', 'When a program starts, the system hands it three open streams: stdin (number 0) for input, stdout (1) for output and stderr (2) for error messages. By default all three are the terminal.', { line: '' })
      g.clear()
      g.role('in', 'active')
      g.edgeRole('in', 'prog', 'active')
      t.step('read', `The program reads one line from stdin: "${name}". It does not know or care whether a person typed it or it came from a file.`, { line: name })
      g.clear()
      g.role('in', 'done')
      g.role('out', 'active')
      g.edgeRole('prog', 'out', 'active')
      t.print(`Hello, ${name}!`)
      t.step('write', `It writes the result to stdout: "Hello, ${name}!". This is the program's real output, the part a judge or another program reads.`, { line: name })
      g.clear()
      g.role('in', 'done')
      g.role('out', 'done')
      g.role('err', 'active')
      g.edgeRole('prog', 'err', 'active')
      t.step('err', 'A message about the run, such as a warning, goes to stderr. Online judges read only stdout, so a debug line on stderr cannot turn a right answer into a wrong one.', { line: name })
      g.clear()
      for (const n of ['in', 'out']) g.role(n, 'found')
      g.role('err', 'done')
      t.step('redirect', 'The shell can connect the streams to files without changing the program: "< in.txt" makes the file its stdin, "> out.txt" sends stdout to a file, and "a | b" sends a\'s stdout into b\'s stdin. stderr still reaches the screen, so you see errors even when the output goes to a file.', { line: name })
    })
  },
}

/* ───────────── The newline a number read leaves behind ───────────── */

export const leftover: Algorithm = {
  id: 'pl-io-leftover',
  title: 'Reading a number, then a line',
  blurb: 'Reading a number stops at the first character that is not part of it, so the newline after it is still waiting for the next read.',
  legend: { done: 'already read', active: 'being read now', compare: 'left waiting', found: 'what the read returned' },
  inputs: [
    { name: 'age', label: 'First line: a number', type: 'number', default: '19', min: 0, max: 999 },
    { name: 'name', label: 'Second line: a name', type: 'string', default: 'Asha' },
  ],
  random: () => ({ age: String(rint(16, 40)), name: pick(['Asha', 'Ravi', 'Neha', 'Arjun']) }),
  code: {
    pseudo: `
age ← read a number           // @start,num
name ← read the rest of line  // @line
fix: skip the line end first  // @fix,fixed`,
    java: `
Scanner sc = new Scanner(System.in);   // @start
int age = sc.nextInt();                // @num
String name = sc.nextLine();           // @line
sc.nextLine(); name = sc.nextLine();   // @fix,fixed`,
    cpp: `
int age; std::string name;      // @start
std::cin >> age;                // @num
std::getline(std::cin, name);   // @line
std::cin >> std::ws; std::getline(std::cin, name);   // @fix,fixed`,
  },
  run: (inp) => {
    const age = Math.min(999, Math.max(0, Math.trunc(typeof inp.age === 'number' ? inp.age : 19)))
    const rawName = typeof inp.name === 'string' ? inp.name.trim() : ''
    const name = (rawName || 'Asha').replace(/\s+/g, ' ').slice(0, 8)
    const text = `${age}\n${name}\n`
    const chars = [...text]
    const a = String(age).length
    return trace((t) => {
      const buf = t.array('input', chars.map(shown), { label: 'What is waiting on stdin', dense: true })
      t.step('start', `The input is two lines: "${age}", then "${name}". Each line ends with a newline character (⏎), and it is all waiting in stdin.`, { age: '', name: '' })
      buf.clear()
      for (let i = 0; i < a; i++) buf.role(i, 'found')
      buf.role(a, 'compare')
      t.step('num', `Reading a number takes the digits "${age}" and stops at the first character that cannot be part of a number: the ⏎. That newline stays in stdin.`, { age, name: '' })
      buf.clear()
      for (let i = 0; i < a; i++) buf.role(i, 'done')
      buf.role(a, 'found')
      for (let i = a + 1; i < chars.length; i++) buf.role(i, 'compare')
      t.step('line', `Reading "the rest of the line" reads up to the next ⏎, and the next ⏎ is right there. It returns an empty string, and "${name}" is still unread. This is the classic Scanner nextInt / nextLine bug (and cin >> then getline in C++).`, { age, name: '""' })
      buf.clear()
      for (let i = 0; i < a; i++) buf.role(i, 'done')
      buf.role(a, 'active')
      t.step('fix', 'The fix: throw away the rest of the number\'s line first (one extra nextLine(), or std::ws in C++), or read every line as text and convert it yourself.', { age, name: '' })
      buf.clear()
      for (let i = 0; i <= a; i++) buf.role(i, 'done')
      for (let i = a + 1; i < chars.length - 1; i++) buf.role(i, 'found')
      buf.role(chars.length - 1, 'done')
      t.step('fixed', `Now the line read starts at "${name[0]}" and returns "${name}". Python's input() and Go's line scanner read whole lines, so they avoid this trap; int(input()) reads a line, then converts it.`, { age, name: `"${name}"` })
    })
  },
}

/* ───────────── Output goes through a buffer ───────────── */

export const buffer: Algorithm = {
  id: 'pl-io-buffer',
  title: 'Output waits in a buffer',
  blurb: 'Writes collect in a buffer; the system receives them in one go when the buffer is flushed. Each flush is costly, so fewer is faster.',
  legend: { new: 'just written', active: 'being flushed', done: 'on the screen or in the file' },
  inputs: [
    { name: 'count', label: 'Numbers to print', type: 'number', default: '6', min: 2, max: 9 },
    { name: 'size', label: 'Buffer size (characters)', type: 'number', default: '6', min: 4, max: 10 },
  ],
  random: () => ({ count: String(rint(4, 8)), size: String(rint(5, 8)) }),
  code: {
    pseudo: `
for i from 1 to count
    write i and a newline      // @write
    buffer full: flush         // @full
at the end: flush the rest     // @end
endl / flush=True: flush now   // @each`,
    cpp: `
for (int i = 1; i <= count; i++)
    std::cout << i << '\\n';    // @write,full
return 0;                      // @end
// std::endl also flushes, every line  @each`,
    python: `
for i in range(1, count + 1):
    print(i)                   # @write,full
# leaving the program flushes   @end
# print(i, flush=True) flushes every line  @each`,
  },
  run: (inp) => {
    const count = Math.min(9, Math.max(2, Math.trunc(typeof inp.count === 'number' ? inp.count : 6)))
    const size = Math.min(10, Math.max(4, Math.trunc(typeof inp.size === 'number' ? inp.size : 6)))
    return trace((t) => {
      const buf = t.array('buf', [], { label: `The output buffer (${size} characters)`, capacity: size, dense: true })
      let flushes = 0
      let sent = 0
      const flush = () => {
        const n = buf.length
        sent += n
        flushes++
        return n
      }
      for (let i = 1; i <= count; i++) {
        for (const c of [String(i), '\n']) {
          if (buf.length === size) {
            buf.clear()
            for (let j = 0; j < size; j++) buf.role(j, 'active')
            const n = flush()
            t.step('full', `The buffer is full, so its ${n} characters go to the system in one write. That is flush number ${flushes}.`, { written: i - 1, flushes, sentChars: sent })
            buf.clear()
            while (buf.length) buf.remove(buf.length - 1)
          }
          buf.push(shown(c))
        }
        buf.clear()
        buf.role(buf.length - 2, 'new')
        buf.role(buf.length - 1, 'new')
        t.step('write', `Write "${i}" and a newline: they only go into the buffer. Nothing has reached the screen or file from this write yet.`, { written: i, flushes, sentChars: sent })
      }
      buf.clear()
      for (let j = 0; j < buf.length; j++) buf.role(j, 'active')
      const n = flush()
      t.step('end', `The program ends, and the last ${n} characters are flushed. ${count} lines took ${flushes} flushes.`, { written: count, flushes, sentChars: sent })
      while (buf.length) buf.remove(buf.length - 1)
      buf.clear()
      t.step('each', `Flushing after every line (C++'s std::endl, Python's flush=True, an unbuffered stream) would have taken ${count} flushes instead of ${flushes}. With a million lines that difference is what makes a program slow. Flush on purpose only when someone must see the output now: a prompt, or an interactive judge.`, { written: count, flushes, flushEveryLine: count })
    })
  },
}

export const algorithms: Algorithm[] = [streams, leftover, buffer]
