import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'

/* Heaps — an emergency room, before the formal lesson. */

export const heapStoryEr: Algorithm = {
  id: 'heap-story-er',
  story: true,
  title: 'An emergency room: who is next?',
  blurb: 'Each number is how urgent a patient is; 1 is the most urgent. "call" means the doctor takes the next one.',
  legend: { new: 'just arrived', active: 'moving, or called in', compare: 'compared with' },
  inputs: [{ name: 'log', label: 'What happens', type: 'string', default: '6 4 8 5 2 call 3 call', hint: 'numbers 1 to 99 and call, at most 12' }],
  code: {
    pseudo: `
for each event                                   // @start
  if a patient arrives
    put them in the next free place              // @arrive
    while more urgent than the one above: swap   // @climb
  else
    call the one on top                          // @call
    the last one moves to the top                // @last
    while someone below is more urgent: swap with the most urgent   // @sink
finished                                         // @done`,
    cpp: `
void night(const vector<int>& log) {             // 0 means "call"
    priority_queue<int, vector<int>, greater<int>> room;   // @start
    for (int e : log) {
        if (e > 0) {
            room.push(e);                        // @arrive,climb
        } else if (!room.empty()) {
            int next = room.top();               // @call
            room.pop();                          // @last,sink
        }
    }
}                                                // @done`,
    java: `
void night(int[] log) {                          // 0 means "call"
    PriorityQueue<Integer> room = new PriorityQueue<>();   // @start
    for (int e : log) {
        if (e > 0) {
            room.add(e);                         // @arrive,climb
        } else if (!room.isEmpty()) {
            int next = room.peek();              // @call
            room.poll();                         // @last,sink
        }
    }
}                                                // @done`,
    python: `
def night(log):                       # 0 means "call"
    room = []                         # @start
    for e in log:
        if e > 0:
            heappush(room, e)         # @arrive,climb
        elif room:
            nxt = room[0]             # @call
            heappop(room)             # @last,sink
                                      # @done`,
  },
  run: ({ log }) => {
    const ev = String(log).split(/[\s,]+/).filter(Boolean)
    if (!ev.length || ev.length > 12) throw new Error('Give 1 to 12 events.')
    const evs = ev.map((e) => {
      if (/^call$/i.test(e)) return 0
      const v = Number(e)
      if (!Number.isInteger(v) || v < 1 || v > 99) throw new Error(`"${e}" is not a number from 1 to 99 or call.`)
      return v
    })
    return trace((t) => {
      const T = t.tree('T', { binary: true, label: 'waiting room' })
      const out = t.array('out', [], { label: 'called in, in this order' })
      const vals: number[] = []
      const ids: string[] = []
      let compared = 0
      const swap = (i: number, j: number) => {
        ;[vals[i], vals[j]] = [vals[j], vals[i]]
        T.set(ids[i], vals[i]).set(ids[j], vals[j])
      }
      t.step('start', 'The room is empty. The only promise we will keep: nobody waits below someone less urgent.', { compared })
      for (const e of evs) {
        T.clear()
        out.clear()
        if (e) {
          let k = vals.length
          vals.push(e)
          ids.push(T.node(e))
          const up = (i: number) => (i - 1) >> 1
          if (k) T.setChild(ids[up(k)], (k - 1) % 2, ids[k])
          else T.setRoot(ids[0])
          T.role(ids[k], 'new')
          t.step('arrive', `Patient ${e} arrives and takes the next free place${k ? '' : ', which is the top'}.`, { compared })
          while (k > 0) {
            const p = up(k)
            compared++
            if (vals[k] >= vals[p]) {
              T.clear().role(ids[k], 'active').role(ids[p], 'compare')
              t.step('climb', `${vals[k]} is not more urgent than ${vals[p]} above. Stay. The others were not asked.`, { compared })
              break
            }
            swap(k, p)
            T.clear().role(ids[p], 'active').role(ids[k], 'compare')
            t.step('climb', `${vals[p]} is more urgent than ${vals[k]}, so they change places.${p === 0 ? ` Now ${vals[p]} is on top.` : ''}`, { compared })
            k = p
          }
        } else if (vals.length) {
          T.role(ids[0], 'active')
          const top = vals[0]
          t.step('call', `The doctor is free. The most urgent patient, ${top}, is on top. No search.`, { compared })
          out.push(top)
          const last = vals.pop()!
          const lid = ids.pop()!
          T.clear()
          T.remove(lid)
          if (!vals.length) {
            t.step('last', 'The room is empty again.', { compared })
            continue
          }
          vals[0] = last
          T.set(ids[0], last).role(ids[0], 'active')
          t.step('last', `The top is free. The last patient, ${last}, moves there, so that no gap appears.`, { compared })
          let k = 0
          for (;;) {
            const l = 2 * k + 1
            const r = l + 1
            if (l >= vals.length) break
            const c = r < vals.length && vals[r] < vals[l] ? r : l
            compared += r < vals.length ? 2 : 1
            if (vals[c] >= vals[k]) {
              T.clear().role(ids[k], 'active').role(ids[c], 'compare')
              t.step('sink', `Nobody below ${vals[k]} is more urgent. The room is in order.`, { compared })
              break
            }
            swap(k, c)
            T.clear().role(ids[c], 'active').role(ids[k], 'compare')
            t.step('sink', `${vals[k]} is the most urgent one below, so it moves up and ${vals[c]} sinks.`, { compared })
            k = c
          }
        } else t.step('call', 'The doctor is free, but nobody is waiting.', { compared })
      }
      T.clear()
      out.clear()
      t.step('done', `The whole night took ${compared} comparisons. The room was never fully sorted, and never needed to be.`, { compared })
    })
  },
}

export const stories = [heapStoryEr]
