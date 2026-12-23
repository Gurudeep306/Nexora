import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { list, rarr, rint } from '../../../algorithms/util'

/* Linked lists — animations, part 5: the small ideas behind single problems. */

const vals = (x: unknown, name: string, lo: number, hi: number) => {
  const a = String(x)
    .split(/[\s,]+/)
    .filter(Boolean)
    .map(Number)
  if (a.length === 0) throw new Error(`${name} must not be empty.`)
  for (const v of a) if (!Number.isInteger(v) || v < lo || v > hi) throw new Error(`${name}: every value must be a whole number in [${lo}, ${hi}].`)
  return a
}

/* ───────────────────────── Binary number in a list ───────────────────────── */

export const llBinToInt: Algorithm = {
  id: 'll-bin-to-int',
  title: 'Read a binary number from a list, one bit per hop',
  blurb: 'value = 2·value + bit at every node: the number is built while walking, with no length needed.',
  legend: { active: 'current bit', done: 'read' },
  inputs: [{ name: 'arr', label: 'Bits (0 or 1)', type: 'array', default: '1 0 1 1 0 1', maxLen: 12 }],
  random: () => ({ arr: list([1, ...rarr(rint(3, 8), 0, 1)]) }),
  code: {
    pseudo: `
function toInt(head)
  value ← 0                         // @init
  for cur from head while cur ≠ null
    value ← 2·value + cur.bit       // @bit
  return value                      // @done`,
    cpp: `
long long toInt(ListNode* head) {
    long long value = 0;                       // @init
    for (ListNode* cur = head; cur; cur = cur->next)
        value = 2 * value + cur->val;          // @bit
    return value;                              // @done
}`,
    java: `
long toInt(ListNode head) {
    long value = 0;                            // @init
    for (ListNode cur = head; cur != null; cur = cur.next)
        value = 2 * value + cur.val;           // @bit
    return value;                              // @done
}`,
    python: `
def to_int(head):
    value = 0                      # @init
    cur = head
    while cur:
        value = 2 * value + cur.val    # @bit
        cur = cur.next
    return value                   # @done`,
    js: `
function toInt(head) {
    let value = 0;                             // @init
    for (let cur = head; cur; cur = cur.next)
        value = 2 * value + cur.val;           // @bit
    return value;                              // @done
}`,
    c: `
long long toInt(struct Node* head) {
    long long value = 0;                       // @init
    for (struct Node* cur = head; cur; cur = cur->next)
        value = 2 * value + cur->val;          // @bit
    return value;                              // @done
}`,
  },
  run: ({ arr }) =>
    trace((t) => {
      const a = vals(arr, 'Bits', 0, 1)
      const L = t.list('L', a, { label: 'bits, most significant first' })
      let value = 0
      t.step('init', 'value = 0. We do not know how many bits there are, and we do not need to.', { value })
      let cur = L.head
      while (cur) {
        const b = Number(L.v(cur))
        const before = value
        value = 2 * value + b
        L.clear().role(cur, 'active').ptr('cur', cur)
        t.step('bit', `Bit ${b}: shift everything left one place and add it: 2·${before} + ${b} = ${value}.`, { value, binary: value.toString(2) })
        L.role(cur, 'done')
        cur = L.next(cur)
      }
      L.clear().ptr('cur', null)
      t.step('done', `The walk ended at null: the number is ${value} (binary ${value.toString(2)}). One pass, no length, no reversing.`, { value })
    }),
}

/* ───────────────────────── Delete a node you only hold ───────────────────────── */

export const llDeleteNode: Algorithm = {
  id: 'll-delete-node',
  title: 'Delete a node when you only hold that node',
  blurb: 'No head, no predecessor: copy the next value into this node, then unlink the next node.',
  legend: { active: 'the node you hold', compare: 'its successor', removed: 'unlinked' },
  inputs: [
    { name: 'arr', label: 'Values', type: 'array', default: '4 5 1 9 6', maxLen: 10 },
    { name: 'pos', label: 'Index of the node you hold (not the last)', type: 'number', default: '1', min: 0, max: 8 },
  ],
  random: () => {
    const a = rarr(rint(3, 8), 1, 9)
    return { arr: list(a), pos: String(rint(0, a.length - 2)) }
  },
  code: {
    pseudo: `
function deleteNode(node)        # node is not the tail
  nxt ← node.next                # @grab
  node.val ← nxt.val             # @copy
  node.next ← nxt.next           # @unlink
  free nxt                       # @done`,
    cpp: `
void deleteNode(ListNode* node) {
    ListNode* nxt = node->next;          // @grab
    node->val = nxt->val;                // @copy
    node->next = nxt->next;              // @unlink
    delete nxt;                          // @done
}`,
    java: `
void deleteNode(ListNode node) {
    ListNode nxt = node.next;            // @grab
    node.val = nxt.val;                  // @copy
    node.next = nxt.next;                // @unlink
}                                        // @done`,
    python: `
def delete_node(node):
    nxt = node.next          # @grab
    node.val = nxt.val       # @copy
    node.next = nxt.next     # @unlink
                             # @done`,
    js: `
function deleteNode(node) {
    const nxt = node.next;               // @grab
    node.val = nxt.val;                  // @copy
    node.next = nxt.next;                // @unlink
}                                        // @done`,
    c: `
void deleteNode(struct Node* node) {
    struct Node* nxt = node->next;       // @grab
    node->val = nxt->val;                // @copy
    node->next = nxt->next;              // @unlink
    free(nxt);                           // @done
}`,
  },
  run: ({ arr, pos }) =>
    trace((t) => {
      const a = vals(arr, 'Values', -99, 999)
      if (a.length < 2) throw new Error('Give at least two values.')
      const p = Number(pos)
      if (!Number.isInteger(p) || p < 0 || p > a.length - 2) throw new Error(`The held node must be at index 0 to ${a.length - 2} (the last node cannot be deleted this way).`)
      const L = t.list('L', a, { label: 'list' })
      const ids = L.ids()
      const node = ids[p]
      const nxt = ids[p + 1]
      L.ptr('node', node).role(node, 'active')
      t.step('grab', `You hold node ${L.v(node)} and nothing else: no head, so no way to find the node before it. Look at its successor ${L.v(nxt)} instead.`, { holding: Number(L.v(node)) })
      L.ptr('nxt', nxt).role(nxt, 'compare')
      const old = L.v(node)
      L.set(node, L.v(nxt)!)
      t.step('copy', `Copy the successor's value into the held node: ${old} becomes ${L.v(nxt)}. Now two nodes in a row hold ${L.v(nxt)}.`, { holding: Number(L.v(node)) })
      L.link(node, L.next(nxt)).role(nxt, 'removed')
      t.step('unlink', `Unlink the successor: node.next skips it. The list reads ${L.values().join(' → ')}: the value ${old} is gone.`, { holding: Number(L.v(node)) })
      L.remove(nxt)
      L.clear().ptr('nxt', undefined)
      t.step('done', `Done in O(1) with two writes. It only works when a successor exists, and any outside pointer to the removed node is now stale.`, { holding: Number(L.v(node)) })
    }),
}

/* ───────────────────────── Remove duplicates from a sorted list ───────────────────────── */

export const llDedupSorted: Algorithm = {
  id: 'll-dedup-sorted',
  title: 'Remove duplicates from a sorted list',
  blurb: 'Duplicates are neighbours in a sorted list: compare each node with the next and unlink the copy. Stay put after an unlink.',
  legend: { active: 'cur', compare: 'cur.next', removed: 'duplicate' },
  inputs: [{ name: 'arr', label: 'Sorted values', type: 'array', default: '1 1 2 3 3 3 4 5 5', maxLen: 12 }],
  random: () => {
    const a = rarr(rint(5, 10), 1, 6).sort((x, y) => x - y)
    return { arr: list(a) }
  },
  code: {
    pseudo: `
function dedup(head)
  cur ← head                                  // @init
  while cur ≠ null and cur.next ≠ null
    if cur.next.val = cur.val                 // @cmp
      cur.next ← cur.next.next                // @drop
    else cur ← cur.next                       // @advance
  return head                                 // @done`,
    cpp: `
ListNode* dedup(ListNode* head) {
    ListNode* cur = head;                         // @init
    while (cur && cur->next) {
        if (cur->next->val == cur->val)           // @cmp
            cur->next = cur->next->next;          // @drop
        else cur = cur->next;                     // @advance
    }
    return head;                                  // @done
}`,
    java: `
ListNode dedup(ListNode head) {
    ListNode cur = head;                          // @init
    while (cur != null && cur.next != null) {
        if (cur.next.val == cur.val)              // @cmp
            cur.next = cur.next.next;             // @drop
        else cur = cur.next;                      // @advance
    }
    return head;                                  // @done
}`,
    python: `
def dedup(head):
    cur = head                         # @init
    while cur and cur.next:
        if cur.next.val == cur.val:    # @cmp
            cur.next = cur.next.next   # @drop
        else:
            cur = cur.next             # @advance
    return head                        # @done`,
    js: `
function dedup(head) {
    let cur = head;                               // @init
    while (cur && cur.next) {
        if (cur.next.val === cur.val)             // @cmp
            cur.next = cur.next.next;             // @drop
        else cur = cur.next;                      // @advance
    }
    return head;                                  // @done
}`,
    c: `
struct Node* dedup(struct Node* head) {
    struct Node* cur = head;                      // @init
    while (cur && cur->next) {
        if (cur->next->val == cur->val)           // @cmp
            cur->next = cur->next->next;          // @drop
        else cur = cur->next;                     // @advance
    }
    return head;                                  // @done
}`,
  },
  run: ({ arr }) =>
    trace((t) => {
      const a = vals(arr, 'Values', -99, 999)
      for (let i = 1; i < a.length; i++) if (a[i] < a[i - 1]) throw new Error('The values must be sorted (smallest first).')
      const L = t.list('L', a, { label: 'sorted list' })
      let cur = L.head
      let dropped = 0
      const gone: string[] = []
      const ghosts = () => gone.forEach((g) => L.role(g, 'dim'))
      L.ptr('cur', cur).role(cur, 'active')
      t.step('init', 'cur starts at the head. Equal values sit next to each other, so each node only needs to be compared with its neighbour.', { dropped })
      while (cur && L.next(cur)) {
        const nx = L.next(cur)!
        L.clear().role(cur, 'active').role(nx, 'compare')
        ghosts()
        t.step('cmp', `Compare cur (${L.v(cur)}) with cur.next (${L.v(nx)}).`, { dropped })
        if (L.v(nx) === L.v(cur)) {
          L.role(nx, 'removed')
          L.link(cur, L.next(nx))
          dropped++
          t.step('drop', `Equal: unlink the copy. cur stays on ${L.v(cur)}, because the new cur.next may be another ${L.v(cur)}.`, { dropped })
          gone.push(nx)
          L.link(nx, null)
        } else {
          cur = nx
          L.clear().ptr('cur', cur).role(cur, 'active')
          ghosts()
          t.step('advance', `Different: ${L.v(cur)} is new, so cur moves onto it.`, { dropped })
        }
      }
      L.clear()
      ghosts()
      t.step('done', `Result: ${L.values().join(' → ')}. ${dropped} duplicate(s) unlinked (shown faded) in one pass, O(1) memory.`, { dropped })
    }),
}

/* ───────────────────────── Zero-sum runs (prefix sums + map) ───────────────────────── */

export const llZeroSum: Algorithm = {
  id: 'll-zero-sum',
  title: 'Erase every run that sums to zero: prefix sums and a map',
  blurb: 'Two nodes with the same prefix sum have a zero-sum run between them. Pass 1 remembers the last node for each prefix sum; pass 2 jumps straight to it.',
  legend: { active: 'cur', found: 'jump target', removed: 'erased' },
  inputs: [{ name: 'arr', label: 'Values', type: 'array', default: '1 2 -3 3 1 4 -4 2', maxLen: 10 }],
  random: () => ({ arr: list(rarr(rint(5, 9), -4, 4)) }),
  code: {
    pseudo: `
function removeZeroSum(head)
  dummy ← Node(0, head); last ← map; sum ← 0     // @init
  for node from dummy: sum += node.val; last[sum] ← node   // @pass1
  sum ← 0
  for node from dummy:
    sum += node.val; node.next ← last[sum].next  // @pass2
  return dummy.next                              // @done`,
    cpp: `
ListNode* removeZeroSum(ListNode* head) {
    ListNode dummy(0); dummy.next = head;               // @init
    unordered_map<long long, ListNode*> last; long long s = 0;
    for (ListNode* n = &dummy; n; n = n->next) { s += n->val; last[s] = n; }   // @pass1
    s = 0;
    for (ListNode* n = &dummy; n; n = n->next) {
        s += n->val; n->next = last[s]->next;           // @pass2
    }
    return dummy.next;                                  // @done
}`,
    java: `
ListNode removeZeroSum(ListNode head) {
    ListNode dummy = new ListNode(0); dummy.next = head;   // @init
    Map<Long, ListNode> last = new HashMap<>(); long s = 0;
    for (ListNode n = dummy; n != null; n = n.next) { s += n.val; last.put(s, n); }   // @pass1
    s = 0;
    for (ListNode n = dummy; n != null; n = n.next) {
        s += n.val; n.next = last.get(s).next;             // @pass2
    }
    return dummy.next;                                     // @done
}`,
    python: `
def remove_zero_sum(head):
    dummy = Node(0, head)            # @init
    last, s, n = {}, 0, dummy
    while n:
        s += n.val; last[s] = n      # @pass1
        n = n.next
    s, n = 0, dummy
    while n:
        s += n.val
        n.next = last[s].next        # @pass2
        n = n.next
    return dummy.next                # @done`,
  },
  run: ({ arr }) =>
    trace((t) => {
      const a = vals(arr, 'Values', -99, 99)
      const L = t.list('L', [0, ...a], { label: 'dummy (0) + list' })
      const M = t.map('last', { label: 'prefix sum → last node with it' })
      const ids = L.ids()
      const name = (id: string) => `#${ids.indexOf(id)} (${L.v(id)})`
      t.step('init', 'A dummy 0 before the head. The run between two nodes with the same prefix sum adds up to 0, so it can go.', { sum: 0 })
      let s = 0
      for (const id of ids) {
        s += Number(L.v(id))
        M.clear().set(s, name(id)).mark(s, 'compare')
        L.clear().role(id, 'active').ptr('n', id)
        t.step('pass1', `Pass 1 at ${name(id)}: prefix sum ${s}. Remember this node as the LAST one with sum ${s}.`, { sum: s })
      }
      s = 0
      let n: string | null = L.head
      M.clear()
      while (n) {
        s += Number(L.v(n))
        const target = ids.find((id) => name(id) === M.get(s))!
        L.clear().role(n, 'active').ptr('n', n).role(target, 'found')
        M.clear().mark(s, 'found')
        const skipped: string[] = []
        for (let x = L.next(n); x && x !== L.next(target); x = L.next(x)) skipped.push(x)
        L.link(n, L.next(target))
        for (const x of skipped) L.role(x, 'dim')
        t.step('pass2', skipped.length
          ? `Pass 2 at ${name(n)}: sum ${s} last appears at ${name(target)}, so everything after this node up to it sums to 0. Jump: erase ${skipped.map((x) => L.v(x)).join(', ')}.`
          : `Pass 2 at ${name(n)}: sum ${s} last appears right here, so nothing to erase.`, { sum: s })
        for (const x of skipped) L.remove(x)
        n = L.next(n)
      }
      L.clear().ptr('n', null)
      const rest = L.values().slice(1)
      t.step('done', `Return dummy.next: ${rest.length ? rest.join(' → ') : 'an empty list'}. Two passes, O(n) time, one map.`, { sum: s })
    }),
}

/* ───────────────────────── Happy number (a hidden list) ───────────────────────── */

const digitSq = (x: number) => String(x).split('').reduce((s, d) => s + Number(d) * Number(d), 0)

export const llHappy: Algorithm = {
  id: 'll-happy',
  title: 'The list you cannot see: Floyd on x → sum of squared digits',
  blurb: 'Each number points to the sum of the squares of its digits. That chain must loop, and Floyd finds whether the loop is the one at 1.',
  legend: { active: 'slow', compare: 'fast', found: 'meeting point' },
  inputs: [{ name: 'x', label: 'Start number', type: 'number', default: '2', min: 1, max: 999 }],
  random: () => ({ x: String([2, 7, 19, 4, 23, 116, 89, 31][rint(0, 7)]) }),
  code: {
    pseudo: `
function happy(x)
  slow ← x; fast ← x                    // @init
  repeat
    slow ← f(slow)                      // @slow
    fast ← f(f(fast))                   // @fast
  until slow = fast
  return slow = 1                       // @done`,
    cpp: `
bool happy(int x) {
    int slow = x, fast = x;             // @init
    do {
        slow = f(slow);                 // @slow
        fast = f(f(fast));              // @fast
    } while (slow != fast);
    return slow == 1;                   // @done
}`,
    java: `
boolean happy(int x) {
    int slow = x, fast = x;             // @init
    do {
        slow = f(slow);                 // @slow
        fast = f(f(fast));              // @fast
    } while (slow != fast);
    return slow == 1;                   // @done
}`,
    python: `
def happy(x):
    slow = fast = x                     # @init
    while True:
        slow = f(slow)                  # @slow
        fast = f(f(fast))               # @fast
        if slow == fast: break
    return slow == 1                    # @done`,
    js: `
function happy(x) {
    let slow = x, fast = x;             // @init
    do {
        slow = f(slow);                 // @slow
        fast = f(f(fast));              // @fast
    } while (slow !== fast);
    return slow === 1;                  // @done
}`,
    c: `
int happy(int x) {
    int slow = x, fast = x;             // @init
    do {
        slow = f(slow);                 // @slow
        fast = f(f(fast));              // @fast
    } while (slow != fast);
    return slow == 1;                   // @done
}`,
  },
  run: ({ x }) =>
    trace((t) => {
      const start = Number(x)
      if (!Number.isInteger(start) || start < 1 || start > 999) throw new Error('Start with a whole number from 1 to 999.')
      // Build the hidden chain until a value repeats; the repeat closes the loop.
      const seq: number[] = []
      for (let v = start; !seq.includes(v); v = digitSq(v)) seq.push(v)
      const loopTo = seq.indexOf(digitSq(seq[seq.length - 1]))
      const L = t.list('L', seq, { label: 'x → sum of squared digits' })
      const ids = L.ids()
      L.link(ids[ids.length - 1], ids[loopTo])
      const id = (v: number) => ids[seq.indexOf(v)]
      let slow = start
      let fast = start
      L.ptr('slow', id(slow)).ptr('fast', id(fast)).role(id(slow), 'active')
      t.step('init', `Each number points to the sum of the squares of its digits (e.g. ${seq[0]} → ${digitSq(seq[0])}). The chain must repeat, so it is a list with a loop. Both runners start at ${start}.`, { slow, fast })
      do {
        slow = digitSq(slow)
        L.clear().ptr('slow', id(slow)).role(id(slow), 'active').role(id(fast), 'compare')
        t.step('slow', `slow → ${slow}.`, { slow, fast })
        fast = digitSq(digitSq(fast))
        L.clear().ptr('fast', id(fast)).role(id(slow), 'active').role(id(fast), 'compare')
        t.step('fast', `fast → ${fast} (two hops).${slow === fast ? ' They are on the same number.' : ''}`, { slow, fast })
      } while (slow !== fast)
      L.clear().role(id(slow), 'found')
      t.step('done', slow === 1
        ? `They met at 1, which points to itself: ${start} is happy.`
        : `They met at ${slow}, inside a loop that never reaches 1: ${start} is not happy. Floyd needed two numbers of memory, no set of seen values.`, { slow, fast })
    }),
}

export const algorithms5 = [llBinToInt, llDeleteNode, llDedupSorted, llZeroSum, llHappy]
