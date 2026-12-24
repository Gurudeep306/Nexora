import type { Page } from '../../../types'

export const suffixArray: Page = {
  id: 'suffix-array',
  title: 'Suffix arrays and LCP',
  summary: 'Sort every suffix by prefix doubling, then find neighbours’ common prefixes with Kasai: many string questions in one structure.',
  minutes: 20,
  blocks: [
    {
      t: 'md',
      md: 'Write every suffix of "banana" (banana, anana, nana, …) and sort them. That one sorted list finds the longest repeat, counts the different substrings and searches fast. But comparing whole suffixes is slow. How do we sort them quickly?',
    },
    {
      t: 'why',
      problem: 'One long text, such as a genome, will be searched thousands of times, for words nobody knows in advance.',
      first: 'Run KMP for each word.',
      hurts: 'Every search reads the whole text again. With 10⁸ letters and 10,000 words that is 10¹² steps.',
      idea: 'A dictionary is fast because it is **sorted**. Every word inside the text is the beginning of some suffix. So sort all the suffixes once, and then look words up as in a dictionary.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Suffix', md: 'The text from some position to its end. "banana" has six of them.' },
        { term: 'Suffix array', md: 'The starting positions of all suffixes, in dictionary order.' },
        { term: 'Rank', md: 'The place of a suffix in the order found so far.' },
        { term: 'LCP', md: 'Longest common prefix: how many first letters two strings share.' },
      ],
    },
    { t: 'viz', algo: 'sal-phone-book', caption: 'The list is sorted only once. After that, look how few times it has to be opened.' },
    {
      t: 'think',
      items: [
        { ask: 'Why is KMP not enough here?', md: 'It is made for one word. For each new word it reads the whole text again.' },
        { ask: 'What makes looking up fast?', md: 'Order. In a sorted list each look throws away half. So what in this text can I sort?' },
        { ask: 'Every word in the text begins somewhere. What follows?', md: 'It is the **beginning of an ending**: "nas" stands at the front of "nas…". Sort all endings, and equal beginnings stand side by side.' },
        { ask: 'Is that not a huge list?', md: 'Do not write the endings down. An ending is given by where it starts, so one number for each is enough.' },
        { ask: 'So what is the method?', md: 'The start positions, in the sorted order of their endings. That is the **suffix array**.' },
      ],
    },
    {
      t: 'viz',
      algo: 'sal-suffix-array',
      caption: 'Round k orders the suffixes by their first 2ᵏ letters, using two ranks from the round before as a pair.',
      ask: [{ at: 'pair', q: 'sal-q-sa-pair' }],
    },
    {
      t: 'md',
      md: `
**Prefix doubling.** First rank the suffixes by 1 letter. The first 2 letters of suffix i are its first letter followed by the first letter of suffix i + 1, so the pair (rank[i], rank[i + 1]) orders them by 2 letters. Then pairs of 2-letter ranks give 4 letters, and so on. Each round is a sort of small pairs; after about log n rounds all ranks differ.
`,
    },
    {
      t: 'viz',
      algo: 'sal-kasai',
      caption: 'Kasai visits suffixes in text order. Moving to the next one drops one letter, so the common prefix shrinks by at most one.',
      ask: [{ at: 'drop', q: 'sal-q-kasai-next' }],
    },
    {
      t: 'md',
      md: 'The **LCP array** stores how many letters each suffix shares with the one above it in sorted order. Similar suffixes end up next to each other, so the largest LCP is the longest repeated piece.',
    },
    {
      t: 'idea',
      md: '**Sort the suffixes once; neighbours in that order share the longest prefixes.**',
      points: ['Double: 1, 2, 4 … letters, ranks as pairs', 'Kasai: h drops by at most 1, so O(n)', 'Different substrings = n(n+1)/2 − ΣLCP'],
    },
    {
      t: 'steps',
      title: 'By hand: "banana"',
      items: [
        { title: 'Write the suffixes', md: '0 banana, 1 anana, 2 nana, 3 ana, 4 na, 5 a.' },
        { title: 'Sort them', md: 'a, ana, anana, banana, na, nana. The array is 5, 3, 1, 0, 4, 2.' },
        { title: 'Look up "ana"', md: 'Halve the list as in a dictionary. "ana" and "anana" begin with it, so it occurs at 3 and at 1.' },
        { title: 'Compare neighbours', md: 'a and ana share 1 letter, ana and anana share 3, na and nana share 2.' },
        { title: 'Read off a fact', md: 'The largest is 3, so "ana" is the longest piece that appears twice.' },
      ],
    },
    {
      t: 'code',
      title: 'Suffix array by doubling, and Kasai’s LCP',
      code: {
        cpp: `vector<int> suffixArray(const string& s) {        // s is not empty
    int n = s.size();
    vector<int> sa(n), rk(n), tmp(n);
    for (int i = 0; i < n; i++) { sa[i] = i; rk[i] = s[i]; }
    for (int k = 1; ; k <<= 1) {
        auto key = [&](int i) { return make_pair(rk[i], i + k < n ? rk[i + k] : -1); };
        sort(sa.begin(), sa.end(), [&](int a, int b) { return key(a) < key(b); });
        tmp[sa[0]] = 0;
        for (int i = 1; i < n; i++) tmp[sa[i]] = tmp[sa[i - 1]] + (key(sa[i - 1]) < key(sa[i]));
        rk = tmp;
        if (rk[sa[n - 1]] == n - 1) break;           // all ranks differ
    }
    return sa;
}

vector<int> lcpArray(const string& s, const vector<int>& sa) {  // lcp[r]: rows r-1 and r
    int n = s.size(), h = 0;
    vector<int> rank(n), lcp(n, 0);
    for (int r = 0; r < n; r++) rank[sa[r]] = r;
    for (int i = 0; i < n; i++) {
        if (rank[i] == 0) { h = 0; continue; }
        int j = sa[rank[i] - 1];                      // the suffix just above
        while (i + h < n && j + h < n && s[i + h] == s[j + h]) h++;
        lcp[rank[i]] = h;
        if (h > 0) h--;                               // next suffix keeps h - 1
    }
    return lcp;
}`,
        java: `static int[] suffixArray(String s) {              // s is not empty
    int n = s.length();
    Integer[] sa = new Integer[n];
    int[] rk = new int[n], tmp = new int[n];
    for (int i = 0; i < n; i++) { sa[i] = i; rk[i] = s.charAt(i); }
    for (int k = 1; ; k <<= 1) {
        final int K = k; final int[] R = rk;
        Comparator<Integer> byPair = (a, b) -> R[a] != R[b] ? Integer.compare(R[a], R[b])
            : Integer.compare(a + K < n ? R[a + K] : -1, b + K < n ? R[b + K] : -1);
        Arrays.sort(sa, byPair);
        tmp[sa[0]] = 0;
        for (int i = 1; i < n; i++) tmp[sa[i]] = tmp[sa[i - 1]] + (byPair.compare(sa[i - 1], sa[i]) < 0 ? 1 : 0);
        rk = tmp.clone();
        if (rk[sa[n - 1]] == n - 1) break;           // all ranks differ
    }
    int[] out = new int[n];
    for (int i = 0; i < n; i++) out[i] = sa[i];
    return out;
}

static int[] lcpArray(String s, int[] sa) {         // lcp[r]: rows r-1 and r
    int n = s.length(), h = 0;
    int[] rank = new int[n], lcp = new int[n];
    for (int r = 0; r < n; r++) rank[sa[r]] = r;
    for (int i = 0; i < n; i++) {
        if (rank[i] == 0) { h = 0; continue; }
        int j = sa[rank[i] - 1];                      // the suffix just above
        while (i + h < n && j + h < n && s.charAt(i + h) == s.charAt(j + h)) h++;
        lcp[rank[i]] = h;
        if (h > 0) h--;                               // next suffix keeps h - 1
    }
    return lcp;
}`,
        python: `def suffix_array(s):                              # s is not empty
    n = len(s)
    sa, rk = list(range(n)), [ord(c) for c in s]
    k = 1
    while True:
        key = lambda i: (rk[i], rk[i + k] if i + k < n else -1)
        sa.sort(key=key)
        tmp = [0] * n
        for a, b in zip(sa, sa[1:]):
            tmp[b] = tmp[a] + (key(a) < key(b))
        rk = tmp
        if rk[sa[-1]] == n - 1:                       # all ranks differ
            return sa
        k *= 2

def lcp_array(s, sa):                                 # lcp[r]: rows r-1 and r
    n, h = len(s), 0
    rank, lcp = [0] * n, [0] * n
    for r, i in enumerate(sa):
        rank[i] = r
    for i in range(n):
        if rank[i] == 0:
            h = 0
            continue
        j = sa[rank[i] - 1]                           # the suffix just above
        while i + h < n and j + h < n and s[i + h] == s[j + h]:
            h += 1
        lcp[rank[i]] = h
        h = max(h - 1, 0)                             # next suffix keeps h - 1
    return lcp`,
        js: `function suffixArray(s) {                           // s is not empty
  const n = s.length, sa = [...Array(n).keys()];
  let rk = [...s].map((c) => c.charCodeAt(0));
  for (let k = 1; ; k *= 2) {
    const R = rk, second = (i) => (i + k < n ? R[i + k] : -1);
    const cmp = (a, b) => R[a] - R[b] || second(a) - second(b);
    sa.sort(cmp);
    const tmp = new Array(n).fill(0);
    for (let i = 1; i < n; i++) tmp[sa[i]] = tmp[sa[i - 1]] + (cmp(sa[i - 1], sa[i]) < 0 ? 1 : 0);
    rk = tmp;
    if (rk[sa[n - 1]] === n - 1) return sa;         // all ranks differ
  }
}

function lcpArray(s, sa) {                          // lcp[r]: rows r-1 and r
  const n = s.length, rank = new Array(n), lcp = new Array(n).fill(0);
  sa.forEach((i, r) => { rank[i] = r; });
  let h = 0;
  for (let i = 0; i < n; i++) {
    if (rank[i] === 0) { h = 0; continue; }
    const j = sa[rank[i] - 1];                      // the suffix just above
    while (i + h < n && j + h < n && s[i + h] === s[j + h]) h++;
    lcp[rank[i]] = h;
    if (h > 0) h--;                                 // next suffix keeps h - 1
  }
  return lcp;
}`,
        c: `static int N, K, *RK;
static int second(int i) { return i + K < N ? RK[i + K] : -1; }
static int by_pair(const void *a, const void *b) {
    int x = *(const int *)a, y = *(const int *)b;
    if (RK[x] != RK[y]) return RK[x] < RK[y] ? -1 : 1;
    return (second(x) > second(y)) - (second(x) < second(y));
}

/* s is not empty; sa, rk and tmp have room for n values. */
void suffix_array(const char *s, int n, int *sa, int *rk, int *tmp) {
    N = n; RK = rk;
    for (int i = 0; i < n; i++) { sa[i] = i; rk[i] = (unsigned char)s[i]; }
    for (K = 1; ; K <<= 1) {
        qsort(sa, n, sizeof(int), by_pair);
        tmp[sa[0]] = 0;
        for (int i = 1; i < n; i++) tmp[sa[i]] = tmp[sa[i - 1]] + (by_pair(&sa[i - 1], &sa[i]) < 0);
        memcpy(rk, tmp, n * sizeof(int));
        if (rk[sa[n - 1]] == n - 1) break;            /* all ranks differ */
    }
}

/* lcp[r]: rows r-1 and r. rank has room for n values. */
void lcp_array(const char *s, int n, const int *sa, int *rank, int *lcp) {
    int h = 0;
    for (int r = 0; r < n; r++) rank[sa[r]] = r;
    lcp[0] = 0;
    for (int i = 0; i < n; i++) {
        if (rank[i] == 0) { h = 0; continue; }
        int j = sa[rank[i] - 1];                      /* the suffix just above */
        while (i + h < n && j + h < n && s[i + h] == s[j + h]) h++;
        lcp[rank[i]] = h;
        if (h > 0) h--;                               /* next suffix keeps h - 1 */
    }
}`,
      },
      note: 'This version sorts with the library sort: O(n log² n), fine for n up to about 2·10⁵. The judged problems’ solutions use a counting sort for O(n log n).',
    },
    {
      t: 'world',
      items: [
        { place: 'Genome search', md: 'Read-mapping programs use compressed relatives of this array to place short DNA pieces.' },
        { place: 'Compression', md: 'The bzip2 program sorts all the rotations of a block, which is almost the same job.' },
        { place: 'Finding repeats', md: 'The largest LCP gives the longest passage that occurs twice in a text.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'How often does it occur?',
          ask: 'The sorted endings of "ananas" are ananas, anas, as, nanas, nas, s. How often does "an" occur?',
          work: [
            'All endings that begin with "an" stand side by side.',
            'They are ananas and anas, rows 1 and 2.',
            'Two halvings find the first and the last row.',
          ],
          answer: '2 times, without reading the text',
        },
        {
          title: 'The longest repeat',
          ask: 'What is the longest piece that occurs twice in "ananas"?',
          work: [
            'Compare neighbours only. ananas and anas share "ana".',
            'anas and as share "a". as and nanas share nothing. nanas and nas share "na".',
            'The largest is 3 letters.',
          ],
          answer: '"ana"',
        },
      ],
    },
    { t: 'check', title: 'Check yourself', ids: ['sal-q-sa-abab', 'sal-q-lcp-abab', 'sal-q-kasai-why', 'sal-q-distinct', 'sal-q-sa-rounds', 'sal-q-sa-uses'] },
    {
      t: 'deeper',
      title: 'Proofs, a faster sort, and what the array answers',
      blocks: [
        {
          t: 'md',
          md: `
**Why pairs work.** If rank orders suffixes by their first k letters, then comparing (rank[i], rank[i + k]) compares the first k letters and then the next k: exactly the first 2k letters. A suffix shorter than 2k gets −1 as its second key, so it sorts before longer ones that share its letters, as a prefix should. After ⌈log₂ n⌉ rounds every suffix is ordered completely.

**O(n log n).** Ranks are small integers below n, so each round can sort the pairs with two passes of counting sort (radix sort) instead of a comparison sort. The judged solutions use the cyclic-shift version on s + "$". Linear-time builders (SA-IS, DC3) exist; contests rarely need them.

**Kasai in O(n).** If suffix i shares h > 0 letters with the suffix j just above it, then suffix i + 1 shares at least h − 1 letters with suffix j + 1, which sorts above it. The suffix directly above i + 1 is between them, so it shares at least h − 1 too. h falls by at most 1 per step and is at most n, so it rises at most 2n times in total.
`,
        },
        {
          t: 'md',
          md: `
**What it answers.**

- **Longest repeated substring:** the largest LCP value.
- **Different substrings:** each suffix adds its length minus its LCP: n(n+1)/2 − ΣLCP.
- **The k-th different substring:** walk the rows in order, each adding n − sa[r] − lcp[r] new prefixes, until k is reached.
- **Longest common substring of A and B:** build the array of A + "#" + B; the answer is the largest LCP between neighbours that come from different sides.
- **Search:** binary search a pattern among the sorted suffixes, O(m log n).
- **Smallest rotation:** the first suffix of s + s whose start is below n.

**LCP of any two suffixes** is the minimum of the LCP values between their rows: with a sparse table, O(1) per query after O(n log n).
`,
        },
      ],
    },
  ],
}

export const ahoCorasick: Page = {
  id: 'aho-corasick',
  title: 'Aho–Corasick: many patterns at once',
  summary: 'A trie of all patterns plus failure links: one pass over the text finds every pattern.',
  minutes: 20,
  blocks: [
    {
      t: 'md',
      md: 'A chat filter must catch 10,000 banned words in every message. Running KMP once per word reads each message 10,000 times. Aho–Corasick joins all the words into one machine that reads the message once.',
    },
    {
      t: 'why',
      problem: 'A chat service must check each message against 10,000 banned words, before the message is shown.',
      first: 'Search the message for the first word, then for the second, and so on.',
      hurts: 'Each message is read 10,000 times. A million messages an hour cannot wait for that.',
      idea: 'Read the message **once**, and follow all the words together. At each letter, remember only the longest ending that could still grow into a banned word.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Trie', md: 'A tree of letters. Words with the same beginning share the same path.' },
        { term: 'State', md: 'The node we are at: what we have matched so far.' },
        { term: 'Failure link', md: 'Where to continue when the next letter does not fit: the longest ending that is also a path in the trie.' },
        { term: 'Output', md: 'The words that end at this state.' },
      ],
    },
    { t: 'viz', algo: 'sal-filter', caption: 'Read the message letter by letter. At any time, one ending is all there is to remember.' },
    {
      t: 'think',
      items: [
        { ask: 'What is repeated?', md: 'The message is read once for each word. With 10,000 words that is 10,000 readings.' },
        { ask: 'Can I follow all the words at once?', md: 'Many of them begin in the same way: *car*, *cart*, *care*. Put them in a **trie**, and a common beginning is walked only once.' },
        { ask: 'What happens when no branch fits?', md: 'The simple way starts again from the next letter. But I know the last letters I read. That is KMP\'s situation.' },
        { ask: 'So what do I do then?', md: 'Keep the longest ending that is still a path in the trie, and go on from there. No letter is read again.' },
        { ask: 'What is the method?', md: 'A trie of all the words, and from each node a link to its longest ending that is also in the trie. That is **Aho–Corasick**.' },
      ],
    },
    {
      t: 'viz',
      algo: 'sal-trie',
      caption: 'Words that share a start share a path in the trie. Marked nodes end a word.',
    },
    {
      t: 'md',
      md: `
The trie alone can only match from the start of a word. When the next letter has no edge, where do we continue?

Give every node a **failure link**: the node of its longest proper suffix that is also in the trie. It plays the role of π in KMP. Links are set level by level (breadth first), so a node’s link, which is shallower, is always ready first.
`,
    },
    {
      t: 'viz',
      algo: 'sal-aho-links',
      caption: 'Each node tries its parent’s link with the same letter, falling further until an edge fits or the root is reached.',
      ask: [{ at: 'try', nth: 6, q: 'sal-q-aho-she-link' }],
    },
    {
      t: 'viz',
      algo: 'sal-aho-match',
      caption: 'One pass over the text. In each state, every word on its failure chain ends here too.',
      ask: [{ at: 'match', q: 'sal-q-aho-match-he' }],
    },
    {
      t: 'idea',
      md: '**A trie of all patterns, plus KMP’s idea on every node.**',
      points: ['fail(v) = longest proper suffix of v in the trie', 'Set links in BFS order', 'A state also ends every word on its link chain'],
    },
    {
      t: 'steps',
      title: 'By hand: he, she, his, hers in the text "ushers"',
      items: [
        { title: 'u', md: 'No word starts with u. Stay at the root.' },
        { title: 's, h, e', md: 'Walk down to "she". That is a word. Its ending "he" is a word too, so report both.' },
        { title: 'r', md: '"she" cannot go on with r. Fall back to its ending "he", which can: now we are at "her".' },
        { title: 's', md: 'We reach "hers". Report it.' },
        { title: 'Count', md: 'Three words found, and each letter of the text was read once.' },
      ],
    },
    {
      t: 'code',
      title: 'Aho–Corasick: count each pattern’s occurrences',
      code: {
        cpp: `// Patterns and text use lowercase letters.
vector<long long> countMatches(const vector<string>& pats, const string& text) {
    vector<array<int, 26>> go(1);
    go[0].fill(-1);
    vector<int> endOf;
    for (const string& p : pats) {                    // 1. the trie
        int v = 0;
        for (char ch : p) {
            int c = ch - 'a';
            if (go[v][c] == -1) {
                go[v][c] = go.size();
                go.emplace_back();
                go.back().fill(-1);
            }
            v = go[v][c];
        }
        endOf.push_back(v);
    }
    int n = go.size();
    vector<int> fail(n, 0), order;
    queue<int> q;
    for (int c = 0; c < 26; c++) {
        if (go[0][c] == -1) go[0][c] = 0;
        else q.push(go[0][c]);
    }
    while (!q.empty()) {                              // 2. links, breadth first
        int v = q.front(); q.pop();
        order.push_back(v);
        for (int c = 0; c < 26; c++) {
            int u = go[v][c];
            if (u == -1) go[v][c] = go[fail[v]][c];   // no edge: follow the link's
            else { fail[u] = go[fail[v]][c]; q.push(u); }
        }
    }
    vector<long long> cnt(n, 0);
    int v = 0;
    for (char ch : text) { v = go[v][ch - 'a']; cnt[v]++; }   // 3. one pass
    for (int i = (int)order.size() - 1; i >= 0; i--)           // 4. hand counts down the links
        cnt[fail[order[i]]] += cnt[order[i]];
    vector<long long> ans;
    for (int e : endOf) ans.push_back(cnt[e]);
    return ans;
}`,
        java: `// Patterns and text use lowercase letters.
static long[] countMatches(String[] pats, String text) {
    List<int[]> go = new ArrayList<>();
    go.add(newNode());
    int[] endOf = new int[pats.length];
    for (int k = 0; k < pats.length; k++) {           // 1. the trie
        int v = 0;
        for (char ch : pats[k].toCharArray()) {
            int c = ch - 'a';
            if (go.get(v)[c] == -1) { go.get(v)[c] = go.size(); go.add(newNode()); }
            v = go.get(v)[c];
        }
        endOf[k] = v;
    }
    int n = go.size();
    int[] fail = new int[n], order = new int[n];
    int head = 0, tail = 0;
    for (int c = 0; c < 26; c++) {
        if (go.get(0)[c] == -1) go.get(0)[c] = 0;
        else order[tail++] = go.get(0)[c];
    }
    while (head < tail) {                             // 2. links, breadth first (order is the queue)
        int v = order[head++];
        for (int c = 0; c < 26; c++) {
            int u = go.get(v)[c];
            if (u == -1) go.get(v)[c] = go.get(fail[v])[c];   // no edge: follow the link's
            else { fail[u] = go.get(fail[v])[c]; order[tail++] = u; }
        }
    }
    long[] cnt = new long[n];
    int v = 0;
    for (char ch : text.toCharArray()) { v = go.get(v)[ch - 'a']; cnt[v]++; }  // 3. one pass
    for (int i = tail - 1; i >= 0; i--) cnt[fail[order[i]]] += cnt[order[i]];  // 4. down the links
    long[] ans = new long[pats.length];
    for (int k = 0; k < pats.length; k++) ans[k] = cnt[endOf[k]];
    return ans;
}

static int[] newNode() { int[] a = new int[26]; Arrays.fill(a, -1); return a; }`,
        python: `from collections import deque

def count_matches(pats, text):                        # lowercase letters
    go, end_of = [[-1] * 26], []
    for p in pats:                                    # 1. the trie
        v = 0
        for ch in p:
            c = ord(ch) - 97
            if go[v][c] == -1:
                go[v][c] = len(go)
                go.append([-1] * 26)
            v = go[v][c]
        end_of.append(v)
    n = len(go)
    fail, order, q = [0] * n, [], deque()
    for c in range(26):
        if go[0][c] == -1:
            go[0][c] = 0
        else:
            q.append(go[0][c])
    while q:                                          # 2. links, breadth first
        v = q.popleft()
        order.append(v)
        for c in range(26):
            u = go[v][c]
            if u == -1:
                go[v][c] = go[fail[v]][c]             # no edge: follow the link's
            else:
                fail[u] = go[fail[v]][c]
                q.append(u)
    cnt, v = [0] * n, 0
    for ch in text:                                   # 3. one pass
        v = go[v][ord(ch) - 97]
        cnt[v] += 1
    for v in reversed(order):                         # 4. hand counts down the links
        cnt[fail[v]] += cnt[v]
    return [cnt[e] for e in end_of]`,
        js: `function countMatches(pats, text) {                   // lowercase letters
  const node = () => new Array(26).fill(-1);
  const go = [node()], endOf = [];
  for (const p of pats) {                             // 1. the trie
    let v = 0;
    for (const ch of p) {
      const c = ch.charCodeAt(0) - 97;
      if (go[v][c] === -1) { go[v][c] = go.length; go.push(node()); }
      v = go[v][c];
    }
    endOf.push(v);
  }
  const n = go.length, fail = new Array(n).fill(0), order = [];
  for (let c = 0; c < 26; c++) {
    if (go[0][c] === -1) go[0][c] = 0;
    else order.push(go[0][c]);
  }
  for (let h = 0; h < order.length; h++) {            // 2. links, breadth first (order is the queue)
    const v = order[h];
    for (let c = 0; c < 26; c++) {
      const u = go[v][c];
      if (u === -1) go[v][c] = go[fail[v]][c];        // no edge: follow the link's
      else { fail[u] = go[fail[v]][c]; order.push(u); }
    }
  }
  const cnt = new Array(n).fill(0);
  let v = 0;
  for (const ch of text) { v = go[v][ch.charCodeAt(0) - 97]; cnt[v]++; }  // 3. one pass
  for (let i = order.length - 1; i >= 0; i--) cnt[fail[order[i]]] += cnt[order[i]];  // 4. down the links
  return endOf.map((e) => cnt[e]);
}`,
        c: `/* Patterns and text use lowercase letters; MAXN bounds the total pattern length + 1. */
#define MAXN 200005
int go_[MAXN][26], fail_[MAXN], order_[MAXN], nodes = 1, qlen = 0;
long long cnt[MAXN];

int insert(const char *p) {                           /* 1. the trie; returns the end node */
    int v = 0;
    for (; *p; p++) {
        int c = *p - 'a';
        if (!go_[v][c]) go_[v][c] = nodes++;          /* 0 means "no edge" while building */
        v = go_[v][c];
    }
    return v;
}

void build(void) {                                    /* 2. links, breadth first */
    int head = 0, tail = 0;
    for (int c = 0; c < 26; c++)
        if (go_[0][c]) order_[tail++] = go_[0][c];
    while (head < tail) {
        int v = order_[head++];
        for (int c = 0; c < 26; c++) {
            int u = go_[v][c];
            if (!u) go_[v][c] = go_[fail_[v]][c];     /* no edge: follow the link's */
            else { fail_[u] = go_[fail_[v]][c]; order_[tail++] = u; }
        }
    }
    qlen = tail;                                      /* order_ keeps the BFS order for step 4 */
}

void scan(const char *text) {
    int v = 0;
    for (; *text; text++) { v = go_[v][*text - 'a']; cnt[v]++; }    /* 3. one pass */
    for (int i = qlen - 1; i >= 0; i--) cnt[fail_[order_[i]]] += cnt[order_[i]];  /* 4. down the links */
}
/* Afterwards, cnt[insert's node] is that pattern's count. */`,
      },
    },
    {
      t: 'world',
      items: [
        { place: 'Security scanners', md: 'Intrusion detection tools such as Snort look for thousands of known patterns in network traffic this way.' },
        { place: 'The `fgrep` command', md: 'It was written to search for many fixed words at once, using this algorithm.' },
        { place: 'Word filters', md: 'One pass over a message checks the whole list, and a longer list hardly slows it down.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'A word inside a word',
          ask: 'Words: "cart" and "art". The message is "cart". How is "art" noticed, although we are walking along "cart"?',
          work: [
            'After the letter t we stand at the node "cart", and report it.',
            'Its link leads to the longest ending in the trie: "art".',
            'Follow the links and report each word on the way.',
          ],
          answer: 'both are found at the same letter',
        },
        {
          title: 'Is it worth it?',
          ask: '10,000 words of 8 letters, and a message of 1,000 letters. Compare one reading for each word with a single machine.',
          work: [
            'One by one: 10,000 × 1,000 = 10,000,000 letters.',
            'The machine: 80,000 letters to build it, once.',
            'Then 1,000 steps for each message.',
          ],
          answer: '10 million steps for each message against about a thousand',
        },
      ],
    },
    { t: 'check', title: 'Check yourself', ids: ['sal-q-trie-nodes', 'sal-q-aho-order', 'sal-q-aho-bfs', 'sal-q-aho-count', 'sal-q-aho-fail-hers', 'sal-q-aho-cost'] },
    {
      t: 'deeper',
      title: 'Why it is correct, and reporting every match',
      blocks: [
        {
          t: 'md',
          md: `
**The invariant.** After reading text[0..i], the automaton is in the node for the longest suffix of text[0..i] that is a path in the trie. A transition keeps it: from node v with letter c, the longest suffix of (v + c) in the trie is v + c itself if that edge exists, otherwise the longest one found from fail(v), which is exactly what the filled-in table go[v][c] = go[fail(v)][c] stores.

**Why every match is seen.** Every pattern that ends at position i is a suffix of text[0..i], so it is the current node or on its failure chain. Step 4 adds each node’s visits to all nodes on its chain, so cnt counts every occurrence, in O(nodes) after the pass.

**The cost.** The table has 26 entries per node: O(26·m) to build, O(n) to scan, O(nodes) to total up. With a large alphabet, keep a map per node and follow failure links at search time instead; the total is still linear (amortised as in KMP).
`,
        },
        {
          t: 'md',
          md: `
**Listing each match with its position.** Give every node a **dictionary link**: the nearest node on its failure chain that ends a pattern. In each state, follow dictionary links and report each pattern: O(n + m + z) for z matches. Copying whole output lists into every node can cost far more when patterns nest ("a", "aa", "aaa", …).

**First occurrence of each pattern.** Record the first time each node is visited, then carry the earliest value down the links in reverse BFS order, as in step 4 but with min instead of +.

**Patterns that repeat.** Two equal patterns end at the same node; endOf handles them for free.
`,
        },
      ],
    },
  ],
}

export const cheatsheet: Page = {
  id: 'cheatsheet',
  title: 'Cheatsheet: string algorithms',
  summary: 'Which tool for which question, what each costs, and the traps.',
  minutes: 6,
  blocks: [
    {
      t: 'md',
      md: `
| You need… | Use | Cost |
|---|---|---|
| Every match of one pattern | KMP, or Z of P$T | O(n + m) |
| Borders, smallest period, powers | π, walk π[b − 1] | O(n) |
| Prefix length at each position | Z-function | O(n) |
| Compare any two pieces | Prefix hashes, two moduli | O(1) per query |
| Longest repeat, different windows | Hash plus binary search, or SA + LCP | O(n log n) |
`,
    },
    {
      t: 'md',
      md: `
| You need… | Use | Cost |
|---|---|---|
| Longest palindrome, palindrome queries | Manacher | O(n) |
| Different substrings, k-th substring | Suffix array + LCP | O(n log n) |
| Longest common substring of two strings | SA of A#B, neighbours from both sides | O(n log n) |
| Many patterns in one text | Aho–Corasick | O(m + n + z) |
`,
    },
    {
      t: 'md',
      md: `
| Formula | Meaning |
|---|---|
| fall: j = π[j − 1] | next shorter border |
| period = n − π[n − 1] | smallest repeating unit |
| z[i] = min(z[i − l], r − i) | copy from the Z-box |
| h[r+1] − h[l]·Bʳ⁻ˡ⁺¹ | hash of s[l..r] |
| d[i] = min(d[2c − i], r − i) | Manacher’s mirror |
| n(n+1)/2 − ΣLCP | different substrings |
`,
    },
    {
      t: 'callout',
      kind: 'pitfall',
      title: 'The traps',
      md: 'After a full KMP match, set j = π[m − 1], not 0. Use a separator letter in P#T. One hash modulus near 10⁹ collides on big tests. Expand-around-centre is O(n²) on "aaa…a". Aho–Corasick must report the matches on the failure chain too.',
    },
    {
      t: 'complexity',
      title: 'At a glance',
      rows: [
        { op: 'Prefix function, KMP', time: 'O(n + m)', space: 'O(m)' },
        { op: 'Z-function', time: 'O(n)', space: 'O(n)' },
        { op: 'Prefix hashes', time: 'O(n) build, O(1) query', space: 'O(n)' },
        { op: 'Manacher', time: 'O(n)', space: 'O(n)' },
        { op: 'Suffix array (doubling)', time: 'O(n log n) with counting sort', space: 'O(n)' },
        { op: 'Kasai LCP', time: 'O(n)', space: 'O(n)' },
        { op: 'Aho–Corasick', time: 'O(σ·m + n + z)', space: 'O(σ·m)' },
      ],
    },
  ],
}

export const chapterTest: Page = {
  id: 'chapter-test',
  title: 'Chapter test: string algorithms',
  summary: 'Sixteen questions from the whole chapter: choosing the tool, tracing the arrays, costs and bugs.',
  minutes: 25,
  blocks: [
    {
      t: 'md',
      md: 'Sixteen questions from every lesson. Try each before you open its explanation, and go back to the lesson for any you miss.',
    },
    {
      t: 'check',
      title: 'Chapter test',
      ids: [
        'sal-q-t-pick-one', 'sal-q-t-pick-many', 'sal-q-t-pick-pal', 'sal-q-t-pi',
        'sal-q-t-z', 'sal-q-t-period', 'sal-q-t-manacher-len', 'sal-q-t-cost-match',
        'sal-q-t-linear', 'sal-q-t-aho-order', 'sal-q-t-bug', 'sal-q-t-rotation',
        'sal-q-t-distinct', 'sal-q-t-hash', 'sal-q-t-term', 'sal-q-t-hash-collision',
      ],
    },
  ],
}
