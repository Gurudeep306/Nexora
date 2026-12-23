import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { list, rarr, rint } from '../../../algorithms/util'
import { checkArray, clampInt } from './kit'

/*
 * Company rounds, part 2: an onsite follow-up, a revision calendar, and a
 * fixed window from a full mock.
 */

/* ───────────── The follow-up: "now the array is sorted" ───────────── */

export const coTwoPointerSorted: Algorithm = {
  id: 'co-two-pointer-sorted',
  title: 'Follow-up: the array is sorted',
  blurb: 'With sorted input, two pointers find a pair with the target sum in O(1) extra memory: too small, move left up; too big, move right down.',
  legend: { compare: 'the pair being tried', found: 'the pair' },
  inputs: [
    { name: 'arr', label: 'Values (sorted for you)', type: 'array', default: '1 3 4 6 8 11 14', maxLen: 12 },
    { name: 'target', label: 'Target', type: 'number', default: '14', min: -200, max: 200 },
  ],
  random: () => ({ arr: list(rarr(rint(6, 10), 1, 30)), target: String(rint(10, 40)) }),
  code: {
    pseudo: `
function pairSum(a, T)          (a is sorted)
  i ← 0; j ← n − 1                      // @init
  while i < j
    s ← a[i] + a[j]                     // @check
    if s = T: return (i, j)             // @found
    if s < T: i ← i + 1                 // @left
    else j ← j − 1                      // @right
  return none                           // @none`,
    cpp: `
pair<int, int> pairSum(const vector<int>& a, int T) {
    int i = 0, j = (int)a.size() - 1;              // @init
    while (i < j) {
        int s = a[i] + a[j];                       // @check
        if (s == T) return {i, j};                 // @found
        if (s < T) i++;                            // @left
        else j--;                                  // @right
    }
    return {-1, -1};                               // @none
}`,
    java: `
static int[] pairSum(int[] a, int T) {
    int i = 0, j = a.length - 1;                   // @init
    while (i < j) {
        int s = a[i] + a[j];                       // @check
        if (s == T) return new int[]{i, j};        // @found
        if (s < T) i++;                            // @left
        else j--;                                  // @right
    }
    return new int[]{-1, -1};                      // @none
}`,
    python: `
def pair_sum(a, T):
    i, j = 0, len(a) - 1             # @init
    while i < j:
        s = a[i] + a[j]              # @check
        if s == T: return (i, j)     # @found
        if s < T: i += 1             # @left
        else: j -= 1                 # @right
    return None                      # @none`,
    js: `
function pairSum(a, T) {
  let i = 0, j = a.length - 1;                 // @init
  while (i < j) {
    const s = a[i] + a[j];                     // @check
    if (s === T) return [i, j];                // @found
    if (s < T) i++;                            // @left
    else j--;                                  // @right
  }
  return null;                                 // @none
}`,
    c: `
int pair_sum(const int *a, int n, int T, int *pi, int *pj) {
    int i = 0, j = n - 1;                          // @init
    while (i < j) {
        int s = a[i] + a[j];                       // @check
        if (s == T) { *pi = i; *pj = j; return 1; }   // @found
        if (s < T) i++;                            // @left
        else j--;                                  // @right
    }
    return 0;                                      // @none
}`,
  },
  run: ({ arr, target }) =>
    trace((t) => {
      const a = [...checkArray(arr, 'Values', 2, 12, -99, 99)].sort((x, y) => x - y)
      const T = clampInt(target, -200, 200, 'Target')
      const A = t.array('a', a, { label: 'a (sorted)' })
      let i = 0
      let j = a.length - 1
      t.step('init', `The interviewer adds: "the array is sorted, and use O(1) extra memory". The map from before is out. Start with the smallest and the largest value.`, { T, i, j })
      while (i < j) {
        const s = a[i] + a[j]
        A.clear().ptr('i', i).ptr('j', j).role(i, 'compare').role(j, 'compare')
        A.range([{ from: i, to: j, role: 'window', label: 'still possible' }])
        t.step('check', `${a[i]} + ${a[j]} = ${s}${s === T ? '' : s < T ? `, below ${T}` : `, above ${T}`}.`, { T, i, j, s })
        if (s === T) {
          A.clear().ptr('i', i).ptr('j', j).role(i, 'found').role(j, 'found')
          t.step('found', `Found: indexes ${i} and ${j}. At most n − 1 steps, no extra memory.`, { T, i, j, s })
          return
        }
        if (s < T) {
          t.step('left', `Too small. a[${i}] = ${a[i]} is too small even with the largest value left, so no pair uses it: move i right.`, { T, i, j, s })
          i++
        } else {
          t.step('right', `Too big. a[${j}] = ${a[j]} is too big even with the smallest value left, so no pair uses it: move j left.`, { T, i, j, s })
          j--
        }
      }
      A.clear().ptr('i', null).ptr('j', null)
      t.step('none', `The pointers met: no two values add up to ${T}.`, { T })
    }),
}

/* ───────────── A 30-day plan: learn, then review after 1, 3 and 7 days ───────────── */

const TOPICS = ['arrays', 'strings', 'hashing', '2 ptrs', 'window', 'prefix', 'sorting', 'bsearch', 'stacks', 'queues', 'lists', 'recurse', 'trees', 'bst', 'heaps', 'graphs', 'paths', 'greedy', 'dp', 'backtrk']

export const coRevisionPlan: Algorithm = {
  id: 'co-revision-plan',
  title: 'A 30-day revision calendar',
  blurb: 'Twenty days of one new pattern each, every pattern revisited after a few days, then ten days of timed mocks.',
  legend: { active: 'today', found: 'reviewed today' },
  inputs: [{ name: 'gaps', label: 'Review after these many days', type: 'array', default: '1 3 7', maxLen: 4 }],
  random: () => ({ gaps: ['1 3 7', '1 2 5', '2 4 9', '1 4 10'][rint(0, 3)] }),
  code: {
    pseudo: `
function plan(gaps)
  for day ← 1 to 30
    if day ≤ 20: learn topic[day]                   // @learn
    else: one timed mock                            // @mock
    review topic[day − g] for each g in gaps        (on both kinds of day)
  end                                               // @done`,
    cpp: `
void plan(const vector<int>& gaps, const vector<string>& topic) {
    for (int day = 1; day <= 30; day++) {
        if (day <= 20) cout << "learn " << topic[day] << "\\n";   // @learn
        else cout << "mock\\n";                                    // @mock
        for (int g : gaps)
            if (day - g >= 1 && day - g <= 20) cout << "review " << topic[day - g] << "\\n";
    }
}                                                                   // @done`,
    java: `
static void plan(int[] gaps, String[] topic) {
    for (int day = 1; day <= 30; day++) {
        if (day <= 20) System.out.println("learn " + topic[day]);   // @learn
        else System.out.println("mock");                            // @mock
        for (int g : gaps)
            if (day - g >= 1 && day - g <= 20) System.out.println("review " + topic[day - g]);
    }
}                                                                   // @done`,
    python: `
def plan(gaps, topic):
    for day in range(1, 31):
        if day <= 20: print('learn', topic[day])    # @learn
        else: print('mock')                         # @mock
        for g in gaps:
            if 1 <= day - g <= 20: print('review', topic[day - g])
    # @done`,
    js: `
function plan(gaps, topic) {
  for (let day = 1; day <= 30; day++) {
    if (day <= 20) console.log('learn ' + topic[day]);   // @learn
    else console.log('mock');                            // @mock
    for (const g of gaps)
      if (day - g >= 1 && day - g <= 20) console.log('review ' + topic[day - g]);
  }
}                                                        // @done`,
    c: `
void plan(const int *gaps, int m, const char **topic) {
    for (int day = 1; day <= 30; day++) {
        if (day <= 20) printf("learn %s\\n", topic[day]);   // @learn
        else printf("mock\\n");                             // @mock
        for (int k = 0; k < m; k++)
            if (day - gaps[k] >= 1 && day - gaps[k] <= 20) printf("review %s\\n", topic[day - gaps[k]]);
    }
}                                                          // @done`,
  },
  run: ({ gaps }) =>
    trace((t) => {
      const g = [...new Set(checkArray(gaps, 'Review gaps', 1, 4, 1, 14))].sort((x, y) => x - y)
      const cells = Array.from({ length: 5 }, (_, w) => Array.from({ length: 7 }, (_, d) => (w * 7 + d < 30 ? '' : '·')))
      const G = t.grid('cal', cells, { label: '30 days, a week to a row', rowLabels: ['week 1', 'week 2', 'week 3', 'week 4', 'week 5'], colLabels: ['d1', 'd2', 'd3', 'd4', 'd5', 'd6', 'd7'] })
      const at = (day: number): [number, number] => [Math.floor((day - 1) / 7), (day - 1) % 7]
      for (let day = 1; day <= 30; day++) {
        const [r, c] = at(day)
        G.clear()
        for (let d = 31; d <= 35; d++) G.role(...at(d), 'dim')
        G.set(r, c, day <= 20 ? TOPICS[day - 1] : `mock ${day - 20}`)
        G.role(r, c, 'active')
        const rev = g.map((x) => day - x).filter((d) => d >= 1 && d <= 20)
        for (const d of rev) G.role(...at(d), 'found')
        const said = rev.length ? `Review ${rev.map((d) => `day ${d} (${TOPICS[d - 1]})`).join(', ')}.` : 'Nothing is due for review yet.'
        if (day <= 20) t.step('learn', `Day ${day}: learn ${TOPICS[day - 1]} and solve its problems. ${said}`, { day, reviews: rev.length })
        else t.step('mock', `Day ${day}: one timed mock, no notes. ${said}`, { day, reviews: rev.length })
      }
      G.clear()
      t.step('done', `Every pattern came back ${g.length} more time${g.length === 1 ? '' : 's'}, just as it began to fade, and the last ten days practise the clock.`, { day: 30 })
    }),
}

/* ───────────── Every anagram of p inside s: a fixed window with counts ───────────── */

export const coAnagramWindow: Algorithm = {
  id: 'co-anagram-window',
  title: 'Find every anagram: a fixed window',
  blurb: 'Slide a window as long as p across s. Adding one letter and dropping one keeps the counts current; equal counts mean an anagram.',
  legend: { active: 'letter entering', found: 'an anagram starts here' },
  inputs: [
    { name: 's', label: 'Text s', type: 'string', default: 'cbaebabacd' },
    { name: 'p', label: 'Pattern p', type: 'string', default: 'abc' },
  ],
  random: () => {
    const s = Array.from({ length: rint(8, 12) }, () => 'abc'[rint(0, 2)]).join('')
    return { s, p: s.slice(2, 2 + rint(2, 3)) }
  },
  code: {
    pseudo: `
function anagrams(s, p)
  need ← letter counts of p; have ← all 0       // @init
  for r ← 0 to |s| − 1
    have[s[r]] ← have[s[r]] + 1                  // @add
    if r ≥ |p|: have[s[r − |p|]] −= 1            // @drop
    if have = need: report r − |p| + 1           // @hit
  end                                            // @done`,
    cpp: `
vector<int> anagrams(const string& s, const string& p) {
    array<int, 26> need{}, have{}; vector<int> out;      // @init
    for (char c : p) need[c - 'a']++;
    for (int r = 0; r < (int)s.size(); r++) {
        have[s[r] - 'a']++;                              // @add
        if (r >= (int)p.size()) have[s[r - p.size()] - 'a']--;   // @drop
        if (have == need) out.push_back(r - p.size() + 1);   // @hit
    }
    return out;                                          // @done
}`,
    java: `
static List<Integer> anagrams(String s, String p) {
    int[] need = new int[26], have = new int[26]; List<Integer> out = new ArrayList<>();   // @init
    for (char c : p.toCharArray()) need[c - 'a']++;
    for (int r = 0; r < s.length(); r++) {
        have[s.charAt(r) - 'a']++;                                  // @add
        if (r >= p.length()) have[s.charAt(r - p.length()) - 'a']--;   // @drop
        if (Arrays.equals(have, need)) out.add(r - p.length() + 1); // @hit
    }
    return out;                                                     // @done
}`,
    python: `
def anagrams(s, p):
    need, have, out = [0] * 26, [0] * 26, []     # @init
    for c in p: need[ord(c) - 97] += 1
    for r, c in enumerate(s):
        have[ord(c) - 97] += 1                   # @add
        if r >= len(p): have[ord(s[r - len(p)]) - 97] -= 1   # @drop
        if have == need: out.append(r - len(p) + 1)   # @hit
    return out                                   # @done`,
    js: `
function anagrams(s, p) {
  const need = new Array(26).fill(0), have = new Array(26).fill(0), out = [];   // @init
  for (const c of p) need[c.charCodeAt(0) - 97]++;
  for (let r = 0; r < s.length; r++) {
    have[s.charCodeAt(r) - 97]++;                                 // @add
    if (r >= p.length) have[s.charCodeAt(r - p.length) - 97]--;   // @drop
    if (have.every((v, k) => v === need[k])) out.push(r - p.length + 1);   // @hit
  }
  return out;                                                     // @done
}`,
    c: `
int anagrams(const char *s, const char *p, int *out) {
    int need[26] = {0}, have[26] = {0}, m = strlen(p), k = 0;   // @init
    for (int i = 0; p[i]; i++) need[p[i] - 'a']++;
    for (int r = 0; s[r]; r++) {
        have[s[r] - 'a']++;                                   // @add
        if (r >= m) have[s[r - m] - 'a']--;                   // @drop
        if (memcmp(have, need, sizeof need) == 0) out[k++] = r - m + 1;   // @hit
    }
    return k;                                                 // @done
}`,
  },
  run: ({ s, p }) =>
    trace((t) => {
      const S = String(s ?? '').replace(/\s+/g, '').toLowerCase()
      const P = String(p ?? '').replace(/\s+/g, '').toLowerCase()
      if (!/^[a-z]+$/.test(S) || !/^[a-z]+$/.test(P)) throw new Error('Use the letters a to z only')
      if (S.length > 14) throw new Error('Keep s to 14 letters or fewer here')
      if (P.length > S.length) throw new Error('p must not be longer than s')
      const m = P.length
      const A = t.array('s', [...S], { label: 's' })
      const need = new Map<string, number>()
      for (const c of P) need.set(c, (need.get(c) ?? 0) + 1)
      const have = new Map<string, number>()
      const same = () => [...new Set([...need.keys(), ...have.keys()])].every((c) => (need.get(c) ?? 0) === (have.get(c) ?? 0))
      const hits: number[] = []
      const paint = (r: number) => {
        A.clear().range([{ from: Math.max(0, r - m + 1), to: r, role: 'window', label: 'window' }])
        for (const h of hits) A.ptr(`at ${h}`, h)
      }
      t.step('init', `Need ${[...need].map(([c, n]) => `${n} '${c}'`).join(', ')}. Any window of length ${m} with exactly these counts is an anagram of '${P}'.`, {})
      for (let r = 0; r < S.length; r++) {
        have.set(S[r], (have.get(S[r]) ?? 0) + 1)
        paint(r)
        A.role(r, 'active')
        t.step('add', `'${S[r]}' enters the window.`, { r })
        if (r >= m) {
          const c = S[r - m]
          have.set(c, (have.get(c) ?? 0) - 1)
          t.step('drop', `'${c}' at index ${r - m} leaves, so the window stays ${m} long.`, { r })
        }
        if (r >= m - 1 && same()) {
          hits.push(r - m + 1)
          paint(r)
          A.role(r - m + 1, 'found')
          t.step('hit', `'${S.slice(r - m + 1, r + 1)}' has the same counts as '${P}': an anagram starts at ${r - m + 1}.`, { r })
        }
      }
      A.clear()
      for (const h of hits) A.ptr(`at ${h}`, h)
      t.step('done', hits.length ? `Anagrams start at ${hits.join(', ')}. One pass; each step changes two counts.` : `No window matches '${P}'.`, {})
    }),
}

export const algorithms2: Algorithm[] = [coTwoPointerSorted, coRevisionPlan, coAnagramWindow]
