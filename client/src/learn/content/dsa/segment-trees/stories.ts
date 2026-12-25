import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { list, rarr, rint } from '../../../algorithms/util'

/* Range queries — runs per over, before the formal lesson. */

export const segStoryOvers: Algorithm = {
  id: 'seg-story-overs',
  story: true,
  title: 'Runs between two overs: single overs or ready blocks',
  blurb: 'Eight overs of cricket. The tree holds the total of every block of 2, 4 and 8 overs.',
  legend: { active: 'read now', window: 'asked for, or already used', dim: 'not needed' },
  inputs: [
    { name: 'arr', label: 'Runs in overs 1 to 8', type: 'array', default: '6 2 9 4 7 1 12 5', maxLen: 8 },
    { name: 'from', label: 'From over', type: 'number', default: '2', min: 1, max: 8 },
    { name: 'to', label: 'To over', type: 'number', default: '8', min: 1, max: 8 },
  ],
  random: () => {
    const l = rint(1, 4)
    return { arr: list(rarr(8, 0, 15)), from: String(l), to: String(rint(l + 2, 8)) }
  },
  code: {
    pseudo: `
sum ← 0                                  // @start
for i from l to r: sum ← sum + a[i]      // @one
function ask(block)                      // @again
  if the block lies inside l…r: use its total   // @block
  if it lies outside: use 0
  otherwise ask its two halves
the two answers agree                    // @done`,
    cpp: `
int oneByOne(const vector<int>& a, int l, int r) {
    int sum = 0;                                     // @start
    for (int i = l; i <= r; i++) sum += a[i];        // @one
    return sum;
}
int ask(int v, int lo, int hi, int l, int r) {       // @again
    if (r < lo || hi < l) return 0;
    if (l <= lo && hi <= r) return total[v];         // @block
    int mid = (lo + hi) / 2;
    return ask(2*v, lo, mid, l, r) + ask(2*v + 1, mid + 1, hi, l, r);
}                                                    // @done`,
    java: `
int oneByOne(int[] a, int l, int r) {
    int sum = 0;                                     // @start
    for (int i = l; i <= r; i++) sum += a[i];        // @one
    return sum;
}
int ask(int v, int lo, int hi, int l, int r) {       // @again
    if (r < lo || hi < l) return 0;
    if (l <= lo && hi <= r) return total[v];         // @block
    int mid = (lo + hi) / 2;
    return ask(2*v, lo, mid, l, r) + ask(2*v + 1, mid + 1, hi, l, r);
}                                                    // @done`,
    python: `
def one_by_one(a, l, r):
    total = 0                             # @start
    for i in range(l, r + 1):
        total += a[i]                     # @one
    return total

def ask(v, lo, hi, l, r):                 # @again
    if r < lo or hi < l:
        return 0
    if l <= lo and hi <= r:
        return block[v]                   # @block
    mid = (lo + hi) // 2
    return ask(2*v, lo, mid, l, r) + ask(2*v + 1, mid + 1, hi, l, r)  # @done`,
  },
  run: ({ arr, from, to }) => {
    const a = (arr as number[]).map(Number)
    const l = Number(from)
    const r = Number(to)
    if (a.length !== 8 || a.some((v) => !Number.isInteger(v) || v < 0 || v > 99)) throw new Error('Give exactly 8 whole numbers from 0 to 99.')
    if (!Number.isInteger(l) || !Number.isInteger(r) || l < 1 || r > 8 || l > r) throw new Error('Choose overs from 1 to 8, the first not after the last.')
    return trace((t) => {
      const T = t.tree('T', { binary: true, label: 'totals (3–4 means overs 3 to 4)' })
      const nodes: { id: string; lo: number; hi: number; sum: number }[] = []
      const build = (lo: number, hi: number): string => {
        const sum = a.slice(lo - 1, hi).reduce((x, y) => x + y, 0)
        const id = T.node(sum, lo === hi ? `${lo}` : `${lo}–${hi}`)
        nodes.push({ id, lo, hi, sum })
        if (lo < hi) {
          const m = (lo + hi - 1) / 2
          T.setChild(id, 0, build(lo, m)).setChild(id, 1, build(m + 1, hi))
        }
        return id
      }
      T.setRoot(build(1, 8))
      const leaf = (o: number) => nodes.find((n) => n.lo === o && n.hi === o)!
      const paint = () => {
        T.clear()
        for (let o = l; o <= r; o++) T.role(leaf(o).id, 'window')
      }
      paint()
      t.step('start', `The bottom row is the runs of each over. The question: how many runs from over ${l} to over ${r}?`, { sum: 0, reads: 0 })
      let sum = 0
      let reads = 0
      for (let o = l; o <= r; o++) {
        sum += a[o - 1]
        reads++
        paint()
        T.role(leaf(o).id, 'active')
        t.step('one', `One by one: over ${o} brought ${a[o - 1]}. The sum is ${sum}.`, { sum, reads })
      }
      const plain = reads
      paint()
      sum = 0
      reads = 0
      t.step('again', `${plain} ${plain === 1 ? 'read' : 'reads'}. Now again with the ready totals: take the largest blocks that lie completely inside the question.`, { sum, reads })
      const used: { id: string; lo: number; hi: number; sum: number }[] = []
      const ask = (lo: number, hi: number) => {
        if (r < lo || hi < l) return
        const n = nodes.find((x) => x.lo === lo && x.hi === hi)!
        if (l <= lo && hi <= r) {
          sum += n.sum
          reads++
          used.push(n)
          T.clear()
          for (const u of used) T.role(u.id, u === n ? 'active' : 'window')
          t.step('block', lo === hi ? `Over ${lo} stands alone: ${n.sum}. The sum is ${sum}.` : `Overs ${lo} to ${hi} lie completely inside. Their total, ${n.sum}, is ready. The sum is ${sum}.`, { sum, reads })
          return
        }
        const m = (lo + hi - 1) / 2
        ask(lo, m)
        ask(m + 1, hi)
      }
      ask(1, 8)
      T.clear()
      for (const n of nodes) T.role(n.id, used.includes(n) ? 'window' : 'dim')
      t.step('done', `The same answer, ${sum}, from ${used.length} ${used.length === 1 ? 'block' : 'blocks'} instead of ${plain} ${plain === 1 ? 'over' : 'overs'}. For 100,000 values it is a few dozen blocks at most.`, { sum, reads })
    })
  },
}

export const stories = [segStoryOvers]
