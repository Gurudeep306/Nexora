import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { list, rarr, rint } from '../../../algorithms/util'

/* Arrays topic — animations, part 5: the lesson-format-2 opener (an address for every index). */

export const arrAddress: Algorithm = {
  id: 'arr-address',
  title: 'An address for every index',
  blurb: 'An array is one block of memory. The address of arr[i] is worked out with one multiplication, so any index is one step away.',
  legend: { active: 'being worked out', found: 'read directly' },
  inputs: [
    { name: 'arr', label: 'Array', type: 'array', default: '12 7 30 4 19 8', maxLen: 7 },
    { name: 'base', label: 'Start address', type: 'number', default: '1000', min: 0, max: 100000 },
    { name: 'k', label: 'Then read arr[k], k =', type: 'number', default: '4', min: 0, max: 6 },
  ],
  random: () => {
    const n = rint(4, 6)
    return { arr: list(rarr(n, 1, 50)), base: String(rint(1, 40) * 100), k: String(rint(0, n - 1)) }
  },
  code: {
    pseudo: `
// 4 bytes per int, from base   @start
for i ← 0 to n − 1
  addr ← base + i × 4         // @addr
  read 4 bytes at addr        // @read
// any i: one multiply        @jump,end`,
    cpp: `
int arr[6] = {12, 7, 30, 4, 19, 8};      // @start
for (int i = 0; i < 6; i++) {
    int* p = arr + i;            // base + i * sizeof(int)   @addr
    int value = *p;              // read                     @read
}
int x = arr[k];                  // one step, any k          @jump,end`,
    java: `
int[] arr = {12, 7, 30, 4, 19, 8};        // @start
for (int i = 0; i < arr.length; i++) {
    // the JVM computes base + 16 + i * 4 for you           @addr
    int value = arr[i];                                   // @read
}
int x = arr[k];                  // one step, any k          @jump,end`,
    python: `
from array import array
arr = array('i', [12, 7, 30, 4, 19, 8])   # @start
base, size = arr.buffer_info()[0], arr.itemsize
for i in range(len(arr)):
    address = base + i * size                    # @addr
    value = arr[i]                               # @read
x = arr[k]                       # one step, any k   @jump,end`,
    js: `
const arr = new Int32Array([12, 7, 30, 4, 19, 8]);   // @start
for (let i = 0; i < arr.length; i++) {
  const offset = i * arr.BYTES_PER_ELEMENT;       // @addr
  const value = arr[i];                           // @read
}
const x = arr[k];                // one step, any k   @jump,end`,
    c: `
int arr[6] = {12, 7, 30, 4, 19, 8};      // @start
for (int i = 0; i < 6; i++) {
    int *p = arr + i;            /* base + i * sizeof(int) */   // @addr
    int value = *p;              /* read */                     // @read
}
int x = arr[k];                  /* one step, any k */          // @jump,end`,
  },
  run: ({ arr, base, k }) =>
    trace((t) => {
      const v = arr as number[]
      const n = v.length
      const B = base as number
      const K = k as number
      if (n < 2) throw new Error('Give at least 2 values.')
      if (K < 0 || K >= n) throw new Error(`k must be between 0 and ${n - 1}.`)
      const a = t.array('arr', v, { label: 'arr: values' })
      const addr = t.array('addr', v.map(() => '?'), { label: 'address of each slot' })
      t.step('start', `The ${n} numbers sit side by side in one block of memory that starts at address ${B}. Each int takes 4 bytes.`, { base: B, n })
      for (let i = 0; i < n; i++) {
        a.clear().ptr('i', i)
        addr.clear().ptr('i', i)
        addr.set(i, B + 4 * i)
        addr.role(i, 'active')
        t.step('addr', `arr[${i}] lives at ${B} + ${i} × 4 = ${B + 4 * i}. No searching: the address is worked out.`, { i, address: B + 4 * i })
        addr.role(i, null)
        a.role(i, 'active')
        t.step('read', `Read the 4 bytes at ${B + 4 * i}: arr[${i}] = ${v[i]}.`, { i, value: v[i] })
      }
      a.clear().ptr('i', null)
      addr.clear().ptr('i', null)
      a.ptr('k', K).role(K, 'found')
      addr.ptr('k', K).role(K, 'found')
      t.step('jump', `Now read arr[${K}] directly: ${B} + ${K} × 4 = ${B + 4 * K}, one multiplication and one addition. Index ${K} costs the same as index 0.`, { k: K, address: B + 4 * K, value: v[K] })
      t.step('end', 'That is why reading or writing arr[i] is O(1), for any i. The price: the block must be one piece, so it cannot grow in place, and inserting in the middle means moving everything after it.', {})
    }),
}

export const algorithms5: Algorithm[] = [arrAddress]
