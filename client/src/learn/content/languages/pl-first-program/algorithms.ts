import { trace } from '../../../engine/tracer'
import type { Algorithm, GraphNode } from '../../../engine/types'

/*
 * Your first program — how each language turns the text you write into
 * something the processor can run. One animation, one path per language.
 */

interface Path {
  file: string
  nodes: GraphNode[]
  steps: { at: string[]; edge?: [string, string]; step: string; note: string }[]
}

const row = (labels: [string, string][]): GraphNode[] => labels.map(([id, label], i) => ({ id, label, x: 8 + (84 * i) / Math.max(1, labels.length - 1), y: 50 }))

function native(file: string, tool: string, exe: string, how: string): Path {
  return {
    file,
    nodes: row([
      ['src', file],
      ['tool', tool],
      ['exe', exe],
      ['cpu', 'CPU'],
    ]),
    steps: [
      { at: ['src'], step: 'write', note: `You write ${file}: plain text that people can read. The processor cannot run text.` },
      { at: ['src', 'tool'], edge: ['src', 'tool'], step: 'compile', note: `${tool} reads the whole file before anything runs. It checks every line (${how}) and stops with an error message if one is wrong.` },
      { at: ['tool', 'exe'], edge: ['tool', 'exe'], step: 'emit', note: `It writes ${exe}: machine code, the processor's own instructions, saved as a file. This is done once.` },
      { at: ['exe', 'cpu'], edge: ['exe', 'cpu'], step: 'run', note: `Running ${exe} hands those instructions straight to the CPU. No translator is needed any more, which is why compiled programs start fast.` },
      { at: ['cpu'], step: 'output', note: 'The CPU executes the instructions and the program prints. Run it again tomorrow: no compiling needed, unless you change the source.' },
    ],
  }
}

const PATHS: Record<string, Path> = {
  c: native('hello.c', 'gcc', 'hello', 'grammar, names and types'),
  cpp: native('hello.cpp', 'g++', 'hello', 'grammar, names and types'),
  go: native('hello.go', 'go build', 'hello', 'grammar, names, types and unused imports'),
  rust: native('main.rs', 'rustc', 'main', 'grammar, names, types and the borrow rules'),
  java: {
    file: 'Main.java',
    nodes: row([
      ['src', 'Main.java'],
      ['tool', 'javac'],
      ['bc', 'Main.class'],
      ['vm', 'JVM'],
      ['cpu', 'CPU'],
    ]),
    steps: [
      { at: ['src'], step: 'write', note: 'You write Main.java: plain text.' },
      { at: ['src', 'tool'], edge: ['src', 'tool'], step: 'compile', note: 'javac checks the whole file (grammar, names, types) and stops with an error if anything is wrong.' },
      { at: ['tool', 'bc'], edge: ['tool', 'bc'], step: 'emit', note: 'It writes Main.class: bytecode, the instructions of an imaginary machine. The same .class file runs on Windows, Linux or a Mac.' },
      { at: ['bc', 'vm'], edge: ['bc', 'vm'], step: 'load', note: 'java Main starts the Java Virtual Machine, which loads the bytecode and checks it is safe to run.' },
      { at: ['vm', 'cpu'], edge: ['vm', 'cpu'], step: 'run', note: 'The JVM interprets the bytecode at first, and compiles the parts that run often into machine code while the program runs (just-in-time compiling).' },
      { at: ['cpu'], step: 'output', note: 'The CPU runs that machine code and the program prints.' },
    ],
  },
  python: {
    file: 'main.py',
    nodes: row([
      ['src', 'main.py'],
      ['tool', 'compiler'],
      ['bc', 'bytecode'],
      ['vm', 'interpreter'],
      ['cpu', 'CPU'],
    ]),
    steps: [
      { at: ['src'], step: 'write', note: 'You write main.py: plain text.' },
      { at: ['src', 'tool'], edge: ['src', 'tool'], step: 'compile', note: 'python3 main.py first checks the grammar of the whole file and turns it into bytecode. A missing bracket stops it here, before any line runs.' },
      { at: ['tool', 'bc'], edge: ['tool', 'bc'], step: 'emit', note: 'The bytecode stays in memory (imported modules are also cached as .pyc files). Names and types are not checked yet.' },
      { at: ['bc', 'vm'], edge: ['bc', 'vm'], step: 'load', note: 'The interpreter loop takes one bytecode instruction at a time and does what it says. A misspelled name is only found when its line is reached.' },
      { at: ['vm', 'cpu'], edge: ['vm', 'cpu'], step: 'run', note: 'The interpreter is itself a compiled program (written in C), so the CPU is running the interpreter, which is running your program.' },
      { at: ['cpu'], step: 'output', note: 'The program prints. Each run repeats the translation, which is one reason Python starts slower than C.' },
    ],
  },
  js: {
    file: 'main.js',
    nodes: row([
      ['src', 'main.js'],
      ['tool', 'parser'],
      ['bc', 'bytecode'],
      ['vm', 'V8'],
      ['cpu', 'CPU'],
    ]),
    steps: [
      { at: ['src'], step: 'write', note: 'You write main.js: plain text.' },
      { at: ['src', 'tool'], edge: ['src', 'tool'], step: 'compile', note: 'node main.js hands the file to V8, the JavaScript engine. V8 checks the grammar first: a missing quote stops it before any line runs.' },
      { at: ['tool', 'bc'], edge: ['tool', 'bc'], step: 'emit', note: 'V8 turns the code into bytecode in memory.' },
      { at: ['bc', 'vm'], edge: ['bc', 'vm'], step: 'load', note: 'V8 interprets the bytecode. A misspelled name is only found when its line runs.' },
      { at: ['vm', 'cpu'], edge: ['vm', 'cpu'], step: 'run', note: 'Functions that run often are compiled to machine code while the program runs (just-in-time compiling), so long-running JavaScript gets fast.' },
      { at: ['cpu'], step: 'output', note: 'The program prints.' },
    ],
  },
}

export const runPipeline: Algorithm = {
  id: 'pl-run-pipeline',
  title: 'From text to a running program',
  blurb: 'Pick a language and follow its path: compiled ahead of time to machine code, or compiled to bytecode and run by a virtual machine.',
  legend: { active: 'working now', done: 'already done', found: 'result' },
  inputs: [{ name: 'lang', label: 'Language (c, cpp, java, python, js, go, rust)', type: 'string', default: 'c' }],
  random: () => ({ lang: Object.keys(PATHS)[Math.floor(Math.random() * Object.keys(PATHS).length)] }),
  code: {
    pseudo: `
write the source file               // @write
check it and translate it           // @compile
keep the translation                // @emit
start the runtime, if there is one  // @load
the CPU runs instructions           // @run
the program prints                  // @output`,
  },
  run: (inp) => {
    const key = String(inp.lang ?? 'c').trim().toLowerCase().replace('c++', 'cpp').replace('javascript', 'js')
    const path = PATHS[key] ?? PATHS.c
    return trace((t) => {
      const g = t.graph('path', path.nodes, path.nodes.slice(1).map((n, i) => ({ from: path.nodes[i].id, to: n.id })), { label: 'How it runs', directed: true })
      const done = new Set<string>()
      for (const s of path.steps) {
        g.clear()
        for (const d of done) g.role(d, 'done')
        for (const a of s.at) g.role(a, 'active')
        if (s.edge) g.edgeRole(s.edge[0], s.edge[1], 'active')
        if (s.step === 'output') {
          g.role('cpu', 'found')
          t.print('Hello, world!')
        }
        t.step(s.step, s.note)
        for (const a of s.at) done.add(a)
      }
    })
  },
}

export const algorithms: Algorithm[] = [runPipeline]
