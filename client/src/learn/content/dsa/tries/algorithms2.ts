import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { bin, NUM, randomWords, traced, TrieView, TXT, wordsOf } from './shared'

/* Tries — animations, part 2: autocomplete, wildcard search, replace by roots, word break, grid word search, binary tries for XOR. */

/* ───────────── 6. Autocomplete ───────────── */

export const trieAutocomplete: Algorithm = {
  id: 'trie-autocomplete',
  title: 'Autocomplete: words that start with a prefix',
  blurb: 'Walk down to the prefix\'s node; every word below it starts with the prefix. A depth-first walk that visits children in alphabetical order meets them in sorted order, so the first k it finds are the k suggestions.',
  legend: { active: 'visiting', found: 'a suggestion' },
  inputs: [TXT('words', 'Words', 'card care cart cat dog'), TXT('prefix', 'Typed so far', 'ca', 8), NUM('k', 'Suggestions', 3, 1, 8)],
  random: () => {
    const ws = randomWords(6).split(' ')
    return { words: ws.join(' '), prefix: ws[rint(0, ws.length - 1)].slice(0, rint(1, 2)), k: String(rint(2, 4)) }
  },
  code: {
    pseudo: `
function suggest(prefix, k)
  node ← root
  for ch in prefix: node ← child for ch (none: return [])   // @walk
  out ← []
  dfs(node, prefix)
  return out                                             // @done
function dfs(node, s)
  if |out| = k: return
  if node is an end: out.append(s)                       // @word
  for ch in node's children, alphabetical: dfs(child, s + ch)   // @dfs`,
    cpp: `
void dfs(Node* node, string& s, int k, vector<string>& out) {
    if ((int)out.size() == k) return;
    if (node->end) out.push_back(s);                     // @word
    for (int c = 0; c < 26; c++) if (node->next[c]) {
        s.push_back('a' + c); dfs(node->next[c], s, k, out); s.pop_back();   // @dfs
    }
}
vector<string> suggest(Node* root, string prefix, int k) {
    Node* node = root;
    for (char ch : prefix) if (!(node = node->next[ch - 'a'])) return {};   // @walk
    vector<string> out;
    dfs(node, prefix, k, out);
    return out;                                          // @done
}`,
    java: `
void dfs(Node node, StringBuilder s, int k, List<String> out) {
    if (out.size() == k) return;
    if (node.end) out.add(s.toString());                 // @word
    for (int c = 0; c < 26; c++) if (node.next[c] != null) {
        s.append((char) ('a' + c)); dfs(node.next[c], s, k, out); s.setLength(s.length() - 1);   // @dfs
    }
}
List<String> suggest(Node root, String prefix, int k) {
    Node node = root;
    for (char ch : prefix.toCharArray()) if ((node = node.next[ch - 'a']) == null) return List.of();   // @walk
    List<String> out = new ArrayList<>();
    dfs(node, new StringBuilder(prefix), k, out);
    return out;                                          // @done
}`,
    python: `
def suggest(root, prefix, k):
    node = root
    for ch in prefix:
        node = node.next.get(ch)                         # @walk
        if node is None: return []
    out = []
    def dfs(node, s):
        if len(out) == k: return
        if node.end: out.append(s)                       # @word
        for ch in sorted(node.next):
            dfs(node.next[ch], s + ch)                   # @dfs
    dfs(node, prefix)
    return out                                           # @done`,
    js: `
function suggest(root, prefix, k) {
    let node = root;
    for (const ch of prefix) if (!(node = node.next.get(ch))) return [];   // @walk
    const out = [];
    const dfs = (node, s) => {
        if (out.length === k) return;
        if (node.end) out.push(s);                       // @word
        for (const ch of [...node.next.keys()].sort()) dfs(node.next.get(ch), s + ch);   // @dfs
    };
    dfs(node, prefix);
    return out;                                          // @done
}`,
    c: `
void dfs(Node *node, char *s, int len, int k, int *found) {
    if (*found == k) return;
    if (node->end) { s[len] = 0; puts(s); (*found)++; }  // @word
    for (int c = 0; c < 26; c++) if (node->next[c]) {
        s[len] = 'a' + c; dfs(node->next[c], s, len + 1, k, found);   // @dfs
    }
}
void suggest(Node *root, const char *prefix, int k) {
    char s[64]; int len = 0, found = 0;
    Node *node = root;
    for (; *prefix; prefix++) { if (!(node = node->next[*prefix - 'a'])) return; s[len++] = *prefix; }   // @walk
    dfs(node, s, len, k, &found);                        // @done
}`,
  },
  run: ({ words, prefix, k }) =>
    traced((t) => {
      const ws = wordsOf(words, { max: 7 })
      const [p] = wordsOf(prefix, { max: 1, what: 'prefix' })
      const K = Number(k)
      if (!Number.isInteger(K) || K < 1 || K > 8) throw new Error('Suggestions must be between 1 and 8.')
      const X = new TrieView(t)
      for (const w of ws) X.insertQuiet(w)
      let cur = X.root
      for (let i = 0; i < p.length; i++) {
        const nxt = X.child(cur, p[i])
        if (!nxt) {
          X.clear().lightPath(cur).T.role(cur, 'active')
          t.step('done', `No edge ${p[i]} after "${p.slice(0, i)}": no word starts with "${p}", so there is nothing to suggest.`)
          return
        }
        cur = nxt
        X.clear().lightPath(cur).T.role(cur, 'active')
        t.step('walk', `Typed "${p}": follow ${p[i]}. Everything below this node starts with "${p.slice(0, i + 1)}".`, { i })
      }
      const out: string[] = []
      const found: string[] = []
      const dfs = (node: string, s: string) => {
        if (out.length === K) return
        X.clear().lightPath(node).T.role(node, 'active')
        for (const f of found) X.T.role(f, 'found')
        if (X.isEnd(node)) {
          out.push(s)
          found.push(node)
          X.T.role(node, 'found')
          t.step('word', `"${s}" ends here: suggestion ${out.length} of ${K}.`, { suggestions: out.join(', ') })
        } else if (node !== cur) {
          t.step('dfs', `Visit "${s}": not a word yet, keep going down (children in alphabetical order).`, { suggestions: out.join(', ') || '—' })
        }
        for (const ch of X.letters(node)) dfs(X.child(node, ch)!, s + ch)
      }
      dfs(cur, p)
      X.clear()
      for (const f of found) X.T.role(f, 'found')
      t.step('done', out.length
        ? `Suggestions: ${out.join(', ')}. The walk only touched the subtree under "${p}", never the rest of the dictionary.`
        : `No word starts with "${p}".`, { suggestions: out.join(', ') || '—' })
    }),
}

/* ───────────── 7. Wildcard search ───────────── */

export const trieWildcard: Algorithm = {
  id: 'trie-wildcard',
  title: 'Search with a wildcard',
  blurb: 'A dot matches any one letter. At a dot the walk cannot pick one edge, so it tries every child, depth first; a branch dies as soon as a letter has no edge, which prunes most of the dictionary.',
  legend: { active: 'trying', removed: 'dead end', found: 'match' },
  inputs: [TXT('words', 'Words', 'bad ban dad mat'), TXT('pattern', 'Pattern (. = any letter)', '.at', 8)],
  random: () => {
    const ws = ['bad', 'dad', 'mad', 'ban', 'bat', 'cat', 'can', 'cot'].sort(() => Math.random() - 0.5).slice(0, 5)
    const w = ws[0].split('')
    w[rint(0, 2)] = '.'
    return { words: ws.join(' '), pattern: w.join('') }
  },
  code: {
    pseudo: `
function match(node, pat, i)
  if i = |pat|: return node is an end                    // @found
  if pat[i] = '.'
    for each child c: if match(c, pat, i + 1): return true   // @try
    return false
  if no child for pat[i]: return false                   // @dead
  return match(child for pat[i], pat, i + 1)             // @try
// the answer is match(root, pat, 0)                     // @done`,
    cpp: `
bool match(Node* node, const string& p, int i) {
    if (i == (int)p.size()) return node->end;            // @found
    if (p[i] == '.') {
        for (Node* c : node->next) if (c && match(c, p, i + 1)) return true;   // @try
        return false;
    }
    Node* c = node->next[p[i] - 'a'];
    if (!c) return false;                                // @dead
    return match(c, p, i + 1);                           // @try
}   // answer: match(root, p, 0)                         // @done`,
    java: `
boolean match(Node node, String p, int i) {
    if (i == p.length()) return node.end;                // @found
    if (p.charAt(i) == '.') {
        for (Node c : node.next) if (c != null && match(c, p, i + 1)) return true;   // @try
        return false;
    }
    Node c = node.next[p.charAt(i) - 'a'];
    if (c == null) return false;                         // @dead
    return match(c, p, i + 1);                           // @try
}   // answer: match(root, p, 0)                         // @done`,
    python: `
def match(node, p, i=0):
    if i == len(p): return node.end                      # @found
    if p[i] == '.':
        return any(match(c, p, i + 1) for c in node.next.values())   # @try
    c = node.next.get(p[i])
    if c is None: return False                           # @dead
    return match(c, p, i + 1)                            # @try
# answer: match(root, p)                                 # @done`,
    js: `
function match(node, p, i = 0) {
    if (i === p.length) return node.end;                 // @found
    if (p[i] === '.') {
        for (const c of node.next.values()) if (match(c, p, i + 1)) return true;   // @try
        return false;
    }
    const c = node.next.get(p[i]);
    if (!c) return false;                                // @dead
    return match(c, p, i + 1);                           // @try
}   // answer: match(root, p)                            // @done`,
    c: `
int match(Node *node, const char *p) {
    if (!*p) return node->end;                           // @found
    if (*p == '.') {
        for (int c = 0; c < 26; c++) if (node->next[c] && match(node->next[c], p + 1)) return 1;   // @try
        return 0;
    }
    Node *c = node->next[*p - 'a'];
    if (!c) return 0;                                    // @dead
    return match(c, p + 1);                              // @try
}   /* answer: match(root, p) */                         // @done`,
  },
  run: ({ words, pattern }) =>
    traced((t) => {
      const ws = wordsOf(words, { max: 7 })
      const pat = String(pattern ?? '').trim().toLowerCase()
      if (!/^[a-z.]{1,8}$/.test(pat)) throw new Error('The pattern uses letters a to z and dots, at most 8 characters.')
      const X = new TrieView(t)
      for (const w of ws) X.insertQuiet(w)
      let hit: string | null = null
      const go = (node: string, i: number, s: string): boolean => {
        if (i === pat.length) {
          X.clear().lightPath(node)
          if (X.isEnd(node)) {
            X.lightPath(node, 'found').T.role(node, 'found')
            t.step('found', `"${s}" matches "${pat}" and ends on ★: found.`, { match: s })
            hit = s
            return true
          }
          X.T.role(node, 'removed')
          t.step('dead', `"${s}" has the right length but is only a prefix (no ★). Back up.`, { tried: s })
          return false
        }
        const ch = pat[i]
        const options = ch === '.' ? X.letters(node) : X.child(node, ch) ? [ch] : []
        if (!options.length) {
          X.clear().lightPath(node)
          if (node !== X.root) X.T.role(node, 'removed')
          t.step('dead', ch === '.'
            ? `"${s}" has no children: the dot has nothing to match. Back up.`
            : `After "${s}" there is no edge ${ch}. This branch is dead; back up.`, { tried: s || '·' })
          return false
        }
        for (const c of options) {
          const nxt = X.child(node, c)!
          X.clear().lightPath(nxt).T.role(nxt, 'active')
          t.step('try', ch === '.' ? `The dot at position ${i + 1} can be ${c}: try "${s + c}".` : `Letter ${c} matches: "${s + c}".`, { tried: s + c })
          if (go(nxt, i + 1, s + c)) return true
        }
        return false
      }
      go(X.root, 0, '')
      X.clear()
      t.step('done', hit ? `"${pat}" matches "${hit}". Only the branches the pattern allows were explored.` : `No word matches "${pat}".`, { match: hit ?? '—' })
    }),
}

/* ───────────── 8. Replace words by their roots ───────────── */

export const trieReplace: Algorithm = {
  id: 'trie-replace',
  title: 'Replace words with their shortest root',
  blurb: 'Put the roots in a trie. For each word of the sentence, walk the trie letter by letter and stop at the first ★: that is its shortest root. If the walk falls off the trie first, the word has no root and stays.',
  legend: { active: 'walking', found: 'root found', removed: 'no root' },
  inputs: [TXT('roots', 'Roots', 'cat bat rat'), TXT('sentence', 'Sentence', 'the cattle was rattled by the battery', 80)],
  random: () => [
    { roots: 'cat bat rat', sentence: 'the cattle was rattled by the battery' },
    { roots: 'a b c', sentence: 'aadsfasf absbs bbab cadsfafs' },
    { roots: 'go run car', sentence: 'going running cars carry on' },
  ][rint(0, 2)],
  code: {
    pseudo: `
function replaceWords(roots, sentence)
  insert every root into a trie
  for each word w of the sentence
    node ← root
    for i ← 0 … |w| − 1
      if no child for w[i]: keep w; next word          // @none
      node ← child for w[i]                            // @walk
      if node is an end: replace w by w[0 … i]; next word   // @root
// join the words back together                        // @done`,
    cpp: `
string shortestRoot(Node* root, const string& w) {
    Node* node = root;
    for (int i = 0; i < (int)w.size(); i++) {
        node = node->next[w[i] - 'a'];
        if (!node) return w;                             // @none
        if (node->end) return w.substr(0, i + 1);        // @root
    }                                                    // @walk
    return w;
}   // join shortestRoot(root, w) for every word        // @done`,
    java: `
String shortestRoot(Node root, String w) {
    Node node = root;
    for (int i = 0; i < w.length(); i++) {
        node = node.next[w.charAt(i) - 'a'];
        if (node == null) return w;                      // @none
        if (node.end) return w.substring(0, i + 1);      // @root
    }                                                    // @walk
    return w;
}   // join shortestRoot(root, w) for every word        // @done`,
    python: `
def shortest_root(root, w):
    node = root
    for i, ch in enumerate(w):
        node = node.next.get(ch)                         # @walk
        if node is None: return w                        # @none
        if node.end: return w[:i + 1]                    # @root
    return w
# ' '.join(shortest_root(root, w) for w in sentence.split())   # @done`,
    js: `
function shortestRoot(root, w) {
    let node = root;
    for (let i = 0; i < w.length; i++) {
        node = node.next.get(w[i]);                      // @walk
        if (!node) return w;                             // @none
        if (node.end) return w.slice(0, i + 1);          // @root
    }
    return w;
}   // sentence.split(' ').map((w) => shortestRoot(root, w)).join(' ')   // @done`,
    c: `
int shortestRoot(Node *root, const char *w) {           /* length to keep */
    Node *node = root;
    for (int i = 0; w[i]; i++) {
        node = node->next[w[i] - 'a'];                   // @walk
        if (!node) return strlen(w);                     // @none
        if (node->end) return i + 1;                     // @root
    }
    return strlen(w);
}   /* print each word cut to shortestRoot(root, w) */  // @done`,
  },
  run: ({ roots, sentence }) =>
    traced((t) => {
      const rs = wordsOf(roots, { max: 6, what: 'roots' })
      const words = wordsOf(sentence, { max: 8, maxLen: 10, what: 'words of the sentence' })
      const X = new TrieView(t, { label: 'trie of roots' })
      for (const r of rs) X.insertQuiet(r)
      const A = t.array('sentence', words, { label: 'the sentence' })
      const out = [...words]
      for (let k = 0; k < words.length; k++) {
        const w = words[k]
        let cur = X.root
        let done = false
        A.clear().role(k, 'active')
        for (let i = 0; i < w.length && !done; i++) {
          const nxt = X.child(cur, w[i])
          X.clear()
          if (!nxt) {
            X.lightPath(cur)
            if (cur !== X.root) X.T.role(cur, 'removed')
            A.clear().role(k, 'removed')
            t.step('none', i === 0
              ? `"${w}": no root starts with ${w[i]}. "${w}" stays.`
              : `"${w}": no edge ${w[i]} after "${w.slice(0, i)}", and no ★ was passed. No root fits; "${w}" stays.`, { word: w })
            done = true
            break
          }
          cur = nxt
          if (X.isEnd(cur)) {
            X.lightPath(cur, 'found').T.role(cur, 'found')
            A.set(k, w.slice(0, i + 1))
            out[k] = w.slice(0, i + 1)
            A.clear().role(k, 'found')
            t.step('root', `"${w}": the walk reaches ★ at "${w.slice(0, i + 1)}". That is its shortest root: replace the word.`, { word: w })
            done = true
          } else {
            X.lightPath(cur).T.role(cur, 'active')
            t.step('walk', `"${w}": follow ${w[i]}, no root ends here yet.`, { word: w })
          }
        }
        if (!done) {
          X.clear().lightPath(cur)
          A.clear().role(k, 'removed')
          t.step('none', `"${w}" is used up without meeting a ★: no root, it stays.`, { word: w })
        }
      }
      X.clear()
      A.clear()
      t.step('done', `The sentence becomes "${out.join(' ')}". Each word costs at most its own length, however many roots there are.`)
    }),
}

/* ───────────── 9. Word break ───────────── */

export const trieWordBreak: Algorithm = {
  id: 'trie-wordbreak',
  title: 'Word break with a trie',
  blurb: 'ok[i] says the first i letters can be split into dictionary words. From every reachable i, walk the trie along s[i …]: every ★ passed at length L makes ok[i + L] reachable. One walk finds all words starting at i.',
  legend: { active: 'walking', found: 'reachable', removed: 'walk stops' },
  inputs: [TXT('s', 'Text', 'applepenapple', 14), TXT('words', 'Dictionary', 'apple pen app')],
  random: () => [
    { s: 'catsanddog', words: 'cat cats and sand dog' },
    { s: 'leetcode', words: 'leet code' },
    { s: 'pineapple', words: 'pine apple pen' },
    { s: 'catsandog', words: 'cats dog sand and cat' },
  ][rint(0, 3)],
  code: {
    pseudo: `
function wordBreak(s, words)
  trie ← words; ok[0] ← true
  for i ← 0 … n − 1 with ok[i]                        // @start
    node ← root
    for j ← i … n − 1
      if no child for s[j]: stop                      // @miss
      node ← child for s[j]
      if node is an end: ok[j + 1] ← true             // @end
  return ok[n]                                        // @done`,
    cpp: `
bool wordBreak(const string& s, Node* root) {
    int n = s.size();
    vector<bool> ok(n + 1); ok[0] = true;
    for (int i = 0; i < n; i++) if (ok[i]) {           // @start
        Node* node = root;
        for (int j = i; j < n; j++) {
            node = node->next[s[j] - 'a'];
            if (!node) break;                          // @miss
            if (node->end) ok[j + 1] = true;           // @end
        }
    }
    return ok[n];                                      // @done
}`,
    java: `
boolean wordBreak(String s, Node root) {
    int n = s.length();
    boolean[] ok = new boolean[n + 1]; ok[0] = true;
    for (int i = 0; i < n; i++) if (ok[i]) {           // @start
        Node node = root;
        for (int j = i; j < n; j++) {
            node = node.next[s.charAt(j) - 'a'];
            if (node == null) break;                   // @miss
            if (node.end) ok[j + 1] = true;            // @end
        }
    }
    return ok[n];                                      // @done
}`,
    python: `
def word_break(s, root):
    n = len(s)
    ok = [True] + [False] * n
    for i in range(n):
        if not ok[i]: continue                         # @start
        node = root
        for j in range(i, n):
            node = node.next.get(s[j])
            if node is None: break                     # @miss
            if node.end: ok[j + 1] = True              # @end
    return ok[n]                                       # @done`,
    js: `
function wordBreak(s, root) {
    const n = s.length, ok = new Array(n + 1).fill(false);
    ok[0] = true;
    for (let i = 0; i < n; i++) if (ok[i]) {           // @start
        let node = root;
        for (let j = i; j < n; j++) {
            node = node.next.get(s[j]);
            if (!node) break;                          // @miss
            if (node.end) ok[j + 1] = true;            // @end
        }
    }
    return ok[n];                                      // @done
}`,
    c: `
int wordBreak(const char *s, Node *root) {
    int n = strlen(s);
    char ok[1024] = {1};
    for (int i = 0; i < n; i++) if (ok[i]) {           // @start
        Node *node = root;
        for (int j = i; j < n; j++) {
            node = node->next[s[j] - 'a'];
            if (!node) break;                          // @miss
            if (node->end) ok[j + 1] = 1;              // @end
        }
    }
    return ok[n];                                      // @done
}`,
  },
  run: ({ s, words }) =>
    traced((t) => {
      const str = String(s ?? '').trim().toLowerCase()
      if (!/^[a-z]{1,14}$/.test(str)) throw new Error('The text uses letters a to z, at most 14.')
      const ws = wordsOf(words, { max: 6, what: 'dictionary words' })
      const X = new TrieView(t, { label: 'dictionary trie' })
      for (const w of ws) X.insertQuiet(w)
      const n = str.length
      const S = t.array('s', str.split(''), { label: 'text' })
      const ok = Array(n + 1).fill(false)
      ok[0] = true
      const O = t.array('ok', ok.map((v) => (v ? 'T' : '·')), { label: 'ok[i]: the first i letters split' })
      const paint = () => {
        O.clear()
        ok.forEach((v, i) => v && O.role(i, 'found'))
      }
      for (let i = 0; i < n; i++) {
        if (!ok[i]) continue
        paint()
        O.role(i, 'active')
        S.clear().range([{ from: i, to: n - 1, role: 'window', label: 'walk from here' }])
        X.clear()
        t.step('start', i === 0
          ? `ok[0] is true: nothing is split yet. Walk the trie along "${str}" to find every word the text can start with.`
          : `ok[${i}] is true: "${str.slice(0, i)}" splits into words. Walk the trie along "${str.slice(i)}".`, { i })
        let node: string | null = X.root
        for (let j = i; j < n; j++) {
          const nxt: string | null = X.child(node!, str[j])
          if (!nxt) {
            X.clear().lightPath(node!)
            if (node !== X.root) X.T.role(node!, 'removed')
            paint()
            S.clear().range([{ from: i, to: j, role: 'window', label: 'no edge' }])
            t.step('miss', j === i
              ? `No dictionary word starts with "${str[j]}". This walk ends at once.`
              : `No edge ${str[j]} after "${str.slice(i, j)}": no dictionary word starts with "${str.slice(i, j + 1)}". Stop this walk.`, { i, j })
            node = null
            break
          }
          node = nxt
          if (X.isEnd(node)) {
            ok[j + 1] = true
            O.set(j + 1, 'T')
            X.clear().lightPath(node, 'found').T.role(node, 'found')
            paint()
            O.role(j + 1, 'new')
            S.clear().range([{ from: i, to: j, role: 'window', label: str.slice(i, j + 1) }])
            t.step('end', `★ at "${str.slice(i, j + 1)}": a word fits from ${i} to ${j + 1}, so ok[${j + 1}] = true.`, { i, j })
          }
        }
      }
      X.clear()
      S.clear()
      paint()
      t.step('done', ok[n]
        ? `ok[${n}] is true: "${str}" splits into dictionary words. Each start walks the trie once, so the work is O(n · longest word).`
        : `ok[${n}] is false: "${str}" cannot be split into dictionary words.`, { answer: ok[n] ? 'yes' : 'no' })
    }),
}

/* ───────────── 10. Word search on a grid ───────────── */

export const trieGrid: Algorithm = {
  id: 'trie-grid',
  title: 'Find dictionary words in a letter grid',
  blurb: 'Search all words at once: start a depth-first walk from every cell, but only step to a neighbour if the trie has an edge for its letter. The trie stops hopeless paths after one letter instead of after a whole word.',
  legend: { active: 'current cell', best: 'path so far', found: 'word found' },
  inputs: [TXT('board', 'Grid rows', 'oaan etae ihkr iflv', 40), TXT('words', 'Words', 'oath pea eat rain')],
  random: () => [
    { board: 'oaan etae ihkr iflv', words: 'oath pea eat rain' },
    { board: 'cat ear tea', words: 'cat car tea eat art' },
    { board: 'abc def ghi', words: 'abe beh fed cfi xyz' },
  ][rint(0, 2)],
  code: {
    pseudo: `
function findWords(grid, words)
  trie ← words
  for each cell (r, c): dfs(r, c, root)
function dfs(r, c, node)
  ch ← grid[r][c]
  if ch is used or node has no child for ch: return
  node ← child for ch; mark (r, c) used             // @extend
  if node is an end: report its word; unmark the end   // @found
  dfs into the 4 neighbours
  unmark (r, c)
// every word is reported once                     // @done`,
    cpp: `
void dfs(vector<string>& g, int r, int c, Node* node, string& path, vector<string>& out) {
    if (r < 0 || c < 0 || r >= (int)g.size() || c >= (int)g[0].size()) return;
    char ch = g[r][c];
    if (ch == '#' || !node->next[ch - 'a']) return;
    node = node->next[ch - 'a']; path += ch; g[r][c] = '#';   // @extend
    if (node->end) { out.push_back(path); node->end = false; } // @found
    dfs(g, r + 1, c, node, path, out); dfs(g, r - 1, c, node, path, out);
    dfs(g, r, c + 1, node, path, out); dfs(g, r, c - 1, node, path, out);
    g[r][c] = ch; path.pop_back();
}   // call dfs from every cell with the root            // @done`,
    java: `
void dfs(char[][] g, int r, int c, Node node, StringBuilder path, List<String> out) {
    if (r < 0 || c < 0 || r >= g.length || c >= g[0].length) return;
    char ch = g[r][c];
    if (ch == '#' || node.next[ch - 'a'] == null) return;
    node = node.next[ch - 'a']; path.append(ch); g[r][c] = '#';   // @extend
    if (node.end) { out.add(path.toString()); node.end = false; } // @found
    dfs(g, r + 1, c, node, path, out); dfs(g, r - 1, c, node, path, out);
    dfs(g, r, c + 1, node, path, out); dfs(g, r, c - 1, node, path, out);
    g[r][c] = ch; path.setLength(path.length() - 1);
}   // call dfs from every cell with the root            // @done`,
    python: `
def dfs(g, r, c, node, path, out):
    if not (0 <= r < len(g) and 0 <= c < len(g[0])): return
    ch = g[r][c]
    if ch == '#' or ch not in node.next: return
    node = node.next[ch]; g[r][c] = '#'                # @extend
    if node.end: out.append(path + ch); node.end = False   # @found
    for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        dfs(g, r + dr, c + dc, node, path + ch, out)
    g[r][c] = ch
# call dfs from every cell with the root               # @done`,
    js: `
function dfs(g, r, c, node, path, out) {
    if (r < 0 || c < 0 || r >= g.length || c >= g[0].length) return;
    const ch = g[r][c];
    if (ch === '#' || !node.next.has(ch)) return;
    node = node.next.get(ch); g[r][c] = '#';           // @extend
    if (node.end) { out.push(path + ch); node.end = false; }   // @found
    for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dfs(g, r + dr, c + dc, node, path + ch, out);
    g[r][c] = ch;
}   // call dfs from every cell with the root            // @done`,
    c: `
void dfs(char g[][16], int R, int C, int r, int c, Node *node, char *path, int len) {
    if (r < 0 || c < 0 || r >= R || c >= C) return;
    char ch = g[r][c];
    if (ch == '#' || !node->next[ch - 'a']) return;
    node = node->next[ch - 'a']; path[len] = ch; g[r][c] = '#';   // @extend
    if (node->end) { path[len + 1] = 0; puts(path); node->end = 0; }   // @found
    dfs(g, R, C, r + 1, c, node, path, len + 1); dfs(g, R, C, r - 1, c, node, path, len + 1);
    dfs(g, R, C, r, c + 1, node, path, len + 1); dfs(g, R, C, r, c - 1, node, path, len + 1);
    g[r][c] = ch;
}   /* call dfs from every cell with the root */         // @done`,
  },
  run: ({ board, words }) =>
    traced((t) => {
      const rows = String(board ?? '').toLowerCase().split(/[\s,]+/).filter(Boolean)
      if (!rows.length || rows.length > 5) throw new Error('Type 1 to 5 grid rows, for example oaan etae.')
      for (const r of rows) {
        if (!/^[a-z]+$/.test(r)) throw new Error(`Row "${r}" must use the letters a to z.`)
        if (r.length !== rows[0].length || r.length > 5) throw new Error('All rows need the same length, at most 5 letters.')
      }
      const ws = wordsOf(words, { max: 6, maxLen: 6 })
      const X = new TrieView(t)
      for (const w of ws) X.insertQuiet(w)
      const G = t.grid('grid', rows.map((r) => r.split('')), { label: 'letter grid' })
      const R = rows.length
      const C = rows[0].length
      const used = rows.map((r) => r.split('').map(() => false))
      const path: [number, number][] = []
      const found: string[] = []
      const paintPath = () => {
        G.clear()
        for (const [r, c] of path) G.role(r, c, 'best')
      }
      const dfs = (r: number, c: number, node: string) => {
        if (r < 0 || c < 0 || r >= R || c >= C || used[r][c]) return
        const ch = rows[r][c]
        const nxt = X.child(node, ch)
        if (!nxt) return
        used[r][c] = true
        path.push([r, c])
        const s = path.map(([a, b]) => rows[a][b]).join('')
        paintPath()
        G.role(r, c, 'active')
        X.clear().lightPath(nxt).T.role(nxt, 'active')
        if (X.isEnd(nxt)) {
          for (const [a, b] of path) G.role(a, b, 'found')
          X.lightPath(nxt, 'found').T.role(nxt, 'found')
          found.push(s)
          X.setEnd(nxt, 0)
          t.step('found', `"${s}" is a word: report it, and remove its ★ so it is not reported twice.`, { found: found.join(', ') })
        } else {
          t.step('extend', `"${s}" is a prefix of a word: keep going from (${r}, ${c}).`, { path: s })
        }
        for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dfs(r + dr, c + dc, nxt)
        used[r][c] = false
        path.pop()
      }
      for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) dfs(r, c, X.root)
      G.clear()
      X.clear()
      t.step('done', found.length
        ? `Found ${found.join(', ')}. Every path that left the trie was abandoned after one letter, so the search never spelled out hopeless words.`
        : 'No dictionary word can be traced in the grid.', { found: found.join(', ') || '—' })
    }),
}

/* ───────────── 11. Binary trie ───────────── */

function bitsOf(raw: unknown, max = 6) {
  const arr = String(raw ?? '').split(/[\s,]+/).filter(Boolean).map(Number)
  if (!arr.length) throw new Error('Type some numbers, for example 3 10 5 25.')
  for (const v of arr) if (!Number.isInteger(v) || v < 0 || v > 31) throw new Error('Use whole numbers from 0 to 31 (5 bits), so the tree fits.')
  if (arr.length > max) throw new Error(`At most ${max} numbers, so the tree stays readable.`)
  return arr
}

const B = 5

/** Insert x's bits from the top; the leaf shows the number. */
function insertBits(X: TrieView, x: number) {
  let cur = X.root
  for (const b of bin(x, B)) cur = X.child(cur, b) ?? X.make(cur, b)
  X.T.note(cur, String(x))
  return cur
}

export const xorTrieBuild: Algorithm = {
  id: 'xor-trie-build',
  title: 'A binary trie of numbers',
  blurb: 'Write each number in binary with a fixed width, highest bit first, and insert the bits like letters. Numbers that agree on their high bits share a path, so the trie groups numbers by how close they are in the high bits.',
  legend: { active: 'inserted path', new: 'new node' },
  inputs: [{ name: 'a', label: 'Numbers (0 to 31)', type: 'array' as const, default: '3 10 5 25 2', maxLen: 6 }],
  random: () => ({ a: Array.from({ length: rint(4, 6) }, () => rint(0, 31)).join(' ') }),
  code: {
    pseudo: `
// numbers below 2^B, bits from the highest
function insert(x)
  node ← root
  for b ← B − 1 down to 0
    bit ← (x >> b) & 1
    node ← child for bit (make it if needed)          // @insert
// each number is one root-to-leaf path of B edges    // @done`,
    cpp: `
struct Bit { Bit* ch[2] = {}; };
void insert(Bit* root, int x, int B) {
    Bit* node = root;
    for (int b = B - 1; b >= 0; b--) {
        int bit = (x >> b) & 1;
        if (!node->ch[bit]) node->ch[bit] = new Bit();
        node = node->ch[bit];                           // @insert
    }
}   // one root-to-leaf path of B edges per number      // @done`,
    java: `
class Bit { Bit[] ch = new Bit[2]; }
void insert(Bit root, int x, int B) {
    Bit node = root;
    for (int b = B - 1; b >= 0; b--) {
        int bit = (x >> b) & 1;
        if (node.ch[bit] == null) node.ch[bit] = new Bit();
        node = node.ch[bit];                            // @insert
    }
}   // one root-to-leaf path of B edges per number      // @done`,
    python: `
def insert(root, x, B):
    node = root                                     # node = [child0, child1]
    for b in range(B - 1, -1, -1):
        bit = (x >> b) & 1
        if node[bit] is None: node[bit] = [None, None]
        node = node[bit]                            # @insert
# one root-to-leaf path of B edges per number       # @done`,
    js: `
function insert(root, x, B) {
    let node = root;                                // node = [child0, child1]
    for (let b = B - 1; b >= 0; b--) {
        const bit = (x >> b) & 1;
        if (!node[bit]) node[bit] = [null, null];
        node = node[bit];                           // @insert
    }
}   // one root-to-leaf path of B edges per number  // @done`,
    c: `
typedef struct Bit { struct Bit *ch[2]; } Bit;
void insert(Bit *root, int x, int B) {
    Bit *node = root;
    for (int b = B - 1; b >= 0; b--) {
        int bit = (x >> b) & 1;
        if (!node->ch[bit]) node->ch[bit] = calloc(1, sizeof(Bit));
        node = node->ch[bit];                       // @insert
    }
}   /* one root-to-leaf path of B edges per number */   // @done`,
  },
  run: ({ a }) =>
    traced((t) => {
      const xs = bitsOf(a)
      const X = new TrieView(t, { label: 'binary trie (5 bits)' })
      for (const x of xs) {
        const before = X.nodeCount()
        const leaf = insertBits(X, x)
        const made = X.nodeCount() - before
        X.clear().lightPath(leaf).T.role(leaf, made ? 'new' : 'active')
        t.step('insert', `${x} = ${bin(x, B)} in binary: follow its bits from the top. ${made ? `${made} new node${made === 1 ? '' : 's'}` : 'The whole path already exists'}${made && made < B ? `; the first ${B - made} bit${B - made === 1 ? ' is' : 's are'} shared with earlier numbers` : ''}.`, { x, bits: bin(x, B) })
      }
      X.clear()
      t.step('done', `${xs.length} numbers, ${X.nodeCount() - 1} nodes. Numbers on the same side of the root agree on their highest bit; that is what makes greedy XOR queries work.`)
    }),
}

/* ───────────── 12. Maximum XOR pair ───────────── */

export const xorTrieMax: Algorithm = {
  id: 'xor-trie-max',
  title: 'Maximum XOR of two numbers',
  blurb: 'To make x XOR y large, the highest bit matters most. Walk the binary trie from the top and at every level take the opposite bit of x when it exists (that bit of the XOR becomes 1); otherwise take the same bit. The leaf reached is x\'s best partner.',
  legend: { active: 'walking', found: 'best partner' },
  inputs: [{ name: 'a', label: 'Numbers (0 to 31)', type: 'array' as const, default: '3 10 5 25', maxLen: 6 }],
  random: () => ({ a: Array.from({ length: rint(3, 5) }, () => rint(0, 31)).join(' ') }),
  code: {
    pseudo: `
function bestXor(x)        // the trie holds the numbers
  node ← root; r ← 0
  for b ← B − 1 down to 0
    want ← 1 − bit b of x
    if node has a child for want: node ← it; r ← r + 2^b   // @take
    else: node ← child for the other bit                    // @forced
  return r                                                  // @best
answer = max over x of bestXor(x)                           // @done`,
    cpp: `
int bestXor(Bit* root, int x, int B) {
    Bit* node = root; int r = 0;
    for (int b = B - 1; b >= 0; b--) {
        int want = 1 - ((x >> b) & 1);
        if (node->ch[want]) { node = node->ch[want]; r |= 1 << b; }   // @take
        else node = node->ch[1 - want];                              // @forced
    }
    return r;                                                         // @best
}   // answer: the largest bestXor(x) over all x                    // @done`,
    java: `
int bestXor(Bit root, int x, int B) {
    Bit node = root; int r = 0;
    for (int b = B - 1; b >= 0; b--) {
        int want = 1 - ((x >> b) & 1);
        if (node.ch[want] != null) { node = node.ch[want]; r |= 1 << b; }   // @take
        else node = node.ch[1 - want];                                     // @forced
    }
    return r;                                                               // @best
}   // answer: the largest bestXor(x) over all x                          // @done`,
    python: `
def best_xor(root, x, B):
    node, r = root, 0
    for b in range(B - 1, -1, -1):
        want = 1 - ((x >> b) & 1)
        if node[want] is not None:
            node = node[want]; r |= 1 << b          # @take
        else:
            node = node[1 - want]                   # @forced
    return r                                        # @best
# answer: max(best_xor(root, x, B) for x in a)      # @done`,
    js: `
function bestXor(root, x, B) {
    let node = root, r = 0;
    for (let b = B - 1; b >= 0; b--) {
        const want = 1 - ((x >> b) & 1);
        if (node[want]) { node = node[want]; r |= 1 << b; }   // @take
        else node = node[1 - want];                          // @forced
    }
    return r;                                                 // @best
}   // answer: Math.max(...a.map((x) => bestXor(root, x, B)))   // @done`,
    c: `
int bestXor(Bit *root, int x, int B) {
    Bit *node = root; int r = 0;
    for (int b = B - 1; b >= 0; b--) {
        int want = 1 - ((x >> b) & 1);
        if (node->ch[want]) { node = node->ch[want]; r |= 1 << b; }   // @take
        else node = node->ch[1 - want];                              // @forced
    }
    return r;                                                         // @best
}   /* answer: the largest bestXor(x) over all x */                 // @done`,
  },
  run: ({ a }) =>
    traced((t) => {
      const xs = bitsOf(a, 5)
      if (xs.length < 2) throw new Error('Type at least 2 numbers.')
      const X = new TrieView(t, { label: 'binary trie (5 bits)' })
      const leafOf = new Map<string, number>()
      for (const x of xs) leafOf.set(insertBits(X, x), x)
      let best = -1
      let pair = ''
      for (const x of xs) {
        let cur = X.root
        let r = 0
        const bits = bin(x, B)
        for (let b = B - 1, k = 0; b >= 0; b--, k++) {
          const mine = bits[k]
          const want = mine === '1' ? '0' : '1'
          const take = X.child(cur, want)
          cur = take ?? X.child(cur, mine)!
          if (take) r |= 1 << b
          X.clear().lightPath(cur).T.role(cur, 'active')
          t.step(take ? 'take' : 'forced', take
            ? `x = ${x} (${bits}), bit ${b} is ${mine}: the opposite bit ${want} exists, take it. This XOR bit is 1 (worth ${1 << b}).`
            : `x = ${x} (${bits}), bit ${b} is ${mine}: no ${want} branch here, so follow ${mine}. This XOR bit is 0.`, { x, xor: r })
        }
        const y = leafOf.get(cur)!
        X.clear().lightPath(cur, 'found').T.role(cur, 'found')
        if (r > best) {
          best = r
          pair = `${x} XOR ${y}`
        }
        t.step('best', `The best partner of ${x} is ${y}: ${x} XOR ${y} = ${r} (${bin(r, B)}).${x === xs[0] ? ` Greedy is right: a 1 in a higher bit is worth more than all lower bits together.` : ''}`, { x, partner: y, xor: r })
      }
      X.clear()
      t.step('done', `The maximum is ${pair} = ${best}. Each query walks ${B} levels, so n numbers cost O(n · B) instead of comparing all pairs.`, { answer: best })
    }),
}

export const algorithms2 = [trieAutocomplete, trieWildcard, trieReplace, trieWordBreak, trieGrid, xorTrieBuild, xorTrieMax]
