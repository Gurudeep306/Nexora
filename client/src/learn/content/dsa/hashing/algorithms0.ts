import { list, rint } from '../../../algorithms/util'
import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'

/* Hashing, the opening lesson: a parcel office, first as one heap and then as ten shelves. */

export const hashParcels: Algorithm = {
  id: 'hash-parcels',
  title: 'Finding a parcel: one heap, or ten shelves',
  story: true,
  blurb: 'The same parcel is found twice: by going through a heap, and by walking straight to the shelf its last digit names.',
  legend: { active: 'in hand now', compare: 'the shelf the rule names', found: 'your parcel', done: 'put away, or checked on the shelf', dim: 'checked, not yours' },
  inputs: [
    { name: 'parcels', label: 'Parcels (last four digits of the phone number)', type: 'array', default: '4127 9853 7720 3364 6675 2243 5518 8091', maxLen: 9 },
    { name: 'mine', label: 'Your parcel', type: 'number', default: '5518', min: 0, max: 9999 },
  ],
  random: () => {
    const ps = [...new Set(Array.from({ length: 8 }, () => rint(1000, 9999)))]
    return { parcels: list(ps), mine: String(ps[rint(Math.floor(ps.length / 2), ps.length - 1)]) }
  },
  code: {
    pseudo: `
for each parcel p in the heap            // the slow way
  if p = mine: stop                      // @look
shelves ← 10 empty shelves               // @shelves
for each parcel p
  put p on shelf (p mod 10)              // @store
s ← mine mod 10                          // @shelf
look only on shelf s                     // @check,found,missing`,
    cpp: `
for (int p : heap)
    if (p == mine) break;                  // @look
vector<vector<int>> shelf(10);             // @shelves
for (int p : heap)
    shelf[p % 10].push_back(p);            // @store
int s = mine % 10;                         // @shelf
bool here = false;
for (int p : shelf[s])
    if (p == mine) here = true;            // @check,found,missing`,
    java: `
for (int p : heap)
    if (p == mine) break;                          // @look
List<List<Integer>> shelf = new ArrayList<>();     // @shelves
for (int i = 0; i < 10; i++) shelf.add(new ArrayList<>());
for (int p : heap)
    shelf.get(p % 10).add(p);                      // @store
int s = mine % 10;                                 // @shelf
boolean here = shelf.get(s).contains(mine);        // @check,found,missing`,
    python: `
for p in heap:
    if p == mine: break              # @look
shelf = [[] for _ in range(10)]      # @shelves
for p in heap:
    shelf[p % 10].append(p)          # @store
s = mine % 10                        # @shelf
here = mine in shelf[s]              # @check,found,missing`,
    js: `
for (const p of heap)
  if (p === mine) break;                           // @look
const shelf = Array.from({ length: 10 }, () => []); // @shelves
for (const p of heap)
  shelf[p % 10].push(p);                           // @store
const s = mine % 10;                               // @shelf
const here = shelf[s].includes(mine);              // @check,found,missing`,
    c: `
for (int i = 0; i < n; i++)
    if (heap[i] == mine) break;            /* the slow way */  // @look
int shelf[10][MAXN], cnt[10] = {0};        // @shelves
for (int i = 0; i < n; i++) {
    int s = heap[i] % 10;
    shelf[s][cnt[s]++] = heap[i];          // @store
}
int s = mine % 10, here = 0;               // @shelf
for (int j = 0; j < cnt[s]; j++)
    if (shelf[s][j] == mine) here = 1;     // @check,found,missing`,
  },
  run: ({ parcels, mine }) =>
    trace((t) => {
      const ps = parcels as number[]
      const x = mine as number
      if (!ps.length) throw new Error('Give at least one parcel.')
      if (ps.some((p) => !Number.isInteger(p) || p < 0 || p > 9999)) throw new Error('Use numbers from 0 to 9999.')
      const A = t.array('heap', ps, { label: 'the heap of parcels' })
      const slow = t.meter('slow', 'parcels checked in the heap')
      slow.role = 'dim'
      const fast = t.meter('fast', 'parcels checked on the shelf')
      fast.role = 'done'
      const H = t.hash('shelves', 10, { label: 'ten shelves, by last digit (empty at first)' })
      let at = -1
      for (let i = 0; i < ps.length; i++) {
        slow.add()
        const hit = ps[i] === x
        A.role(i, hit ? 'found' : 'active')
        t.step('look', hit ? `${ps[i]} is yours, after ${slow.value} check${slow.value > 1 ? 's' : ''}. With 300 parcels it could be 300.` : `Is it ${ps[i]}? No. The heap gives no hint where to look next.`, { mine: x })
        if (hit) {
          at = i
          break
        }
        A.role(i, 'dim')
      }
      A.clear()
      t.step('shelves', `${at < 0 ? `${x} is not in the heap, and it took every check to know that. ` : ''}Now use the ten shelves, numbered 0 to 9.`, { mine: x })
      ps.forEach((p, i) => {
        const s = p % 10
        A.clear().role(i, 'active')
        H.clear()
        const j = H.insert(s, p)
        H.role(s, j, 'done')
        t.step('store', H.buckets[s].length > 1 ? `${p} ends in ${s}. Shelf ${s} already holds a parcel, so they share it.` : `${p} ends in ${s}, so it goes on shelf ${s}.`, { p, shelf: s })
      })
      A.clear()
      H.clear()
      const s = x % 10
      H.role(s, null, 'compare')
      t.step('shelf', `You ask for ${x}. It ends in ${s}, so walk straight to shelf ${s}.`, { mine: x, shelf: s })
      const box = H.buckets[s]
      for (let j = 0; j < box.length; j++) {
        fast.add()
        const hit = box[j].v === x
        H.clear().role(s, j, hit ? 'found' : 'active')
        if (hit) {
          t.step('found', `Found after ${fast.value} check${fast.value > 1 ? 's' : ''}. The heap needed ${slow.value}.`, { mine: x, shelf: s })
          return
        }
        t.step('check', 'Another parcel on the same shelf. Not yours; look at the next one here.', { mine: x, shelf: s })
      }
      H.clear()
      t.step('missing', `Shelf ${s} does not have it, so it is not in the office. No other shelf needs a look.`, { mine: x, shelf: s })
    }),
}
