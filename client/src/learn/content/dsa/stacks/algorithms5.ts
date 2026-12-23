import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { list, rarr, rint } from '../../../algorithms/util'

/* Stacks — animations, part 5: stack simulations. */

const ints = (x: unknown, name: string, lo: number, hi: number, maxLen = 12) => {
  const a = (Array.isArray(x) ? x : String(x).split(/[\s,]+/).filter(Boolean)).map(Number)
  if (a.length === 0) throw new Error(`${name} must not be empty.`)
  if (a.length > maxLen) throw new Error(`${name}: at most ${maxLen} values.`)
  for (const v of a) if (!Number.isInteger(v) || v < lo || v > hi) throw new Error(`${name}: every value must be a whole number in [${lo}, ${hi}].`)
  return a
}

/* ───────────────────────── Remove k digits ───────────────────────── */

export const stkRemoveK: Algorithm = {
  id: 'stk-remove-k',
  title: 'Remove k digits: a smaller digit pushes bigger ones out',
  blurb: 'The leftmost digits matter most. While deletions are left, a new digit pops every bigger digit on top.',
  legend: { active: 'new digit', removed: 'deleted', dim: 'read' },
  inputs: [
    { name: 'num', label: 'Number', type: 'string', default: '1432219' },
    { name: 'k', label: 'k (digits to remove)', type: 'number', default: '3', min: 0, max: 10 },
  ],
  random: () => ({ num: String(rint(1, 9)) + Array.from({ length: rint(5, 8) }, () => rint(0, 9)).join(''), k: String(rint(1, 4)) }),
  code: {
    pseudo: `
for d in digits
  while k > 0 and top > d: pop; k ← k − 1        // @pop
  push d                                         // @push
remove k more digits from the end                // @trim
strip leading zeros; empty means "0"             // @done`,
    cpp: `
string removeK(const string& num, int k) {
    string st;
    for (char d : num) {
        while (k > 0 && !st.empty() && st.back() > d) { st.pop_back(); k--; }   // @pop
        st.push_back(d);                                                        // @push
    }
    st.resize(st.size() - k);                                                   // @trim
    size_t i = st.find_first_not_of('0');
    return i == string::npos ? "0" : st.substr(i);                              // @done
}`,
    java: `
String removeK(String num, int k) {
    StringBuilder st = new StringBuilder();
    for (char d : num.toCharArray()) {
        while (k > 0 && st.length() > 0 && st.charAt(st.length() - 1) > d) { st.setLength(st.length() - 1); k--; }   // @pop
        st.append(d);                                                           // @push
    }
    st.setLength(st.length() - k);                                              // @trim
    String s = st.toString().replaceFirst("^0+", "");
    return s.isEmpty() ? "0" : s;                                               // @done
}`,
    python: `
def remove_k(num, k):
    st = []
    for d in num:
        while k and st and st[-1] > d:
            st.pop(); k -= 1                                                    # @pop
        st.append(d)                                                            # @push
    if k: st = st[:-k]                                                          # @trim
    return ''.join(st).lstrip('0') or '0'                                       # @done`,
    js: `
function removeK(num, k) {
  const st = [];
  for (const d of num) {
    while (k > 0 && st.length && st[st.length - 1] > d) { st.pop(); k--; }     // @pop
    st.push(d);                                                                 // @push
  }
  st.length -= k;                                                               // @trim
  return st.join('').replace(/^0+/, '') || '0';                                 // @done
}`,
    c: `
void remove_k(const char *num, int k, char *st) {
    int top = 0;
    for (int i = 0; num[i]; i++) {
        while (k > 0 && top > 0 && st[top - 1] > num[i]) { top--; k--; }        // @pop
        st[top++] = num[i];                                                     // @push
    }
    top -= k; st[top] = 0;                                                      // @trim
    /* print st without its leading zeros, or 0 */                              // @done
}`,
  },
  run: ({ num, k }) =>
    trace((t) => {
      const s = String(num).trim()
      if (!/^\d{1,12}$/.test(s)) throw new Error('Give a number of 1 to 12 digits.')
      let K = Number(k)
      if (!Number.isInteger(K) || K < 0 || K > s.length) throw new Error('k must be between 0 and the number of digits.')
      const A = t.array('num', s.split(''), { label: 'digits', dense: true })
      const S = t.stack('st', 'kept digits')
      const st: string[] = []
      for (let i = 0; i < s.length; i++) {
        while (K > 0 && st.length && st[st.length - 1] > s[i]) {
          A.clear().ptr('i', i)
          for (let j = 0; j < i; j++) A.role(j, 'dim')
          A.role(i, 'active')
          S.clear().role(S.length - 1, 'removed')
          t.step('pop', `${st[st.length - 1]} > ${s[i]}: putting ${s[i]} one place earlier makes the number smaller. Delete ${st[st.length - 1]}.`, { i, k: K - 1 })
          st.pop()
          S.pop()
          K--
        }
        st.push(s[i])
        A.clear().ptr('i', i)
        for (let j = 0; j < i; j++) A.role(j, 'dim')
        S.clear()
        S.push(s[i])
        S.role(S.length - 1, 'new')
        t.step('push', K > 0 ? `Keep ${s[i]}.` : `No deletions left: keep ${s[i]}.`, { i, k: K })
      }
      A.clear().ptr('i', null)
      while (K > 0) {
        S.clear().role(S.length - 1, 'removed')
        t.step('trim', `${K} deletion${K === 1 ? '' : 's'} left. The kept digits never go down now, so the biggest are at the end: delete the last one.`, { k: K - 1 })
        st.pop()
        S.pop()
        K--
      }
      S.clear()
      const out = st.join('').replace(/^0+/, '') || '0'
      t.step('done', `Smallest number: ${out}${st.join('') !== out ? ' (leading zeros dropped)' : ''}.`, { k: 0 })
    }),
}

/* ───────────────────────── Asteroid collisions ───────────────────────── */

export const stkAsteroids: Algorithm = {
  id: 'stk-asteroids',
  title: 'Asteroid collisions: a left-mover fights the right-movers on top',
  blurb: 'Only a left-mover meeting an earlier right-mover collides. The nearest right-mover is the top of the stack.',
  legend: { active: 'incoming', compare: 'top it hits', removed: 'explodes' },
  inputs: [{ name: 'arr', label: 'Asteroids (sign = direction)', type: 'array', default: '5 10 -5 8 -8 3 -12 4', maxLen: 10 }],
  random: () => ({ arr: list(Array.from({ length: rint(6, 9) }, () => (Math.random() < 0.5 ? -1 : 1) * rint(1, 9))) }),
  code: {
    pseudo: `
for x in asteroids
  while x moves left and top moves right
    if top < |x|: pop; keep fighting             // @pop
    else if top = |x|: pop; x explodes           // @both
    else: x explodes                             // @lose
  if x survives: push x                          // @push
return stack                                     // @done`,
    cpp: `
vector<int> collide(const vector<int>& a) {
    vector<int> st;
    for (int x : a) {
        bool alive = true;
        while (alive && x < 0 && !st.empty() && st.back() > 0) {
            if (st.back() < -x) st.pop_back();                     // @pop
            else if (st.back() == -x) { st.pop_back(); alive = false; }   // @both
            else alive = false;                                    // @lose
        }
        if (alive) st.push_back(x);                                // @push
    }
    return st;                                                     // @done
}`,
    java: `
Deque<Integer> collide(int[] a) {
    Deque<Integer> st = new ArrayDeque<>();
    for (int x : a) {
        boolean alive = true;
        while (alive && x < 0 && !st.isEmpty() && st.peekLast() > 0) {
            if (st.peekLast() < -x) st.pollLast();                 // @pop
            else if (st.peekLast() == -x) { st.pollLast(); alive = false; }   // @both
            else alive = false;                                    // @lose
        }
        if (alive) st.addLast(x);                                  // @push
    }
    return st;                                                     // @done
}`,
    python: `
def collide(a):
    st = []
    for x in a:
        alive = True
        while alive and x < 0 and st and st[-1] > 0:
            if st[-1] < -x: st.pop()                               # @pop
            elif st[-1] == -x: st.pop(); alive = False             # @both
            else: alive = False                                    # @lose
        if alive: st.append(x)                                     # @push
    return st                                                      # @done`,
    js: `
function collide(a) {
  const st = [];
  for (const x of a) {
    let alive = true;
    while (alive && x < 0 && st.length && st[st.length - 1] > 0) {
      const t = st[st.length - 1];
      if (t < -x) st.pop();                                        // @pop
      else if (t === -x) { st.pop(); alive = false; }              // @both
      else alive = false;                                          // @lose
    }
    if (alive) st.push(x);                                         // @push
  }
  return st;                                                       // @done
}`,
    c: `
int collide(const int *a, int n, int *st) {
    int top = 0;
    for (int i = 0; i < n; i++) {
        int x = a[i], alive = 1;
        while (alive && x < 0 && top > 0 && st[top - 1] > 0) {
            if (st[top - 1] < -x) top--;                           // @pop
            else if (st[top - 1] == -x) { top--; alive = 0; }      // @both
            else alive = 0;                                        // @lose
        }
        if (alive) st[top++] = x;                                  // @push
    }
    return top;                                                    // @done
}`,
  },
  run: ({ arr }) =>
    trace((t) => {
      const a = ints(arr, 'Asteroids', -99, 99, 10)
      if (a.includes(0)) throw new Error('Sizes cannot be 0.')
      const A = t.array('a', a, { label: 'incoming, left to right' })
      const S = t.stack('st', 'still flying (top = nearest)')
      const st: number[] = []
      const paint = (i: number | null) => {
        A.clear().ptr('i', i)
        if (i != null) for (let k = 0; k < i; k++) A.role(k, 'dim')
        S.clear()
      }
      for (let i = 0; i < a.length; i++) {
        const x = a[i]
        let alive = true
        while (alive && x < 0 && st.length && st[st.length - 1] > 0) {
          const top = st[st.length - 1]
          paint(i)
          if (top < -x) {
            A.role(i, 'active')
            S.role(S.length - 1, 'removed')
            t.step('pop', `${x} (size ${-x}, moving left) meets ${top} (moving right). ${top} is smaller and explodes; ${x} flies on to the next one.`, { i })
            st.pop()
            S.pop()
          } else if (top === -x) {
            A.role(i, 'removed')
            S.role(S.length - 1, 'compare')
            t.step('both', `${x} meets ${top}: the same size, so both explode.`, { i })
            st.pop()
            S.pop()
            alive = false
          } else {
            A.role(i, 'removed')
            S.role(S.length - 1, 'compare')
            t.step('lose', `${x} meets ${top}: ${top} is bigger, so ${x} explodes and the stack stays as it is.`, { i })
            alive = false
          }
        }
        if (alive) {
          st.push(x)
          paint(i)
          S.push(x)
          S.role(S.length - 1, 'new')
          t.step('push', x > 0 ? `${x} moves right: nothing can hit it yet. Push.` : `${x} moves left and nothing in front of it moves right: it flies away safely. Push.`, { i })
        }
      }
      paint(null)
      t.step('done', st.length ? `Survivors: ${st.join(' ')}. Each asteroid was pushed and popped at most once.` : 'Nothing survives.', {})
    }),
}

/* ───────────────────────── Decode a string ───────────────────────── */

export const stkDecode: Algorithm = {
  id: 'stk-decode',
  title: 'Decode k[text]: put the outer text aside at every [',
  blurb: 'At [ save the text so far and the count. At ] repeat the inner text and glue it back onto what was saved.',
  legend: { active: 'reading', new: 'just saved', found: 'just closed' },
  inputs: [{ name: 's', label: 'Encoded', type: 'string', default: '3[a2[c]]x' }],
  random: () => {
    const pool = ['3[a]2[bc]', '3[a2[c]]x', '2[abc]3[cd]ef', '2[x2[y]]z', 'a2[b3[c]]']
    return { s: pool[rint(0, pool.length - 1)] }
  },
  code: {
    pseudo: `
for c in s
  digit: k ← 10·k + c                            // @digit
  '[':   push (k, cur); cur ← ""; k ← 0          // @open
  ']':   (count, outer) ← pop; cur ← outer + cur × count   // @close
  letter: cur ← cur + c                          // @letter
return cur                                       // @done`,
    cpp: `
string decode(const string& s) {
    vector<pair<int,string>> st; string cur; int k = 0;
    for (char c : s) {
        if (isdigit(c)) k = k * 10 + (c - '0');                    // @digit
        else if (c == '[') { st.push_back({k, cur}); cur = ""; k = 0; }   // @open
        else if (c == ']') {
            auto [cnt, outer] = st.back(); st.pop_back();
            string rep; while (cnt--) rep += cur;
            cur = outer + rep;                                     // @close
        } else cur += c;                                           // @letter
    }
    return cur;                                                    // @done
}`,
    java: `
String decode(String s) {
    Deque<Integer> counts = new ArrayDeque<>(); Deque<String> saved = new ArrayDeque<>();
    String cur = ""; int k = 0;
    for (char c : s.toCharArray()) {
        if (Character.isDigit(c)) k = k * 10 + (c - '0');          // @digit
        else if (c == '[') { counts.push(k); saved.push(cur); cur = ""; k = 0; }   // @open
        else if (c == ']') cur = saved.pop() + cur.repeat(counts.pop());   // @close
        else cur += c;                                             // @letter
    }
    return cur;                                                    // @done
}`,
    python: `
def decode(s):
    st, cur, k = [], '', 0
    for c in s:
        if c.isdigit(): k = k * 10 + int(c)                        # @digit
        elif c == '[': st.append((k, cur)); cur, k = '', 0         # @open
        elif c == ']':
            cnt, outer = st.pop()
            cur = outer + cur * cnt                                # @close
        else: cur += c                                             # @letter
    return cur                                                     # @done`,
    js: `
function decode(s) {
  const st = []; let cur = '', k = 0;
  for (const c of s) {
    if (c >= '0' && c <= '9') k = k * 10 + Number(c);              // @digit
    else if (c === '[') { st.push([k, cur]); cur = ''; k = 0; }    // @open
    else if (c === ']') { const [cnt, outer] = st.pop(); cur = outer + cur.repeat(cnt); }   // @close
    else cur += c;                                                 // @letter
  }
  return cur;                                                      // @done
}`,
    c: `
/* buf holds the output; at '[' remember where the inner text starts */
for (int i = 0; s[i]; i++) {
    char c = s[i];
    if (isdigit(c)) k = k * 10 + (c - '0');                        // @digit
    else if (c == '[') { counts[top] = k; start[top++] = len; k = 0; }   // @open
    else if (c == ']') {
        top--; int st = start[top], piece = len - st;
        for (int t = 1; t < counts[top]; t++) { memcpy(buf + len, buf + st, piece); len += piece; }   // @close
    } else buf[len++] = c;                                         // @letter
}
buf[len] = 0;                                                      // @done`,
  },
  run: ({ s }) =>
    trace((t) => {
      const str = String(s).replace(/\s+/g, '')
      if (!str.length || str.length > 16) throw new Error('Give 1 to 16 characters.')
      if (!/^[a-z0-9[\]]+$/.test(str)) throw new Error('Use lowercase letters, digits and square brackets.')
      const A = t.array('s', str.split(''), { label: 'encoded', dense: true })
      const S = t.stack('st', 'saved: count | text before')
      const st: [number, string][] = []
      let cur = ''
      let k = 0
      const paint = (i: number | null) => {
        A.clear().ptr('i', i)
        if (i != null) for (let j = 0; j < i; j++) A.role(j, 'dim')
        S.clear()
      }
      for (let i = 0; i < str.length; i++) {
        const c = str[i]
        if (/\d/.test(c)) {
          k = k * 10 + Number(c)
          paint(i)
          A.role(i, 'active')
          t.step('digit', `Digit ${c}: the count is ${k} so far.`, { k, cur: cur || '""' })
        } else if (c === '[') {
          if (k === 0) throw new Error('Every [ needs a count before it.')
          st.push([k, cur])
          paint(i)
          S.push(`${k} | "${cur}"`)
          S.role(S.length - 1, 'new')
          t.step('open', `[: put aside "${cur}" and the count ${k}, and start a fresh text for the inside.`, { k: 0, cur: '""' })
          cur = ''
          k = 0
        } else if (c === ']') {
          if (!st.length) throw new Error('A ] has no matching [.')
          const [cnt, outer] = st.pop()!
          const inner = cur
          cur = outer + inner.repeat(cnt)
          if (cur.length > 200) throw new Error('The decoded text gets too long to show.')
          paint(i)
          S.pop()
          A.role(i, 'found')
          t.step('close', `]: repeat "${inner}" ${cnt} times and glue it after the saved "${outer}": "${cur}".`, { k, cur })
        } else {
          cur += c
          paint(i)
          A.role(i, 'active')
          t.step('letter', `Letter ${c}: append it. Text: "${cur}".`, { k, cur })
        }
      }
      if (st.length) throw new Error('A [ is never closed.')
      paint(null)
      t.step('done', `Decoded: "${cur}".`, { cur })
    }),
}

/* ───────────────────────── Remove k equal neighbours ───────────────────────── */

export const stkAdjacent: Algorithm = {
  id: 'stk-adjacent',
  title: 'Remove k equal neighbours: a stack of runs',
  blurb: 'Keep (letter, count) runs. A run that reaches k disappears, and the run under it can grow again.',
  legend: { active: 'reading', new: 'run grew', removed: 'run reaches k: removed' },
  inputs: [
    { name: 's', label: 'Letters', type: 'string', default: 'deeedbbcccbdaa' },
    { name: 'k', label: 'k', type: 'number', default: '3', min: 2, max: 5 },
  ],
  random: () => ({ s: Array.from({ length: rint(8, 12) }, () => 'ab'[rint(0, 1)]).join(''), k: '2' }),
  code: {
    pseudo: `
for c in s
  if top run has letter c
    top.count ← top.count + 1                    // @grow
    if top.count = k: pop                        // @remove
  else push (c, 1)                               // @push
write out every run                              // @done`,
    cpp: `
string removeRuns(const string& s, int k) {
    vector<pair<char,int>> st;
    for (char c : s) {
        if (!st.empty() && st.back().first == c) {
            st.back().second++;                                    // @grow
            if (st.back().second == k) st.pop_back();              // @remove
        } else st.push_back({c, 1});                               // @push
    }
    string out; for (auto [c, n] : st) out.append(n, c);
    return out;                                                    // @done
}`,
    java: `
String removeRuns(String s, int k) {
    Deque<int[]> st = new ArrayDeque<>();                          // {letter, count}
    for (char c : s.toCharArray()) {
        if (!st.isEmpty() && st.peek()[0] == c) {
            st.peek()[1]++;                                        // @grow
            if (st.peek()[1] == k) st.pop();                       // @remove
        } else st.push(new int[]{c, 1});                           // @push
    }
    StringBuilder out = new StringBuilder();
    for (Iterator<int[]> it = st.descendingIterator(); it.hasNext();) { int[] r = it.next(); out.append(String.valueOf((char) r[0]).repeat(r[1])); }
    return out.toString();                                         // @done
}`,
    python: `
def remove_runs(s, k):
    st = []                                                        # [letter, count]
    for c in s:
        if st and st[-1][0] == c:
            st[-1][1] += 1                                         # @grow
            if st[-1][1] == k: st.pop()                            # @remove
        else: st.append([c, 1])                                    # @push
    return ''.join(c * n for c, n in st)                           # @done`,
    js: `
function removeRuns(s, k) {
  const st = [];                                                   // [letter, count]
  for (const c of s) {
    if (st.length && st[st.length - 1][0] === c) {
      st[st.length - 1][1]++;                                      // @grow
      if (st[st.length - 1][1] === k) st.pop();                    // @remove
    } else st.push([c, 1]);                                        // @push
  }
  return st.map(([c, n]) => c.repeat(n)).join('');                 // @done
}`,
    c: `
int remove_runs(const char *s, int k, char *ch, int *cnt) {
    int top = 0;
    for (int i = 0; s[i]; i++) {
        if (top > 0 && ch[top - 1] == s[i]) {
            cnt[top - 1]++;                                        // @grow
            if (cnt[top - 1] == k) top--;                          // @remove
        } else { ch[top] = s[i]; cnt[top] = 1; top++; }            // @push
    }
    return top;                                                    // @done
}`,
  },
  run: ({ s, k }) =>
    trace((t) => {
      const str = String(s).trim()
      if (!/^[a-z]{1,16}$/.test(str)) throw new Error('Give 1 to 16 lowercase letters.')
      const K = Number(k)
      if (!Number.isInteger(K) || K < 2 || K > 5) throw new Error('k must be 2 to 5.')
      const A = t.array('s', str.split(''), { label: 'letters', dense: true })
      const S = t.stack('st', 'runs: letter × count')
      const st: [string, number][] = []
      const paint = (i: number | null) => {
        A.clear().ptr('i', i)
        if (i != null) for (let j = 0; j < i; j++) A.role(j, 'dim')
        S.clear()
      }
      for (let i = 0; i < str.length; i++) {
        const c = str[i]
        if (st.length && st[st.length - 1][0] === c) {
          st[st.length - 1][1]++
          const n = st[st.length - 1][1]
          paint(i)
          S.set(S.length - 1, `${c} × ${n}`)
          if (n === K) {
            S.role(S.length - 1, 'removed')
            t.step('remove', `The ${c} run reaches ${K}: it disappears.${st.length > 1 ? ` Now the ${st[st.length - 2][0]} run is on top again and may keep growing.` : ''}`, { i })
            st.pop()
            S.pop()
          } else {
            S.role(S.length - 1, 'new')
            t.step('grow', `Another ${c}: the top run grows to ${n}.`, { i })
          }
        } else {
          st.push([c, 1])
          paint(i)
          S.push(`${c} × 1`)
          S.role(S.length - 1, 'new')
          t.step('push', `${c} differs from the top: a new run.`, { i })
        }
      }
      paint(null)
      const out = st.map(([c, n]) => c.repeat(n)).join('')
      t.step('done', out ? `Left: ${out}. One pass, O(n).` : 'Everything was removed.', {})
    }),
}

/* ───────────────────────── The 1-3-2 pattern ───────────────────────── */

export const stk132: Algorithm = {
  id: 'stk-132',
  title: 'The 1-3-2 pattern: walk from the right, keep the best “2”',
  blurb: 'Values popped by a bigger value are valid “2”s with that value as their “3”. Keep the largest; anything smaller than it is a “1”.',
  legend: { active: 'current', removed: 'popped: becomes the “2”', found: 'the “1” — pattern found', compare: 'third (best “2”)' },
  inputs: [{ name: 'arr', label: 'Array', type: 'array', default: '6 12 3 4 6 11 20', maxLen: 12 }],
  random: () => ({ arr: list(rarr(rint(6, 9), 1, 20)) }),
  code: {
    pseudo: `
third ← −∞                                       // the best "2" so far
for i ← n − 1 down to 0
  if a[i] < third: return YES                    // a[i] is the "1"   @found
  while stack not empty and top < a[i]
    third ← pop                                  // a[i] is its "3"   @pop
  push a[i]                                      // @push
return NO                                        // @done`,
    cpp: `
bool has132(const vector<int>& a) {
    vector<int> st; long long third = LLONG_MIN;
    for (int i = a.size() - 1; i >= 0; i--) {
        if (a[i] < third) return true;                             // @found
        while (!st.empty() && st.back() < a[i]) { third = st.back(); st.pop_back(); }   // @pop
        st.push_back(a[i]);                                        // @push
    }
    return false;                                                  // @done
}`,
    java: `
boolean has132(int[] a) {
    Deque<Integer> st = new ArrayDeque<>(); long third = Long.MIN_VALUE;
    for (int i = a.length - 1; i >= 0; i--) {
        if (a[i] < third) return true;                             // @found
        while (!st.isEmpty() && st.peek() < a[i]) third = st.pop();   // @pop
        st.push(a[i]);                                             // @push
    }
    return false;                                                  // @done
}`,
    python: `
def has132(a):
    st, third = [], float('-inf')
    for x in reversed(a):
        if x < third: return True                                  # @found
        while st and st[-1] < x: third = st.pop()                  # @pop
        st.append(x)                                               # @push
    return False                                                   # @done`,
    js: `
function has132(a) {
  const st = []; let third = -Infinity;
  for (let i = a.length - 1; i >= 0; i--) {
    if (a[i] < third) return true;                                 // @found
    while (st.length && st[st.length - 1] < a[i]) third = st.pop();   // @pop
    st.push(a[i]);                                                 // @push
  }
  return false;                                                    // @done
}`,
    c: `
int has132(const int *a, int n, int *st) {
    int top = 0; long long third = LLONG_MIN;
    for (int i = n - 1; i >= 0; i--) {
        if (a[i] < third) return 1;                                // @found
        while (top > 0 && st[top - 1] < a[i]) third = st[--top];   // @pop
        st[top++] = a[i];                                          // @push
    }
    return 0;                                                      // @done
}`,
  },
  run: ({ arr }) =>
    trace((t) => {
      const a = ints(arr, 'Array', -99, 99)
      const n = a.length
      const A = t.array('a', a, { label: 'a (walk from the right)' })
      const S = t.stack('st', 'candidates for “3” (fall upward)')
      const st: number[] = []
      let third = -Infinity
      let thirdAt = -1
      const pos: number[] = []
      const paint = (i: number | null) => {
        A.clear().ptr('i', i)
        if (i != null) for (let j = 0; j < i; j++) A.role(j, 'dim')
        if (thirdAt >= 0) A.role(thirdAt, 'compare')
        S.clear()
      }
      for (let i = n - 1; i >= 0; i--) {
        if (a[i] < third) {
          paint(i)
          A.role(i, 'found')
          t.step('found', `${a[i]} < third = ${third}: ${a[i]} is the “1”, ${third} the “2”, and some bigger value between them is the “3”. YES.`, { i, third })
          return
        }
        while (st.length && st[st.length - 1] < a[i]) {
          const v = st.pop()!
          const at = pos.pop()!
          paint(i)
          A.role(i, 'active')
          S.role(S.length - 1, 'removed')
          t.step('pop', `${v} < ${a[i]}, and ${v} sits to the right of ${a[i]}: (${a[i]}, ${v}) is a valid “3, 2”. third = ${v}${third > -Infinity && v < third ? ' (but the old one was bigger)' : ''}.`, { i, third: Math.max(third, v) })
          S.pop()
          if (v > third) {
            third = v
            thirdAt = at
          }
        }
        st.push(a[i])
        pos.push(i)
        paint(i)
        S.push(a[i])
        S.role(S.length - 1, 'new')
        t.step('push', `Push ${a[i]}: it may be a “3” for values to its left.`, { i, third: third === -Infinity ? '−∞' : third })
      }
      paint(null)
      t.step('done', 'Nothing was ever smaller than the best “2”: NO.', { third: third === -Infinity ? '−∞' : third })
    }),
}

/* ───────────────────────── Exclusive time of functions ───────────────────────── */

export const stkExclusive: Algorithm = {
  id: 'stk-exclusive',
  title: 'Exclusive time: charge every stretch to the function on top',
  blurb: 'Between two log lines exactly one function runs: the top of the call stack.',
  legend: { new: 'just called', active: 'running', removed: 'returned', write: 'charged' },
  inputs: [{ name: 'logs', label: 'Logs (id start/end time)', type: 'string', default: '0 start 0, 1 start 2, 2 start 3, 2 end 4, 1 end 5, 0 end 7' }],
  random: () => ({ logs: '0 start 0, 1 start 2, 1 end 5, 2 start 6, 2 end 6, 0 end 8' }),
  code: {
    pseudo: `
prev ← 0                                         // first time unit not yet charged
for each log (id, kind, t)
  if kind = start
    if stack not empty: res[top] += t − prev     // pause the caller   @pause
    push id; prev ← t                            // @start
  else
    res[top] += t − prev + 1; pop                // end is at the END of unit t   @end
    prev ← t + 1`,
    cpp: `
vector<long long> exclusive(int n, const vector<Log>& logs) {
    vector<long long> res(n); vector<int> st; long long prev = 0;
    for (auto& L : logs) {
        if (L.start) {
            if (!st.empty()) res[st.back()] += L.t - prev;         // @pause
            st.push_back(L.id); prev = L.t;                        // @start
        } else {
            res[st.back()] += L.t - prev + 1; st.pop_back();       // @end
            prev = L.t + 1;
        }
    }
    return res;
}`,
    java: `
long[] exclusive(int n, List<Log> logs) {
    long[] res = new long[n]; Deque<Integer> st = new ArrayDeque<>(); long prev = 0;
    for (Log L : logs) {
        if (L.start) {
            if (!st.isEmpty()) res[st.peek()] += L.t - prev;       // @pause
            st.push(L.id); prev = L.t;                             // @start
        } else {
            res[st.pop()] += L.t - prev + 1;                       // @end
            prev = L.t + 1;
        }
    }
    return res;
}`,
    python: `
def exclusive(n, logs):
    res, st, prev = [0] * n, [], 0
    for fid, kind, t in logs:
        if kind == 'start':
            if st: res[st[-1]] += t - prev                         # @pause
            st.append(fid); prev = t                               # @start
        else:
            res[st.pop()] += t - prev + 1                          # @end
            prev = t + 1
    return res`,
    js: `
function exclusive(n, logs) {
  const res = new Array(n).fill(0), st = []; let prev = 0;
  for (const [id, kind, t] of logs) {
    if (kind === 'start') {
      if (st.length) res[st[st.length - 1]] += t - prev;           // @pause
      st.push(id); prev = t;                                       // @start
    } else {
      res[st.pop()] += t - prev + 1;                               // @end
      prev = t + 1;
    }
  }
  return res;
}`,
    c: `
void exclusive(int m, const Log *logs, long long *res, int *st) {
    int top = 0; long long prev = 0;
    for (int i = 0; i < m; i++) {
        if (logs[i].start) {
            if (top > 0) res[st[top - 1]] += logs[i].t - prev;     // @pause
            st[top++] = logs[i].id; prev = logs[i].t;              // @start
        } else {
            res[st[--top]] += logs[i].t - prev + 1;                // @end
            prev = logs[i].t + 1;
        }
    }
}`,
  },
  run: ({ logs }) =>
    trace((t) => {
      const parts = String(logs)
        .split(/[,;\n]+/)
        .map((p) => p.trim())
        .filter(Boolean)
      if (!parts.length || parts.length > 12) throw new Error('Give 1 to 12 log lines.')
      const ev = parts.map((p) => {
        const m = /^(\d)\s+(start|end)\s+(\d{1,3})$/.exec(p)
        if (!m) throw new Error(`"${p}" should look like: 0 start 3.`)
        return { id: Number(m[1]), start: m[2] === 'start', t: Number(m[3]) }
      })
      const n = Math.max(...ev.map((e) => e.id)) + 1
      const R = t.array('res', Array(n).fill(0), { label: 'exclusive time per function' })
      const S = t.stack('st', 'call stack')
      const st: number[] = []
      const res = Array(n).fill(0)
      let prev = 0
      for (const e of ev) {
        R.clear()
        S.clear()
        if (e.start) {
          if (st.length) {
            const f = st[st.length - 1]
            res[f] += e.t - prev
            R.set(f, res[f])
            R.role(f, 'write')
            t.step('pause', `At ${e.t}, function ${e.id} is called. Function ${f} ran from ${prev} up to ${e.t}: charge it ${e.t - prev}, then pause it.`, { t: e.t, prev })
            R.clear()
          }
          st.push(e.id)
          S.push(`f${e.id}`)
          S.role(S.length - 1, 'new')
          prev = e.t
          t.step('start', `Push f${e.id}. It runs from the start of unit ${e.t}.`, { t: e.t, prev })
        } else {
          if (!st.length || st[st.length - 1] !== e.id) throw new Error(`"${e.id} end ${e.t}" does not close the function on top.`)
          res[e.id] += e.t - prev + 1
          R.set(e.id, res[e.id])
          R.role(e.id, 'write')
          S.role(S.length - 1, 'removed')
          t.step('end', `f${e.id} ends at the END of unit ${e.t}: it ran ${prev}..${e.t}, that is ${e.t - prev + 1} unit${e.t - prev + 1 === 1 ? '' : 's'}. Pop; the caller resumes at ${e.t + 1}.`, { t: e.t, prev: e.t + 1 })
          st.pop()
          S.pop()
          prev = e.t + 1
        }
      }
      R.clear()
      S.clear()
      t.step('end', `Exclusive times: ${res.join(', ')}. They add up to the whole run.`, { prev })
    }),
}

export const algorithms5: Algorithm[] = [stkRemoveK, stkAsteroids, stkDecode, stkAdjacent, stk132, stkExclusive]
