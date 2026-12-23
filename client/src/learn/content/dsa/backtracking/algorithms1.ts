import { trace, type Tracer } from '../../../engine/tracer'
import type { Algorithm, Scalar } from '../../../engine/types'
import { list, rarr, rint } from '../../../algorithms/util'

/*
 * Backtracking, part 1: choose, explore, un-choose; subsets; permutations.
 * Every animation grows the recursion tree one call at a time: the call that
 * is running is the current node, finished answers settle, cut branches fade.
 */

export const nums = (v: unknown) => (v as number[]).map((x) => Math.trunc(Number(x)))
export const need = (ok: boolean, msg: string) => {
  if (!ok) throw new Error(msg)
}

/** A recursion tree that grows as calls happen. Exactly one node is current. */
export function callTree(t: Tracer, label: string) {
  const T = t.tree('calls', { label })
  let cur: string | null = null
  const focus = (id: string) => {
    if (cur && T.roles[cur] === 'active') T.role(cur, null)
    cur = id
    T.role(id, 'active')
  }
  /** A new call under `parent` (or the root call). Becomes the current node. */
  const call = (parent: string | null, v: Scalar, edge?: string) => {
    const id = T.node(v)
    if (parent) T.addChild(parent, id, edge)
    else T.addRoot(id)
    focus(id)
    return id
  }
  /** A branch the search refuses: drawn faded, never entered. */
  const cut = (parent: string, v: Scalar, edge?: string) => {
    const id = T.node(v)
    T.addChild(parent, id, edge)
    T.role(id, 'dim')
    return id
  }
  /** A call that produced an answer: settles (no longer current). */
  const answer = (id: string) => {
    T.role(id, 'found')
    if (cur === id) cur = null
  }
  return { T, call, cut, answer, focus }
}

const brace = (a: Scalar[]) => `{${a.join(',')}}`
const word = (a: Scalar[]) => (a.length ? a.join('') : '·')

/* ───────────────────────── 1. All binary strings ───────────────────────── */

export const bkBinary: Algorithm = {
  id: 'bk-binary',
  title: 'Choose, explore, un-choose: every binary string',
  blurb: 'At each position choose 0 or 1, go deeper, then undo the choice and try the next one.',
  legend: { active: 'the call running now', found: 'a finished string', compare: 'the choice just made' },
  inputs: [{ name: 'n', label: 'Length n', type: 'number', default: '3', min: 1, max: 4 }],
  random: () => ({ n: String(rint(2, 4)) }),
  code: {
    pseudo: `
function strings(path, n)
  if length(path) = n                     // @call
    print path; return                    // @leaf
  for bit in [0, 1]
    path.push(bit)                        // @choose
    strings(path, n)
    path.pop()                            // @undo
strings([], n)                            // @done`,
    cpp: `
void strings(string& path, int n) {
    if ((int)path.size() == n) {                  // @call
        cout << path << "\\n"; return;            // @leaf
    }
    for (char bit : {'0', '1'}) {
        path.push_back(bit);                      // @choose
        strings(path, n);
        path.pop_back();                          // @undo
    }
}
// string path; strings(path, n);                // @done`,
    java: `
static void strings(StringBuilder path, int n) {
    if (path.length() == n) {                     // @call
        System.out.println(path); return;         // @leaf
    }
    for (char bit : new char[]{'0', '1'}) {
        path.append(bit);                         // @choose
        strings(path, n);
        path.deleteCharAt(path.length() - 1);     // @undo
    }
}
// strings(new StringBuilder(), n);              // @done`,
    python: `
def strings(path, n):
    if len(path) == n:                  # @call
        print(''.join(path)); return    # @leaf
    for bit in '01':
        path.append(bit)                # @choose
        strings(path, n)
        path.pop()                      # @undo

strings([], n)                          # @done`,
    js: `
function strings(path, n) {
  if (path.length === n) {                        // @call
    console.log(path.join('')); return;           // @leaf
  }
  for (const bit of ['0', '1']) {
    path.push(bit);                               // @choose
    strings(path, n);
    path.pop();                                   // @undo
  }
}
strings([], n);                                   // @done`,
    c: `
void strings(char *path, int len, int n) {
    if (len == n) {                               // @call
        path[len] = '\\0'; puts(path); return;    // @leaf
    }
    for (char bit = '0'; bit <= '1'; bit++) {
        path[len] = bit;                          // @choose
        strings(path, len + 1, n);
        /* the next loop turn overwrites path[len] */  // @undo
    }
}
/* char path[8]; strings(path, 0, n); */         // @done`,
  },
  run: ({ n }) =>
    trace((t) => {
      const N = Math.trunc(Number(n))
      need(N >= 1 && N <= 4, 'Pick a length from 1 to 4.')
      const C = callTree(t, 'calls (each node is the string so far)')
      const P = t.array('path', [], { label: 'path', dense: true })
      let count = 0
      const go = (parent: string | null, edge?: string) => {
        const path = P.values()
        const me = C.call(parent, word(path), edge)
        P.clear()
        t.step('call', path.length === N ? `The path has ${N} digits: a full string.` : `Call with path "${word(path)}": ${N - path.length} more digit${N - path.length === 1 ? '' : 's'} to choose.`, { depth: path.length, found: count })
        if (path.length === N) {
          count++
          C.answer(me)
          t.step('leaf', `Print ${word(path)}. That is string number ${count}. Return to the caller.`, { depth: path.length, found: count })
          return
        }
        for (const bit of ['0', '1']) {
          P.push(bit)
          P.clear().role(P.length - 1, 'compare')
          C.focus(me)
          t.step('choose', `Choose ${bit} for position ${path.length + 1} and go deeper.`, { depth: path.length, found: count })
          go(me, bit)
          P.remove(P.length - 1)
          P.clear()
          C.focus(me)
          t.step('undo', `Back in "${word(P.values())}": undo the ${bit}, so the path is as it was before the choice.`, { depth: path.length, found: count })
        }
      }
      go(null)
      t.step('done', `All ${count} = 2^${N} strings, each printed once. The tree has one level per position.`, { depth: 0, found: count })
    }),
}

/* ───────────────────────── 2. No two 1s next to each other ───────────────────────── */

export const bkNoAdjacent: Algorithm = {
  id: 'bk-no-adjacent',
  title: 'Skip a choice that breaks the rule',
  blurb: 'Strings of 0s and 1s with no two 1s side by side. A 1 right after a 1 is never tried, so that whole branch disappears.',
  legend: { active: 'the call running now', found: 'a valid string', dim: 'branch never explored', compare: 'the choice just made' },
  inputs: [{ name: 'n', label: 'Length n', type: 'number', default: '4', min: 1, max: 5 }],
  random: () => ({ n: String(rint(3, 5)) }),
  code: {
    pseudo: `
function noTwoOnes(path, n)
  if length(path) = n                     // @call
    print path; return                    // @leaf
  for bit in [0, 1]
    if bit = 1 and path ends with 1
      continue                            // @skip
    path.push(bit)                        // @choose
    noTwoOnes(path, n)
    path.pop()                            // @undo
noTwoOnes([], n)                          // @done`,
    cpp: `
void noTwoOnes(string& path, int n) {
    if ((int)path.size() == n) {                  // @call
        cout << path << "\\n"; return;            // @leaf
    }
    for (char bit : {'0', '1'}) {
        if (bit == '1' && !path.empty() && path.back() == '1')
            continue;                             // @skip
        path.push_back(bit);                      // @choose
        noTwoOnes(path, n);
        path.pop_back();                          // @undo
    }
}
// string path; noTwoOnes(path, n);              // @done`,
    java: `
static void noTwoOnes(StringBuilder path, int n) {
    if (path.length() == n) {                     // @call
        System.out.println(path); return;         // @leaf
    }
    for (char bit : new char[]{'0', '1'}) {
        if (bit == '1' && path.length() > 0 && path.charAt(path.length() - 1) == '1')
            continue;                             // @skip
        path.append(bit);                         // @choose
        noTwoOnes(path, n);
        path.deleteCharAt(path.length() - 1);     // @undo
    }
}
// noTwoOnes(new StringBuilder(), n);            // @done`,
    python: `
def no_two_ones(path, n):
    if len(path) == n:                  # @call
        print(''.join(path)); return    # @leaf
    for bit in '01':
        if bit == '1' and path and path[-1] == '1':
            continue                    # @skip
        path.append(bit)                # @choose
        no_two_ones(path, n)
        path.pop()                      # @undo

no_two_ones([], n)                      # @done`,
    js: `
function noTwoOnes(path, n) {
  if (path.length === n) {                        // @call
    console.log(path.join('')); return;           // @leaf
  }
  for (const bit of ['0', '1']) {
    if (bit === '1' && path[path.length - 1] === '1')
      continue;                                   // @skip
    path.push(bit);                               // @choose
    noTwoOnes(path, n);
    path.pop();                                   // @undo
  }
}
noTwoOnes([], n);                                 // @done`,
    c: `
void no_two_ones(char *path, int len, int n) {
    if (len == n) {                               // @call
        path[len] = '\\0'; puts(path); return;    // @leaf
    }
    for (char bit = '0'; bit <= '1'; bit++) {
        if (bit == '1' && len > 0 && path[len - 1] == '1')
            continue;                             // @skip
        path[len] = bit;                          // @choose
        no_two_ones(path, len + 1, n);
        /* the next loop turn overwrites path[len] */  // @undo
    }
}
/* char path[8]; no_two_ones(path, 0, n); */     // @done`,
  },
  run: ({ n }) =>
    trace((t) => {
      const N = Math.trunc(Number(n))
      need(N >= 1 && N <= 5, 'Pick a length from 1 to 5.')
      const C = callTree(t, 'calls (each node is the string so far)')
      const P = t.array('path', [], { label: 'path', dense: true })
      let count = 0
      let skipped = 0
      const go = (parent: string | null, edge?: string) => {
        const path = P.values()
        const me = C.call(parent, word(path), edge)
        P.clear()
        t.step('call', `Call with path "${word(path)}".`, { depth: path.length, found: count, skipped })
        if (path.length === N) {
          count++
          C.answer(me)
          t.step('leaf', `"${word(path)}" has no two 1s together. Valid string number ${count}.`, { depth: path.length, found: count, skipped })
          return
        }
        for (const bit of ['0', '1']) {
          if (bit === '1' && path[path.length - 1] === '1') {
            skipped++
            C.cut(me, word([...path, '1']), '1')
            t.step('skip', `The path ends in 1, so a 1 here would make "11". Skip it: nothing below this branch is ever built.`, { depth: path.length, found: count, skipped })
            continue
          }
          P.push(bit)
          P.clear().role(P.length - 1, 'compare')
          C.focus(me)
          t.step('choose', `Choose ${bit} for position ${path.length + 1}.`, { depth: path.length, found: count, skipped })
          go(me, bit)
          P.remove(P.length - 1)
          P.clear()
          C.focus(me)
          t.step('undo', `Undo the ${bit}; the path is "${word(P.values())}" again.`, { depth: path.length, found: count, skipped })
        }
      }
      go(null)
      t.step('done', `${count} valid strings out of 2^${N} = ${2 ** N}. Each skipped branch removed a whole subtree of bad strings at once.`, { depth: 0, found: count, skipped })
    }),
}

/* ───────────────────────── 3. Subsets: take it or leave it ───────────────────────── */

export const bkSubsets: Algorithm = {
  id: 'bk-subsets',
  title: 'Subsets: take it or leave it',
  blurb: 'For each element in turn, branch twice: once without it, once with it. Every leaf is one subset.',
  legend: { active: 'the call running now', found: 'a finished subset', compare: 'element being decided' },
  inputs: [{ name: 'arr', label: 'Elements', type: 'array', default: '1 2 3', maxLen: 4, min: 0, max: 99 }],
  random: () => ({ arr: list(rarr(rint(2, 4), 1, 9)) }),
  code: {
    pseudo: `
function subsets(a, i, cur)
  if i = length(a)                        // @call
    record cur; return                    // @leaf
  subsets(a, i + 1, cur)                  // @skip
  cur.push(a[i])                          // @take
  subsets(a, i + 1, cur)
  cur.pop()                               // @undo
subsets(a, 0, [])                         // @done`,
    cpp: `
void subsets(const vector<int>& a, int i, vector<int>& cur, vector<vector<int>>& out) {
    if (i == (int)a.size()) {                     // @call
        out.push_back(cur); return;               // @leaf
    }
    subsets(a, i + 1, cur, out);                  // @skip
    cur.push_back(a[i]);                          // @take
    subsets(a, i + 1, cur, out);
    cur.pop_back();                               // @undo
}
// subsets(a, 0, cur, out);                      // @done`,
    java: `
static void subsets(int[] a, int i, List<Integer> cur, List<List<Integer>> out) {
    if (i == a.length) {                          // @call
        out.add(new ArrayList<>(cur)); return;    // @leaf
    }
    subsets(a, i + 1, cur, out);                  // @skip
    cur.add(a[i]);                                // @take
    subsets(a, i + 1, cur, out);
    cur.remove(cur.size() - 1);                   // @undo
}
// subsets(a, 0, new ArrayList<>(), out);        // @done`,
    python: `
def subsets(a, i, cur, out):
    if i == len(a):                     # @call
        out.append(cur[:]); return      # @leaf
    subsets(a, i + 1, cur, out)         # @skip
    cur.append(a[i])                    # @take
    subsets(a, i + 1, cur, out)
    cur.pop()                           # @undo

subsets(a, 0, [], out)                  # @done`,
    js: `
function subsets(a, i, cur, out) {
  if (i === a.length) {                           // @call
    out.push([...cur]); return;                   // @leaf
  }
  subsets(a, i + 1, cur, out);                    // @skip
  cur.push(a[i]);                                 // @take
  subsets(a, i + 1, cur, out);
  cur.pop();                                      // @undo
}
subsets(a, 0, [], out);                           // @done`,
    c: `
/* cur holds len chosen elements; print each subset when i reaches n */
void subsets(const int *a, int n, int i, int *cur, int len) {
    if (i == n) {                                 // @call
        print_list(cur, len); return;             // @leaf
    }
    subsets(a, n, i + 1, cur, len);               // @skip
    cur[len] = a[i];                              // @take
    subsets(a, n, i + 1, cur, len + 1);
    /* len is a parameter: returning undoes it */ // @undo
}
/* subsets(a, n, 0, cur, 0); */                  // @done`,
  },
  run: ({ arr }) =>
    trace((t) => {
      const a = nums(arr)
      need(a.length >= 1 && a.length <= 4, 'Give 1 to 4 elements.')
      const A = t.array('a', a, { label: 'elements' })
      const C = callTree(t, 'calls (each node is the subset so far)')
      const cur: number[] = []
      let count = 0
      const go = (i: number, parent: string | null, edge?: string) => {
        const me = C.call(parent, brace(cur), edge)
        A.clear().ptr('i', i < a.length ? i : null)
        t.step('call', i === a.length ? `Every element has been decided.` : `Decide element a[${i}] = ${a[i]}. The subset so far is ${brace(cur)}.`, { i, cur: brace(cur), found: count })
        if (i === a.length) {
          count++
          C.answer(me)
          t.step('leaf', `Record ${brace(cur)}: subset number ${count}.`, { i, cur: brace(cur), found: count })
          return
        }
        A.role(i, 'compare')
        C.focus(me)
        t.step('skip', `First branch: leave ${a[i]} out.`, { i, cur: brace(cur), found: count })
        go(i + 1, me, `skip ${a[i]}`)
        cur.push(a[i])
        A.clear().ptr('i', i).role(i, 'compare')
        C.focus(me)
        t.step('take', `Second branch: put ${a[i]} in. The subset is ${brace(cur)}.`, { i, cur: brace(cur), found: count })
        go(i + 1, me, `take ${a[i]}`)
        cur.pop()
        A.clear().ptr('i', i)
        C.focus(me)
        t.step('undo', `Take ${a[i]} back out, so the caller sees ${brace(cur)} as before.`, { i, cur: brace(cur), found: count })
      }
      go(0, null)
      A.clear().ptr('i', null)
      t.step('done', `${count} = 2^${a.length} subsets: two choices per element, ${a.length} elements.`, { i: a.length, cur: '{}', found: count })
    }),
}

/* ───────────────────────── 4. Subsets: a loop over the next element ───────────────────────── */

export const bkSubsetsLoop: Algorithm = {
  id: 'bk-subsets-loop',
  title: 'Subsets: choose the next element to add',
  blurb: 'Each call records its subset, then tries every later element as the next one. Every node is an answer.',
  legend: { active: 'the call running now', found: 'recorded subset', compare: 'element just added' },
  inputs: [{ name: 'arr', label: 'Elements', type: 'array', default: '1 2 3', maxLen: 4, min: 0, max: 99 }],
  random: () => ({ arr: list(rarr(rint(2, 4), 1, 9)) }),
  code: {
    pseudo: `
function subsets(a, start, cur)
  record cur                              // @record
  for i from start to length(a) − 1
    cur.push(a[i])                        // @choose
    subsets(a, i + 1, cur)
    cur.pop()                             // @undo
subsets(a, 0, [])                         // @done`,
    cpp: `
void subsets(const vector<int>& a, int start, vector<int>& cur, vector<vector<int>>& out) {
    out.push_back(cur);                           // @record
    for (int i = start; i < (int)a.size(); i++) {
        cur.push_back(a[i]);                      // @choose
        subsets(a, i + 1, cur, out);
        cur.pop_back();                           // @undo
    }
}
// subsets(a, 0, cur, out);                      // @done`,
    java: `
static void subsets(int[] a, int start, List<Integer> cur, List<List<Integer>> out) {
    out.add(new ArrayList<>(cur));                // @record
    for (int i = start; i < a.length; i++) {
        cur.add(a[i]);                            // @choose
        subsets(a, i + 1, cur, out);
        cur.remove(cur.size() - 1);               // @undo
    }
}
// subsets(a, 0, new ArrayList<>(), out);        // @done`,
    python: `
def subsets(a, start, cur, out):
    out.append(cur[:])                  # @record
    for i in range(start, len(a)):
        cur.append(a[i])                # @choose
        subsets(a, i + 1, cur, out)
        cur.pop()                       # @undo

subsets(a, 0, [], out)                  # @done`,
    js: `
function subsets(a, start, cur, out) {
  out.push([...cur]);                             // @record
  for (let i = start; i < a.length; i++) {
    cur.push(a[i]);                               // @choose
    subsets(a, i + 1, cur, out);
    cur.pop();                                    // @undo
  }
}
subsets(a, 0, [], out);                           // @done`,
    c: `
void subsets(const int *a, int n, int start, int *cur, int len) {
    print_list(cur, len);                         // @record
    for (int i = start; i < n; i++) {
        cur[len] = a[i];                          // @choose
        subsets(a, n, i + 1, cur, len + 1);
        /* len is a parameter: returning undoes it */  // @undo
    }
}
/* subsets(a, n, 0, cur, 0); */                  // @done`,
  },
  run: ({ arr }) =>
    trace((t) => {
      const a = nums(arr)
      need(a.length >= 1 && a.length <= 4, 'Give 1 to 4 elements.')
      const A = t.array('a', a, { label: 'elements' })
      const C = callTree(t, 'calls (every node is recorded)')
      const cur: number[] = []
      let count = 0
      const go = (start: number, parent: string | null, edge?: string) => {
        const me = C.call(parent, brace(cur), edge)
        count++
        A.ptr('start', start < a.length ? start : null)
        t.step('record', `Record ${brace(cur)} (subset ${count}). The next element may come from index ${start} on${start >= a.length ? ', but there is none' : ''}.`, { start, cur: brace(cur), found: count })
        for (let i = start; i < a.length; i++) {
          cur.push(a[i])
          A.clear().role(i, 'compare')
          C.focus(me)
          t.step('choose', `Add a[${i}] = ${a[i]}: ${brace(cur)}. Only later elements may follow, so no subset appears twice.`, { start, cur: brace(cur), found: count })
          go(i + 1, me, `+${a[i]}`)
          cur.pop()
          A.clear().ptr('start', start)
          C.focus(me)
          t.step('undo', `Remove ${a[i]} and try the next element in its place.`, { start, cur: brace(cur), found: count })
        }
        C.answer(me)
      }
      go(0, null)
      A.clear().ptr('start', null)
      t.step('done', `${count} subsets, one per node. Elements inside each subset keep their original order.`, { start: 0, cur: '{}', found: count })
    }),
}

/* ───────────────────────── 5. Subsets with repeated values ───────────────────────── */

export const bkSubsetsDup: Algorithm = {
  id: 'bk-subsets-dup',
  title: 'Subsets with repeated values',
  blurb: 'Sort first. In one loop, an equal value right after another is skipped: choosing it would build the same subsets again.',
  legend: { active: 'the call running now', found: 'recorded subset', dim: 'skipped: same value as the one before', compare: 'element just added' },
  inputs: [{ name: 'arr', label: 'Elements', type: 'array', default: '2 1 2', maxLen: 5, min: 0, max: 9 }],
  random: () => ({ arr: list(rarr(rint(3, 5), 1, 3)) }),
  code: {
    pseudo: `
sort a                                    // @sort
function subsets(a, start, cur)
  record cur                              // @record
  for i from start to length(a) − 1
    if i > start and a[i] = a[i − 1]
      continue                            // @skip
    cur.push(a[i])                        // @choose
    subsets(a, i + 1, cur)
    cur.pop()                             // @undo
subsets(a, 0, [])                         // @done`,
    cpp: `
void subsets(const vector<int>& a, int start, vector<int>& cur, vector<vector<int>>& out) {
    out.push_back(cur);                           // @record
    for (int i = start; i < (int)a.size(); i++) {
        if (i > start && a[i] == a[i - 1])
            continue;                             // @skip
        cur.push_back(a[i]);                      // @choose
        subsets(a, i + 1, cur, out);
        cur.pop_back();                           // @undo
    }
}
// sort(a.begin(), a.end());                     // @sort
// subsets(a, 0, cur, out);                      // @done`,
    java: `
static void subsets(int[] a, int start, List<Integer> cur, List<List<Integer>> out) {
    out.add(new ArrayList<>(cur));                // @record
    for (int i = start; i < a.length; i++) {
        if (i > start && a[i] == a[i - 1])
            continue;                             // @skip
        cur.add(a[i]);                            // @choose
        subsets(a, i + 1, cur, out);
        cur.remove(cur.size() - 1);               // @undo
    }
}
// Arrays.sort(a);                               // @sort
// subsets(a, 0, new ArrayList<>(), out);        // @done`,
    python: `
def subsets(a, start, cur, out):
    out.append(cur[:])                  # @record
    for i in range(start, len(a)):
        if i > start and a[i] == a[i - 1]:
            continue                    # @skip
        cur.append(a[i])                # @choose
        subsets(a, i + 1, cur, out)
        cur.pop()                       # @undo

a.sort()                                # @sort
subsets(a, 0, [], out)                  # @done`,
    js: `
function subsets(a, start, cur, out) {
  out.push([...cur]);                             // @record
  for (let i = start; i < a.length; i++) {
    if (i > start && a[i] === a[i - 1])
      continue;                                   // @skip
    cur.push(a[i]);                               // @choose
    subsets(a, i + 1, cur, out);
    cur.pop();                                    // @undo
  }
}
a.sort((x, y) => x - y);                          // @sort
subsets(a, 0, [], out);                           // @done`,
    c: `
void subsets(const int *a, int n, int start, int *cur, int len) {
    print_list(cur, len);                         // @record
    for (int i = start; i < n; i++) {
        if (i > start && a[i] == a[i - 1])
            continue;                             // @skip
        cur[len] = a[i];                          // @choose
        subsets(a, n, i + 1, cur, len + 1);
        /* len is a parameter: returning undoes it */  // @undo
    }
}
/* qsort(a, n, sizeof(int), cmp); */             // @sort
/* subsets(a, n, 0, cur, 0); */                  // @done`,
  },
  run: ({ arr }) =>
    trace((t) => {
      const a = nums(arr).sort((x, y) => x - y)
      need(a.length >= 1 && a.length <= 5, 'Give 1 to 5 elements.')
      const A = t.array('a', a, { label: 'elements, sorted' })
      t.step('sort', `Sort: ${a.join(' ')}. Equal values now sit side by side.`, { start: 0, cur: '{}', found: 0 })
      const C = callTree(t, 'calls (every node is recorded)')
      const cur: number[] = []
      let count = 0
      const go = (start: number, parent: string | null, edge?: string) => {
        const me = C.call(parent, brace(cur), edge)
        count++
        A.clear().ptr('start', start < a.length ? start : null)
        t.step('record', `Record ${brace(cur)} (subset ${count}).`, { start, cur: brace(cur), found: count })
        for (let i = start; i < a.length; i++) {
          if (i > start && a[i] === a[i - 1]) {
            C.cut(me, brace([...cur, a[i]]), `+${a[i]}`)
            A.clear().role(i, 'dim')
            t.step('skip', `a[${i}] = ${a[i]} equals the value just tried in this same loop. Starting with it again would repeat every subset that branch made. Skip.`, { start, cur: brace(cur), found: count })
            continue
          }
          cur.push(a[i])
          A.clear().role(i, 'compare')
          C.focus(me)
          t.step('choose', `Add a[${i}] = ${a[i]}: ${brace(cur)}.`, { start, cur: brace(cur), found: count })
          go(i + 1, me, `+${a[i]}`)
          cur.pop()
          A.clear().ptr('start', start)
          C.focus(me)
          t.step('undo', `Remove ${a[i]}.`, { start, cur: brace(cur), found: count })
        }
        C.answer(me)
      }
      go(0, null)
      A.clear().ptr('start', null)
      t.step('done', `${count} different subsets, none repeated. Equal values are only ever taken as a prefix of their run: first one, first two, and so on.`, { start: 0, cur: '{}', found: count })
    }),
}

/* ───────────────────────── 6. Permutations with a used[] array ───────────────────────── */

export const bkPerm: Algorithm = {
  id: 'bk-perm',
  title: 'Permutations: pick any unused element next',
  blurb: 'A used[] flag per element. Each call tries every element not used yet in the next position.',
  legend: { active: 'the call running now', found: 'a full permutation', compare: 'element just placed' },
  inputs: [{ name: 'arr', label: 'Elements', type: 'array', default: '1 2 3', maxLen: 4, min: 0, max: 99 }],
  random: () => ({ arr: list(rarr(rint(2, 3), 1, 9)) }),
  code: {
    pseudo: `
function perms(a, used, path)
  if length(path) = length(a)             // @call
    record path; return                   // @leaf
  for i from 0 to length(a) − 1
    if not used[i]
      used[i] ← true; path.push(a[i])     // @choose
      perms(a, used, path)
      path.pop(); used[i] ← false         // @undo
perms(a, all false, [])                   // @done`,
    cpp: `
void perms(const vector<int>& a, vector<bool>& used, vector<int>& path, vector<vector<int>>& out) {
    if (path.size() == a.size()) {                // @call
        out.push_back(path); return;              // @leaf
    }
    for (int i = 0; i < (int)a.size(); i++) {
        if (used[i]) continue;
        used[i] = true; path.push_back(a[i]);     // @choose
        perms(a, used, path, out);
        path.pop_back(); used[i] = false;         // @undo
    }
}
// perms(a, used, path, out);                    // @done`,
    java: `
static void perms(int[] a, boolean[] used, List<Integer> path, List<List<Integer>> out) {
    if (path.size() == a.length) {                // @call
        out.add(new ArrayList<>(path)); return;   // @leaf
    }
    for (int i = 0; i < a.length; i++) {
        if (used[i]) continue;
        used[i] = true; path.add(a[i]);           // @choose
        perms(a, used, path, out);
        path.remove(path.size() - 1); used[i] = false;   // @undo
    }
}
// perms(a, new boolean[a.length], new ArrayList<>(), out);   // @done`,
    python: `
def perms(a, used, path, out):
    if len(path) == len(a):             # @call
        out.append(path[:]); return     # @leaf
    for i in range(len(a)):
        if used[i]:
            continue
        used[i] = True; path.append(a[i])   # @choose
        perms(a, used, path, out)
        path.pop(); used[i] = False         # @undo

perms(a, [False] * len(a), [], out)     # @done`,
    js: `
function perms(a, used, path, out) {
  if (path.length === a.length) {                 // @call
    out.push([...path]); return;                  // @leaf
  }
  for (let i = 0; i < a.length; i++) {
    if (used[i]) continue;
    used[i] = true; path.push(a[i]);              // @choose
    perms(a, used, path, out);
    path.pop(); used[i] = false;                  // @undo
  }
}
perms(a, a.map(() => false), [], out);            // @done`,
    c: `
void perms(const int *a, int n, int *used, int *path, int len) {
    if (len == n) {                               // @call
        print_list(path, n); return;              // @leaf
    }
    for (int i = 0; i < n; i++) {
        if (used[i]) continue;
        used[i] = 1; path[len] = a[i];            // @choose
        perms(a, n, used, path, len + 1);
        used[i] = 0;                              // @undo
    }
}
/* perms(a, n, used, path, 0); */                // @done`,
  },
  run: ({ arr }) =>
    trace((t) => {
      const a = nums(arr)
      need(a.length >= 1 && a.length <= 4, 'Give 1 to 4 elements.')
      const A = t.array('a', a, { label: 'elements' })
      const U = t.array('used', a.map(() => 0), { label: 'used', dense: true })
      const C = callTree(t, 'calls (each node is the order so far)')
      const path: number[] = []
      const used = a.map(() => false)
      let count = 0
      const go = (parent: string | null, edge?: string) => {
        const me = C.call(parent, path.length ? path.join(' ') : '·', edge)
        A.clear()
        t.step('call', path.length === a.length ? 'Every position is filled.' : `Fill position ${path.length + 1}. Free elements: ${a.filter((_, i) => !used[i]).join(', ')}.`, { depth: path.length, path: path.join(' ') || '·', found: count })
        if (path.length === a.length) {
          count++
          C.answer(me)
          t.step('leaf', `Record ${path.join(' ')}: permutation ${count}.`, { depth: path.length, path: path.join(' '), found: count })
          return
        }
        for (let i = 0; i < a.length; i++) {
          if (used[i]) continue
          used[i] = true
          path.push(a[i])
          U.set(i, 1)
          A.clear().role(i, 'compare')
          C.focus(me)
          t.step('choose', `Place a[${i}] = ${a[i]} and mark it used.`, { depth: path.length - 1, path: path.join(' '), found: count })
          go(me, String(a[i]))
          path.pop()
          used[i] = false
          U.set(i, 0)
          A.clear()
          C.focus(me)
          t.step('undo', `Take ${a[i]} back and mark it free again.`, { depth: path.length, path: path.join(' ') || '·', found: count })
        }
      }
      go(null)
      t.step('done', `${count} permutations: ${a.length} choices for the first place, one fewer for each next place.`, { depth: 0, path: '·', found: count })
    }),
}

/* ───────────────────────── 7. Permutations by swapping in place ───────────────────────── */

export const bkPermSwap: Algorithm = {
  id: 'bk-perm-swap',
  title: 'Permutations by swapping in place',
  blurb: 'Position k takes each element from k onwards in turn: swap it into place, recurse on k + 1, swap back.',
  legend: { active: 'the call running now', found: 'a full permutation', compare: 'the two cells swapped', done: 'fixed for this call' },
  inputs: [{ name: 'arr', label: 'Elements', type: 'array', default: '1 2 3', maxLen: 4, min: 0, max: 99 }],
  random: () => ({ arr: list(rarr(rint(2, 3), 1, 9)) }),
  code: {
    pseudo: `
function perms(a, k)
  if k = length(a)                        // @call
    record a; return                      // @leaf
  for i from k to length(a) − 1
    swap a[k], a[i]                       // @swap
    perms(a, k + 1)
    swap a[k], a[i]                       // @back
perms(a, 0)                               // @done`,
    cpp: `
void perms(vector<int>& a, int k, vector<vector<int>>& out) {
    if (k == (int)a.size()) {                     // @call
        out.push_back(a); return;                 // @leaf
    }
    for (int i = k; i < (int)a.size(); i++) {
        swap(a[k], a[i]);                         // @swap
        perms(a, k + 1, out);
        swap(a[k], a[i]);                         // @back
    }
}
// perms(a, 0, out);                             // @done`,
    java: `
static void perms(int[] a, int k, List<int[]> out) {
    if (k == a.length) {                          // @call
        out.add(a.clone()); return;               // @leaf
    }
    for (int i = k; i < a.length; i++) {
        int t = a[k]; a[k] = a[i]; a[i] = t;      // @swap
        perms(a, k + 1, out);
        t = a[k]; a[k] = a[i]; a[i] = t;          // @back
    }
}
// perms(a, 0, out);                             // @done`,
    python: `
def perms(a, k, out):
    if k == len(a):                     # @call
        out.append(a[:]); return        # @leaf
    for i in range(k, len(a)):
        a[k], a[i] = a[i], a[k]         # @swap
        perms(a, k + 1, out)
        a[k], a[i] = a[i], a[k]         # @back

perms(a, 0, out)                        # @done`,
    js: `
function perms(a, k, out) {
  if (k === a.length) {                           // @call
    out.push([...a]); return;                     // @leaf
  }
  for (let i = k; i < a.length; i++) {
    [a[k], a[i]] = [a[i], a[k]];                  // @swap
    perms(a, k + 1, out);
    [a[k], a[i]] = [a[i], a[k]];                  // @back
  }
}
perms(a, 0, out);                                 // @done`,
    c: `
void perms(int *a, int n, int k) {
    if (k == n) {                                 // @call
        print_list(a, n); return;                 // @leaf
    }
    for (int i = k; i < n; i++) {
        int t = a[k]; a[k] = a[i]; a[i] = t;      // @swap
        perms(a, n, k + 1);
        t = a[k]; a[k] = a[i]; a[i] = t;          // @back
    }
}
/* perms(a, n, 0); */                            // @done`,
  },
  run: ({ arr }) =>
    trace((t) => {
      const a0 = nums(arr)
      need(a0.length >= 1 && a0.length <= 4, 'Give 1 to 4 elements.')
      const A = t.array('a', a0, { label: 'a (positions before k are fixed)' })
      const C = callTree(t, 'calls (the fixed prefix)')
      let count = 0
      const prefix = (k: number) => (k ? (A.values() as number[]).slice(0, k).join(' ') : '·')
      const fixed = (k: number) => {
        A.clear()
        for (let j = 0; j < k; j++) A.role(j, 'done')
      }
      const go = (k: number, parent: string | null, edge?: string) => {
        const me = C.call(parent, prefix(k), edge)
        fixed(k)
        A.ptr('k', k < a0.length ? k : null)
        t.step('call', k === a0.length ? 'All positions are fixed.' : `Positions 0 … ${k - 1} are fixed. Choose what goes in position ${k}.`, { k, found: count })
        if (k === a0.length) {
          count++
          C.answer(me)
          t.step('leaf', `Record ${A.values().join(' ')}: permutation ${count}.`, { k, found: count })
          return
        }
        for (let i = k; i < a0.length; i++) {
          A.swap(k, i)
          fixed(k)
          A.ptr('k', k).role(k, 'compare')
          if (i !== k) A.role(i, 'compare')
          C.focus(me)
          t.step('swap', i === k ? `Keep ${A.get(k)} in position ${k}.` : `Swap positions ${k} and ${i}: ${A.get(k)} moves into position ${k}.`, { k, i, found: count })
          go(k + 1, me, String(A.get(k)))
          A.swap(k, i)
          fixed(k)
          A.ptr('k', k)
          if (i !== k) A.role(k, 'compare').role(i, 'compare')
          C.focus(me)
          t.step('back', i === k ? `Nothing to swap back.` : `Swap back, so the array is exactly as this call found it.`, { k, i, found: count })
        }
      }
      go(0, null)
      A.clear().ptr('k', null)
      t.step('done', `${count} permutations made in place, with no used[] array and no copy except when recording.`, { k: 0, found: count })
    }),
}

/* ───────────────────────── 8. Permutations with repeated values ───────────────────────── */

export const bkPermDup: Algorithm = {
  id: 'bk-perm-dup',
  title: 'Permutations with repeated values',
  blurb: 'Sort, then use equal values only in order: a copy may be placed only after the copy before it is already used.',
  legend: { active: 'the call running now', found: 'a full permutation', dim: 'skipped: would repeat an order', compare: 'element just placed' },
  inputs: [{ name: 'arr', label: 'Elements', type: 'array', default: '1 2 1', maxLen: 4, min: 0, max: 9 }],
  random: () => ({ arr: list(rarr(rint(3, 4), 1, 2)) }),
  code: {
    pseudo: `
sort a                                    // @sort
function perms(a, used, path)
  if length(path) = length(a)             // @call
    record path; return                   // @leaf
  for i from 0 to length(a) − 1
    if used[i] continue
    if i > 0 and a[i] = a[i − 1] and not used[i − 1]
      continue                            // @skip
    used[i] ← true; path.push(a[i])       // @choose
    perms(a, used, path)
    path.pop(); used[i] ← false           // @undo
perms(a, all false, [])                   // @done`,
    cpp: `
void perms(const vector<int>& a, vector<bool>& used, vector<int>& path, vector<vector<int>>& out) {
    if (path.size() == a.size()) {                // @call
        out.push_back(path); return;              // @leaf
    }
    for (int i = 0; i < (int)a.size(); i++) {
        if (used[i]) continue;
        if (i > 0 && a[i] == a[i - 1] && !used[i - 1])
            continue;                             // @skip
        used[i] = true; path.push_back(a[i]);     // @choose
        perms(a, used, path, out);
        path.pop_back(); used[i] = false;         // @undo
    }
}
// sort(a.begin(), a.end());                     // @sort
// perms(a, used, path, out);                    // @done`,
    java: `
static void perms(int[] a, boolean[] used, List<Integer> path, List<List<Integer>> out) {
    if (path.size() == a.length) {                // @call
        out.add(new ArrayList<>(path)); return;   // @leaf
    }
    for (int i = 0; i < a.length; i++) {
        if (used[i]) continue;
        if (i > 0 && a[i] == a[i - 1] && !used[i - 1])
            continue;                             // @skip
        used[i] = true; path.add(a[i]);           // @choose
        perms(a, used, path, out);
        path.remove(path.size() - 1); used[i] = false;   // @undo
    }
}
// Arrays.sort(a);                               // @sort
// perms(a, new boolean[a.length], new ArrayList<>(), out);   // @done`,
    python: `
def perms(a, used, path, out):
    if len(path) == len(a):             # @call
        out.append(path[:]); return     # @leaf
    for i in range(len(a)):
        if used[i]:
            continue
        if i > 0 and a[i] == a[i - 1] and not used[i - 1]:
            continue                    # @skip
        used[i] = True; path.append(a[i])   # @choose
        perms(a, used, path, out)
        path.pop(); used[i] = False         # @undo

a.sort()                                # @sort
perms(a, [False] * len(a), [], out)     # @done`,
    js: `
function perms(a, used, path, out) {
  if (path.length === a.length) {                 // @call
    out.push([...path]); return;                  // @leaf
  }
  for (let i = 0; i < a.length; i++) {
    if (used[i]) continue;
    if (i > 0 && a[i] === a[i - 1] && !used[i - 1])
      continue;                                   // @skip
    used[i] = true; path.push(a[i]);              // @choose
    perms(a, used, path, out);
    path.pop(); used[i] = false;                  // @undo
  }
}
a.sort((x, y) => x - y);                          // @sort
perms(a, a.map(() => false), [], out);            // @done`,
    c: `
void perms(const int *a, int n, int *used, int *path, int len) {
    if (len == n) {                               // @call
        print_list(path, n); return;              // @leaf
    }
    for (int i = 0; i < n; i++) {
        if (used[i]) continue;
        if (i > 0 && a[i] == a[i - 1] && !used[i - 1])
            continue;                             // @skip
        used[i] = 1; path[len] = a[i];            // @choose
        perms(a, n, used, path, len + 1);
        used[i] = 0;                              // @undo
    }
}
/* qsort(a, n, sizeof(int), cmp); */             // @sort
/* perms(a, n, used, path, 0); */                // @done`,
  },
  run: ({ arr }) =>
    trace((t) => {
      const a = nums(arr).sort((x, y) => x - y)
      need(a.length >= 1 && a.length <= 4, 'Give 1 to 4 elements.')
      const A = t.array('a', a, { label: 'elements, sorted' })
      const U = t.array('used', a.map(() => 0), { label: 'used', dense: true })
      t.step('sort', `Sort: ${a.join(' ')}. Equal values sit side by side.`, { depth: 0, path: '·', found: 0 })
      const C = callTree(t, 'calls (each node is the order so far)')
      const path: number[] = []
      const used = a.map(() => false)
      let count = 0
      const go = (parent: string | null, edge?: string) => {
        const me = C.call(parent, path.length ? path.join(' ') : '·', edge)
        A.clear()
        t.step('call', path.length === a.length ? 'Every position is filled.' : `Fill position ${path.length + 1}.`, { depth: path.length, path: path.join(' ') || '·', found: count })
        if (path.length === a.length) {
          count++
          C.answer(me)
          t.step('leaf', `Record ${path.join(' ')}: permutation ${count}.`, { depth: path.length, path: path.join(' '), found: count })
          return
        }
        for (let i = 0; i < a.length; i++) {
          if (used[i]) continue
          if (i > 0 && a[i] === a[i - 1] && !used[i - 1]) {
            C.cut(me, [...path, a[i]].join(' '), String(a[i]))
            A.clear().role(i, 'dim')
            t.step('skip', `a[${i}] = ${a[i]} is a copy, and the copy before it is still free. Placing this copy first would give the same orders as placing that one. Skip.`, { depth: path.length, path: path.join(' ') || '·', found: count })
            continue
          }
          used[i] = true
          path.push(a[i])
          U.set(i, 1)
          A.clear().role(i, 'compare')
          C.focus(me)
          t.step('choose', `Place a[${i}] = ${a[i]}.`, { depth: path.length - 1, path: path.join(' '), found: count })
          go(me, String(a[i]))
          path.pop()
          used[i] = false
          U.set(i, 0)
          A.clear()
          C.focus(me)
          t.step('undo', `Take ${a[i]} back.`, { depth: path.length, path: path.join(' ') || '·', found: count })
        }
      }
      go(null)
      t.step('done', `${count} different orders, each made once. Copies of a value always appear in their sorted order, so no order is built twice.`, { depth: 0, path: '·', found: count })
    }),
}

export const algorithms1 = [bkBinary, bkNoAdjacent, bkSubsets, bkSubsetsLoop, bkSubsetsDup, bkPerm, bkPermSwap, bkPermDup]
