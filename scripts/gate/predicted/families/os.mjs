/* Operating Systems: predicted question families. */
import { F, pool, R, k, code, tbl, range, sum, C, fx, lg, mb, rawFig, T, graphFig } from '../lib.mjs'
const s = 'os'
const dp2 = (v) => ({ v, dp: 2 })
const f2 = (v) => fx(v, 2)

/* ── Scheduling ── */
/** Simulates one CPU in unit steps. jobs: [{n, a, b, p}] */
function sched(policy, jobs, q = 2) {
  const J = jobs.map((j) => ({ ...j, rem: j.b, first: null }))
  const g = []
  let t = 0
  let cur = null
  let left = 0
  const rq = []
  const add = (time) => { for (const j of J) if (j.a === time) rq.push(j) }
  add(0)
  while (J.some((j) => j.rem > 0)) {
    const ready = J.filter((j) => j.a <= t && j.rem > 0)
    if (policy === 'RR') {
      if (cur && (cur.rem === 0 || left === 0)) { if (cur.rem > 0) rq.push(cur); cur = null }
      if (!cur && rq.length) { cur = rq.shift(); left = q }
    } else if (policy === 'SRTF') cur = ready.sort((x, y) => x.rem - y.rem || x.a - y.a || (x.n < y.n ? -1 : 1))[0] ?? null
    else if (policy === 'PRIO') cur = ready.sort((x, y) => x.p - y.p || x.a - y.a)[0] ?? null
    else if (!cur || cur.rem === 0) cur = ready.sort((x, y) => (policy === 'SJF' ? x.b - y.b : policy === 'HRRN' ? (t - y.a + y.b) / y.b - (t - x.a + x.b) / x.b : x.a - y.a) || x.a - y.a || (x.n < y.n ? -1 : 1))[0] ?? null
    if (cur) { if (cur.first === null) cur.first = t; cur.rem--; left--; if (cur.rem === 0) cur.c = t + 1 }
    const nm = cur?.n ?? 'idle'
    if (g.at(-1)?.n === nm && !(policy === 'RR' && cur && left === q - 1)) g.at(-1).e = t + 1
    else g.push({ n: nm, s: t, e: t + 1 })
    t++
    add(t)
  }
  return { J, g }
}
const gantt = (g) => g.map((x) => `${x.n} [${x.s}–${x.e}]`).join(', ')
const tie = { SRTF: 'If two processes have the same remaining time, the one that arrived earlier runs first.', RR: 'A process that arrives at the moment another one is preempted enters the ready queue before it.', SJF: 'If two processes have the same burst time, the one that arrived earlier runs first.', PRIO: '', HRRN: '' }
const POL = { SRTF: 'preemptive shortest remaining time first', RR: 'round robin', SJF: 'non-preemptive shortest job first', PRIO: 'preemptive priority (a smaller number means a higher priority)', HRRN: 'non-preemptive highest response ratio next' }
F({
  id: 'os-sched', s, tp: 'scheduling', m: 2, w: 5, tpl: 'os.schedcalc', tags: ['cpu-scheduling', 'waiting-time', 'turnaround-time'], basis: ['cse-2025-1-cs-28', 'cse-2025-2-cs-16', 'cse-2026-1-cs-54', 'cse-2024-1-cs-46'],
  gen(r) {
    const pol = r.pick(['SRTF', 'SRTF', 'RR', 'RR', 'SJF', 'PRIO', 'HRRN'])
    const n = pol === 'HRRN' ? 4 : r.int(4, 5)
    const q = r.int(2, 3)
    let a = 0
    const jobs = range(1, n).map((i) => { const j = { n: `P${i}`, a, b: r.int(2, 9), p: 0 }; a += r.int(1, 3); return j })
    r.shuffle(range(1, n)).forEach((p, i) => { jobs[i].p = p })
    const { J, g } = sched(pol, jobs, q)
    // Ties at the response ratio would make the question ambiguous.
    if (pol === 'HRRN') { let bad = false; const done = new Set(); for (const x of g.filter((y) => y.n !== 'idle')) { const rr = J.filter((j) => j.a <= x.s && !done.has(j.n)).map((j) => (x.s - j.a + j.b) / j.b); if (new Set(rr).size < rr.length) bad = true; done.add(x.n) } if (bad) return this.gen(r) }
    const sw = g.length - 1
    if (sw < n - 1 || (['SRTF', 'PRIO'].includes(pol) && sw < n)) return this.gen(r)
    const wt = J.map((j) => j.c - j.a - j.b)
    const tat = J.map((j) => j.c - j.a)
    const rt = J.map((j) => j.first - j.a)
    const ask = r.pick(pol === 'RR' ? ['wait', 'tat', 'resp'] : ['wait', 'tat', 'wait'])
    const X = { wait: wt, tat, resp: rt }[ask]
    const nm = { wait: 'waiting', tat: 'turnaround', resp: 'response' }[ask]
    return {
      t: `Consider the following processes, with times in milliseconds.\n\n${tbl(['Process', 'Arrival time', 'CPU burst', ...(pol === 'PRIO' ? ['Priority'] : [])], jobs.map((j) => [j.n, j.a, j.b, ...(pol === 'PRIO' ? [j.p] : [])]))}\n\nThe processes are scheduled on one CPU using ${POL[pol]}${pol === 'RR' ? ` with a time quantum of ${q} ms` : ''}. ${tie[pol]} Context switches take no time. The average ${nm} time, in milliseconds, is ______.`.replace('. .', '.'),
      nat: dp2(sum(X) / n),
      ap: 'Draw the Gantt chart, read the completion time of each process, then use turnaround = completion − arrival and waiting = turnaround − burst.',
      con: ['Gantt chart', { wait: 'Waiting time', tat: 'Turnaround time', resp: 'Response time' }[ask]],
      st: [['Gantt chart', `${{ SRTF: 'At every arrival and completion, run the process with the least remaining time.', RR: `Each process runs for at most ${q} ms and then goes to the end of the queue.`, SJF: 'When the CPU becomes free, take the shortest job that has arrived, and run it to the end.', PRIO: 'At every arrival and completion, run the ready process with the smallest priority number.', HRRN: 'When the CPU becomes free, take the process with the largest (waiting + burst) / burst.' }[pol]}\n\n${gantt(g)}`], ['Times', tbl(['Process', 'Completion', 'Turnaround', 'Waiting', ...(ask === 'resp' ? ['First run', 'Response'] : [])], J.map((j, i) => [j.n, j.c, tat[i], wt[i], ...(ask === 'resp' ? [j.first, rt[i]] : [])]))], ['Average', `$\\frac{${X.join(' + ')}}{${n}} = \\frac{${sum(X)}}{${n}} \\approx ${f2(sum(X) / n)}$`]],
      ver: `The bursts add up to ${sum(jobs.map((j) => j.b))}, which matches the busy time in the chart.`,
    }
  },
})
F({
  id: 'os-sched-2cpu', s, tp: 'scheduling', m: 2, w: 1.4, tpl: 'os.schedcalc', tags: ['cpu-scheduling', 'multiprocessor', 'turnaround-time'], basis: ['cse-2026-1-cs-54', 'cse-2025-1-cs-28'],
  gen(r) {
    const n = r.int(5, 6)
    const b = r.sample(range(2, 14), n)
    const pol = r.bool() ? 'SJF' : 'FCFS'
    const o = pol === 'SJF' ? [...b].map((x, i) => [i, x]).sort((x, y) => x[1] - y[1]) : b.map((x, i) => [i, x])
    const cpu = [0, 0]
    const rows = []
    let tie_ = false
    const c = Array(n)
    o.forEach(([i, x], z) => { if (z > 1 && cpu[0] === cpu[1]) tie_ = true; const m = cpu[0] <= cpu[1] ? 0 : 1; const st = cpu[m]; cpu[m] += x; c[i] = cpu[m]; rows.push([`P${i + 1}`, x, `CPU ${m + 1}`, st, cpu[m]]) })
    if (tie_) return this.gen(r)
    const ask = r.bool()
    const v = ask ? sum(c) / n : Math.max(...cpu)
    return {
      t: `Processes P1 to P${n} all arrive at time 0 in this order, with CPU bursts of ${b.join(', ')} ms respectively. They share one ready queue and run on two identical CPUs using ${pol === 'SJF' ? 'non-preemptive shortest job first' : 'first come first served'} scheduling: whenever a CPU is free it takes the next process from the queue. Context switches take no time. The ${ask ? 'average turnaround time' : 'time at which the last process completes'}, in milliseconds, is ______.`,
      nat: ask ? dp2(v) : v,
      ap: 'Keep the time at which each CPU becomes free. The next process always goes to the CPU that is free first.', con: ['Multiprocessor scheduling'],
      st: [['Assign the processes', tbl(['Process', 'Burst', 'Runs on', 'Start', 'End'], rows)], ['Answer', ask ? `$\\frac{${c.join(' + ')}}{${n}} = \\frac{${sum(c)}}{${n}} \\approx ${f2(v)}$` : `The CPUs finish at ${cpu.join(' and ')}, so the last process completes at **${v}**.`]],
      pit: ['The jobs are not split into two fixed groups beforehand; a CPU takes the next job only when it becomes free.'],
    }
  },
})
pool({
  id: 'os-pool-sched', s, tp: 'scheduling', m: 1, w: 2.4, tpl: 'os.schedfacts', tags: ['cpu-scheduling', 'starvation', 'preemption'], basis: ['cse-2026-2-cs-13', 'cse-2023-cs-17', 'cse-2021-2-cs-14'],
  idea: 'For each policy ask: can a running process be stopped, can a waiting process be passed over for ever, and what does the policy optimise?',
  items: [
    ['Shortest remaining time first can starve a long process.', true, 'A steady stream of short processes can always be chosen before it.'],
    ['Round robin can starve a process when new processes keep arriving.', false, 'Every process in the queue gets its quantum after a bounded wait.'],
    ['When all processes arrive together, shortest job first gives the least average waiting time among non-preemptive policies.', true, 'Exchanging a longer job with a shorter one after it always lowers the total waiting time.'],
    ['Round robin with a very large quantum behaves like first come first served.', true, 'No process is ever preempted before its burst ends.'],
    ['First come first served can cause the convoy effect.', true, 'Many short processes wait behind one long CPU burst.'],
    ['Priority scheduling with fixed priorities is free from starvation.', false, 'A low-priority process may wait for ever; aging is needed.'],
    ['Aging raises the priority of a process that has waited for a long time.', true, 'That is how starvation is avoided.'],
    ['Making the time quantum smaller always lowers the average turnaround time in round robin.', false, 'It adds context switches and can spread out the completions, which raises the average.'],
    ['Highest response ratio next favours short jobs but does not starve long ones.', true, 'The ratio (waiting + burst) / burst of a waiting job keeps growing.'],
    ['Shortest job first needs an estimate of the next CPU burst.', true, 'The length of the next burst is not known in advance; it is predicted, for example by exponential averaging.'],
    ['Preemptive scheduling can take place only when a process ends or blocks.', false, 'That describes non-preemptive scheduling. A preemptive scheduler also acts on timer interrupts and arrivals.'],
    ['In a multilevel feedback queue, a process can move from one queue to another.', true, 'That is the difference from a plain multilevel queue.'],
  ],
})

/* ── Processes and threads ── */
pool({
  id: 'os-pool-state', s, tp: 'processes', m: 1, w: 3.2, tpl: 'os.pstate', tags: ['process-states', 'system-calls', 'context-switch'], basis: ['cse-2025-1-cs-19', 'cse-2024-1-cs-15', 'cse-2024-2-cs-15'],
  idea: 'Separate two events: entering kernel mode (system call, exception, interrupt) and changing the running process (context switch). The first happens far more often than the second.',
  items: [
    ['A process can move directly from the blocked state to the running state.', false, 'When its event occurs it becomes ready; the scheduler must still choose it.'],
    ['A process moves from running to ready when its time quantum ends.', true, 'It can still run, but it has lost the CPU.'],
    ['Every system call causes a context switch to another process.', false, 'The kernel usually serves the call and returns to the same process.'],
    ['A page fault causes a switch from user mode to kernel mode.', true, 'It is an exception, handled by the operating system.'],
    ['A TLB miss that is handled by the hardware does not need a switch to kernel mode.', true, 'The memory management unit walks the page table by itself.'],
    ['A process can move directly from ready to blocked.', false, 'Only a running process can ask for something it has to wait for.'],
    ['The program counter and CPU registers of a process are saved in its process control block during a context switch.', true, 'They are needed to continue the process later.'],
    ['A division by zero in a user program is handled in user mode without entering the kernel.', false, 'It raises an exception, and the CPU enters kernel mode.'],
    ['An ordinary function call within a user program switches the CPU to kernel mode.', false, 'It only uses the user stack and a jump.'],
    ['A timer interrupt that arrives while a user process is running switches the CPU to kernel mode.', true, 'Every hardware interrupt is handled by the kernel.'],
    ['When the I/O operation of a blocked process completes, the process moves to the ready state.', true, 'The interrupt handler puts it in the ready queue.'],
    ['The instruction that turns interrupts off can be executed in user mode.', false, 'It is a privileged instruction; otherwise a user program could keep the CPU for ever.'],
    ['After a process in state running calls `exit()`, it can return to the ready state.', false, 'It is terminated and never runs again.'],
    ['A child that has ended but whose exit status has not been collected by its parent is a zombie process.', true, 'Its entry in the process table stays until the parent calls `wait()`.'],
  ],
})
pool({
  id: 'os-pool-thread', s, tp: 'processes', m: 1, w: 2.2, tpl: 'os.threads', tags: ['threads', 'context-switch'], basis: ['cse-2024-1-cs-14', 'cse-2023-cs-12', 'cse-2017-2-cs-7'],
  idea: 'Threads of one process share everything that belongs to the process (code, global data, heap, open files). Each thread has its own stack, registers and program counter.',
  items: [
    ['Threads of the same process share the heap.', true, 'There is one address space, so a pointer from `malloc` is valid in every thread.'],
    ['Threads of the same process share one stack.', false, 'Each thread has its own chain of function calls and therefore its own stack.'],
    ['Threads of the same process share open files.', true, 'The table of open files belongs to the process.'],
    ['Each thread has its own program counter.', true, 'Threads execute different instructions at the same time.'],
    ['Switching between two threads of the same process requires changing the page table.', false, 'Both use the same address space.'],
    ['Global variables are shared by all the threads of a process.', true, 'They are in the common data section.'],
    ['If a purely user-level thread makes a blocking system call, the other threads of its process can continue to run.', false, 'The kernel sees only one process and blocks it completely.'],
    ['Two kernel-level threads of one process can run at the same time on two CPUs.', true, 'The kernel schedules each of them separately.'],
    ['Switching between user-level threads needs a system call.', false, 'A library in user space does it.'],
    ['Creating a thread is usually faster than creating a process.', true, 'No new address space has to be set up.'],
    ['The CPU registers must be saved when switching between two threads of the same process.', true, 'Registers belong to a thread.'],
    ['The local variables of a function are shared by all threads that call it.', false, 'Each call puts its local variables on the stack of its own thread.'],
  ],
})
F({
  id: 'os-fork', s, tp: 'processes', m: 2, w: 2, tpl: 'os.fork', tags: ['fork', 'process-creation'], basis: ['cse-2026-1-cs-53', 'cse-2024-1-cs-47', 'cse-2019-cs-17'],
  gen(r) {
    const n = r.int(3, 5)
    const m = r.int(1, 2)
    // Each program: source body and a function that counts printed lines.
    const V = r.pick([
      () => ({ b: `int i;\nfor (i = 0; i < ${n}; i++)\n    if (i % 2 == 0) fork();\nprintf("x\\n");`, v: 2 ** Math.ceil(n / 2), st: [['Which passes fork', `i = ${range(0, n - 1).filter((i) => i % 2 === 0).join(', ')}: ${Math.ceil(n / 2)} passes.`], ['Processes', `Every process runs each of these calls, so the number doubles each time: $2^{${Math.ceil(n / 2)}} = ${2 ** Math.ceil(n / 2)}$.`]] }),
      () => ({ b: `int i;\nfor (i = 0; i < ${n}; i++)\n    if (fork() == 0) printf("x\\n");`, v: 2 ** n - 1, st: [['Processes at each pass', `Before pass i there are $2^i$ processes, and each creates one child.`], ['Who prints', `Each new child prints once at that point: $1 + 2 + \\dots + ${2 ** (n - 1)} = 2^{${n}} - 1 = ${2 ** n - 1}$.`]] }),
      () => ({ b: `int i;\nfor (i = 0; i < ${n}; i++)\n    if (fork() == 0) break;\nprintf("x\\n");`, v: n + 1, st: [['What a child does', 'It leaves the loop at once, so it creates no more processes.'], ['Processes', `Only the parent goes round the loop: ${n} children and the parent, $${n} + 1 = ${n + 1}$ lines.`]] }),
      () => ({ b: `${'fork();\n'.repeat(m)}if (fork() && fork()) fork();\nprintf("x\\n");`, v: 2 ** m * 4, st: [['Before the condition', `${m} call${m > 1 ? 's' : ''} give $2^{${m}} = ${2 ** m}$ processes.`], ['The condition, for one process', 'The first fork gives a child (value 0, the condition is false at once) and a parent, which runs the second fork. Its child gets 0 and stops; the parent gets a true condition and runs the last fork, which adds one more child. That makes 4 processes.'], ['Total', `$${2 ** m} \\times 4 = ${2 ** m * 4}$`]] }),
      () => ({ b: `${'fork();\n'.repeat(m)}if (fork() || fork()) fork();\nprintf("x\\n");`, v: 2 ** m * 5, st: [['Before the condition', `${m} call${m > 1 ? 's' : ''} give $2^{${m}} = ${2 ** m}$ processes.`], ['The condition, for one process', 'The parent of the first fork gets a true value and skips the second one. The child gets 0 and runs the second fork, giving itself (true) and a grandchild (false). The two processes with a true condition fork once more: 3 + 2 = 5.'], ['Total', `$${2 ** m} \\times 5 = ${2 ** m * 5}$`]] }),
      () => ({ b: `int i;\nfor (i = 0; i < ${n}; i++) {\n    fork();\n    printf("x\\n");\n}`, v: 2 ** (n + 1) - 2, st: [['Lines in each pass', `In pass i (from 0) there are $2^{i+1}$ processes after the fork, and each prints one line.`], ['Add', `$2 + 4 + \\dots + ${2 ** n} = 2^{${n + 1}} - 2 = ${2 ** (n + 1) - 2}$`]] }),
    ])()
    const src = `#include <stdio.h>\n#include <unistd.h>\nint main() {\n${V.b.split('\n').map((l) => '    ' + l).join('\n')}\n    return 0;\n}`
    // Checked with a real run: stdout unbuffered, lines counted by the parent shell.
    const test = `#include <stdio.h>\n#include <unistd.h>\n#include <sys/wait.h>\n#include <stdlib.h>\nint prog(void) {\n${V.b.replace(/printf\("x\\n"\)/g, 'write(1, "x", 1)')}\n while (wait(NULL) > 0);\n _exit(0);\n}\nint main(void) {\n int p[2], c = 0; char ch; pipe(p);\n if (fork() == 0) { dup2(p[1], 1); close(p[0]); close(p[1]); prog(); }\n close(p[1]);\n while (read(p[0], &ch, 1) == 1) c++;\n printf("%d", c);\n return 0;\n}`
    return {
      t: `Consider the following program. Assume that every call to ${k('fork()')} succeeds and that every line is written immediately.\n\n${code(src)}\n\nThe number of lines printed in all is ______.`,
      nat: V.v, run: { src: test, out: String(V.v) },
      ap: 'fork() returns 0 in the child and a non-zero process id in the parent, and both continue from the same point. Follow what each of the two does next.',
      con: ['fork()', 'Process tree'], st: V.st,
      pit: ['The original process prints too.', ...(V.b.includes('&&') || V.b.includes('||') ? ['Short-circuit evaluation decides whether the second fork() is called at all.'] : [])],
    }
  },
})

/* ── Synchronisation ── */
F({
  id: 'os-sema-order', s, tp: 'sync', m: 2, w: 3.2, tpl: 'os.sema', tags: ['semaphores', 'synchronization', 'interleaving'], basis: ['cse-2026-2-cs-41', 'cse-2024-2-cs-36', 'cse-2022-cs-9'],
  gen(r) {
    // Three processes, each a loop-free list of ops on semaphores and prints.
    for (let tries = 0; tries < 400; tries++) {
      const names = ['P', 'Q', 'R']
      const L = r.shuffle([...'ABCDE'])
      const cnt = r.shuffle([2, 2, 1])
      const S = ['s1', 's2', 's3']
      const init = Object.fromEntries(S.map((x) => [x, r.pick([0, 0, 1])]))
      let z = 0
      const prog = names.map((n, i) => { const o = []; for (let j = 0; j < cnt[i]; j++) { if (r.bool(0.65)) o.push(['wait', r.pick(S)]); o.push(['print', L[z++]]); if (r.bool(0.75)) o.push(['signal', r.pick(S)]) } return o })
      const outs = new Set()
      const dead = new Set()
      const seen = new Set()
      const go = (pc, sem, out) => {
        const key = pc.join() + JSON.stringify(sem) + out
        if (seen.has(key)) return
        seen.add(key)
        let mv = false
        prog.forEach((p, i) => {
          const op = p[pc[i]]
          if (!op) return
          if (op[0] === 'wait' && !sem[op[1]]) return
          mv = true
          const pc2 = pc.map((x, j) => (j === i ? x + 1 : x))
          go(pc2, op[0] === 'print' ? sem : { ...sem, [op[1]]: sem[op[1]] + (op[0] === 'wait' ? -1 : 1) }, op[0] === 'print' ? out + op[1] : out)
        })
        if (!mv) (pc.every((x, i) => x === prog[i].length) ? outs : dead).add(out)
      }
      go([0, 0, 0], init, '')
      if (dead.size || outs.size < 2 || outs.size > 9) continue
      const all = []
      const perm = (a, rest) => { if (!rest.length) return all.push(a); [...rest].forEach((x, i) => perm(a + x, rest.slice(0, i) + rest.slice(i + 1))) }
      perm('', L.join(''))
      // Wrong options must respect the order inside each process.
      const inProg = (o) => prog.every((p) => { const q = p.filter((x) => x[0] === 'print').map((x) => o.indexOf(x[1])); return q.every((x, i) => !i || q[i - 1] < x) })
      const bad = all.filter((o) => !outs.has(o) && inProg(o))
      if (bad.length < 3) continue
      const why = (o) => {
        // Longest printable prefix.
        const st = new Set()
        let best = 0
        const vis = new Set()
        const g2 = (pc, sem, i) => { const key = pc.join() + JSON.stringify(sem) + i; if (vis.has(key)) return; vis.add(key); best = Math.max(best, i); prog.forEach((p, j) => { const op = p[pc[j]]; if (!op) return; if (op[0] === 'wait' && !sem[op[1]]) return; if (op[0] === 'print' && op[1] !== o[i]) return; g2(pc.map((x, y) => (x + (y === j ? 1 : 0))), op[0] === 'print' ? sem : { ...sem, [op[1]]: sem[op[1]] + (op[0] === 'wait' ? -1 : 1) }, i + (op[0] === 'print' ? 1 : 0)) }) }
        g2([0, 0, 0], init, 0)
        const nx = o[best]
        const pi = prog.findIndex((p) => p.some((x) => x[1] === nx))
        const at = prog[pi].findIndex((x) => x[1] === nx)
        const w = prog[pi].slice(0, at).filter((x) => x[0] === 'wait').at(-1)
        return `${best ? `After ${o.slice(0, best)}, ` : 'At the start, '}${nx} cannot be printed: ${names[pi]} ${w ? `is held up at wait(${w[1]})` : 'has no way to reach it'} because ${w ? 'no signal is available for it' : 'of its earlier statements'}.`
      }
      const nT = r.int(1, Math.min(3, outs.size))
      const o = [...r.sample([...outs], nT), ...r.sample(bad, 4 - nT)]
      const src = range(0, 5).filter((i) => prog.some((p) => p[i])).map((i) => prog.map((p) => (p[i] ? (p[i][0] === 'print' ? k(`print ${p[i][1]}`) : k(`${p[i][0]}(${p[i][1]})`)) : '')))
      const f = r.int(0, 0)
      return {
        t: `Three processes P, Q and R run concurrently and share the counting semaphores s1, s2 and s3, whose initial values are ${S.map((x) => init[x]).join(', ')} respectively. Each process executes its column below once, from top to bottom.\n\n${tbl(names, src)}\n\nWhich of the following outputs is/are possible?`,
        msq: o.map((x) => [k(x), outs.has(x), outs.has(x) ? 'There is an interleaving in which every wait finds a positive semaphore.' : why(x)]),
        ap: 'For each candidate, print the letters one at a time and check that the needed wait operations can succeed with the signals made so far.',
        con: ['Semaphores', 'Interleavings'],
        st: [['Who can start', names.map((n, i) => { const x = prog[i][0]; return `- ${n}: ${x[0] === 'wait' ? `begins with wait(${x[1]}), which ${init[x[1]] ? 'can succeed at once' : 'must wait for a signal'}` : 'can print at once'}` }).join('\n')], ['Test each output', o.map((x) => `- ${k(x)}: ${outs.has(x) ? 'possible' : why(x)}`).join('\n')], ['All possible outputs', `${[...outs].sort().map(k).join(', ')}. No execution ends in deadlock.`]],
        ver: 'All interleavings were enumerated.',
      }
    }
    throw new Error('no semaphore program')
  },
})
F({
  id: 'os-race', s, tp: 'sync', m: 2, w: 2, tpl: 'os.race', tags: ['race-condition', 'critical-section'], basis: ['cse-2024-1-cs-30', 'cse-2023-cs-28', 'cse-2021-2-cs-42'],
  gen(r) {
    const x0 = r.int(5, 20)
    const n = r.int(2, 3)
    const ops = range(1, n).map(() => r.pick([['+', r.int(1, 6)], ['-', r.int(1, 6)], ['*', 2]]))
    if (new Set(ops.map(String)).size < n) return this.gen(r)
    const ap = (o, x) => (o[0] === '+' ? x + o[1] : o[0] === '-' ? x - o[1] : x * o[1])
    const fin = new Set()
    const go = (pc, reg, x) => { if (pc.every((p) => p === 2)) return fin.add(x); pc.forEach((p, i) => { if (p === 2) return; const q = pc.map((y, j) => (j === i ? y + 1 : y)); if (p === 0) go(q, reg.map((y, j) => (j === i ? x : y)), x); else go(q, reg, ap(ops[i], reg[i])) }) }
    go(ops.map(() => 0), ops.map(() => 0), x0)
    const v = [...fin].sort((a, b) => a - b)
    const ask = r.pick(['count', 'diff', 'max'])
    const ans = { count: v.length, diff: v.at(-1) - v[0], max: v.at(-1) }[ask]
    const sub = []
    for (let m = 1; m < 1 << n; m++) { const idx = range(0, n - 1).filter((i) => m & (1 << i)); const S = new Set(); const pr = (rest, x) => { if (!rest.length) return S.add(x); rest.forEach((i) => pr(rest.filter((j) => j !== i), ap(ops[i], x))) }; pr(idx, x0); sub.push([idx.map((i) => `T${i + 1}`).join(', '), [...S].sort((a, b) => a - b).join(', ')]) }
    return {
      t: `A shared variable x has the value ${x0}. ${n === 2 ? 'Two' : 'Three'} threads run concurrently without any synchronisation, and each executes one statement:\n\n${ops.map((o, i) => `- T${i + 1}: ${k(`x = x ${o[0]} ${o[1]};`)}`).join('\n')}\n\nEach statement is carried out as three steps: load x into a register, compute in the register, and store the register into x. ${{ count: 'The number of different final values that x can have is ______.', diff: 'The difference between the largest and the smallest possible final values of x is ______.', max: 'The largest possible final value of x is ______.' }[ask]}`,
      nat: ans,
      ap: 'The final value comes from a chain of updates in which each thread loads what the previous one stored. A thread that is not in the chain has its update overwritten.',
      con: ['Race condition', 'Lost update'],
      st: [['Which updates survive', `Any non-empty set of threads can form the chain, in any order.\n\n${tbl(['Threads whose updates survive', 'Possible final values'], sub)}`], ['Collect', `Possible final values: ${v.join(', ')}.`], ['Answer', { count: `There are **${v.length}** values.`, diff: `$${v.at(-1)} - ${v[0] < 0 ? `(${v[0]})` : v[0]} = ${ans}$`, max: `The largest is **${ans}**.` }[ask]]],
      pit: ['The sequential orders alone do not give all the values; lost updates must be included.'],
    }
  },
})
F({
  id: 'os-critsec', s, tp: 'sync', m: 2, w: 1.5, tpl: 'os.critsec', tags: ['critical-section', 'mutual-exclusion', 'peterson'], basis: ['cse-2016-1-cs-50', 'cse-2016-2-cs-48', 'cse-2015-3-cs-10'],
  gen(r) {
    const V = r.pick([
      { e: 'flag[i] = true;\nwhile (flag[j]);', x: 'flag[i] = false;', me: true, pr: false, bw: true, w: ['If both flags are true, neither process can have passed its loop after the other entered.', 'Both processes can set their flags one after the other, and then both wait for ever.', 'A process that has set its flag cannot be passed: the other one stops at its own loop. (The trouble is that both may stop.)'] },
      { e: 'while (flag[j]);\nflag[i] = true;', x: 'flag[i] = false;', me: false, pr: true, bw: false, w: ['Both processes can see the other flag false, and then both set their own flag and enter.', 'If only one process wants to enter, the other flag is false and it goes in.', 'A fast process can enter again and again between two tests made by the other.'] },
      { e: 'while (turn != i);', x: 'turn = j;', me: true, pr: false, bw: true, w: ['turn has only one value at a time, so only one process can pass its loop.', 'If process j does not want to enter again, turn stays j and process i cannot enter although the critical section is free.', 'After leaving, a process hands the turn to the other, so it cannot enter twice in a row.'] },
      { e: 'flag[i] = true;\nturn = j;\nwhile (flag[j] && turn == j);', x: 'flag[i] = false;', me: true, pr: true, bw: true, w: ['If both are inside, both flags are true, but turn can favour only one of them.', 'turn breaks the tie when both want to enter, and a process that does not want to enter has its flag false.', 'After one process leaves and tries again, it sets turn to the other one, which then enters.'] },
      { e: 'flag[i] = true;\nturn = i;\nwhile (flag[j] && turn == j);', x: 'flag[i] = false;', me: false, pr: true, bw: false, w: ['Process i sets turn = i and passes the loop. Then process j sets turn = j and passes its own loop as well.', 'Whichever process wrote turn last passes its loop at once.', 'A process that sets turn to itself passes at once, so it can enter many times while the other waits.'] },
      { e: 'while (TestAndSet(&lock));', x: 'lock = false;', me: true, pr: true, bw: false, w: ['TestAndSet is atomic, so only one process can see the lock free.', 'When the lock is free, one of the processes that test it gets in.', 'Nothing prevents the same process from winning the lock again and again.'] },
    ])
    const S = [['It satisfies mutual exclusion', V.me, V.w[0]], ['It satisfies progress', V.pr, V.w[1]], ['It satisfies bounded waiting', V.bw, V.w[2]], ['It is a correct solution that satisfies all three requirements', V.me && V.pr && V.bw, V.me && V.pr && V.bw ? "All three hold. This is Peterson's solution." : `It fails ${[!V.me && 'mutual exclusion', !V.pr && 'progress', !V.bw && 'bounded waiting'].filter(Boolean).join(' and ')}.`]]
    const yn = (b) => (b ? 'Yes' : 'No')
    const row = (a, b, c) => `Mutual exclusion: ${yn(a)}; progress: ${yn(b)}; bounded waiting: ${yn(c)}`
    const w = []
    for (const [a, b, c] of r.shuffle([[1, 1, 1], [1, 1, 0], [1, 0, 1], [1, 0, 0], [0, 1, 1], [0, 1, 0]])) if (row(a, b, c) !== row(V.me, V.pr, V.bw) && w.length < 3) w.push([row(a, b, c), [!!a !== V.me && V.w[0], !!b !== V.pr && V.w[1], !!c !== V.bw && V.w[2]].find(Boolean)])
    return {
      t: `Two processes, numbered 0 and 1, use the following protocol for a critical section. In process $i$, $j$ stands for $1 - i$. Shared variables: ${k('flag[2]')} (both false), ${k('turn')} (0) and ${k('lock')} (false), of which only some are used.\n\n${code(`${V.e}\n/* critical section */\n${V.x}\n/* remainder section */`)}\n\nWhich one of the following describes the protocol correctly?`,
      mcq: { c: [row(V.me, V.pr, V.bw), 'Each of the three properties was tested separately.'], w },
      ap: 'Test the three requirements one at a time, and look for an interleaving that breaks each one.',
      con: ['Mutual exclusion', 'Progress', 'Bounded waiting'],
      st: [['Mutual exclusion', `${yn(V.me)}. ${V.w[0]}`], ['Progress', `${yn(V.pr)}. ${V.w[1]}`], ['Bounded waiting', `${yn(V.bw)}. ${V.w[2]}`], ['Conclude', S[3][2]]],
      pit: ['Progress is about being able to decide who enters next; a process outside the critical section must not block the others.'],
    }
  },
})

/* ── Deadlock ── */
F({
  id: 'os-dlmin', s, tp: 'deadlock', m: 1, w: 2, tpl: 'os.dlmin', tags: ['deadlock', 'resource-allocation'], basis: ['cse-2026-1-cs-25', 'cse-2018-cs-24', 'cse-2019-cs-39'],
  gen(r) {
    const v = r.pick(['min', 'procs', 'need'])
    if (v === 'min') { const n = r.int(3, 6); const d = range(1, n).map(() => r.int(2, 8)); const a = sum(d) - n + 1; return { t: `A system has ${n} processes that share identical units of one resource type. Their maximum needs are ${d.join(', ')} units. Processes request units one at a time and release them only when they finish. The minimum number of units for which a deadlock can never occur is ______.`, nat: a, ap: 'In the worst case every process holds one unit less than its maximum. One more unit then lets some process finish.', con: ['Deadlock-free condition'], st: [['Worst case', `$${d.map((x) => `${x - 1}`).join(' + ')} = ${a - 1}$ units can be held while every process still waits.`], ['One more unit', `With $${a - 1} + 1 = ${a}$ units, some process gets its maximum, finishes and releases everything.`]], sc: '$\\sum (\\text{need}_i - 1) + 1$', chk: () => { const can = (m) => { const f = (i, u) => (i === n ? u === m : range(0, d[i] - 1).some((x) => f(i + 1, u + x))); return f(0, 0) }; let m = 1; while (can(m)) m++; return m } } }
    if (v === 'procs') { const q = r.int(2, 5); const m = r.int(10, 40); const a = Math.floor((m - 1) / (q - 1)); return { t: `A system has ${m} identical units of a resource. Each process may need up to ${q} units, requests them one at a time and releases them only when it finishes. The maximum number of processes for which the system can never be in a deadlock is ______.`, nat: a, ap: 'A deadlock is possible exactly when all units can be held with every process at least one unit short.', con: ['Deadlock-free condition'], st: [['Condition for no deadlock', `$n(${q} - 1) + 1 \\le ${m}$`], ['Solve', `$n \\le \\frac{${m - 1}}{${q - 1}}$, so the largest integer is $${a}$.`]], ver: `With ${a + 1} processes, $${a + 1} \\times ${q - 1} = ${(a + 1) * (q - 1)} \\ge ${m}$, so all units can be held while nobody can finish.` } }
    const n = r.int(3, 8); const m = r.int(12, 40); const a = Math.floor((m - 1) / n) + 1
    return { t: `${n} processes share ${m} identical units of a resource. Every process needs at most $K$ units, requests them one at a time and releases them only when it finishes. The largest value of $K$ for which a deadlock can never occur is ______.`, nat: a, ap: 'Give every process K − 1 units. The system is safe if at least one unit is still left.', con: ['Deadlock-free condition'], st: [['Condition', `$${n}(K - 1) + 1 \\le ${m}$`], ['Solve', `$K - 1 \\le \\frac{${m - 1}}{${n}}$, so $K = ${Math.floor((m - 1) / n)} + 1 = ${a}$.`]] }
  },
})
pool({
  id: 'os-pool-deadlock', s, tp: 'deadlock', m: 1, w: 3, tpl: 'os.dlfacts', tags: ['deadlock', 'resource-allocation-graph', 'bankers-algorithm'], basis: ['cse-2026-1-cs-19', 'cse-2025-2-cs-38', 'cse-2022-cs-16'],
  idea: 'Deadlock needs all four conditions together: mutual exclusion, hold and wait, no preemption and circular wait. Prevention breaks one of them; avoidance refuses unsafe states.',
  items: [
    ['A cycle in the resource allocation graph always means a deadlock.', false, 'If some resource type in the cycle has several units, another process may release one.'],
    ['If every resource type has a single unit, a cycle in the resource allocation graph means a deadlock.', true, 'Every process in the cycle waits for a unit held by the next one.'],
    ['If the resource allocation graph has no cycle, there is no deadlock.', true, 'Circular wait is necessary for deadlock.'],
    ['An unsafe state is always a deadlock state.', false, 'Processes may ask for less than their declared maximum and finish.'],
    ['A system in a safe state can always avoid a deadlock by granting requests carefully.', true, 'There is an order in which every process can get its maximum and finish.'],
    ['If all processes request resources in increasing order of a fixed numbering, circular wait cannot occur.', true, 'Along a cycle the numbers would have to increase for ever.'],
    ['Making every process request all its resources at once before it starts prevents deadlock by breaking hold and wait.', true, 'A process never holds one resource while it waits for another.'],
    ["The banker's algorithm needs to know the maximum need of every process in advance.", true, 'The safety check assumes that each process may ask for its full maximum.'],
    ["The banker's algorithm prevents deadlock by allowing preemption of resources.", false, 'It delays requests that would lead to an unsafe state; it takes nothing away.'],
    ['A set of processes can be deadlocked even if some process outside the set is running.', true, 'Deadlock concerns only the processes that wait for each other.'],
    ['Deadlock detection by looking for a cycle in the wait-for graph is correct when every resource type has one unit.', true, 'The wait-for graph is the allocation graph with the resource nodes removed.'],
    ['Starvation and deadlock are the same condition.', false, 'A starving process may still get the resource later; in a deadlock no process of the set can ever go on.'],
    ['Removing any one of the four necessary conditions is enough to prevent deadlock.', true, 'All four must hold at the same time for a deadlock.'],
  ],
})
F({
  id: 'os-banker', s, tp: 'deadlock', m: 2, w: 1.6, tpl: 'os.banker', tags: ['bankers-algorithm', 'safe-state'], basis: ['cse-2018-cs-39', 'cse-2017-2-cs-33', 'cse-2014-1-cs-31'],
  gen(r) {
    for (;;) {
      const n = 4
      const al = range(1, n).map(() => range(1, 3).map(() => r.int(0, 3)))
      const nd = range(1, n).map(() => range(1, 3).map(() => r.int(0, 5)))
      const av = range(1, 3).map(() => r.int(1, 3))
      const ord = []
      const go = (o, a) => { if (o.length === n) return ord.push(o.map((i) => `P${i + 1}`).join(', ')); for (let i = 0; i < n; i++) if (!o.includes(i) && nd[i].every((x, j) => x <= a[j])) go([...o, i], a.map((x, j) => x + al[i][j])) }
      go([], av)
      if (ord.length < 2 || ord.length > 6) continue
      const ask = r.bool(0.4)
      const all = []
      const pm = (o, rest) => { if (!rest.length) return all.push(o.map((i) => `P${i + 1}`).join(', ')); rest.forEach((x) => pm([...o, x], rest.filter((y) => y !== x))) }
      pm([], range(0, n - 1))
      const why = (q) => { let a = av; for (const p of q.split(', ')) { const i = Number(p[1]) - 1; if (!nd[i].every((x, j) => x <= a[j])) return `${p} needs (${nd[i].join(', ')}) but only (${a.join(', ')}) is available at that point.`; a = a.map((x, j) => x + al[i][j]) } return 'Every process in turn finds its need covered by what is available.' }
      const nT = r.int(1, Math.min(3, ord.length))
      const o = [...r.sample(ord, nT), ...r.sample(all.filter((x) => !ord.includes(x)), 4 - nT)]
      const mx = al.map((a, i) => a.map((x, j) => x + nd[i][j]))
      const [first] = ord
      let a = av
      const rows = first.split(', ').map((p) => { const i = Number(p[1]) - 1; const b = a; a = a.map((x, j) => x + al[i][j]); return [p, nd[i].join(', '), b.join(', '), a.join(', ')] })
      return {
        t: `A system with four processes and three resource types X, Y, Z is in the following state. The available units are (${av.join(', ')}).\n\n${tbl(['Process', 'Allocation (X, Y, Z)', 'Maximum (X, Y, Z)'], al.map((x, i) => [`P${i + 1}`, x.join(', '), mx[i].join(', ')]))}\n\n${ask ? 'The number of different safe sequences is ______.' : 'Which of the following is/are safe sequences?'}`,
        ...(ask ? { nat: ord.length } : { msq: o.map((x) => [`⟨${x}⟩`, ord.includes(x), why(x)]) }),
        ap: 'Compute Need = Maximum − Allocation. A process can finish if its need is at most what is available; it then returns its allocation.',
        con: ["Banker's algorithm", 'Safe sequence'],
        st: [['Need', tbl(['Process', 'Need (X, Y, Z)'], nd.map((x, i) => [`P${i + 1}`, x.join(', ')]))], ['One safe sequence in full', tbl(['Process', 'Need', 'Available before', 'Available after'], rows)], ask ? ['All safe sequences', `${ord.map((x) => `⟨${x}⟩`).join('; ')}: **${ord.length}** in all.`] : ['Check the options', o.map((x) => `- ⟨${x}⟩: ${why(x)}`).join('\n')]],
      }
    }
  },
})

/* ── Memory ── */
F({
  id: 'os-ptsize', s, tp: 'virtual-memory', m: 2, w: 3, tpl: 'os.ptsize', tags: ['page-table', 'multilevel-paging', 'virtual-address'], basis: ['cse-2025-2-cs-48', 'cse-2025-1-cs-4', 'cse-2024-2-cs-54'],
  gen(r) {
    const v = r.pick(['levels', 'size', 'sparse', 'inv'])
    const pb = r.pick([12, 13, 14])
    const pte = r.pick([4, 8])
    const ib = pb - lg(pte)
    if (v === 'levels') { const va = r.pick([39, 43, 46, 48, 52, 57]); const vpn = va - pb; const L = Math.ceil(vpn / ib); const ask = r.bool() && vpn % ib; const top = vpn - ib * (L - 1); return { t: `A system uses ${va}-bit virtual addresses, a page size of ${mb(2 ** pb)} and page-table entries of ${pte} bytes. Multilevel paging is used, and every page table at every level must fit in one page. ${ask ? 'All the levels except the outermost use complete pages. The number of entries used in the outermost page table is ______.' : 'The minimum number of levels of page tables needed is ______.'}`, nat: ask ? 2 ** top : L, ap: 'One page of page table resolves as many bits as it takes to index its entries. Divide the page-number bits by this.', con: ['Multilevel paging'], st: [['Page offset', `${mb(2 ** pb)} $= 2^{${pb}}$ bytes, so the page number has $${va} - ${pb} = ${vpn}$ bits.`], ['Bits per level', `One page holds $2^{${pb}}/${pte} = 2^{${ib}}$ entries, so each level resolves ${ib} bits.`], ['Levels', `$\\lceil ${vpn}/${ib} \\rceil = ${L}$`], ...(ask ? [['Outermost level', `It gets the remaining $${vpn} - ${L - 1} \\times ${ib} = ${top}$ bits, which index $2^{${top}} = ${2 ** top}$ entries.`]] : [])] } }
    if (v === 'size') { const va = r.int(28, 34); const pa = r.int(26, 36); const fl = r.int(4, 9); const fr = pa - pb; const bits = fr + fl; const by = Math.ceil(bits / 8); const sz = (2 ** (va - pb) * by) / 2 ** 20; const kb = sz * 1024; const u = sz >= 1 ? 'MB' : 'KB'; const V = sz >= 1 ? sz : kb; if (!Number.isInteger(V)) return this.gen(r); return { t: `A system uses ${va}-bit virtual addresses, ${pa}-bit physical addresses and a page size of ${mb(2 ** pb)}. Each page-table entry has the frame number and ${fl} other bits, and is stored in the smallest whole number of bytes. With a single-level page table, the size of the page table of one process, in ${u}, is ______. (1 KB = $2^{10}$ bytes, 1 MB = $2^{20}$ bytes)`, nat: V, ap: 'Size = number of virtual pages × bytes per entry.', con: ['Page-table size'], st: [['Entries', `$2^{${va} - ${pb}} = 2^{${va - pb}}$ virtual pages`], ['Entry size', `Frame number: $${pa} - ${pb} = ${fr}$ bits. With ${fl} other bits: ${bits} bits, stored in ${by} bytes.`], ['Table size', `$2^{${va - pb}} \\times ${by}$ bytes $= ${V}$ ${u}`]] } }
    if (v === 'inv') { const pa = r.pick([4, 8, 16, 32]); const e = r.pick([8, 16]); const n = (pa * 2 ** 30) / 2 ** pb; const V = (n * e) / 2 ** 20; return { t: `A machine has ${pa} GB of physical memory, 64-bit virtual addresses and a page size of ${mb(2 ** pb)}. It uses an inverted page table with entries of ${e} bytes. The size of the inverted page table, in MB, is ______. (1 GB = $2^{30}$ bytes, 1 MB = $2^{20}$ bytes)`, nat: V, ap: 'An inverted page table has one entry for each physical frame, whatever the size of the virtual address space.', con: ['Inverted page table'], st: [['Frames', `$\\frac{${pa} \\times 2^{30}}{2^{${pb}}} = 2^{${lg(n)}}$`], ['Size', `$2^{${lg(n)}} \\times ${e} = 2^{${lg(n * e)}}$ bytes $= ${V}$ MB`]], pit: ['The 64-bit virtual address does not matter for the number of entries.'] } }
    // Sparse two-level: a process that uses some regions.
    const P = 2 ** pb; const per = 2 ** ib; const reg = P * per
    const c = r.int(1, 3); const d = r.int(2, 5); const code_ = c * reg; const L2 = c + d + 1
    const kb = P / 1024
    const tot = (1 + L2) * kb
    return { t: `A system uses two-level paging with a page size of ${mb(P)} and page-table entries of ${pte} bytes. Every second-level page table occupies exactly one page, and so does the first-level table. Second-level tables are created only for regions that are in use. A process uses the first ${mb(code_)} of its virtual address space, a separate region of ${mb(d * reg)} that starts at an address that is a multiple of ${mb(reg)}, and one page at the very top of the address space. The memory used by the page tables of the process, in KB, is ______.`, nat: tot, ap: 'Find how much address space one second-level table covers, and count the tables needed for each region.', con: ['Two-level paging', 'Sparse address space'], st: [['Reach of one second-level table', `$2^{${pb}}/${pte} = 2^{${ib}}$ entries $\\times$ ${mb(P)} $=$ ${mb(reg)}`], ['Tables needed', `First region: ${c}. Second region: ${d}. Top page: 1. Together ${L2} second-level tables.`], ['Memory', `$(1 + ${L2}) \\times ${kb} = ${tot}$ KB, including the first-level table`]], pit: ['Even one page in use needs a whole second-level table.'] }
  },
})
function pages(pol, ref, f) {
  let fr = []
  const rows = []
  let fl = 0
  const info = {}
  ref.forEach((p, t) => {
    const hit = fr.includes(p)
    if (!hit) {
      fl++
      if (fr.length === f) {
        let v
        if (pol === 'FIFO') v = fr.reduce((a, b) => (info[a].in <= info[b].in ? a : b))
        else if (pol === 'LRU') v = fr.reduce((a, b) => (info[a].u <= info[b].u ? a : b))
        else { const nx = (x) => { const i = ref.indexOf(x, t + 1); return i < 0 ? 1e9 : i }; v = fr.reduce((a, b) => (nx(a) >= nx(b) ? a : b)) }
        fr = fr.map((x) => (x === v ? p : x))
      } else fr = [...fr, p]
      info[p] = { in: t, u: t }
    } else info[p].u = t
    rows.push([p, fr.join(', '), hit ? 'hit' : 'fault'])
  })
  return { fl, rows }
}
F({
  id: 'os-pagerepl', s, tp: 'virtual-memory', m: 2, w: 3.2, tpl: 'os.pagerepl', tags: ['page-replacement', 'lru', 'fifo', 'optimal'], basis: ['cse-2025-2-cs-37', 'cse-2025-1-cs-44', 'cse-2023-cs-47'],
  gen(r) {
    for (;;) {
      const f = r.pick([3, 3, 4])
      const n = r.int(12, 14)
      const ref = []
      while (ref.length < n) { const p = r.int(1, f + 3); if (p !== ref.at(-1)) ref.push(p) }
      const X = { FIFO: pages('FIFO', ref, f), LRU: pages('LRU', ref, f), OPT: pages('OPT', ref, f) }
      const [a, b] = r.pick([['FIFO', 'OPT'], ['LRU', 'OPT'], ['FIFO', 'LRU'], ['LRU', null], ['OPT', null]])
      const N = { FIFO: 'first in first out (FIFO)', LRU: 'least recently used (LRU)', OPT: 'optimal' }
      if (b && X[a].fl <= X[b].fl) continue
      return {
        t: `A process has ${f} page frames, all empty at the start, and makes the following page references:\n\n${ref.join(', ')}\n\n${b ? `The number of page faults with ${N[a]} replacement minus the number of page faults with ${N[b]} replacement is ______.` : `The number of page faults with ${N[a]} replacement is ______.`}`,
        nat: b ? X[a].fl - X[b].fl : X[a].fl,
        ap: 'Simulate the frames reference by reference. FIFO removes the page that was loaded first, LRU the one unused for the longest time, and optimal the one whose next use is farthest away.',
        con: ['Page replacement', ...(b ? [a, b] : [a])],
        st: [[a === 'OPT' ? 'Optimal' : a, `${tbl(['Reference', 'Frames after', 'Result'], X[a].rows)}\n\n${X[a].fl} faults`], ...(b ? [] : [['Count the faults', `**${X[a].fl}** of the ${n} references fault; the other ${n - X[a].fl} are hits.`]]), ...(b ? [[b === 'OPT' ? 'Optimal' : b, `${tbl(['Reference', 'Frames after', 'Result'], X[b].rows)}\n\n${X[b].fl} faults`], ['Difference', `$${X[a].fl} - ${X[b].fl} = ${X[a].fl - X[b].fl}$`]] : [])],
        pit: ['The first faults that fill the empty frames are counted too.'],
      }
    }
  },
})
F({
  id: 'os-lru-formula', s, tp: 'virtual-memory', m: 2, w: 1.4, tpl: 'os.pagerepl', tags: ['page-replacement', 'lru', 'locality'], basis: ['cse-2023-cs-47', 'cse-2021-1-cs-11'],
  gen(r) {
    const P = r.int(6, 12); const F_ = r.int(3, P - 1); const K = r.int(3, 8)
    const opt = r.bool()
    // OPT/MRU on a cyclic scan: P + (K-1)(P-F)·P/(P-1)… simulate instead.
    const ref = range(1, K).flatMap(() => range(1, P))
    const v = opt ? pages('OPT', ref, F_).fl : pages(r.bool() ? 'LRU' : 'FIFO', ref, F_).fl
    if (opt) { const small = pages('OPT', ref.slice(0, 2 * P), F_); const K2 = 2; return { t: `A program reads the pages 1, 2, …, ${P} in this order, and does this ${K2 === 2 ? 'twice' : ''} in a row. The process has ${F_} page frames, all empty at the start. The number of page faults with optimal page replacement is ______.`, nat: small.fl, ap: 'Optimal replacement removes the page whose next use is farthest in the future. On a repeated scan this is always the page just used.', con: ['Optimal replacement', 'Cyclic access'], st: [['First scan', `All ${P} pages fault. Pages 1 to ${F_ - 1} stay, because they are needed again soonest; the last frame is used for the rest.`], ['Second scan', `Pages 1 to ${F_ - 1} and page ${P} are in memory, so ${F_} references hit and $${P} - ${F_} = ${P - F_}$ fault.`], ['Total', `$${P} + ${P - F_} = ${small.fl}$`]] } }
    return { t: `A program reads the pages 1, 2, …, ${P} in this order, and repeats this scan ${K} times in all. The process has ${F_} page frames, all empty at the start. The number of page faults with LRU page replacement is ______.`, nat: v, ap: 'When a scan is longer than the number of frames, LRU always removes the page that will be needed soonest.', con: ['LRU', 'Cyclic access'], st: [['During the scan', `When a page is read again, $${P} - 1 = ${P - 1}$ other pages have been read since. Only the ${F_} most recent pages are in memory, and $${P - 1} \\ge ${F_}$, so it has been removed.`], ['Total', `Every reference faults: $${P} \\times ${K} = ${v}$.`]], ver: 'FIFO gives the same number of faults on this pattern.' }
  },
})
F({
  id: 'os-page-combo', s, tp: 'virtual-memory', m: 2, w: 2.4, tpl: 'os.pagefacts', tags: ['tlb', 'page-table', 'page-fault', 'address-translation'], basis: ['cse-2026-1-cs-44', 'cse-2024-1-cs-52', 'cse-2024-2-cs-14'],
  gen(r) {
    const A = [
      ['TLB hit, and the page is present in memory', true, 'This is the usual case.'],
      ['TLB hit, and a page fault', false, 'The TLB holds only translations of pages that are in memory. When a page is removed, its TLB entry is removed as well.'],
      ['TLB miss, and the page is present in memory', true, 'The translation is then read from the page table.'],
      ['TLB miss, and a page fault', true, 'The page table is searched and shows that the page is not in memory.'],
      ['Page fault, and the required word is found in the physically addressed cache', false, 'A page that is not in memory has no physical address, and its cache lines were removed with it.'],
      ['TLB hit, and a miss in the physically addressed cache', true, 'The page is in memory but this word is not in the cache.'],
      ['TLB miss, and a hit in the physically addressed cache for the required word', true, 'The TLB and the cache are separate; an entry can leave the TLB while the data stays in the cache.'],
      ['TLB hit, and an access that is refused because of the protection bits', true, 'The TLB entry also stores the protection bits, and a write to a read-only page is refused.'],
    ]
    const nT = r.int(2, 3)
    const o = [...r.sample(A.filter((x) => x[1]), nT), ...r.sample(A.filter((x) => !x[1]), Math.min(2, 4 - nT))]
    while (o.length < 4) { const x = r.pick(A.filter((y) => y[1] && !o.includes(y))); o.push(x) }
    return {
      t: 'A system uses paging with a TLB and a physically addressed cache. TLB entries are kept consistent with the page table: when a page is removed from memory, its TLB entry and its cache lines are invalidated. Which of the following can happen for a single memory reference?',
      msq: o, ap: 'The TLB and the cache can only contain information about pages that are in main memory.', con: ['Address translation', 'TLB'],
      st: [['Order of a reference', 'First the TLB; on a TLB miss the page table; on a page fault the page is brought in; with the physical address the cache and then main memory.'], ['Test each combination', o.map((x) => `- ${x[0]}: ${x[1] ? 'possible' : 'impossible'}. ${x[2]}`).join('\n')], ['Conclude', `${o.filter((x) => x[1]).length} of the four can happen.`]],
    }
  },
})
pool({
  id: 'os-pool-vm', s, tp: 'virtual-memory', m: 1, w: 2.2, tpl: 'os.pagefacts', tags: ['paging', 'segmentation', 'fragmentation', 'thrashing'], basis: ['cse-2024-2-cs-14', 'cse-2024-1-cs-52', 'cse-2026-1-cs-44'],
  idea: 'Paging uses fixed-size units (internal fragmentation only), segmentation uses variable-size units (external fragmentation). The hardware translates; the operating system fills the tables.',
  items: [
    ['Paging does not suffer from external fragmentation.', true, 'Any free frame can hold any page.'],
    ['Paging does not suffer from internal fragmentation.', false, 'The last page of a region is on average half empty.'],
    ['A smaller page size makes the page table larger.', true, 'The same address space has more pages.'],
    ['A larger page size reduces internal fragmentation.', false, 'More space is wasted in the last page.'],
    ['In a system with multilevel paging, a TLB hit avoids reading any of the page-table levels.', true, 'The TLB gives the frame number directly.'],
    ['Increasing the number of processes always increases CPU utilisation.', false, 'Beyond some point the processes have too few frames and the system thrashes.'],
    ['When a dirty page is replaced, it must be written to disk before its frame is reused.', true, 'The copy on disk is out of date.'],
    ['The operating system translates every virtual address into a physical address in software.', false, 'The memory management unit does it in hardware; the operating system acts only on faults.'],
    ['Two processes can share a physical frame by having entries for it in both of their page tables.', true, 'This is how shared libraries and shared memory work.'],
    ['With copy-on-write, `fork()` copies all the pages of the parent at once.', false, 'A page is copied only when one of the processes writes to it.'],
    ['A process that has fewer frames than its working set is likely to have a high page-fault rate.', true, 'Pages that are needed again soon keep being removed.'],
    ['Segmentation with variable-size segments can suffer from external fragmentation.', true, 'Free memory is broken into holes of different sizes.'],
    ['The page table base register is changed on a switch between two processes.', true, 'Each process has its own page table.'],
  ],
})
F({
  id: 'os-emat', s, tp: 'virtual-memory', m: 2, w: 1.6, tpl: 'os.emat', tags: ['effective-access-time', 'tlb', 'page-fault'], basis: ['cse-2020-cs-53', 'cse-2018-cs-10', 'cse-2014-3-cs-33'],
  gen(r) {
    const h = r.pick([0.8, 0.85, 0.9, 0.95, 0.98]); const t = r.pick([2, 5, 10, 20]); const m = r.pick([60, 80, 100, 120, 200]); const L = r.int(1, 4)
    const V = r.pick(['tlb', 'solve', 'pf'])
    if (V === 'tlb') { const e = h * (t + m) + (1 - h) * (t + (L + 1) * m); return { t: `A system uses ${L}-level paging. The page tables are in main memory, one memory access takes ${m} ns and a TLB lookup takes ${t} ns. The TLB hit ratio is ${h * 100}%. There are no page faults and no data cache. The effective memory access time, in ns, is ______.`.replace('1-level', 'single-level'), nat: { v: e, dp: 1 }, ap: `A TLB hit costs the lookup and one memory access. A miss adds ${L} access${L > 1 ? 'es' : ''} for the page table.`, con: ['Effective access time'], st: [['Hit', `$${t} + ${m} = ${t + m}$ ns`], ['Miss', `$${t} + ${L} \\times ${m} + ${m} = ${t + (L + 1) * m}$ ns`], ['Average', `$${h} \\times ${t + m} + ${fx(1 - h)} \\times ${t + (L + 1) * m} = ${fx(e, 3)}$ ns`]], sc: `$t + m + (1 - h) \\cdot L \\cdot m = ${t} + ${m} + ${fx(1 - h)} \\times ${L * m}$` } }
    if (V === 'solve') { const goal = t + m + (1 - h) * L * m; return { t: `A system uses ${L}-level paging with page tables in main memory. One memory access takes ${m} ns and a TLB lookup takes ${t} ns. There are no page faults. The TLB hit ratio, in percent, for which the effective memory access time is ${fx(goal, 2)} ns is ______.`.replace('1-level', 'single-level'), nat: { v: h * 100, dp: 1 }, ap: 'Every reference pays for the lookup and one memory access; only a miss pays for the page-table accesses.', con: ['Effective access time'], st: [['Equation', `$${t} + ${m} + (1 - h) \\times ${L} \\times ${m} = ${fx(goal, 2)}$`], ['Solve', `$1 - h = \\frac{${fx(goal - t - m, 2)}}{${L * m}} = ${fx(1 - h)}$`], ['Hit ratio', `$${fx(h * 100)}\\%$`]] } }
    const s_ = r.pick([5, 8, 10, 20]); const N = r.pick([10, 20, 40, 50]) * 1000; const e = m + (s_ * 1e6) / N; return { t: `The average time to service a page fault is ${s_} ms, and a memory access without a page fault takes ${m} ns. On average one page fault occurs in every ${N.toLocaleString('en-US').replace(/,/g, ' ')} memory accesses. The average memory access time, in ns, is ______.`, nat: { v: (1 - 1 / N) * m + (s_ * 1e6) / N, dp: 1 }, ap: 'Average the two cases in the same unit, using the page-fault rate as the weight.', con: ['Demand paging', 'Effective access time'], st: [['Units', `${s_} ms $= ${s_} \\times 10^6$ ns`], ['Page-fault part', `$\\frac{${s_} \\times 10^6}{${N}} = ${fx((s_ * 1e6) / N)}$ ns`], ['Average', `$\\left(1 - \\frac{1}{${N}}\\right) \\times ${m} + ${fx((s_ * 1e6) / N)} \\approx ${fx(e, 1)}$ ns`]], pit: ['Forgetting that 1 ms is a million ns makes the page-fault cost look negligible.'] }
  },
})
F({
  id: 'os-tlb', s, tp: 'virtual-memory', m: 1, w: 1.8, tpl: 'os.tlb', tags: ['tlb', 'tag-bits', 'tlb-reach'], basis: ['cse-2026-2-cs-44', 'cse-2019-cs-33', 'cse-2015-2-cs-25'],
  gen(r) {
    const va = r.pick([32, 36, 40, 48]); const pb = r.pick([12, 13, 14, 16]); const e = r.pick([64, 128, 256, 512]); const w = r.pick([2, 4, 8]); const sb = lg(e / w); const tag = va - pb - sb
    if (r.bool()) return { t: `A processor uses ${va}-bit virtual addresses and a page size of ${mb(2 ** pb)}. Its TLB has ${e} entries and is ${w}-way set associative. The minimum number of bits in a TLB tag is ______.`, nat: tag, ap: 'The TLB is searched with the virtual page number: its low bits choose the set, and the rest is the tag.', con: ['TLB organisation'], st: [['Virtual page number', `$${va} - ${pb} = ${va - pb}$ bits`], ['Set index', `$${e}/${w} = ${e / w} = 2^{${sb}}$ sets, so ${sb} bits`], ['Tag', `$${va - pb} - ${sb} = ${tag}$ bits`]], pit: ['The page offset is never part of the TLB lookup.'] }
    const reach = (e * 2 ** pb) / 2 ** 20
    if (reach < 1) return this.gen(r)
    return { t: `A TLB has ${e} entries, and the page size is ${mb(2 ** pb)}. The largest amount of memory, in MB, that can be accessed without a TLB miss (the TLB reach) is ______. (1 MB = $2^{20}$ bytes)`, nat: reach, ap: 'Each entry covers one page.', con: ['TLB reach'], st: [['Multiply', `$${e} \\times 2^{${pb}}$ bytes $= 2^{${lg(e) + pb}}$ bytes`], ['In MB', `$2^{${lg(e) + pb} - 20} = ${reach}$ MB`]], ver: 'The associativity does not change the reach.' }
  },
})
F({
  id: 'os-belady', s, tp: 'virtual-memory', m: 1, w: 1.2, tpl: 'os.belady', tags: ['beladys-anomaly', 'fifo', 'stack-algorithm'], basis: ['cse-2017-1-cs-40', 'cse-2016-2-cs-20', 'cse-2009-cs-9'],
  gen(r) {
    for (;;) {
      const base = r.pick([[1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5], [3, 2, 1, 0, 3, 2, 4, 3, 2, 1, 0, 4]])
      const mp = r.shuffle(range(1, 9)); const ref = r.bool(0.4) ? base.map((x) => mp[x]) : (() => { const o = []; while (o.length < 12) { const p = r.int(1, 5); if (p !== o.at(-1)) o.push(p) } return o })()
      const [a, b] = [pages('FIFO', ref, 3), pages('FIFO', ref, 4)]
      const d = b.fl - a.fl
      return { t: `The following page references are made by a process whose page frames are all empty at the start:\n\n${ref.join(', ')}\n\nWith FIFO replacement, let $F_3$ and $F_4$ be the numbers of page faults with 3 and 4 frames. The value of $F_4 - F_3$ is ______.`, nat: d, ap: 'Simulate FIFO twice. With FIFO, more frames do not always mean fewer faults.', con: ['FIFO', "Belady's anomaly"], st: [['With 3 frames', `Faults at: ${a.rows.map((x, i) => (x[2] === 'fault' ? `${x[0]} (reference ${i + 1})` : null)).filter(Boolean).join(', ')}. $F_3 = ${a.fl}$`], ['With 4 frames', `Faults at: ${b.rows.map((x, i) => (x[2] === 'fault' ? `${x[0]} (reference ${i + 1})` : null)).filter(Boolean).join(', ')}. $F_4 = ${b.fl}$`], ['Difference', `$${b.fl} - ${a.fl} = ${d}$${d > 0 ? ". The extra frame made things worse: this is Belady's anomaly" : ''}`]], ver: 'LRU and optimal replacement never show this anomaly, because the pages held with 3 frames are always among those held with 4.' }
    }
  },
})
F({
  id: 'os-contig', s, tp: 'memory-mgmt', m: 1, w: 1.8, tpl: 'os.contig', tags: ['contiguous-allocation', 'best-fit', 'first-fit'], basis: ['cse-2026-2-cs-45', 'cse-2020-cs-11', 'cse-2015-2-cs-30'],
  gen(r) {
    for (let z = 0; z < 500; z++) {
      const h = r.sample(range(4, 40), 6).map((x) => x * 10); const q = range(1, 4).map(() => r.int(5, 34) * 10 + r.pick([0, 2, 5]))
      const run = (p) => { const f = [...h]; const at = []; for (const x of q) { const c = f.map((y, i) => [y, i]).filter((y) => y[0] >= x); if (!c.length) { at.push(null); continue } const [, i] = p === 'first' ? c[0] : c.reduce((a, b) => (p === 'best' ? (b[0] < a[0] ? b : a) : b[0] > a[0] ? b : a)); f[i] -= x; at.push([i, f[i]]) } return { f, at } }
      const X = { first: run('first'), best: run('best'), worst: run('worst') }
      const p = r.pick(['first', 'best', 'worst'])
      const others = ['first', 'best', 'worst'].filter((y) => y !== p)
      const fail = (y) => X[y].at.filter((x) => !x).length
      if (r.bool(0.5)) {
        // Which policies satisfy all the requests?
        const ok = ['first', 'best', 'worst'].filter((y) => !fail(y)); if (ok.length === 0 || ok.length === 3) continue
        const N = { first: 'First fit', best: 'Best fit', worst: 'Worst fit' }
        const S = [['Best fit satisfies all the requests', 'best'], ['First fit satisfies all the requests', 'first'], ['Worst fit satisfies all the requests', 'worst']].map(([t, y]) => [t, !fail(y), X[y].at.map((x, i) => `${q[i]} → ${x ? `hole ${x[0] + 1}, ${x[1]} KB left` : 'no hole is large enough'}`).join('; ') + '.'])
        const t2 = sum(h) >= sum(q)
        S.push(['The total free memory is at least the total of the requests', t2, `Free: ${sum(h)} KB. Requested: ${sum(q)} KB.`])
        return { t: `A system with contiguous allocation has free holes of ${h.join(', ')} KB, in this order in memory. Requests for ${q.join(', ')} KB arrive in this order, and no memory is released. Which of the following statements is/are TRUE?`, msq: S, ap: 'Place the requests one by one under each policy, and reduce the chosen hole by the size of the request.', con: ['First fit', 'Best fit', 'Worst fit'], st: [...['first', 'best', 'worst'].map((y) => [N[y], tbl(['Request', 'Hole', 'Left in the hole'], X[y].at.map((x, i) => [q[i], x ? `${x[0] + 1} (${h[x[0]]} KB)` : 'fails', x ? x[1] : '–']))]), ['Conclude', `All requests are satisfied by: ${ok.map((y) => N[y].toLowerCase()).join(', ')}.`]] }
      }
      if (fail(p)) continue
      const last = X[p].at.at(-1)
      if (others.every((y) => String(X[y].at.at(-1)) === String(last))) continue
      return { t: `A system with contiguous allocation has free holes of ${h.join(', ')} KB, in this order in memory. Requests for ${q.join(', ')} KB arrive in this order and are served with ${p} fit. The size, in KB, of the hole that is left after the last request is placed (the unused part of the hole chosen for it) is ______.`, nat: last[1], ap: { first: 'Take the first hole that is large enough.', best: 'Take the smallest hole that is large enough.', worst: 'Take the largest hole.' }[p] + ' The rest of the hole stays free.', con: [`${p[0].toUpperCase()}${p.slice(1)} fit`], st: [['Place the requests', tbl(['Request', 'Hole chosen', 'Size before', 'Left'], X[p].at.map((x, i) => [q[i], x[0] + 1, x[1] + q[i], x[1]]))], ['Answer', `**${last[1]}** KB`]], pit: ['Use the reduced size of a hole for later requests.'] }
    }
  },
})

/* ── Files and disks ── */
F({
  id: 'os-fsalloc', s, tp: 'files', m: 2, w: 2.6, tpl: 'os.fsalloc', tags: ['file-allocation', 'free-space-management', 'bitmap'], basis: ['cse-2026-2-cs-43', 'cse-2025-1-cs-41', 'cse-2022-cs-53'],
  gen(r) {
    const v = r.pick(['bitmap', 'ops', 'fat', 'ops'])
    if (v === 'bitmap') { const D = r.pick([16, 32, 64, 128, 256]); const b = r.pick([1, 2, 4, 8]); const n = (D * 2 ** 20) / b; const bm = n / 8 / 1024; const e = 4; const bmB = bm / b; if (r.bool()) return { t: `A disk of ${D} GB uses blocks of ${b} KB. Free space is recorded in a bitmap with one bit per block. The number of disk blocks occupied by the bitmap is ______. (1 GB = $2^{30}$ bytes, 1 KB = $2^{10}$ bytes)`, nat: bmB, ap: 'One bit for each block; then divide the bits by the bits in one block.', con: ['Free-space bitmap'], st: [['Blocks on the disk', `$\\frac{${D} \\times 2^{30}}{${b} \\times 2^{10}} = 2^{${lg(n)}}$`], ['Size of the bitmap', `$2^{${lg(n)}}$ bits $= ${bm}$ KB`], ['Blocks', `$${bm}/${b} = ${bmB}$`]] }
      const per = (b * 1024) / e - 1; return { t: `A disk of ${D} GB uses blocks of ${b} KB and block numbers of ${e} bytes. Free space is recorded either in a bitmap with one bit per block, or in a list that stores only the block numbers of the free blocks. The number of free blocks for which both use exactly the same number of bytes is ______. (Ignore the links of the list.)`, nat: (bm * 1024) / e, ap: 'The bitmap has a fixed size. The list grows with the number of free blocks.', con: ['Bitmap', 'Free list'], st: [['Bitmap', `$\\frac{${D} \\times 2^{30}}{${b} \\times 2^{10}} = 2^{${lg(n)}}$ blocks need $2^{${lg(n) - 3}}$ bytes.`], ['List', `$F$ free blocks need $${e}F$ bytes.`], ['Equal sizes', `$F = 2^{${lg(n) - 3}} / ${e} = ${(bm * 1024) / e}$`]], ver: 'With fewer free blocks than this (a nearly full disk) the list is smaller.' } }
    if (v === 'fat') { const D = r.pick([128, 256, 512, 1024]); const b = r.pick([1, 2, 4]); const e = r.pick([2, 3, 4]); const n = (D * 1024) / b; if (e === 2 && n > 65536) return this.gen(r); const S = D * 2 ** 20 - n * e; return { t: `A ${D} MB disk uses blocks of ${b} KB and a file allocation table (FAT) with one entry of ${e} bytes for every block. The size of the FAT, in KB, is ______. (1 MB = $2^{20}$ bytes, 1 KB = $2^{10}$ bytes)`, nat: (n * e) / 1024, ap: 'The FAT has one entry for each block of the disk.', con: ['File allocation table'], st: [['Blocks', `$\\frac{${D} \\times 2^{20}}{${b} \\times 2^{10}} = ${n}$`], ['Table size', `$${n} \\times ${e} = ${n * e}$ bytes $= ${(n * e) / 1024}$ KB`]] } }
    const n = r.int(40, 200); const i = r.int(10, n - 10)
    const where = r.pick(['beginning', 'middle', 'end'])
    const p = where === 'beginning' ? 0 : where === 'end' ? n : i
    const meth = r.pick(['contiguous', 'linked', 'indexed'])
    const cont = 2 * (n - p) + 1
    const link = where === 'beginning' ? 1 : where === 'end' ? 3 : p + 2
    const V = { contiguous: cont, linked: link, indexed: 1 }[meth]
    if (meth === 'linked' && where === 'end') { // last block pointer known: read last? Write new block, then update the link of the last block (read + write).
      return { t: `A file occupies ${n} blocks and uses linked allocation. The file control block is in memory and holds the addresses of the first and the last block. Each block contains the address of the next one. One new block, whose contents are in memory, is added at the end of the file. Ignoring the update of the file control block, the number of disk block accesses (reads and writes) is ______.`, nat: 3, ap: 'The old last block must be changed, and the disk reads and writes whole blocks.', con: ['Linked allocation'], st: [['New block', 'Write it to disk: 1 access.'], ['Old last block', 'Read it, change its link, and write it back: 2 accesses.'], ['Total', '$1 + 2 = 3$']] } }
    return {
      t: `A file occupies ${n} blocks and uses ${meth} allocation. The file control block${meth === 'indexed' ? ' and the index block are' : ' is'} in memory${meth === 'linked' ? ' and holds the address of the first block only; each block contains the address of the next one' : ''}. One new block, whose contents are in memory, is inserted ${where === 'beginning' ? 'before the first block' : where === 'end' ? 'after the last block' : `just after block number ${i} (the first block is number 1)`} of the file. ${meth === 'contiguous' ? 'There is free space after the end of the file but none before it. ' : ''}Changes made to the control block${meth === 'indexed' ? ' and the index block' : ''} in memory are not counted. The number of disk block accesses (reads and writes) needed is ______.`,
      nat: V,
      ap: { contiguous: 'Every block after the insertion point has to move by one place: one read and one write each.', linked: 'Only links change, but reaching a block means reading all the blocks before it.', indexed: 'Only the index changes, and it is already in memory.' }[meth],
      con: [`${meth[0].toUpperCase()}${meth.slice(1)} allocation`],
      st: { contiguous: [['Blocks to move', `$${n} - ${p} = ${n - p}$ blocks move one place, starting from the last: $2 \\times ${n - p} = ${2 * (n - p)}$ accesses.`], ['New block', '1 write'], ['Total', `$${2 * (n - p)} + 1 = ${V}$`]], linked: where === 'beginning' ? [['New block', 'Write it with its link pointing to the old first block: 1 access.'], ['First-block address', 'This is in the control block, in memory. The total is **1**.']] : [['Reach the block', `Blocks 1 to ${i} are read, following the links: ${i} accesses. Block ${i} gives the address of the next block.`], ['New block', 'Write it with its link pointing to that next block: 1 access.'], ['Change the link', `Write block ${i} back with its link pointing to the new block: 1 access.`], ['Total', `$${i} + 1 + 1 = ${V}$`]], indexed: [['New block', 'Write its contents to any free block: 1 access.'], ['Index', 'The new address is placed in the index block in memory. No other data block moves.'], ['Total', '**1** access']] }[meth],
    }
  },
})
F({
  id: 'os-inode', s, tp: 'files', m: 2, w: 1.5, tpl: 'os.inode', tags: ['inode', 'indirect-blocks', 'file-size'], basis: ['cse-2019-cs-42', 'cse-2014-2-cs-20', 'cse-2012-cs-41'],
  gen(r) {
    const d = r.int(8, 12); const bk = r.pick([1, 2, 4]); const a = r.pick([4, 8]); const p = (bk * 1024) / a
    const ask = r.pick(['need', 'max', 'need'])
    if (ask === 'max') { const lv = r.pick([1, 2]); const blk = d + p + (lv > 1 ? p * p : 0); const kb = blk * bk; return { t: `An i-node has ${d} direct block addresses${lv > 1 ? ', one single indirect and one double indirect' : ' and one single indirect'} block address. A disk block has ${bk} KB and a block address takes ${a} bytes. The maximum size of a file, in KB, is ______.`, nat: kb, ap: 'Count the data blocks reached by each kind of address and multiply by the block size.', con: ['i-node', 'Indirect blocks'], st: [['Addresses in one block', `$${bk * 1024}/${a} = ${p}$`], ['Data blocks', `$${d} + ${p}${lv > 1 ? ` + ${p}^2` : ''} = ${blk}$`], ['Size', `$${blk} \\times ${bk} = ${kb}$ KB`]] } }
    const n = r.pick([d + r.int(5, p - 5), d + p + r.int(p, 5 * p)])
    const dbl = n > d + p; const rem = n - d - p; const L2 = dbl ? Math.ceil(rem / p) : 0
    const meta = 1 + (dbl ? 1 + L2 : 0)
    return { t: `An i-node has ${d} direct block addresses, one single indirect and one double indirect block address. A disk block has ${bk} KB and a block address takes ${a} bytes. A file has exactly ${n} data blocks. The number of disk blocks used to store block addresses for this file, apart from the i-node, is ______.`, nat: meta, ap: 'Fill the direct addresses first, then the single indirect block, then the double indirect tree.', con: ['i-node', 'Indirect blocks'], st: [['Addresses in one block', `$${bk * 1024}/${a} = ${p}$`], ['Direct and single indirect', `Direct: ${d} blocks. The single indirect block covers up to ${p} more, so $${n} - ${d} = ${n - d}$ blocks ${dbl ? `are too many for it and ${rem} are left` : 'fit in it'}.`], ['Address blocks', dbl ? `Double indirect: 1 block at the top and $\\lceil ${rem}/${p} \\rceil = ${L2}$ blocks below it. With the single indirect block: $1 + 1 + ${L2} = ${meta}$.` : 'Only the single indirect block is needed: **1**.']] }
  },
})
F({
  id: 'os-disksched', s, tp: 'files', m: 2, w: 1.8, tpl: 'os.disksched', tags: ['disk-scheduling', 'seek-distance'], basis: ['cse-2020-cs-35', 'cse-2018-cs-53', 'cse-2016-1-cs-48'],
  gen(r) {
    const mx = 199; const h = r.int(40, 150); const q = r.sample(range(2, 197).filter((x) => x !== h), r.int(7, 8))
    const up = r.bool()
    const ord = (p) => {
      if (p === 'FCFS') return [h, ...q]
      if (p === 'SSTF') { const o = [h]; const s2 = [...q]; while (s2.length) { s2.sort((a, b) => Math.abs(a - o.at(-1)) - Math.abs(b - o.at(-1))); if (s2[1] !== undefined && Math.abs(s2[0] - o.at(-1)) === Math.abs(s2[1] - o.at(-1))) return null; o.push(s2.shift()) } return o }
      const hi = q.filter((x) => x > h).sort((a, b) => a - b); const lo = q.filter((x) => x < h).sort((a, b) => b - a)
      const [a, b] = up ? [hi, lo] : [lo, hi]
      if (p === 'LOOK') return [h, ...a, ...b]
      if (p === 'SCAN') return [h, ...a, up ? mx : 0, ...b]
      return [h, ...a, ...[...b].reverse()] // C-LOOK
    }
    const P = r.shuffle(['FCFS', 'SSTF', 'LOOK', 'SCAN', 'CLOOK'])
    if (!q.some((x) => x > h) || !q.some((x) => x < h) || !ord('SSTF')) return this.gen(r)
    const D = (o) => sum(o.slice(1).map((x, i) => Math.abs(x - o[i])))
    const N = { FCFS: 'first come first served', SSTF: 'shortest seek time first', LOOK: 'LOOK', SCAN: 'SCAN', CLOOK: 'C-LOOK' }
    const [a, b] = P.filter((x) => !(x === 'SCAN' && P.indexOf('LOOK') < 2)).slice(0, 2)
    const two = r.bool(0.45) && D(ord(a)) !== D(ord(b))
    const [x, y] = two && D(ord(a)) < D(ord(b)) ? [b, a] : [a, b]
    const dir = [x, ...(two ? [y] : [])].some((z) => /LOOK|SCAN/.test(z)) ? ` The head is moving towards ${up ? 'higher' : 'lower'} cylinder numbers.` : ''
    const sh = (p) => { const o = ord(p); return `${o.join(' → ')}\n\nMovement: $${o.slice(1).map((z, i) => Math.abs(z - o[i])).join(' + ')} = ${D(o)}$` }
    const extra = [x, ...(two ? [y] : [])].includes('CLOOK') ? ' For C-LOOK, count the return movement from the last request on one side to the farthest request on the other side.' : ''
    return {
      t: `A disk has cylinders 0 to ${mx}. The head is at cylinder ${h}, and the queue has requests for cylinders ${q.join(', ')}, in order of arrival.${dir}${[x, y].includes('SCAN') && (two || x === 'SCAN') ? ' With SCAN the head goes to the last cylinder in its direction before it turns.' : ''}${extra} ${two ? `The total head movement (in cylinders) with ${N[x]} minus that with ${N[y]} is ______.` : `The total head movement (in cylinders) with ${N[x]} scheduling is ______.`}`,
      nat: two ? D(ord(x)) - D(ord(y)) : D(ord(x)),
      ap: 'Write the order in which the cylinders are visited, then add the distances.', con: ['Disk scheduling', N[x], ...(two ? [N[y]] : [])].map((z) => z[0].toUpperCase() + z.slice(1)),
      st: [[N[x][0].toUpperCase() + N[x].slice(1), sh(x)], ...(two ? [] : [['Answer', `The head moves **${D(ord(x))}** cylinders.`]]), ...(two ? [[N[y][0].toUpperCase() + N[y].slice(1), sh(y)], ['Difference', `$${D(ord(x))} - ${D(ord(y))} = ${D(ord(x)) - D(ord(y))}$`]] : [])],
    }
  },
})
F({
  id: 'os-sema-count', s, tp: 'sync', m: 1, w: 1.6, tpl: 'os.sema', tags: ['counting-semaphore', 'producer-consumer'], basis: ['cse-2022-cs-9', 'cse-2016-2-cs-49', 'cse-2015-1-cs-9'],
  gen(r) {
    const s0 = r.int(3, 12); const P = r.int(8, 25); const V_ = r.int(3, 15)
    const v = s0 - P + V_
    if (r.bool()) return { t: `A counting semaphore S, whose value may become negative, is initialised to ${s0}. Then ${P} wait (P) operations and ${V_} signal (V) operations are carried out on S in some order. ${v < 0 ? 'The number of processes blocked on S at the end is ______.' : 'The value of S at the end is ______.'}`, nat: Math.abs(v), ap: 'Each wait lowers the value by 1 and each signal raises it by 1. A negative value gives the number of blocked processes.', con: ['Counting semaphore'], st: [['Final value', `$${s0} - ${P} + ${V_} = ${v}$`], ['Meaning', v < 0 ? `A value of $${v}$ means that **${-v}** processes are waiting.` : 'The value is not negative, so no process is blocked at the end.']] }
    const n = r.int(4, 9); const w = r.int(1, 3); const m = r.int(2, 4)
    // n processes do P(S)...V(S) except one that does V(S) twice: max in CS.
    const init = r.int(1, 3); const mx = Math.min(n, init + w)
    return { t: `${n} processes share a counting semaphore S with initial value ${init}. ${n - w} of them repeat ${k('P(S); critical section; V(S);')} for ever. Because of a mistake, the other ${w} ${w > 1 ? 'processes repeat' : 'process repeats'} ${k('V(S); critical section; P(S);')} for ever. The maximum number of processes that can be in the critical section at the same time is ______.`, nat: Math.min(n, w + Math.min(n - w, init + w)), ap: 'The faulty processes enter without waiting, and each of them also adds one unit to S.', con: ['Counting semaphore', 'Mutual exclusion'], st: [['Faulty processes', `All ${w} can be inside, after ${w} signal operation${w > 1 ? 's' : ''}. S can then reach $${init} + ${w} = ${init + w}$.`], ['Correct processes', `Up to ${init + w} of the ${n - w} correct processes can pass P(S): ${Math.min(n - w, init + w)} of them.`], ['Total', `$${w} + ${Math.min(n - w, init + w)} = ${w + Math.min(n - w, init + w)}$`]], chk: () => { const seen = new Set(); let best = 0; const go = (S, a, b) => { const kk = `${S},${a},${b}`; if (seen.has(kk) || S > 20) return; seen.add(kk); best = Math.max(best, a + b); if (S > 0 && a < n - w) go(S - 1, a + 1, b); if (a > 0) go(S + 1, a - 1, b); if (b < w) go(S + 1, a, b + 1); if (b > 0 && S > 0) go(S - 1, a, b - 1) }; go(init, 0, 0); return best } }
  },
})
