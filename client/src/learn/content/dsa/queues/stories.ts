import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'

/* Queues — everyday scenes, drawn before the first formal lesson. */

const JOBS = [
  { who: 'Asha', at: 0, pages: 3 },
  { who: 'Ravi', at: 1, pages: 2 },
  { who: 'Meena', at: 2, pages: 1 },
  { who: 'John', at: 4, pages: 2 },
  { who: 'Sara', at: 7, pages: 1 },
]

export const queStoryPrinter: Algorithm = {
  id: 'que-story-printer',
  story: true,
  title: 'One printer, five people',
  blurb: 'Each job has a number of pages; a page takes one minute. Whoever pressed Print first is printed first.',
  legend: { new: 'just joined the back', active: 'being printed', done: 'finished' },
  inputs: [],
  code: {
    pseudo: `
line ← empty queue; clock ← 0                    // @start
while jobs are still to come or waiting
  everyone who has pressed Print by now: line.enqueue(job)   // @join
  job ← line.dequeue()                           // @serve
  clock ← clock + job.pages                      // @print
done                                             // @done`,
    cpp: `
int printAll(vector<Job> jobs) {                 // sorted by arrival
    queue<Job> line; int clock = 0; size_t i = 0;          // @start
    while (i < jobs.size() || !line.empty()) {
        if (line.empty()) clock = max(clock, jobs[i].at);
        while (i < jobs.size() && jobs[i].at <= clock) line.push(jobs[i++]);  // @join
        Job job = line.front(); line.pop();      // @serve
        clock += job.pages;                      // @print
    }
    return clock;                                // @done
}`,
    java: `
int printAll(Job[] jobs) {                       // sorted by arrival
    Deque<Job> line = new ArrayDeque<>(); int clock = 0, i = 0;   // @start
    while (i < jobs.length || !line.isEmpty()) {
        if (line.isEmpty()) clock = Math.max(clock, jobs[i].at);
        while (i < jobs.length && jobs[i].at <= clock) line.add(jobs[i++]);   // @join
        Job job = line.poll();                   // @serve
        clock += job.pages;                      // @print
    }
    return clock;                                // @done
}`,
    python: `
def print_all(jobs):                             # sorted by arrival
    line, clock, i = deque(), 0, 0               # @start
    while i < len(jobs) or line:
        if not line:
            clock = max(clock, jobs[i].at)
        while i < len(jobs) and jobs[i].at <= clock:
            line.append(jobs[i]); i += 1         # @join
        job = line.popleft()                     # @serve
        clock += job.pages                       # @print
    return clock                                 # @done`,
  },
  run: () =>
    trace((t) => {
      const q = t.queue('line', 'waiting line (front on the left)')
      const out = t.array('out', [], { label: 'printed, in this order' })
      let clock = 0
      let i = 0
      const wait: typeof JOBS = []
      t.step('start', 'Nine o’clock. Nobody is waiting and the printer is free.', { clock })
      while (i < JOBS.length || wait.length) {
        if (!wait.length) clock = Math.max(clock, JOBS[i].at)
        while (i < JOBS.length && JOBS[i].at <= clock) {
          const j = JOBS[i++]
          q.clear()
          out.clear()
          q.push(j.who)
          wait.push(j)
          q.role(q.length - 1, 'new')
          t.step('join', `${j.who} pressed Print at minute ${j.at} (${j.pages} ${j.pages > 1 ? 'pages' : 'page'}) and joins at the back.`, { clock })
        }
        const job = wait.shift()!
        q.clear().role(0, 'active')
        t.step('serve', `The printer takes the front of the line: ${job.who}, who has waited ${clock - job.at} ${clock - job.at === 1 ? 'minute' : 'minutes'}${wait.length ? ', longer than anyone else' : ' and is the only one here'}.`, { clock })
        q.clear()
        q.pop()
        clock += job.pages
        out.clear().push(job.who)
        out.role(out.length - 1, 'done')
        t.step('print', `${job.pages} ${job.pages > 1 ? 'pages' : 'page'} later it is minute ${clock}, and ${job.who} is finished.`, { clock })
      }
      out.clear()
      t.step('done', `Printed in the order they came: ${JOBS.map((j) => j.who).join(', ')}. Meena’s single page waited its turn; nobody was overtaken.`, { clock })
    }),
}

export const stories = [queStoryPrinter]
