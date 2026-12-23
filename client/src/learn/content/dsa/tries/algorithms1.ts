import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { randomWords, traced, TrieView, TXT, wordsOf } from './shared'

/* Tries — animations, part 1: insert, search, prefix counts, delete, longest common prefix. */

/* ───────────── 1. Insert ───────────── */

export const trieInsert: Algorithm = {
  id: 'trie-insert',
  title: 'Insert words into a trie',
  blurb: 'Each word is a path from the root, one letter per edge. Words that share a beginning share the start of their path, so a prefix is stored once however many words use it. A ★ marks the node where a word ends.',
  legend: { active: 'following an edge', new: 'new node', found: 'word ends here' },
  inputs: [TXT('words', 'Words, inserted in this order', 'car cat cart dog do')],
  random: () => ({ words: randomWords() }),
  code: {
    pseudo: `
function insert(word)
  node ← root
  for ch in word
    if node has a child for ch: node ← that child     // @walk
    else: make a new child for ch; node ← it          // @make
  mark node as the end of a word                      // @end
// shared prefixes are stored once                    // @done`,
    cpp: `
struct Node { Node* next[26] = {}; bool end = false; };
void insert(Node* root, const string& w) {
    Node* node = root;
    for (char ch : w) {
        int c = ch - 'a';
        if (node->next[c]) node = node->next[c];             // @walk
        else node = node->next[c] = new Node();              // @make
    }
    node->end = true;                                        // @end
}   // shared prefixes are stored once                      // @done`,
    java: `
class Node { Node[] next = new Node[26]; boolean end; }
void insert(Node root, String w) {
    Node node = root;
    for (char ch : w.toCharArray()) {
        int c = ch - 'a';
        if (node.next[c] != null) node = node.next[c];       // @walk
        else node = node.next[c] = new Node();               // @make
    }
    node.end = true;                                         // @end
}   // shared prefixes are stored once                      // @done`,
    python: `
class Node:
    def __init__(self):
        self.next = {}
        self.end = False

def insert(root, w):
    node = root
    for ch in w:
        if ch in node.next: node = node.next[ch]             # @walk
        else: node.next[ch] = node = Node()                  # @make
    node.end = True                                          # @end
# shared prefixes are stored once                           # @done`,
    js: `
class Node { constructor() { this.next = new Map(); this.end = false; } }
function insert(root, w) {
    let node = root;
    for (const ch of w) {
        if (node.next.has(ch)) node = node.next.get(ch);     // @walk
        else { const c = new Node(); node.next.set(ch, c); node = c; }   // @make
    }
    node.end = true;                                         // @end
}   // shared prefixes are stored once                      // @done`,
    c: `
typedef struct Node { struct Node *next[26]; int end; } Node;
void insert(Node *root, const char *w) {
    Node *node = root;
    for (; *w; w++) {
        int c = *w - 'a';
        if (node->next[c]) node = node->next[c];             // @walk
        else node = node->next[c] = calloc(1, sizeof(Node)); // @make
    }
    node->end = 1;                                           // @end
}   /* shared prefixes are stored once */                   // @done`,
  },
  run: ({ words }) =>
    traced((t) => {
      const ws = wordsOf(words, { max: 7 })
      const X = new TrieView(t)
      let letters = 0
      for (const w of ws) {
        letters += w.length
        let cur = X.root
        for (let i = 0; i < w.length; i++) {
          const ch = w[i]
          const nxt = X.child(cur, ch)
          X.clear()
          if (nxt) {
            cur = nxt
            X.lightPath(cur).T.role(cur, 'active')
            t.step('walk', `"${w}": the edge ${ch} already exists (the prefix "${w.slice(0, i + 1)}" is shared). Follow it.`, { word: w, i })
          } else {
            cur = X.make(cur, ch)
            X.lightPath(cur).T.role(cur, 'new')
            t.step('make', `"${w}": no edge ${ch} below "${w.slice(0, i)}" yet. Make a new node.`, { word: w, i })
          }
        }
        X.setEnd(cur, 1)
        X.clear().lightPath(cur, 'found').T.role(cur, 'found')
        const inside = X.letters(cur).length > 0
        t.step('end', inside
          ? `"${w}" ends here, in the middle of a longer word's path. The ★ is what says "${w}" is a word, not just a prefix.`
          : `"${w}" ends here: mark the node with ★.`, { word: w })
      }
      X.clear()
      t.step('done', `${ws.length} words with ${letters} letters in total need only ${X.nodeCount() - 1} nodes below the root, because shared prefixes are stored once.`, { nodes: X.nodeCount() - 1 })
    }),
}

/* ───────────── 2. Search: word or prefix ───────────── */

export const trieSearch: Algorithm = {
  id: 'trie-search',
  title: 'Search for a word, or only a prefix',
  blurb: 'Searching walks the same path insert would. If an edge is missing, the string is not there at all. If the walk finishes, the string is a prefix of some word, and it is a whole word only when its last node carries ★.',
  legend: { active: 'walking', found: 'whole word', removed: 'missing edge' },
  inputs: [TXT('words', 'Words in the trie', 'car cat cart dog do'), TXT('queries', 'Search for', 'cat ca cow dog')],
  random: () => {
    const ws = randomWords().split(' ')
    const q = [ws[0], ws[1].slice(0, Math.max(1, ws[1].length - 1)), 'cow', ws[2] ?? 'do']
    return { words: ws.join(' '), queries: q.join(' ') }
  },
  code: {
    pseudo: `
function find(s)          // returns the node for s, or none
  node ← root
  for ch in s
    if node has no child for ch: return none          // @miss
    node ← that child                                 // @walk
  return node
search(s)     = find(s) exists and is marked end      // @word
startsWith(s) = find(s) exists                        // @prefix`,
    cpp: `
Node* find(Node* root, const string& s) {
    Node* node = root;
    for (char ch : s) {
        if (!node->next[ch - 'a']) return nullptr;           // @miss
        node = node->next[ch - 'a'];                         // @walk
    }
    return node;
}
bool search(Node* r, const string& s) { Node* x = find(r, s); return x && x->end; }   // @word
bool startsWith(Node* r, const string& s) { return find(r, s) != nullptr; }          // @prefix`,
    java: `
Node find(Node root, String s) {
    Node node = root;
    for (char ch : s.toCharArray()) {
        if (node.next[ch - 'a'] == null) return null;        // @miss
        node = node.next[ch - 'a'];                          // @walk
    }
    return node;
}
boolean search(Node r, String s) { Node x = find(r, s); return x != null && x.end; }   // @word
boolean startsWith(Node r, String s) { return find(r, s) != null; }                    // @prefix`,
    python: `
def find(root, s):
    node = root
    for ch in s:
        if ch not in node.next: return None                  # @miss
        node = node.next[ch]                                 # @walk
    return node

def search(r, s): x = find(r, s); return x is not None and x.end   # @word
def starts_with(r, s): return find(r, s) is not None               # @prefix`,
    js: `
function find(root, s) {
    let node = root;
    for (const ch of s) {
        if (!node.next.has(ch)) return null;                 // @miss
        node = node.next.get(ch);                            // @walk
    }
    return node;
}
const search = (r, s) => { const x = find(r, s); return !!x && x.end; };   // @word
const startsWith = (r, s) => find(r, s) !== null;                         // @prefix`,
    c: `
Node *find(Node *root, const char *s) {
    Node *node = root;
    for (; *s; s++) {
        if (!node->next[*s - 'a']) return NULL;              // @miss
        node = node->next[*s - 'a'];                         // @walk
    }
    return node;
}
int search(Node *r, const char *s) { Node *x = find(r, s); return x && x->end; }   // @word
int startsWith(Node *r, const char *s) { return find(r, s) != NULL; }              // @prefix`,
  },
  run: ({ words, queries }) =>
    traced((t) => {
      const ws = wordsOf(words, { max: 7 })
      const qs = wordsOf(queries, { max: 5, what: 'searches' })
      const X = new TrieView(t)
      for (const w of ws) X.insertQuiet(w)
      for (const q of qs) {
        let cur = X.root
        let missed = false
        for (let i = 0; i < q.length; i++) {
          const nxt = X.child(cur, q[i])
          X.clear()
          if (!nxt) {
            X.lightPath(cur).T.role(cur, 'removed')
            t.step('miss', `"${q}": after "${q.slice(0, i)}" there is no edge ${q[i]}. No word starts with "${q.slice(0, i + 1)}", so "${q}" is not in the trie.`, { query: q })
            missed = true
            break
          }
          cur = nxt
          X.lightPath(cur).T.role(cur, 'active')
          t.step('walk', `"${q}": follow ${q[i]}.`, { query: q, i })
        }
        if (missed) continue
        X.clear()
        if (X.isEnd(cur)) {
          X.lightPath(cur, 'found').T.role(cur, 'found')
          t.step('word', `"${q}": the walk ends on a ★ node, so "${q}" is a whole word (and also a prefix).`, { query: q })
        } else {
          X.lightPath(cur).T.role(cur, 'active')
          t.step('prefix', `"${q}": the walk finishes but the node has no ★. "${q}" is only a prefix of longer words, not a word itself.`, { query: q })
        }
      }
    }),
}

/* ───────────── 3. Prefix counts ───────────── */

export const trieCount: Algorithm = {
  id: 'trie-count',
  title: 'How many words start with a prefix?',
  blurb: 'Store a counter in every node: how many inserted words pass through it. Inserting adds 1 along the path. Then "how many words start with p" is just the counter of p\'s node, read in O(|p|).',
  legend: { active: 'on the path', found: 'the answer' },
  inputs: [TXT('words', 'Words', 'car cat cart care dog'), TXT('prefix', 'Count words starting with', 'ca', 8)],
  random: () => {
    const ws = randomWords(5).split(' ')
    return { words: ws.join(' '), prefix: ws[rint(0, ws.length - 1)].slice(0, 2) }
  },
  code: {
    pseudo: `
// every node keeps pass = words that go through it
function insert(word)
  node ← root
  for ch in word: node ← child for ch (make it if needed); node.pass += 1   // @insert
function countPrefix(p)
  node ← root
  for ch in p
    if no child for ch: return 0
    node ← child for ch                                                     // @walk
  return node.pass                                                          // @answer`,
    cpp: `
struct Node { Node* next[26] = {}; int pass = 0; };
void insert(Node* root, const string& w) {
    Node* node = root;
    for (char ch : w) {
        Node*& nx = node->next[ch - 'a'];
        if (!nx) nx = new Node();
        node = nx; node->pass++;                             // @insert
    }
}
int countPrefix(Node* root, const string& p) {
    Node* node = root;
    for (char ch : p) {
        if (!node->next[ch - 'a']) return 0;
        node = node->next[ch - 'a'];                         // @walk
    }
    return node->pass;                                       // @answer
}`,
    java: `
class Node { Node[] next = new Node[26]; int pass; }
void insert(Node root, String w) {
    Node node = root;
    for (char ch : w.toCharArray()) {
        if (node.next[ch - 'a'] == null) node.next[ch - 'a'] = new Node();
        node = node.next[ch - 'a']; node.pass++;             // @insert
    }
}
int countPrefix(Node root, String p) {
    Node node = root;
    for (char ch : p.toCharArray()) {
        if (node.next[ch - 'a'] == null) return 0;
        node = node.next[ch - 'a'];                          // @walk
    }
    return node.pass;                                        // @answer
}`,
    python: `
def insert(root, w):
    node = root
    for ch in w:
        node = node.next.setdefault(ch, Node())
        node.passes += 1                                     # @insert

def count_prefix(root, p):
    node = root
    for ch in p:
        if ch not in node.next: return 0
        node = node.next[ch]                                 # @walk
    return node.passes                                       # @answer`,
    js: `
function insert(root, w) {
    let node = root;
    for (const ch of w) {
        if (!node.next.has(ch)) node.next.set(ch, new Node());
        node = node.next.get(ch); node.pass++;               // @insert
    }
}
function countPrefix(root, p) {
    let node = root;
    for (const ch of p) {
        if (!node.next.has(ch)) return 0;
        node = node.next.get(ch);                            // @walk
    }
    return node.pass;                                        // @answer
}`,
    c: `
typedef struct Node { struct Node *next[26]; int pass; } Node;
void insert(Node *root, const char *w) {
    Node *node = root;
    for (; *w; w++) {
        Node **nx = &node->next[*w - 'a'];
        if (!*nx) *nx = calloc(1, sizeof(Node));
        node = *nx; node->pass++;                            // @insert
    }
}
int countPrefix(Node *root, const char *p) {
    Node *node = root;
    for (; *p; p++) {
        if (!node->next[*p - 'a']) return 0;
        node = node->next[*p - 'a'];                         // @walk
    }
    return node->pass;                                       // @answer
}`,
  },
  run: ({ words, prefix }) =>
    traced((t) => {
      const ws = wordsOf(words, { max: 6 })
      const [p] = wordsOf(prefix, { max: 1, what: 'prefix' })
      const X = new TrieView(t, { showPass: true })
      for (const w of ws) {
        const endNode = X.insertQuiet(w)
        X.clear().lightPath(endNode).T.role(endNode, 'active')
        t.step('insert', `Insert "${w}": every node on its path counts one more word passing through.`, { word: w })
      }
      let cur = X.root
      for (let i = 0; i < p.length; i++) {
        const nxt = X.child(cur, p[i])
        X.clear()
        if (!nxt) {
          X.lightPath(cur).T.role(cur, 'active')
          t.step('answer', `No edge ${p[i]} after "${p.slice(0, i)}": no word starts with "${p}". The count is 0.`, { count: 0 })
          return
        }
        cur = nxt
        X.lightPath(cur).T.role(cur, 'active')
        t.step('walk', `Prefix "${p}": follow ${p[i]}.`, { i })
      }
      const c = X.pass.get(cur) ?? 0
      X.clear().lightPath(cur, 'found').T.role(cur, 'found')
      t.step('answer', `The node for "${p}" counts ${c}: ${c} word${c === 1 ? '' : 's'} start${c === 1 ? 's' : ''} with "${p}" (${ws.filter((w) => w.startsWith(p)).join(', ')}). No word was looked at, only ${p.length} node${p.length === 1 ? '' : 's'}.`, { count: c })
    }),
}

/* ───────────── 4. Delete ───────────── */

export const trieDelete: Algorithm = {
  id: 'trie-delete',
  title: 'Delete a word',
  blurb: 'Find the word, remove its ★, then climb back up removing nodes that no longer lead anywhere: no ★ and no children. Stop at the first node another word still needs.',
  legend: { active: 'walking', removed: 'removed', found: 'still needed' },
  inputs: [TXT('words', 'Words', 'car cat cartoon do'), TXT('target', 'Delete', 'cartoon', 10)],
  random: () => {
    const ws = randomWords(5).split(' ')
    return { words: ws.join(' '), target: ws[rint(0, ws.length - 1)] }
  },
  code: {
    pseudo: `
function remove(word)
  walk down to word's node, remembering the path     // @find
  unmark the end of word                              // @unmark
  for node on the path, from the bottom up
    if node has no children and is not an end
      cut it from its parent                          // @prune
    else stop: another word uses it                   // @keep`,
    cpp: `
bool remove(Node* node, const string& w, int i) {      // true: cut this node
    if (i == (int)w.size()) node->end = false;         // @unmark
    else {
        Node*& nx = node->next[w[i] - 'a'];            // @find
        if (nx && remove(nx, w, i + 1)) { delete nx; nx = nullptr; }   // @prune
    }
    for (Node* c : node->next) if (c) return false;    // @keep
    return !node->end;
}`,
    java: `
boolean remove(Node node, String w, int i) {           // true: cut this node
    if (i == w.length()) node.end = false;             // @unmark
    else {
        int c = w.charAt(i) - 'a';                     // @find
        if (node.next[c] != null && remove(node.next[c], w, i + 1)) node.next[c] = null;   // @prune
    }
    for (Node c : node.next) if (c != null) return false;   // @keep
    return !node.end;
}`,
    python: `
def remove(node, w, i=0):                              # True: cut this node
    if i == len(w):
        node.end = False                               # @unmark
    else:
        ch = w[i]                                      # @find
        if ch in node.next and remove(node.next[ch], w, i + 1):
            del node.next[ch]                          # @prune
    if node.next: return False                         # @keep
    return not node.end`,
    js: `
function remove(node, w, i = 0) {                      // true: cut this node
    if (i === w.length) node.end = false;              // @unmark
    else {
        const ch = w[i];                               // @find
        if (node.next.has(ch) && remove(node.next.get(ch), w, i + 1)) node.next.delete(ch);   // @prune
    }
    if (node.next.size) return false;                  // @keep
    return !node.end;
}`,
    c: `
int removeWord(Node *node, const char *w) {             /* 1: cut this node */
    if (!*w) node->end = 0;                            // @unmark
    else {
        Node **nx = &node->next[*w - 'a'];             // @find
        if (*nx && removeWord(*nx, w + 1)) { free(*nx); *nx = NULL; }   // @prune
    }
    for (int c = 0; c < 26; c++) if (node->next[c]) return 0;   // @keep
    return !node->end;
}`,
  },
  run: ({ words, target }) =>
    traced((t) => {
      const ws = wordsOf(words, { max: 7, maxLen: 10 })
      const [w] = wordsOf(target, { max: 1, maxLen: 10, what: 'word to delete' })
      const X = new TrieView(t)
      for (const x of ws) X.insertQuiet(x)
      const path = [X.root]
      for (const ch of w) {
        const nxt = X.child(path[path.length - 1], ch)
        if (!nxt) {
          X.clear().lightPath(path[path.length - 1]).T.role(path[path.length - 1], 'removed')
          t.step('find', `"${w}" is not in the trie (no edge ${ch} after "${w.slice(0, path.length - 1)}"). Nothing to delete.`)
          return
        }
        path.push(nxt)
      }
      const last = path[path.length - 1]
      X.clear().lightPath(last).T.role(last, 'active')
      if (!X.isEnd(last)) {
        t.step('find', `"${w}" is only a prefix here, not a stored word (no ★). Nothing to delete.`)
        return
      }
      t.step('find', `Walk down to "${w}": its last node carries ★.`)
      X.setEnd(last, 0)
      X.clear().lightPath(last).T.role(last, 'active')
      t.step('unmark', `Remove the ★: "${w}" is no longer a word. Now climb back up and remove nodes nothing needs.`)
      for (let i = path.length - 1; i >= 1; i--) {
        const node = path[i]
        const kids = X.letters(node).length
        if (kids === 0 && !X.isEnd(node)) {
          const ch = X.letter.get(node)!
          X.clear().T.role(node, 'removed')
          t.step('prune', `The node for "${w.slice(0, i)}" has no children and no ★: cut it.`, { node: w.slice(0, i) })
          X.drop(path[i - 1], ch)
        } else {
          X.clear().T.role(node, 'found')
          const why = X.isEnd(node) ? `it carries ★ ("${w.slice(0, i)}" is still a word)` : `it still has ${kids} child${kids === 1 ? '' : 'ren'}`
          t.step('keep', `The node for "${w.slice(0, i)}" stays: ${why}. Everything above it is needed too, so stop.`, { node: w.slice(0, i) })
          return
        }
      }
      X.clear()
      t.step('keep', `Every node of "${w}" was removed: no other word shared any of its prefix.`)
    }),
}

/* ───────────── 5. Longest common prefix ───────────── */

export const trieLcp: Algorithm = {
  id: 'trie-lcp',
  title: 'Longest common prefix of all words',
  blurb: 'Put all words in a trie. The common prefix is the path from the root that never branches: keep walking while the node has exactly one child and no word ends there.',
  legend: { active: 'walking', found: 'common prefix', removed: 'branch or word end' },
  inputs: [TXT('words', 'Words', 'flower flow flight flame')],
  random: () => {
    const stem = ['pre', 'inter', 'con', 'ma'][rint(0, 3)]
    const tails = ['fix', 'face', 'test', 'tch', 'nd', 'ze'].sort(() => Math.random() - 0.5).slice(0, rint(3, 4))
    return { words: tails.map((x) => stem + x).join(' ') }
  },
  code: {
    pseudo: `
function lcp(words)
  insert every word into a trie                      // @build
  node ← root; prefix ← ""
  while node has exactly one child and is not an end
    prefix ← prefix + that letter; node ← child      // @walk
  return prefix                                      // @stop`,
    cpp: `
string lcp(const vector<string>& words) {
    Node* root = new Node();
    for (auto& w : words) insert(root, w);           // @build
    string prefix;
    Node* node = root;
    while (!node->end) {
        int only = -1, cnt = 0;
        for (int c = 0; c < 26; c++) if (node->next[c]) { only = c; cnt++; }
        if (cnt != 1) break;
        prefix += char('a' + only); node = node->next[only];   // @walk
    }
    return prefix;                                   // @stop
}`,
    java: `
String lcp(String[] words) {
    Node root = new Node();
    for (String w : words) insert(root, w);          // @build
    StringBuilder prefix = new StringBuilder();
    Node node = root;
    while (!node.end) {
        int only = -1, cnt = 0;
        for (int c = 0; c < 26; c++) if (node.next[c] != null) { only = c; cnt++; }
        if (cnt != 1) break;
        prefix.append((char) ('a' + only)); node = node.next[only];   // @walk
    }
    return prefix.toString();                        // @stop
}`,
    python: `
def lcp(words):
    root = Node()
    for w in words: insert(root, w)                  # @build
    prefix, node = [], root
    while not node.end and len(node.next) == 1:
        (ch, node), = node.next.items()
        prefix.append(ch)                            # @walk
    return ''.join(prefix)                           # @stop`,
    js: `
function lcp(words) {
    const root = new Node();
    for (const w of words) insert(root, w);          // @build
    let prefix = '', node = root;
    while (!node.end && node.next.size === 1) {
        const [ch, nxt] = [...node.next][0];
        prefix += ch; node = nxt;                    // @walk
    }
    return prefix;                                   // @stop
}`,
    c: `
void lcp(char **words, int n, char *out) {
    Node *root = calloc(1, sizeof(Node));
    for (int i = 0; i < n; i++) insert(root, words[i]);   // @build
    Node *node = root;
    int len = 0;
    while (!node->end) {
        int only = -1, cnt = 0;
        for (int c = 0; c < 26; c++) if (node->next[c]) { only = c; cnt++; }
        if (cnt != 1) break;
        out[len++] = 'a' + only; node = node->next[only];   // @walk
    }
    out[len] = 0;                                    // @stop
}`,
  },
  run: ({ words }) =>
    traced((t) => {
      const ws = wordsOf(words, { max: 6, min: 2, maxLen: 10 })
      const X = new TrieView(t)
      for (const w of ws) X.insertQuiet(w)
      t.step('build', `All ${ws.length} words are in the trie. Their common prefix is the part of the tree before the first branch.`)
      let cur = X.root
      let pre = ''
      for (;;) {
        const ls = X.letters(cur)
        if (X.isEnd(cur) || ls.length !== 1) {
          X.clear().lightPath(cur, 'found')
          if (cur !== X.root) X.T.role(cur, 'removed')
          const why = X.isEnd(cur) ? `the word "${pre}" ends here, so no longer prefix can be common` : ls.length === 0 ? 'no letters follow' : `the words split here (${ls.join(', ')})`
          t.step('stop', `Stop: ${why}. The longest common prefix is ${pre ? `"${pre}"` : 'empty'}.`, { prefix: pre || '""' })
          return
        }
        cur = X.child(cur, ls[0])!
        pre += ls[0]
        X.clear().lightPath(cur).T.role(cur, 'active')
        t.step('walk', `Only one edge, ${ls[0]}, and no word ends before it: every word continues with ${ls[0]}. Prefix "${pre}".`, { prefix: pre })
      }
    }),
}

export const algorithms1 = [trieInsert, trieSearch, trieCount, trieDelete, trieLcp]
