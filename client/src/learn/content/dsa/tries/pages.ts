import type { Page } from '../../../types'

/* Tries — seven lessons: the prefix tree, insert and search, autocomplete, word search, the binary trie, cheatsheet, chapter test. */

/* ═══════════════ 1. The prefix tree ═══════════════ */

export const prefixTree: Page = {
  id: 'prefix-tree',
  title: 'The prefix tree',
  summary: 'A tree where every edge is a letter and every path from the root spells a prefix, so words that start alike share their start.',
  minutes: 8,
  blocks: [
    {
      t: 'md',
      md: `Type "ca" into a search box and suggestions appear before you finish. A hash set cannot do that: it only answers "is this exact word here?". A **trie** stores words by their letters, so it also knows every word that *starts* with what you typed.`,
    },
    {
      t: 'viz',
      algo: 'trie-insert',
      caption: 'Each word is a path from the root. A word reuses every edge that already exists and makes nodes only where it differs.',
      ask: [{ at: 'walk', nth: 3, q: 'trie-q-insert-new' }],
    },
    {
      t: 'idea',
      md: '**One node per prefix.** The node reached by spelling "ca" stands for the prefix "ca", whatever words continue it. A ★ marks the nodes where a whole word ends: "do" ends in the middle of "dog"\'s path.',
      points: ['edges carry letters', '★ = a word ends here', 'shared prefixes stored once'],
    },
    { t: 'check', ids: ['trie-q-nodes', 'trie-q-star', 'trie-q-depth'] },
    {
      t: 'md',
      md: `Give every node one more number: how many words pass through it. Insert adds 1 along its path. Then "how many words start with ca?" is just the number on the "ca" node, found in two steps.`,
    },
    {
      t: 'viz',
      algo: 'trie-count',
      caption: 'The small number on a node is how many inserted words pass through it.',
      ask: [{ at: 'insert', nth: 3, q: 'trie-q-count-car' }],
    },
    { t: 'check', ids: ['trie-q-count-use', 'trie-q-count-root'] },
    {
      t: 'deeper',
      title: 'Where the name comes from, and compressed tries',
      blocks: [
        {
          t: 'md',
          md: `**Name.** Edward Fredkin named it in 1960 from re*trie*val; most people say "try" to tell it apart from "tree".

**Radix tree.** Chains of single-child nodes waste memory. A radix (Patricia) tree merges each chain into one edge labelled with a whole string, so it has at most 2n − 1 nodes for n words. Routers use them for IP prefixes and Linux uses one to index pages in memory.

**Suffix tries.** Insert every suffix of one text and any substring becomes a prefix of some suffix. Compressed, that is a suffix tree, built in linear time by Ukkonen's algorithm.`,
        },
      ],
    },
  ],
}

/* ═══════════════ 2. Insert, search and delete ═══════════════ */

export const insertSearch: Page = {
  id: 'insert-search',
  title: 'Insert, search and delete',
  summary: 'Three walks down from the root. Each costs the length of the word, however many words the trie holds.',
  minutes: 10,
  blocks: [
    {
      t: 'md',
      md: `Searching is the same walk as inserting, except a missing edge means "not here" instead of "make one". Where the walk ends tells you which of three answers is true.`,
    },
    {
      t: 'viz',
      algo: 'trie-search',
      caption: 'Three outcomes: end on ★ (a word), end without ★ (only a prefix), or fall off (absent).',
      ask: [{ at: 'walk', nth: 5, q: 'trie-q-search-ca' }],
    },
    {
      t: 'idea',
      md: '**One walk, three answers.** search(w) needs the walk to finish *and* land on ★. startsWith(p) only needs the walk to finish. Both share one helper that returns the node reached, or nothing.',
      points: ['missing edge → absent', 'no ★ → only a prefix', 'O(L) either way'],
    },
    { t: 'check', ids: ['trie-q-search-cases', 'trie-q-starts-with'] },
    {
      t: 'code',
      title: 'A trie with insert, search and startsWith',
      code: {
        cpp: `struct Trie {
    struct Node { Node* next[26] = {}; bool end = false; };
    Node* root = new Node();

    void insert(const string& w) {
        Node* cur = root;
        for (char ch : w) {
            int c = ch - 'a';
            if (!cur->next[c]) cur->next[c] = new Node();
            cur = cur->next[c];
        }
        cur->end = true;
    }
    Node* walk(const string& s) {          // the node for s, or nullptr
        Node* cur = root;
        for (char ch : s) if (!(cur = cur->next[ch - 'a'])) return nullptr;
        return cur;
    }
    bool search(const string& w) { Node* n = walk(w); return n && n->end; }
    bool startsWith(const string& p) { return walk(p) != nullptr; }
};`,
        java: `class Trie {
    static class Node { Node[] next = new Node[26]; boolean end; }
    Node root = new Node();

    void insert(String w) {
        Node cur = root;
        for (char ch : w.toCharArray()) {
            int c = ch - 'a';
            if (cur.next[c] == null) cur.next[c] = new Node();
            cur = cur.next[c];
        }
        cur.end = true;
    }
    Node walk(String s) {                  // the node for s, or null
        Node cur = root;
        for (char ch : s.toCharArray()) if ((cur = cur.next[ch - 'a']) == null) return null;
        return cur;
    }
    boolean search(String w) { Node n = walk(w); return n != null && n.end; }
    boolean startsWith(String p) { return walk(p) != null; }
}`,
        python: `class Trie:
    def __init__(self):
        self.root = {}                     # a node is a dict: letter -> node; '$' marks an end

    def insert(self, w):
        cur = self.root
        for ch in w:
            cur = cur.setdefault(ch, {})
        cur['$'] = True

    def _walk(self, s):
        cur = self.root
        for ch in s:
            if ch not in cur: return None
            cur = cur[ch]
        return cur

    def search(self, w):
        n = self._walk(w)
        return n is not None and '$' in n

    def starts_with(self, p):
        return self._walk(p) is not None`,
        js: `class Trie {
    constructor() { this.root = { next: new Map(), end: false }; }
    insert(w) {
        let cur = this.root;
        for (const ch of w) {
            if (!cur.next.has(ch)) cur.next.set(ch, { next: new Map(), end: false });
            cur = cur.next.get(ch);
        }
        cur.end = true;
    }
    walk(s) {                              // the node for s, or null
        let cur = this.root;
        for (const ch of s) if (!(cur = cur.next.get(ch))) return null;
        return cur;
    }
    search(w) { const n = this.walk(w); return !!n && n.end; }
    startsWith(p) { return this.walk(p) !== null; }
}`,
        c: `typedef struct Node { struct Node *next[26]; int end; } Node;

Node *newNode(void) { return calloc(1, sizeof(Node)); }

void insert(Node *root, const char *w) {
    Node *cur = root;
    for (; *w; w++) {
        int c = *w - 'a';
        if (!cur->next[c]) cur->next[c] = newNode();
        cur = cur->next[c];
    }
    cur->end = 1;
}
Node *walk(Node *root, const char *s) {    /* the node for s, or NULL */
    Node *cur = root;
    for (; *s && cur; s++) cur = cur->next[*s - 'a'];
    return cur;
}
int search(Node *root, const char *w) { Node *n = walk(root, w); return n && n->end; }
int startsWith(Node *root, const char *p) { return walk(root, p) != NULL; }`,
      },
    },
    {
      t: 'md',
      md: `Deleting a word removes its ★. Nodes it alone used become garbage, so climb back up and cut each node that now has no children and no ★. Stop at the first node something still needs.`,
    },
    {
      t: 'viz',
      algo: 'trie-delete',
      caption: 'Unmark, then prune upwards until a node is a word end or has another child.',
      ask: [{ at: 'unmark', nth: 1, q: 'trie-q-delete-cut' }],
    },
    { t: 'check', ids: ['trie-q-delete-stop', 'trie-q-array-map', 'trie-q-fill-insert'] },
    {
      t: 'deeper',
      title: 'Memory, and the cost compared with a hash set',
      blocks: [
        {
          t: 'md',
          md: `**Memory.** With 26 pointers per node, a trie of total length $S$ uses up to $26S$ pointers: 8 bytes each is 208 bytes per letter. A map per node uses memory only for edges that exist, at the price of slower steps. Double-array tries keep both: two flat integer arrays, used by dictionary libraries.

**Against a hash set.** Both look up a word of length $L$ in $O(L)$: the hash has to read every letter too. The trie wins on prefix questions, sorted order and memory when prefixes repeat; the hash set wins on simplicity and cache behaviour for exact lookups.`,
        },
      ],
    },
  ],
}

/* ═══════════════ 3. Autocomplete ═══════════════ */

export const autocomplete: Page = {
  id: 'autocomplete',
  title: 'Autocomplete and prefix problems',
  summary: 'Walk to the prefix, then explore only the subtree below it: suggestions, common prefixes and shortest roots all follow.',
  minutes: 10,
  blocks: [
    {
      t: 'md',
      md: `Every word that starts with "ca" lives below the "ca" node, and nowhere else. So autocomplete is a walk down to the prefix, then a walk around the small subtree under it.`,
    },
    {
      t: 'viz',
      algo: 'trie-autocomplete',
      caption: 'Children are visited in alphabetical order, so suggestions come out sorted and the search stops after k.',
      ask: [{ at: 'dfs', nth: 1, q: 'trie-q-auto-first' }],
    },
    {
      t: 'idea',
      md: '**Pre-order is sorted order.** A depth-first walk that visits a node before its children, and children from a to z, lists the words in dictionary order. A shorter word comes before its extensions because its ★ is met first.',
      points: ['walk to the prefix: O(p)', 'explore only its subtree', 'stop after k words'],
    },
    { t: 'check', ids: ['trie-q-auto-order', 'trie-q-auto-cost'] },
    {
      t: 'viz',
      algo: 'trie-lcp',
      caption: 'The longest common prefix is the single-child chain from the root, ending at the first branch or ★.',
      ask: [{ at: 'walk', nth: 1, q: 'trie-q-lcp' }],
    },
    { t: 'check', ids: ['trie-q-lcp-empty'] },
    {
      t: 'md',
      md: `Flip the roles: store short **roots** and walk each long word through them. The first ★ on the way is the word's shortest root.`,
    },
    {
      t: 'viz',
      algo: 'trie-replace',
      caption: 'Each word walks the trie of roots and stops at the first ★, or keeps itself if it falls off.',
      ask: [{ at: 'walk', nth: 1, q: 'trie-q-replace-cattle' }],
    },
    { t: 'check', ids: ['trie-q-replace-shortest'] },
    {
      t: 'deeper',
      title: 'Ranking suggestions in real search boxes',
      blocks: [
        {
          t: 'md',
          md: `Real search boxes rank by popularity, not by spelling. Store at each node the top k words of its subtree, kept when inserting: a query is then $O(p)$ with no subtree walk at all, at the cost of k words of memory per node.

For huge dictionaries, a finite-state transducer (Lucene's FST) shares suffixes as well as prefixes, shrinking millions of words to a few megabytes.`,
        },
      ],
    },
  ],
}

/* ═══════════════ 4. Word search with a trie ═══════════════ */

export const wordSearch: Page = {
  id: 'word-search',
  title: 'Word search with a trie',
  summary: 'Wildcards, splitting text into words and finding words in a letter grid: a trie prunes every path that cannot become a word.',
  minutes: 12,
  blocks: [
    {
      t: 'md',
      md: `A trie's best trick is saying **no early**. The moment a path has no edge, no word can continue it, so a search can give up after one letter instead of after a whole word.`,
    },
    {
      t: 'viz',
      algo: 'trie-wildcard',
      caption: 'At a dot every child is tried; at a letter only one edge. Dead branches are dropped at once.',
      ask: [{ at: 'dead', nth: 1, q: 'trie-q-wild-match' }],
    },
    { t: 'check', ids: ['trie-q-wild-cost'] },
    {
      t: 'viz',
      algo: 'trie-wordbreak',
      caption: 'From every reachable start, one walk down the trie finds all the words that begin there.',
      ask: [{ at: 'start', nth: 3, q: 'trie-q-break-next' }],
    },
    {
      t: 'idea',
      md: '**One walk, many words.** Checking each dictionary word at position i costs a comparison per word. Walking the trie along the text visits every word starting at i in one pass, and stops as soon as no word fits.',
      points: ['ok[i + L] ← true at each ★', 'O(n · longest word)', 'falls off early on junk'],
    },
    { t: 'check', ids: ['trie-q-break-cats'] },
    {
      t: 'md',
      md: `In a letter grid, searching each word separately repeats the same walks. Put all the words in one trie and walk the grid once: step to a neighbour only if the trie has that letter next.`,
    },
    {
      t: 'viz',
      algo: 'trie-grid',
      caption: 'The path in the grid and the path in the trie move together. A path the trie cannot follow is never extended.',
      ask: [{ at: 'extend', nth: 3, q: 'trie-q-grid-next' }],
    },
    { t: 'check', ids: ['trie-q-grid-why', 'trie-q-grid-unmark'] },
    {
      t: 'deeper',
      title: 'Faster grids, and many patterns in one text',
      blocks: [
        {
          t: 'md',
          md: `**Pruning more.** In Word Search II, also delete a trie leaf once its word is found: later paths stop even earlier. Counting letters first (skip a word that needs three z's when the grid has one) removes more.

**Aho–Corasick.** To find many patterns in one long text, add to every trie node a *failure link*: the longest proper suffix of its prefix that is also in the trie. The text is then read once, in $O(n + \\text{matches})$, never backing up. It powers \`grep -F\` and virus scanners.`,
        },
      ],
    },
  ],
}

/* ═══════════════ 5. Binary trie for maximum XOR ═══════════════ */

export const xorTrie: Page = {
  id: 'xor-trie',
  title: 'Binary trie for maximum XOR',
  summary: 'Store numbers as bit strings, highest bit first. A greedy walk that prefers the opposite bit finds the best XOR partner in O(bits).',
  minutes: 10,
  blocks: [
    {
      t: 'md',
      md: `Which two numbers XOR to the largest value? Trying all pairs costs O(n²). Treat each number as a word over the alphabet {0, 1}, highest bit first, and a trie answers each query in a handful of steps.`,
    },
    {
      t: 'viz',
      algo: 'xor-trie-build',
      caption: 'Every number is a root-to-leaf path of exactly 5 edges. Numbers that share high bits share a path.',
      ask: [{ at: 'insert', nth: 4, q: 'trie-q-xor-new' }],
    },
    { t: 'check', ids: ['trie-q-xor-bits'] },
    {
      t: 'viz',
      algo: 'xor-trie-max',
      caption: 'At each level, take the bit opposite to x if that branch exists. Every such choice sets one bit of the XOR.',
      ask: [{ at: 'take', nth: 2, q: 'trie-q-xor-partner' }],
    },
    {
      t: 'idea',
      md: '**Why greedy is safe.** Bit b is worth $2^b$, more than all lower bits together ($2^b - 1$). So a 1 in the highest possible bit beats anything the lower bits could add, and each level can be decided alone.',
      points: ['insert all, then query each', 'O(n · B) for B bits', 'prefix XORs → best subarray'],
    },
    { t: 'check', ids: ['trie-q-xor-greedy', 'trie-q-xor-calc', 'trie-q-xor-subarray'] },
    {
      t: 'code',
      title: 'Maximum XOR of two numbers',
      code: {
        cpp: `int maxXor(const vector<int>& a) {
    const int B = 31;
    vector<array<int, 2>> t(1, {0, 0});     // node 0 is the root; 0 means "no child"
    auto insert = [&](int x) {
        int cur = 0;
        for (int b = B - 1; b >= 0; b--) {
            int bit = x >> b & 1;
            if (!t[cur][bit]) { t[cur][bit] = t.size(); t.push_back({0, 0}); }
            cur = t[cur][bit];
        }
    };
    auto best = [&](int x) {
        int cur = 0, r = 0;
        for (int b = B - 1; b >= 0; b--) {
            int want = !(x >> b & 1);
            if (t[cur][want]) { cur = t[cur][want]; r |= 1 << b; }
            else cur = t[cur][!want];
        }
        return r;
    };
    for (int x : a) insert(x);
    int ans = 0;
    for (int x : a) ans = max(ans, best(x));
    return ans;
}`,
        java: `static int maxXor(int[] a) {
    final int B = 31;
    int[][] t = new int[a.length * B + 1][2];   // node 0 is the root; 0 means "no child"
    int size = 1, ans = 0;
    for (int x : a) {
        int cur = 0;
        for (int b = B - 1; b >= 0; b--) {
            int bit = x >> b & 1;
            if (t[cur][bit] == 0) t[cur][bit] = size++;
            cur = t[cur][bit];
        }
    }
    for (int x : a) {
        int cur = 0, r = 0;
        for (int b = B - 1; b >= 0; b--) {
            int want = 1 - (x >> b & 1);
            if (t[cur][want] != 0) { cur = t[cur][want]; r |= 1 << b; }
            else cur = t[cur][1 - want];
        }
        ans = Math.max(ans, r);
    }
    return ans;
}`,
        python: `def max_xor(a, B=31):
    root = [None, None]
    for x in a:
        cur = root
        for b in range(B - 1, -1, -1):
            bit = x >> b & 1
            if cur[bit] is None:
                cur[bit] = [None, None]
            cur = cur[bit]
    ans = 0
    for x in a:
        cur, r = root, 0
        for b in range(B - 1, -1, -1):
            want = 1 - (x >> b & 1)
            if cur[want] is not None:
                cur, r = cur[want], r | 1 << b
            else:
                cur = cur[1 - want]
        ans = max(ans, r)
    return ans`,
        js: `function maxXor(a, B = 31) {
    const root = [null, null];
    for (const x of a) {
        let cur = root;
        for (let b = B - 1; b >= 0; b--) {
            const bit = (x >> b) & 1;
            if (!cur[bit]) cur[bit] = [null, null];
            cur = cur[bit];
        }
    }
    let ans = 0;
    for (const x of a) {
        let cur = root, r = 0;
        for (let b = B - 1; b >= 0; b--) {
            const want = 1 - ((x >> b) & 1);
            if (cur[want]) { cur = cur[want]; r |= 1 << b; }
            else cur = cur[1 - want];
        }
        ans = Math.max(ans, r);
    }
    return ans;
}`,
        c: `#define B 31
int t[200000 * B + 1][2], size;               /* node 0 is the root; 0 means "no child" */

int maxXor(const int *a, int n) {
    size = 1;
    for (int i = 0; i < n; i++) {
        int cur = 0;
        for (int b = B - 1; b >= 0; b--) {
            int bit = a[i] >> b & 1;
            if (!t[cur][bit]) t[cur][bit] = size++;
            cur = t[cur][bit];
        }
    }
    int ans = 0;
    for (int i = 0; i < n; i++) {
        int cur = 0, r = 0;
        for (int b = B - 1; b >= 0; b--) {
            int want = !(a[i] >> b & 1);
            if (t[cur][want]) { cur = t[cur][want]; r |= 1 << b; }
            else cur = t[cur][!want];
        }
        if (r > ans) ans = r;
    }
    return ans;
}`,
      },
    },
    {
      t: 'deeper',
      title: 'Counting with a binary trie, and persistent tries',
      blocks: [
        {
          t: 'md',
          md: `**Counting pairs.** Keep at each node how many numbers pass through it. To count y with $x \\oplus y < K$, walk the bits of K: where K has a 1, every number in the branch that makes that XOR bit 0 is smaller, so add its count and continue on the other branch.

**Queries on ranges.** "Best partner for x among a[l … r]" needs a *persistent* trie: each insert copies only the B nodes on its path, so version r shares everything else with version r − 1. Counts in version r minus version l − 1 say which branches hold numbers from the range.`,
        },
      ],
    },
  ],
}

/* ═══════════════ 6. Cheatsheet ═══════════════ */

export const cheatsheet: Page = {
  id: 'cheatsheet',
  title: 'Tries cheatsheet',
  summary: 'Every trie operation and its cost, the node layouts, and the signals that say "use a trie".',
  minutes: 6,
  blocks: [
    {
      t: 'md',
      md: `**Operations** (L = word length, p = prefix length, Σ = alphabet)

| Operation | How | Cost |
|---|---|---|
| insert | walk, make missing nodes, set ★ | O(L) |
| search | walk, check ★ | O(L) |
| starts with | walk only | O(p) |
| count with prefix | pass count on the prefix node | O(p) |
| delete | unmark, prune upwards | O(L) |
| list with prefix | walk, then DFS a to z | O(p + output) |`,
    },
    {
      t: 'md',
      md: `| Node layout | Step | Memory |
|---|---|---|
| array of Σ children | O(1), fastest | Σ pointers per node |
| hash map of children | O(1) average | only real edges |
| sorted list of children | O(log Σ) | smallest |
| flat arrays \`next[node][c]\` | O(1), no allocations | preallocate n·L·Σ |`,
    },
    {
      t: 'md',
      md: `| Pattern | Trie | Cost |
|---|---|---|
| autocomplete, top k by prefix | DFS under the prefix node | O(p + k·L) |
| shortest root, dictionary match | first ★ on the walk | O(L) per word |
| word break | walk from each reachable i | O(n · L) |
| words in a grid | DFS grid and trie together | prunes early |
| maximum XOR | binary trie, prefer opposite bit | O(n · B) |`,
    },
    {
      t: 'idea',
      md: '**Traps:** forgetting the ★ (a prefix is not a word); `next[ch - \'a\']` on capitals or digits; reporting a grid word twice; using too few bits in a binary trie (negative numbers need an offset).',
      points: ['"prefix", "starts with" → trie', '"many words, one text or grid" → one trie of all words', '"maximum XOR" → binary trie'],
    },
    { t: 'check', ids: ['trie-q-cheat-pick', 'trie-q-cheat-cost', 'trie-q-cheat-vs'] },
  ],
}

/* ═══════════════ 7. Chapter test ═══════════════ */

export const chapterTest: Page = {
  id: 'chapter-test',
  title: 'Chapter test: tries',
  summary: 'Twenty mixed questions from the whole chapter. Aim for 16 or more before moving on to range queries.',
  minutes: 20,
  blocks: [
    {
      t: 'md',
      md: 'Twenty questions from every lesson, mixed. Work them on paper first; each explanation says which lesson to revisit.',
    },
    {
      t: 'check',
      title: 'Chapter test',
      ids: [
        'trie-t-nodes', 'trie-t-star', 'trie-t-search', 'trie-t-count', 'trie-t-delete',
        'trie-t-cost', 'trie-t-memory', 'trie-t-order', 'trie-t-lcp', 'trie-t-roots',
        'trie-t-wild', 'trie-t-break', 'trie-t-grid', 'trie-t-grid-why', 'trie-t-xor-bits',
        'trie-t-xor-max', 'trie-t-xor-greedy', 'trie-t-subarray', 'trie-t-vs-hash', 'trie-t-pattern',
      ],
    },
  ],
}
