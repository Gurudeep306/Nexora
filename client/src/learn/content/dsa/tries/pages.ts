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
      t: 'why',
      problem: 'Your phone has 2,000 contacts. You type "r", then "ra", then "rav", and the list must shrink after every letter.',
      first: 'After each letter, go through all 2,000 names and keep those that begin with what you typed.',
      hurts: 'A dictionary of 500,000 words makes that half a million checks per key press. And "ra" checks everything again that "r" had already ruled out.',
      idea: 'Names that begin alike should **share their beginning**. Then each letter you type is one step down, and everything elsewhere is ruled out at once.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Prefix', md: 'The beginning of a word: "ra" is a prefix of "ravi".' },
        { term: 'Trie', md: 'A tree of letters. It is usually said like "try".' },
        { term: 'Edge', md: 'A step from one node to the next. Here every edge carries one letter.' },
        { term: 'End mark ★', md: 'A sign on the node where a whole word ends.' },
      ],
    },
    {
      t: 'viz',
      algo: 'trie-story-contacts',
      caption: 'Typing a name on a phone. On the left all names are checked again after every letter; in the tree each letter is one step.',
    },
    {
      t: 'think',
      items: [
        { ask: 'What do I check twice?', md: 'After "r" I know who begins with r. After "ra" I go through everybody again, also those without r.' },
        { ask: 'What could I keep from the last letter?', md: 'The group that was left. The next letter only has to divide that group.' },
        { ask: 'What if all groups were made before anyone types?', md: 'Then each letter just means: go to the right smaller group.' },
        { ask: 'How do I store groups inside groups?', md: 'As a tree. One branch per letter, and words with the same beginning share the same way.' },
        { ask: 'How do I know that a word ends?', md: '"car" ends on the way to "cart". So mark the node. That is a **trie**, a prefix tree.' },
      ],
    },
    {
      t: 'steps',
      title: 'Build one from car, cat and do',
      items: [
        { title: 'car', md: 'Three new nodes: c, a, r. Mark the last one with ★.' },
        { title: 'cat', md: 'c and a exist already. Follow them, add only t, and mark it.' },
        { title: 'do', md: 'No word began with d yet. Two new nodes: d and o. Mark o.' },
        { title: 'Count', md: '8 letters were stored in 6 nodes. The more the words share, the more you save.' },
        { title: 'Read "ca"', md: 'Go to c, then a. Below stand r and t: car and cat. No other word was looked at.' },
      ],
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
    {
      t: 'examples',
      items: [
        {
          title: 'Count the nodes',
          ask: 'Insert to, tea, ten. How many letter nodes are there?',
          work: ['to: t, o.', 'tea: t is there; e, a.', 'ten: t, e are there; n.'],
          answer: '5 nodes for 8 letters',
        },
        {
          title: 'How long does it take?',
          ask: 'A trie holds a million words. How many steps does a search for "night" take?',
          work: ['One step per letter.'],
          answer: '5, whatever the number of words',
        },
        {
          title: 'A counter on the way',
          ask: 'Words car, cart, cat, dog. What does the counter at "ca" say?',
          work: ['car, cart and cat went through it.'],
          answer: '3',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Search boxes and keyboards', md: 'Suggestions while you type are a prefix question.' },
        { place: 'Routers', md: 'The internet sends each packet by the longest matching beginning of its address. Trie-like structures answer that.' },
        { place: 'Spell checkers', md: 'A word that leaves the tree is not in the dictionary.' },
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'Trie or hash set?',
      md: 'Only "is this exact word here?": a hash set is simpler and smaller. As soon as the question has "starts with", "begins like" or "all words from here": a trie.',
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
      t: 'why',
      problem: 'A dictionary app gets three kinds of questions: is "car" a word? Does any word start with "ca"? And please remove "cart".',
      first: 'Keep a hash set for the words, and a second one for all their prefixes.',
      hurts: 'Every word of 10 letters then puts 10 pieces of text into the second set. And when a word is removed, who still needs its prefixes?',
      idea: 'In the tree of letters all three are **the same walk**. The only difference is what you look at when it ends.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Walk', md: 'Start at the root and follow one letter after another.' },
        { term: 'Fall off', md: 'The next letter has no edge, so nothing in the tree begins like this.' },
        { term: 'Prune', md: 'Cut off nodes that no word needs any more.' },
        { term: 'L', md: 'The number of letters in the word.' },
      ],
    },
    {
      t: 'viz',
      algo: 'trie-scene-spelling',
      caption: 'Type your own word. The line appears at the first letter that no word has.',
    },
    {
      t: 'think',
      items: [
        { ask: 'What do all three questions have in common?', md: 'They follow the letters from the top. Only the moment where the way ends is judged differently.' },
        { ask: 'No branch for a letter: what does it mean?', md: 'For a search: not here. For an insert: make the branch and go on.' },
        { ask: 'The letters are over: am I finished?', md: 'For "starts with": yes, I got here. For "is a word": only if there is a mark.' },
        { ask: 'What is dangerous when deleting?', md: 'Other words may use the same nodes. So first remove only the mark.' },
        { ask: 'And then?', md: 'Walk back up and cut nodes with no child and no mark. Stop at the first one that is needed: one walk for **insert, search and delete**.' },
      ],
    },
    {
      t: 'steps',
      title: 'The tree holds car, cart and dog',
      items: [
        { title: 'Search "car"', md: 'c, a, r: the walk ends on a ★. It is a word.' },
        { title: 'Search "ca"', md: 'The walk works, but there is no ★. It is only a beginning.' },
        { title: 'Search "cow"', md: 'c works, but there is no edge o. Not in the tree.' },
        { title: 'Delete "cart"', md: 'Remove the ★ from t. Nothing hangs below t, so cut it. The r has its own ★, so stop there.' },
        { title: 'Delete "car" first instead?', md: 'Then only its ★ goes. The node r must stay, because cart runs through it.' },
      ],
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
    {
      t: 'examples',
      items: [
        {
          title: 'Three answers',
          ask: 'The trie holds only "team". search(tea), startsWith(tea), search(team)?',
          work: ['t e a exists, without a mark.', 'The way exists.', 'm has a mark.'],
          answer: 'no, yes, yes',
        },
        {
          title: 'What may be cut?',
          ask: 'The trie holds "in" and "inn". Delete "inn". Which nodes go?',
          work: ['Remove the mark of the second n. It has no child: cut it.', 'The first n has a mark: stop.'],
          answer: 'only the last n',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Word games', md: '"Is it a word, or could it become one?" decides whether to go on searching.' },
        { place: 'Command lines', md: 'Pressing Tab completes a name if only one branch is left.' },
      ],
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
      t: 'why',
      problem: 'You type "tr" into a travel site and want the first 3 matching towns, in alphabetical order.',
      first: 'Collect every town that begins with "tr", sort them, and show 3.',
      hurts: 'For a short beginning like "t" there may be thousands. All are collected and sorted, and three are used.',
      idea: 'All matches live **under one node**. Go there, then walk its branches from a to z. The towns come out sorted by themselves, so stop after 3.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Autocomplete', md: 'Finishing what somebody has begun to type.' },
        { term: 'Alphabetical order', md: 'a before b, and a shorter word before its longer forms: "car" before "cart".' },
        { term: 'Common prefix', md: 'A beginning that all given words share.' },
        { term: 'Root word', md: 'A short word that others are built from: "help" in "helpful".' },
      ],
    },
    {
      t: 'viz',
      algo: 'trie-scene-suggest',
      caption: 'Each node carries the best word below it. Then typing only means reading.',
    },
    {
      t: 'think',
      items: [
        { ask: 'Where are all words that begin with "tr"?', md: 'Below one single node. Everything else can be forgotten after two steps.' },
        { ask: 'In which order do I want them?', md: 'Alphabetical. If I visit the branches from a to z, they come out in that order by themselves.' },
        { ask: 'When may I stop?', md: 'After 3. The other thousands are never touched.' },
        { ask: 'And if people want the most popular first?', md: 'Then the order of the branches does not help. But each node can note its best words in advance.' },
        { ask: 'So what is the method?', md: '**Walk to the prefix, then depth-first from a to z**, stopping early; or keep the best at each node.' },
      ],
    },
    {
      t: 'steps',
      title: 'Words car, cart, cat, dog. Type "ca", show 2',
      items: [
        { title: 'Walk to the prefix', md: 'c, then a. "dog" is out of play from the first step.' },
        { title: 'Look below, a to z', md: 'r comes before t. Go to r.' },
        { title: 'r has a ★', md: 'The first suggestion: car.' },
        { title: 'Below r stands t', md: 'It has a ★. The second suggestion: cart.' },
        { title: 'Stop', md: 'Two found. "cat" was never visited.' },
      ],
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
    {
      t: 'examples',
      items: [
        {
          title: 'The first two',
          ask: 'Words tin, tip, top, ten. Type "t". The first two in alphabetical order?',
          work: ['Below t: e comes before i and o.', 't e n: ten. Then t i n: tin.'],
          answer: 'ten, tin',
        },
        {
          title: 'The common beginning',
          ask: 'flow, flower, flight. How do you read their longest common beginning from the trie?',
          work: ['f has one branch, l has two: o and i.', 'Stop there.'],
          answer: 'fl',
        },
        {
          title: 'Short forms',
          ask: 'Roots: cat, rat. Shorten "the cattle ran".',
          work: ['cattle: c a t reaches a mark: cat.', 'ran: r a, and no branch n.'],
          answer: 'the cat ran',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Search boxes', md: 'They rank by popularity too: each node can keep its few best words ready.' },
        { place: 'Code editors', md: 'The list of names after you type a few letters is a prefix search.' },
        { place: 'Phone keyboards', md: 'They suggest whole words from a few letters.' },
      ],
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
      t: 'why',
      problem: 'In a newspaper grid of letters, 1,000 words are hidden. A word may run in any direction from cell to neighbouring cell.',
      first: 'Take the words one by one, and look through the whole grid for each.',
      hurts: 'That is 1,000 searches. For "care", "card" and "cart" the same c-a-r is found three times over.',
      idea: 'Search for **all words at once**. Walk through the grid and the tree of letters together, and turn back as soon as the tree has no such letter.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Dead end', md: 'A path that no word continues.' },
        { term: 'Backtracking', md: 'Go one step back and try the next direction.' },
        { term: 'Wildcard', md: 'A sign such as `.` that may stand for any letter.' },
        { term: 'Word break', md: 'Cutting a text without spaces into known words.' },
      ],
    },
    {
      t: 'viz',
      algo: 'trie-scene-hidden',
      caption: 'Count the letters read, first word by word, then together.',
    },
    {
      t: 'think',
      items: [
        { ask: 'What is wasted, word by word?', md: '"care", "card" and "cart" walk the same three cells again.' },
        { ask: 'Can one walk serve all words?', md: 'Yes, if at each cell I know which words are still possible.' },
        { ask: 'Which structure knows that?', md: 'The trie. My place in it stands for all words with this beginning.' },
        { ask: 'When do I turn round?', md: 'As soon as the trie has no branch for the next letter. Then no word at all can go this way.' },
        { ask: 'So what is the method?', md: 'Walk through the **grid and the trie at the same time**, mark cells in use, and step back when stuck.' },
      ],
    },
    {
      t: 'steps',
      title: 'Words car, cat and dog; the grid row is x c a t',
      items: [
        { title: 'Start at x', md: 'No word begins with x. One look, and finished.' },
        { title: 'Start at c', md: 'The tree has c. Go on in both.' },
        { title: 'Step to a', md: 'The tree has a below c. Go on.' },
        { title: 'Step to t', md: 'The tree has t, with a ★. Found: cat.' },
        { title: 'What was saved', md: '"car" and "cat" were searched in one walk, and "dog" cost nothing, because no path here begins with d.' },
      ],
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
    {
      t: 'examples',
      items: [
        {
          title: 'A joker',
          ask: 'Words bad, dad, mad. Does ".ad" fit? How many branches are followed at the dot?',
          work: ['The dot allows every branch: b, d, m.', 'Each goes on with a, d.'],
          answer: 'yes; at most 3, and the first hit is enough',
        },
        {
          title: 'Cut a text into words',
          ask: 'Words: rain, bow, rainbow. Can "rainbow" be cut in two ways?',
          work: ['From 0: rain ends at 4, rainbow ends at 7.', 'From 4: bow ends at 7.'],
          answer: 'yes: rainbow, and rain + bow',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Word games', md: 'Programs that find every word on a letter board work this way.' },
        { place: 'Text filters', md: 'Looking for thousands of forbidden words in one pass uses a trie with extra links (Aho–Corasick).' },
        { place: 'Languages without spaces', md: 'Cutting Chinese or Thai text into words can start from a dictionary walk like the word break here.' },
      ],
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
      t: 'why',
      problem: 'XOR compares two numbers bit by bit and writes 1 where they **differ**. In 100,000 numbers, which two differ in the most valuable way?',
      first: 'Try every pair.',
      hurts: 'That is about 5 billion pairs.',
      idea: 'Write the numbers in binary: they are **words made of 0 and 1**. For each number, walk down the tree of all numbers and take the opposite bit wherever you can.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Bit', md: 'One binary digit, 0 or 1.' },
        { term: 'XOR', md: '1 if the two bits differ, 0 if they are equal. 5 XOR 3 = 101 XOR 011 = 110 = 6.' },
        { term: 'High bit', md: 'The bit on the left, worth the most.' },
        { term: 'Binary trie', md: 'A trie whose edges carry only 0 or 1.' },
      ],
    },
    {
      t: 'viz',
      algo: 'trie-scene-lamps',
      caption: 'Choose two numbers. The left lamp counts more than all the others together.',
    },
    {
      t: 'think',
      items: [
        { ask: 'When is a XOR large?', md: 'When the numbers differ as far to the left as possible. A difference at 8 beats differences at 4, 2 and 1 together.' },
        { ask: 'So how should I choose a partner?', md: 'Bit by bit from the left. First keep only those that differ there, if any exist.' },
        { ask: 'Then the next bit?', md: 'The same among those that are left. Each bit divides the group in two.' },
        { ask: 'Which structure has these groups ready?', md: 'A trie. The "words" are the numbers in binary, all equally long, with branches 0 and 1.' },
        { ask: 'So what is the method?', md: 'For each number walk down and **take the opposite bit when it exists**: at most 32 steps instead of n: a **binary trie**.' },
      ],
    },
    {
      t: 'steps',
      title: 'Partner for 5 (101) among 2 (010), 3 (011) and 6 (110)',
      items: [
        { title: 'First bit of 5 is 1', md: 'We want a 0. The numbers 010 and 011 have it. Go there; this earns 4.' },
        { title: 'Second bit is 0', md: 'We want a 1. Both have it. This earns 2.' },
        { title: 'Third bit is 1', md: 'We want a 0. 010 has it. This earns 1.' },
        { title: 'Result', md: 'The partner is 2, and 5 XOR 2 = 4 + 2 + 1 = 7. No pair was tried.' },
        { title: 'If the wanted bit is missing', md: 'Take the other one. That bit of the result is 0, and you go on.' },
      ],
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
    {
      t: 'examples',
      items: [
        {
          title: 'Find the partner',
          ask: 'Numbers 1 (001), 4 (100), 6 (110). The best partner for 1?',
          work: ['First bit 0: we want 1. 4 and 6 have it.', 'Second bit 0: we want 1. Only 6.', 'Third bit 1: we want 0. 6 has it.'],
          answer: '6, and 1 XOR 6 = 7',
        },
        {
          title: 'When the opposite is missing',
          ask: 'Numbers 2 (10) and 3 (11). The best partner for 3?',
          work: ['First bit 1: we want 0, nobody has it. Take 1, worth 0.', 'Second bit 1: we want 0: 2 has it.'],
          answer: '2, and 3 XOR 2 = 1',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Contests', md: '"Maximum XOR" of a pair or of a subarray is a classic of programming contests.' },
        { place: 'Networks', md: 'Some file-sharing networks measure the distance between two computers by XOR, and find near ones bit by bit.' },
      ],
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
