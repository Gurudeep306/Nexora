import type { Page } from '../../../types'

/* ═══════════════════════════════ 1. Why linked lists ═══════════════════════════════ */

export const whyLinkedLists: Page = {
  id: 'why-linked-lists',
  title: 'Why linked lists exist',
  summary: 'Arrays against lists: what a pointer buys you, what it costs, and the one operation where lists win.',
  minutes: 8,
  blocks: [
    {
      t: 'md',
      md: `
        A playlist holds ten million songs. You drop a new one in at position 5,000,000. An array has to slide five million songs one place to the right. What if each song only remembered **which song comes next**?
      `,
    },
    {
      t: 'why',
      problem: 'A music app keeps your queue of songs. You keep tapping "Play next", and every tap puts a song into the middle of the queue.',
      first: 'Keep the songs in an array. It sits in memory as one unbroken row of cells, so the computer can calculate where song 8 is and jump to it.',
      hurts: 'An unbroken row has no gap. To put one song at position 5 of 10 million, about 10 million songs must each move one cell. And when the row is full, all of it must move to a longer free row.',
      idea: 'Stop insisting that neighbours sit side by side. Let each song live anywhere and carry a note that says where the next one is.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Memory address', md: 'The number of one place in memory, like a house number in a street.' },
        { term: 'Node', md: 'One small box that holds a value and the address of the next box.' },
        { term: 'Pointer', md: 'The address kept inside a node. We draw it as an arrow.' },
        { term: 'Head', md: 'The address of the first node. It is the only way into the list.' },
        { term: 'null', md: 'The address of nothing. The last node holds it, to say "the list ends here".' },
      ],
    },
    {
      t: 'md',
      md: `## The way out: stop insisting on neighbours

Let every song live in any free house. Now nobody has to move, but there is a new problem: how do you find the next song?

Give each song a small note with the **address of the next one**. That note is called a **pointer** (or link). Follow the notes and you hear the playlist in order, although the songs are scattered all over the street.`,
    },
    {
      t: 'viz',
      algo: 'll-story-playlist',
      caption: '"Play next" in a music app. No song moves: the new song learns who comes after it, then the current song points to the new one.',
    },
    {
      t: 'think',
      items: [
        { ask: 'What exactly costs so much?', md: 'Not storing the new song, only making room for it. In an array "comes after" means "lies in the next cell", so a change of order is a change of place.' },
        { ask: 'Can the order be kept without the place?', md: 'Yes, if somebody writes it down. A song could carry a note: "after me comes the song at place 7302".' },
        { ask: 'Then what does an insert have to change?', md: 'Only notes. The song before gets a new note, and the new song gets one. The others do not even notice.' },
        { ask: 'What have I lost?', md: 'I can no longer calculate where song 8 is. I must follow 7 notes. So this helps when I change often and jump rarely.' },
        { ask: 'So what is the structure?', md: 'Boxes anywhere in memory, each with a value and a pointer to the next. That is a **linked list**.' },
      ],
    },
    {
      t: 'steps',
      title: 'Play "Night" after "Dawn" in Dawn → Rain → River',
      items: [
        { title: 'The new song gets a free place', md: 'Any free place in memory will do. Night points nowhere yet.' },
        { title: 'Night learns who follows it', md: 'Night points to Rain.' },
        { title: 'Dawn learns its new neighbour', md: 'Dawn points to Night. The list reads Dawn → Night → Rain → River.' },
        { title: 'Count the work', md: 'Two arrows were written, whether the list holds 3 songs or 10 million.' },
      ],
    },
    {
      t: 'md',
      md: `**What you give up.** The songs no longer stand in a row, so nobody can calculate where song 8 lives. You start at the first one and follow the arrows. The next figure shows this trade on the same values: the array jumps, the list walks.`,
    },
    {
      t: 'viz',
      algo: 'll-memory',
      ask: [{ at: 'start', q: 'll-q-ask-hops' }],
      caption: 'Index 8 in both: the array computes the address in one step, the list follows 8 pointers. Change k and compare.',
    },
    {
      t: 'idea',
      md: 'A linked list stores **who comes next**, not where things sit.',
      points: ['Insert or delete next to a node you hold: a couple of pointer writes, O(1)', 'Reach position k: k hops from the head, O(k)', 'The list is its head pointer. Lose it and the list is gone'],
    },
    {
      t: 'md',
      md: `
        ## The node

        Each element lives in its own small box called a **node**: the value, plus a pointer to the next node. The last node points to null. Every code block in this chapter uses these definitions.
      `,
    },
    {
      t: 'code',
      title: 'The node, in all five languages (memorise these — interviews assume them)',
      code: {
        cpp: `struct ListNode {
    int val;
    ListNode* next;
    ListNode(int x) : val(x), next(nullptr) {}
};
// lists are identified by their head pointer:
ListNode* head = nullptr;               // empty list`,
        java: `class ListNode {
    int val;
    ListNode next;
    ListNode(int x) { val = x; }
}
// a list is just its head reference:
ListNode head = null;                   // empty list`,
        python: `class Node:
    __slots__ = ('val', 'next')
    def __init__(self, val, nxt=None):
        self.val = val
        self.next = nxt

head = None                             # empty list`,
        js: `class ListNode {
    constructor(val, next = null) {
        this.val = val;
        this.next = next;
    }
}
let head = null;                        // empty list`,
        c: `struct Node {
    int val;
    struct Node* next;
};
/* allocate: */
struct Node* n = malloc(sizeof(struct Node));
n->val = 42; n->next = NULL;
struct Node* head = NULL;               /* empty list */`,
      },
      note: 'A list is never "the nodes" — it is the head pointer plus whatever the next-chain reaches. Lose the head and the list is gone; break a next and everything after the break is unreachable (a memory leak in C, garbage in managed languages).',
    },
    {
      t: 'md',
      md: `
        ## Who wins where

        An array jumps to any index in one step but must shift elements to make room. A list inserts with two writes once you stand at the spot, but must walk there first. Watch both pay for the same insert.
      `,
    },
    {
      t: 'viz',
      algo: 'll-insert-cost',
      ask: [{ at: 'walk', q: 'll-q-ask-list-writes' }],
      caption: 'The same insert, every unit of work counted: the array shifts the tail one by one; the list walks, then writes twice.',
    },
    {
      t: 'complexity',
      rows: [
        { op: 'access by index', time: 'O(n)', space: 'O(1)', note: 'i hops for index i; arrays do it in O(1)' },
        { op: 'insert/delete at head', time: 'O(1)', space: 'O(1)', note: 'two writes / one write + free' },
        { op: 'insert/delete at a held node', time: 'O(1)', space: 'O(1)', note: 'the list’s signature move' },
        { op: 'search', time: 'O(n)', space: 'O(1)', note: 'no indexing without extra structure' },
        { op: 'traverse whole list', time: 'O(n)', space: 'O(1)', note: 'with a large constant-factor penalty vs arrays' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'A queue at the doctor',
          ask: 'Array of 8 patients. A new one comes in at position 2. How many patients move? How many writes does a list need?',
          work: ['In the array, everyone from position 2 to 7 moves one place: 8 − 2 = 6.', 'In the list: new.next and the next of the patient before.'],
          answer: '6 moves against 2 writes',
        },
        {
          title: 'Read the 100th line',
          ask: 'A text is stored as a linked list of lines. You want line 100. How many arrows do you follow? And in an array?',
          work: ['The head is line 1.', 'From line 1 to line 100 there are 99 arrows.', 'The array calculates the place of line 100 directly.'],
          answer: '99 arrows against 1 step: here the array wins',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Hash maps', md: 'Many of them keep the keys that land in one slot in a short linked list. Java’s `HashMap` does.' },
        { place: 'Free memory', md: 'Many memory allocators keep the free blocks in lists, and unhook one when a program asks for space.' },
        { place: 'Undo history', md: 'Each change points to the one before it, so an editor can walk back.' },
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'Where lists are at work',
      md: 'Music queues, the undo history of an editor, the chains inside a hash map, and the free memory blocks kept by many `malloc` implementations. In each one, items join and leave all the time and nobody asks for "item number 500".',
    },
    {
      t: 'md',
      md: `**The road through this chapter.** First the basic moves: walk, insert, delete, and the dummy node that removes special cases. Then the three big tools: reversing, two speeds, and merging. After that, almost every list question is a mix of these.`,
    },
    {
      t: 'check',
      ids: ['ll-q-mem-why', 'll-q-mem-cost', 'll-q-mem-cache', 'll-q-mem-valid', 'll-q-mem-match', 'll-q-mem-splice', 'll-q-mem-node-bytes'],
    },
    {
      t: 'deeper',
      title: "The full comparison, cache effects and why interviews love lists",
      blocks: [
        {
          t: 'md',
          md: `
            An array stores its elements in one unbroken block of memory. That is its superpower and its trap. The superpower: element $i$ lives at address $\\text{base} + i \\cdot \\text{size}$, one multiply and one add away — **random access is arithmetic**. The trap: the block must be reserved in advance, contiguously, and inserting into the middle means physically dragging every later element one slot right.

            Ask a concrete question. You maintain a playlist of 10 million songs and a user drops a song at position 5,000,000. An array shifts ~5,000,000 elements: milliseconds of pure copying, and if the array is full, a reallocation that copies *everything*. What you actually wanted to change is tiny: *which song comes after which*.

            A **linked list** stores exactly that relationship and nothing else. Each element lives in its own **node** — the value plus a pointer to the next node — allocated wherever memory happens to be free. To insert, you allocate one node and rewrite two pointers. To delete, you rewrite one. **The cost of changing the sequence is independent of the sequence's length.** That single sentence is the entire reason linked lists exist.

            The price: there is no formula for "node 5,000,000". You start at the first node and follow 5,000,000 pointers, each hop landing at an address you could not predict. Random access degrades from O(1) to O(n) — and, worse in practice, each hop is likely a cache miss.
          `,
        },
        {
          t: 'md',
          md: `
            ## Where each structure wins

            | operation | array | singly linked list | why |
            |---|---|---|---|
            | access index $i$ | **O(1)** | O(i) | address arithmetic vs pointer chasing |
            | insert/delete at front | O(n) shift | **O(1)** | shift everything vs rewrite head |
            | insert/delete at back | amortized O(1) | O(n) singly / **O(1)** with tail ptr | append into spare capacity vs find the tail |
            | insert/delete at a **held** position | O(n) shift | **O(1)** | shift the tail vs 1–2 pointer writes |
            | search unsorted | O(n) | O(n) | both must look at everything |
            | memory per element | size | size + pointer (+ allocator overhead) | links are not free |
            | cache behaviour | **excellent** (prefetchable) | poor (scattered nodes) | hardware prefetch loves contiguity |

            Two rows deserve emphasis because they are the whole story:

            1. **"At a held position" is the list's only real win.** If you already have a pointer to the node *before* the change, insert and delete are O(1) with zero data movement. Arrays cannot do better than O(n) there, no matter what. Every genuinely list-shaped problem — splicing streams, LRU eviction, skip-list layers, kernel scheduling queues — exploits exactly this.
            2. **Constant factors matter.** In benchmarks, arrays beat linked lists for almost every *whole-sequence* operation (sum, search, even insertion-heavy workloads) because one cache miss (~100 cycles) costs more than dozens of sequential slot copies. Sedgewick's measurements and Bjarne Stroustrup's famous talk both make this point: *prefer arrays by default; reach for links when the O(1) splice is the actual requirement.*

          `,
        },
        {
          t: 'md',
          md: `
            ## Then why do interviews love them?

            Because they are the purest test of **pointer discipline**. A linked-list bug is never subtle arithmetic — it is a lost node, a broken order of writes, a null dereference on the empty or one-element list. Someone who manipulates five pointers without panicking will manipulate five references, five file handles, or five tree nodes without panicking. Linked lists are where that muscle is built, which is why reversal, cycle detection and merging appear at nearly every company — and why this topic teaches every one of them twice: iteratively *and* with the invariant stated out loud.
          `,
        },
        {
          t: 'callout',
          kind: 'insight',
          title: 'The invariant habit',
          md: `Every correct list algorithm maintains a sentence that is true before each loop iteration and still true after. Reverse: *"left of cur all arrows point backwards; right of cur untouched."* Merge: *"the result is sorted and contains exactly the nodes consumed so far."* State yours before you type. When a list interview goes wrong, it is almost always because the invariant was never written down — and the pointer order that preserves it was guessed.`,
        },
        {
          t: 'callout',
          kind: 'interview',
          md: `**"Why would you ever use a linked list over an array?"** Never answer "insertion is O(1)" alone — the interviewer knows about the cache penalty and is fishing for nuance. Full answer: when you hold a reference to the splice point and mutate the sequence constantly (LRU caches, editor buffers, OS run queues), when elements are large and copying them is expensive but copying a pointer is not, or when you need stable addresses — nodes never move, so external pointers into the structure stay valid across insertions (arrays invalidate every index on realloc).`,
        },
      ],
    },
  ],
}

/* ═══════════════════════════════ 2. Singly linked lists ═══════════════════════════════ */

export const singlyLinked: Page = {
  id: 'singly-linked',
  title: 'The node and the four operations',
  summary: 'Walk and rewire: push front, push back, insert after and delete after, and the write order that keeps the list whole.',
  minutes: 9,
  blocks: [
    {
      t: 'md',
      md: `
        Every list operation is one of two moves: **walk** along the arrows to a spot, or **rewire** one or two arrows. Rewire in the wrong order and half the list vanishes. Which arrow do you write first?
      `,
    },
    {
      t: 'why',
      problem: 'A delivery driver has a chain of 40 stops. Each address slip names only the next stop. During the day stops are added and cancelled.',
      first: 'Rewrite the whole route for every change, as you would shift the cells of an array.',
      hurts: 'One new stop after stop 3 means 37 slips rewritten, although only one connection really changed.',
      idea: 'Change only the slips at the spot. A new stop costs two writes and a cancelled stop costs one. The skill is writing them in the right order.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Traverse', md: 'Visit the nodes one by one, from the head to the end.' },
        { term: 'cur', md: 'The usual name for the pointer to the node you stand on now.' },
        { term: 'Predecessor', md: 'The node just before another one. Its arrow is the one you change.' },
        { term: 'Unlink', md: 'Let an arrow skip a node, so that the walk never reaches it again.' },
      ],
    },
    {
      t: 'viz',
      algo: 'll-scene-stops',
      caption: 'The same change in an array and in a chain. Compare how many slips are written.',
    },
    {
      t: 'think',
      items: [
        { ask: 'What do I hold in my hand?', md: 'Only the first slip. Everything else I reach by following "next". So each task begins with a walk.' },
        { ask: 'Where must I stop walking?', md: 'A change rewrites the arrow that leads **into** the spot. That arrow belongs to the node before. So stop one node early.' },
        { ask: 'Which arrow do I write first?', md: 'Suppose I write Park → Gym first. The only way to Mall is gone. So the new node must hold the rest before anyone lets go.' },
        { ask: 'What about the ends?', md: 'At the front there is no node before: the head itself changes. At the back "next" is null, and the same two writes still work.' },
        { ask: 'So what is the method?', md: 'Walk to the node before, attach the new node to the rest, then attach it to the front. That is **insert**; delete is one write that skips a node.' },
      ],
    },
    {
      t: 'md',
      md: `## Picture a treasure hunt

Each clue tells you only where the **next** clue is. That gives you two rules for everything in this chapter:

- To reach clue 5, you must read clues 1 to 4 first. That is **walking**.
- To add or drop a clue, you change what one clue says. The other clues are never touched. That is **rewiring**.`,
    },
    {
      t: 'steps',
      title: 'Insert 9 after 4 in the list 2 → 4 → 7',
      items: [
        { title: 'Make the new node', md: 'It holds 9 and points nowhere yet. The list is still 2 → 4 → 7.' },
        { title: 'Let 9 point to 7', md: 'Now two arrows lead to 7: one from 4, one from 9. Nothing is lost.' },
        { title: 'Let 4 point to 9', md: 'The list reads 2 → 4 → 9 → 7. Two writes, and nobody moved.' },
        { title: 'Now try the other order', md: 'Write 4 → 9 first and the only arrow to 7 is gone. Nobody knows where 7 lives any more, so the rest of the list is lost.' },
      ],
    },
    {
      t: 'md',
      md: `**Deleting is the same idea backwards.** To remove 4 from 2 → 4 → 7, let 2 point straight to 7. The walk now skips 4. So a delete needs the node **before** the one you remove, because that is the arrow you change.`,
    },
    {
      t: 'viz',
      algo: 'll-insert-delete',
      ask: [{ at: 'save', q: 'll-q-ask-splice-next' }],
      caption: 'Push front, push back, insert after, delete after. The list stays whole at every frame because new.next is written first.',
    },
    {
      t: 'md',
      md: `## Two small uses of the same moves

A walk can carry a result along with it, and a node can be removed even when you do not hold the one before it.`,
    },
    {
      t: 'viz',
      algo: 'll-bin-to-int',
      caption: 'A walk that builds a number: each bit doubles what you have and adds itself. No length needed.',
    },
    {
      t: 'viz',
      algo: 'll-delete-node',
      caption: 'When you hold only the node itself: copy the next value in, then unlink the next node.',
    },
    {
      t: 'idea',
      md: 'When you insert, **point the new node at the rest of the list first**, then point the old node at the new one.',
      points: ['Push front: O(1). Push back without a tail pointer: O(n)', 'Insert or delete after a node you hold: O(1)', 'Anything by value or by index costs a walk'],
    },
    {
      t: 'md',
      md: `
        ## The walk

        Every traversal is the same loop: start at the head, use \`cur\`, move with \`cur = cur.next\`, stop at null. Handle the empty list before anything else.
      `,
    },
    {
      t: 'code',
      title: 'The four primitives (C++ shown; the animation tabs have all five languages)',
      code: {
        cpp: `void pushFront(ListNode*& head, int x) {
    ListNode* n = new ListNode(x);
    n->next = head;            // read-then-write: n learns the old head…
    head = n;                  // …only now may head move
}

void pushBack(ListNode*& head, ListNode*& tail, int x) {
    ListNode* n = new ListNode(x);
    if (!head) { head = tail = n; return; }   // empty list: both pointers
    tail->next = n;
    tail = n;                                 // O(1) WITH a tail pointer
}

void insertAfter(ListNode* p, int x) {
    ListNode* n = new ListNode(x);
    n->next = p->next;         // (1) new node reads the future
    p->next = n;               // (2) then the list is rewired
}

bool deleteAfter(ListNode* p) {
    if (!p->next) return false;
    ListNode* victim = p->next;
    p->next = victim->next;    // skip over
    delete victim;             // C/C++ only; managed runtimes collect
    return true;
}`,
        java: `// Java: pushFront must RETURN the new head (references are by value)
ListNode pushFront(ListNode head, int x) {
    ListNode n = new ListNode(x);
    n.next = head;
    return n;
}
// or mutate a holder object / field instead of returning`,
        python: `def push_front(head, x):
    n = Node(x)
    n.next = head
    return n          # caller rebinds: head = push_front(head, x)`,
        js: `const pushFront = (head, x) => {
    const n = new ListNode(x);
    n.next = head;
    return n;
};`,
        c: `struct Node* push_front(struct Node* head, int x) {
    struct Node* n = malloc(sizeof *n);
    n->val = x;
    n->next = head;
    return n;
}`,
      },
      note: 'Language trap: in Java/Python/JS a function receives a COPY of the head reference. Assigning to the parameter changes nothing outside. Either return the new head (and rebind at the call site) or pass a holder — C++ can take ListNode*& instead. Forgetting this is the #1 "my insertion did nothing" bug.',
    },
    {
      t: 'callout',
      kind: 'pitfall',
      md: `Three crashes cause most list bugs: reading \`cur.next\` when \`cur\` is null, writing \`p.next = n\` before \`n.next = p.next\` (the rest of the list is lost), and forgetting that deleting the head changes the head.`,
    },
    {
      t: 'complexity',
      rows: [
        { op: 'pushFront', time: 'O(1)', space: 'O(1)' },
        { op: 'pushBack (no tail ptr)', time: 'O(n)', space: 'O(1)', note: 'Θ(n²) to build n nodes' },
        { op: 'pushBack (tail ptr)', time: 'O(1)', space: 'O(1)' },
        { op: 'insertAfter(p) / deleteAfter(p)', time: 'O(1)', space: 'O(1)', note: 'p already held' },
        { op: 'insert/delete at index i', time: 'O(i)', space: 'O(1)', note: 'walk dominates' },
        { op: 'search by value', time: 'O(n)', space: 'O(1)' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Insert at the front',
          ask: 'The list is 5 → 8. Put 3 at the front. Which writes?',
          work: ['3.next = head, so 3 points to 5.', 'head = 3.', 'Nobody was walked past.'],
          answer: '3 → 5 → 8, always 2 writes',
        },
        {
          title: 'Cancel the last stop',
          ask: 'A → B → C → D. Delete D while you only hold the head. How far do you walk?',
          work: ['The node before D is C.', 'Walk A, B, C: two arrows.', 'Write C.next = null.'],
          answer: '2 steps and 1 write',
        },
        {
          title: 'Wrong order',
          ask: 'A → B. Someone writes A.next = X first, then X.next = A.next. What comes out?',
          work: ['After the first write, A.next is X.', 'So X.next = A.next means X.next = X.', 'X points to itself and B is lost.'],
          answer: 'an endless loop: A → X → X → …',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Hash map chains', md: 'Adding a key to a full slot is a push at the front, and removing one is an unlink.' },
        { place: 'Task lists in an operating system', md: 'Kernels keep running and waiting tasks in linked lists, because tasks join and leave all the time.' },
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'Draw it first',
      md: 'Before you write a pointer line, draw the boxes and arrows on paper and number the writes. Almost every list bug is visible in that drawing.',
    },
    {
      t: 'check',
      ids: ['ll-q-singly-order', 'll-q-singly-pushback', 'll-q-singly-byvalue', 'll-q-singly-fill', 'll-q-singly-ops', 'll-q-singly-order-steps', 'll-q-singly-build-quad', 'll-q-singly-tail-o1'],
    },
    {
      t: 'deeper',
      title: "Traversal shapes, the full pitfall list and the interview opener",
      blocks: [
        {
          t: 'md',
          md: `
            Every singly linked list operation is one of two shapes: a **walk** (follow next until some condition) and a **splice** (rewrite next pointers). Splices are O(1); walks are O(n). Nearly every cost in this topic is really "how long is the walk, and can it be avoided?"

            ## The four primitives

            **Push front.** The only O(1)-at-the-front operation any basic structure offers besides a deque: allocate, link the new node to the old head, move head.

            **Push back.** Walk to the node whose next is null (the tail), link the new node there. The walk is the cost — O(n) per push, O(n²) to build a list naively. Keeping a **tail pointer** alongside head turns it into O(1); that is what a real queue implementation does (Queues topic).

            **Insert after a held node p.** Two writes — and their ORDER is the first classic bug:

            $$n.\\text{next} \\leftarrow p.\\text{next} \\quad\\text{then}\\quad p.\\text{next} \\leftarrow n.$$

            Reverse the order and $p$'s old successor is unreachable before $n$ ever learns its address: the list is truncated and the tail leaks. **Write the new node's pointer before overwriting anything it needed to read.** This rule generalises to every algorithm in the topic — reversal, splicing, unweaving — and the animations flag every such line.

            **Delete after a held node p.** Remember the victim ($v = p.\\text{next}$), redirect ($p.\\text{next} = v.\\text{next}$), free $v$. Again two reads before any write: you must know the victim and its successor before you overwrite the pointer that leads to them.
          `,
        },
        {
          t: 'md',
          md: `
            ## Traversal — the loop shape that must be automatic

            \`\`\`
            cur ← head
            while cur ≠ null:
                visit(cur)
                cur ← cur.next
            \`\`\`

            Three variants, all of which appear constantly:

            - **Visit-with-previous** (\`while (cur->next)\` looking at \`cur->next\`): needed whenever you might delete or insert around the *current* node, because a singly list has no back pointer. This is why the delete-by-value and partition algorithms carry a \`prev\`.
            - **Lookahead-two** (\`while (cur && cur->next)\` touching \`cur->next->val\`): pairwise work — swap pairs, remove duplicates from a sorted list.
            - **Do-while** (\`do … while (cur != head)\`): circular lists only, where null never arrives (page 4).

            **Cost derivation for building a list.** Pushing $n$ items to the front: $n$ allocations, 2 writes each, no walks — O(n) total. Pushing to the back without a tail pointer: the $i$-th push walks $i-1$ nodes, so total work is $\\sum_{i=1}^{n}(i-1) = \\frac{n(n-1)}{2} \\in \\Theta(n^2)$. With a tail pointer it is O(n) again. That sum is worth remembering — quadratic-by-accident list building is a real bug in real code, and interviewers set it as a trap ("what is the complexity of your buildList function?").
          `,
        },
        {
          t: 'callout',
          kind: 'pitfall',
          title: 'The five crashes',
          md: `1. **Null head.** Every walk needs \`while (cur != null)\`, and every function needs a decision about the empty list — return null? 0? throw? Decide before coding; saying it out loud scores points.
    2. **One-element list.** \`head->next\` is null: swap-pairs, reversal-of-groups, and middle-finding all have a special case hiding here.
    3. **Deleting the head** with prev-based code — prev doesn't exist (fixed by the dummy node, next page).
    4. **Dereferencing after moving**: \`cur = cur->next; use(cur->val)\` when cur is now null.
    5. **Losing the rest of the list** by writing \`p->next = n\` before \`n->next = p->next\`. Read before write, always.`,
        },
        {
          t: 'callout',
          kind: 'interview',
          md: `**Typical opener:** "Implement a linked list with insert/delete/search." The interviewer is watching four things: the empty-list case, the write-order rule, whether you return or mutate head correctly in the language you chose, and whether you free memory in C/C++. Say the invariant aloud ("after this line, the list is whole again") — it converts a coding task into a conversation about correctness. Follow-up to expect: "make pushBack O(1)" → tail pointer → "now make it a queue" → the Queues topic.`,
        },
      ],
    },
  ],
}

/* ═══════════════════════════════ 3. The dummy head ═══════════════════════════════ */

export const dummyHead: Page = {
  id: 'dummy-head',
  title: 'The dummy head',
  summary: 'One extra node before the head removes every special case for deleting or inserting at the front.',
  minutes: 8,
  blocks: [
    {
      t: 'md',
      md: `
        Delete every 2 from 2 → 4 → 2 → 7. The first node is a 2, so the head itself must change, and most bugs live in that special case. One extra node makes it disappear.
      `,
    },
    {
      t: 'why',
      problem: 'A class list is kept as a linked list. You must remove every student who has left, and the very first one may be among them.',
      first: 'Handle the first node separately: move `head` forward while it must go, then walk through the rest with a normal delete.',
      hurts: 'That is two loops for one job, plus an empty-list case when everybody has left. Three places to make a mistake, and tests aim at all three.',
      idea: 'A delete changes the arrow of the node **before**. So give the first node something before it, and the exception disappears.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Special case', md: 'An input that needs its own piece of code. Fewer of them means fewer bugs.' },
        { term: 'Dummy node', md: 'An extra node placed before the head. Its value is never read. It is also called a **sentinel**.' },
        { term: 'prev', md: 'The pointer to the node before the one you are deciding about.' },
      ],
    },
    {
      t: 'viz',
      algo: 'll-scene-train',
      caption: 'Watch the coach you hold on to. It moves on only when the coach behind it is kept.',
    },
    {
      t: 'think',
      items: [
        { ask: 'Where does my code need an "if"?', md: 'Only when the first node goes. All others have a node before them whose arrow I can change.' },
        { ask: 'Can I treat the exception, or remove it?', md: 'Treating it means two loops. Removing it means: give the first node something before it, too.' },
        { ask: 'What could stand there?', md: 'Any box with a next pointer. Its value is never read. Put it in front, and "the head changes" becomes "dummy.next changes".' },
        { ask: 'When may I step forward?', md: 'Only after keeping a node. After a delete, a new neighbour stands behind me, and it may have to go as well.' },
        { ask: 'So what is the method?', md: 'Create a **dummy node**, walk with the node before, and return dummy.next at the end.' },
      ],
    },
    {
      t: 'md',
      md: `## The trick: remove the exception

Think of a train. Every coach is held by the coach in front of it, and the first coach is held by the engine. The engine carries no passengers, but because it is there, **no coach is special**.

The dummy node is that engine. Its value is never read. It only gives the first real node something in front of it.`,
    },
    {
      t: 'steps',
      title: 'Delete every 2 from 2 → 4 → 2 → 7',
      items: [
        { title: 'Add the dummy', md: 'D → 2 → 4 → 2 → 7, with prev standing on D.' },
        { title: 'prev.next is 2: skip it', md: 'D → 4 → 2 → 7. prev stays on D, because the new neighbour has not been checked yet.' },
        { title: 'prev.next is 4: keep it', md: 'Step prev forward onto 4.' },
        { title: 'prev.next is 2: skip it', md: '4 → 7. Then 7 is kept, and the walk ends.' },
        { title: 'Return D.next', md: 'That is 4, the new head. The old head was deleted and no special code was needed.' },
      ],
    },
    {
      t: 'viz',
      algo: 'll-delete-value',
      ask: [{ at: 'cmp', q: 'll-q-ask-prev-stays' }],
      caption: 'Delete every 2 from a list that starts with 2. Watch prev stay put after each delete.',
    },
    {
      t: 'idea',
      md: 'Put a **dummy node before the head**. Now every real node has a node before it, so one loop treats the head like any other node.',
      points: ['Stand on prev and look at prev.next', 'Delete with prev.next = prev.next.next, and prev stays put', 'Return dummy.next, never the old head'],
    },
    {
      t: 'code',
      title: 'Delete-by-value and sorted insert, both sentinel-anchored',
      code: {
        cpp: `// remove every node with value x — head deletions need no special case
ListNode* removeAll(ListNode* head, int x) {
    ListNode dummy(0);                 // stack-allocated sentinel
    dummy.next = head;
    ListNode* prev = &dummy;
    while (prev->next) {
        if (prev->next->val == x)
            prev->next = prev->next->next;   // prev stays: new next unchecked
        else
            prev = prev->next;
    }
    return dummy.next;                 // may be null — all deleted
}

// insert x keeping sorted order; returns (possibly new) head
ListNode* sortedInsert(ListNode* head, int x) {
    ListNode dummy(INT_MIN);
    dummy.next = head;
    ListNode* prev = &dummy;
    while (prev->next && prev->next->val < x)
        prev = prev->next;
    ListNode* n = new ListNode(x);
    n->next = prev->next;
    prev->next = n;
    return dummy.next;
}`,
        java: `ListNode removeAll(ListNode head, int x) {
    ListNode dummy = new ListNode(0);
    dummy.next = head;
    ListNode prev = dummy;
    while (prev.next != null) {
        if (prev.next.val == x)
            prev.next = prev.next.next;
        else
            prev = prev.next;
    }
    return dummy.next;
}`,
        python: `def remove_all(head, x):
    dummy = Node(0)
    dummy.next = head
    prev = dummy
    while prev.next:
        if prev.next.val == x:
            prev.next = prev.next.next
        else:
            prev = prev.next
    return dummy.next`,
        js: `const removeAll = (head, x) => {
    const dummy = new ListNode(0);
    dummy.next = head;
    let prev = dummy;
    while (prev.next) {
        if (prev.next.val === x) prev.next = prev.next.next;
        else prev = prev.next;
    }
    return dummy.next;
};`,
        c: `struct Node* remove_all(struct Node* head, int x) {
    struct Node dummy = {0, NULL};     /* sentinel on the stack */
    dummy.next = head;
    struct Node* prev = &dummy;
    while (prev->next) {
        if (prev->next->val == x) {
            struct Node* victim = prev->next;
            prev->next = victim->next;
            free(victim);
        } else {
            prev = prev->next;
        }
    }
    return dummy.next;
}`,
      },
      note: 'C++/C: prefer a STACK sentinel (ListNode dummy(0)) over new ListNode(0) — no matching delete, no leak on early return. The dummy must never be returned or exposed: callers get dummy.next.',
    },
    {
      t: 'md',
      md: `
        ## Sorted insert

        The dummy also helps insert into a sorted list: move prev while prev.next is smaller than x, then splice x in with two writes. Because the list is sorted, the walk can stop early.
      `,
    },
    {
      t: 'viz',
      algo: 'll-sorted-insert',
      ask: [{ at: 'walk', q: 'll-q-ask-sorted-stop' }],
      caption: 'Insert 16 into a sorted list: prev walks while the next value is smaller, then two writes splice it in.',
    },
    {
      t: 'viz',
      algo: 'll-zero-sum',
      caption: 'The dummy again, with a map: equal prefix sums mean the nodes between them add up to zero.',
    },
    {
      t: 'steps',
      title: 'Dummy-head discipline (four rules)',
      items: [
        { title: 'Create', md: 'First line of the function: `dummy.next = head`. Stack-allocate in C++/C.' },
        { title: 'Walk with prev', md: 'The loop variable is always the node BEFORE the one under inspection — `prev->next` is the candidate. Never walk with the candidate itself when you might unlink it.' },
        { title: 'Do not advance past a deletion', md: 'After `prev->next = prev->next->next`, the NEW `prev->next` has never been examined. Advancing prev here is the classic "missed consecutive duplicates" bug (deleting 2-2-2 removes only the first).' },
        { title: 'Return dummy.next', md: 'Not `head` — head may have been deleted. Not `dummy` — the sentinel is scaffolding, not data.' },
      ],
    },
    {
      t: 'complexity',
      rows: [
        { op: 'removeAll(head, x)', time: 'O(n)', space: 'O(1)', note: 'one pass; dummy is constant space' },
        { op: 'sortedInsert', time: 'O(n) worst / O(1) best', space: 'O(1)', note: 'linear scan + 2 writes' },
        { op: 'delete head (with sentinel)', time: 'O(1)', space: 'O(1)', note: 'no longer a special case' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Everyone has left',
          ask: 'Delete every 7 from 7 → 7 → 7. What does dummy.next hold at the end?',
          work: ['Behind D stands 7: skip it.', 'Again 7: skip it, and once more.', 'Behind D is null now.'],
          answer: 'null, the empty list, with no extra "if"',
        },
        {
          title: 'Keep prices in order',
          ask: 'Insert 1 into 3 → 5 → 9, which must stay sorted. Where does prev stop?',
          work: ['Start at the dummy. prev.next is 3, and 3 < 1 is false.', 'So prev does not move.', '1.next = 3, dummy.next = 1.'],
          answer: '1 → 3 → 5 → 9; the front was no special case',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Library code', md: 'Java’s `LinkedHashMap` once used such a header node, and the Linux kernel’s lists still have a head that carries no data.' },
        { place: 'LRU cache', md: 'The Design chapter puts a dummy at both ends, so adding and removing never meet a null.' },
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'When to add one',
      md: 'Whenever the first node might be removed, replaced or not known yet: deleting by value, merging two lists, building a result list, reversing a part that may start at the head.',
    },
    {
      t: 'check',
      ids: ['ll-q-dummy-why', 'll-q-dummy-return', 'll-q-dummy-consecutive', 'll-q-dummy-fill', 'll-q-dummy-multi', 'll-q-dummy-sorted-numeric', 'll-q-dummy-leak'],
    },
    {
      t: 'deeper',
      title: "Counting the special cases, sorted insert in detail and the interview version",
      blocks: [
        {
          t: 'md',
          md: `
            Look at any deletion or insertion algorithm written without a sentinel and count its cases:

            - deleting the first occurrence of a value: *if it is the head, move head; else fix prev->next.*
            - inserting into a sorted list: *if smaller than the head, it becomes the head; else splice after prev.*
            - swapping pairs: *if the first pair moves, head changes.*

            Every one of these is the same awkwardness: **the head has no node before it**, so "fix the previous node's next" has nothing to fix. Code that special-cases it doubles in length and doubles in bug surface — the head branch is exactly the branch that runs on one-element lists, the ones people test last.

            ## The fix

            Allocate one extra node, the **dummy** (sentinel, sentinel head, fake head), whose next is the real head. Now *every* real node has a node before it, and "fix prev->next" works uniformly — including when prev is the dummy. At the end, return \`dummy.next\` and let the dummy die.

            The invariant upgrades too. Without a dummy: *"the prefix up to prev is correct."* With one: *"the prefix up to prev is correct, and prev might be the dummy — no case analysis needed."*
          `,
        },
        {
          t: 'md',
          md: `
            ## Why sorted insert stops early

            On a sorted list, the walk condition is \`prev->next->val < x\`: the first node that is $\\ge x$ is exactly where $x$ belongs. Correctness is the invariant *every node up to prev is < x; every node from prev->next on is ≥ x*, so splicing between them keeps the list sorted — including ties, which land after the equals (stable). On an **unsorted** list no early stop exists: you must reach the end to know the insertion point is the end, so unsorted insert-at-position and sorted insert differ only in the loop condition, but that condition is what makes binary-search-like behaviour possible at all. (A sorted list still cannot binary search — you cannot jump to the middle. Skip lists, an advanced topic, add express lanes to fix precisely that.)

            **Cost:** sorted insert is O(n) worst case (x is the new maximum), O(1) best (x is the new minimum), average O(n) for random data — the walk is a linear scan. The win over a sorted *array* is that the splice itself moves nothing: an array pays another O(n) in element shifts on top of the O(n) search (binary search helps the array's search, not its shifting).
          `,
        },
        {
          t: 'callout',
          kind: 'pitfall',
          title: 'When the dummy bites back',
          md: `The dummy makes prev-based code uniform, but it must not **escape**. Two real bugs: returning \`dummy\` instead of \`dummy.next\` (callers see a ghost leading 0 — judges report "wrong answer on every test"), and heap-allocating the dummy in C++ then returning early on some path (leak). Also, a stack dummy's address is fine to store in pointers *within the call* — it dies with the frame, and so does every pointer to it.`,
        },
        {
          t: 'callout',
          kind: 'interview',
          md: `**"Remove all nodes with value k."** The interviewer wants to see whether you special-case the head (fine, but longer) or reach for the dummy (better). Announce it: "I'll use a sentinel so head-deletion isn't a case." Follow-ups: "remove only the first occurrence" (break after one deletion), "remove duplicates from a SORTED list" (compare prev->next with prev->next->next instead of a value), "…so that only DISTINCT values remain, even non-adjacent ones" (needs a hash set — Hashing topic). The dummy is the through-line in all of them.`,
        },
      ],
    },
  ],
}

/* ═══════════════════════════════ 4. Doubly & circular lists ═══════════════════════════════ */

export const doublyCircular: Page = {
  id: 'doubly-circular',
  title: 'Doubly and circular lists',
  summary: 'A prev pointer for O(1) deletes, a ring with no end, and the Josephus problem.',
  minutes: 10,
  blocks: [
    {
      t: 'md',
      md: `
        In a singly list a node cannot see the node behind it, so deleting it means walking from the head. Give every node a second pointer, **prev**, and that walk is gone. Join the tail back to the head and the list becomes a ring.
      `,
    },
    {
      t: 'why',
      problem: 'You swipe through 500 photos. You go forward to photo 200, then want to see 199 again. Then you delete the one on the screen.',
      first: 'Use a singly linked list. To find the photo before this one, start at photo 1 and walk.',
      hurts: 'One swipe back costs 198 steps. Deleting costs the same walk, because you must change the arrow of the photo before it.',
      idea: 'Let every photo know both neighbours. Stepping back is one hop, and a delete finds both of its neighbours at once.',
    },
    {
      t: 'terms',
      items: [
        { term: 'prev', md: 'A second arrow in each node, to the node before it.' },
        { term: 'Doubly linked list', md: 'A list whose nodes have both `next` and `prev`.' },
        { term: 'Circular list', md: 'A list whose last node points back to the first. It has no end and no null.' },
        { term: 'Head and tail', md: 'The first and the last node.' },
      ],
    },
    {
      t: 'viz',
      algo: 'll-scene-photos',
      caption: 'One swipe back: a whole walk with one arrow, one hop with two.',
    },
    {
      t: 'think',
      items: [
        { ask: 'Why is a step back so expensive?', md: 'Every arrow leads forward. To find who points to me, I must ask everyone from the start.' },
        { ask: 'What could a node remember to help?', md: 'Its own neighbour behind. One more pointer per node, and "who is before me?" is answered at once.' },
        { ask: 'What does that change for a delete?', md: 'The node knows both neighbours, so it can join them itself. Before, I needed a walk to find the left one.' },
        { ask: 'What does it cost?', md: 'More memory, and every change must keep both directions true. An insert writes 4 pointers instead of 2.' },
        { ask: 'And if there is no real end?', md: 'In a circle of players the last one is followed by the first. Let its arrow say so: a **circular list**. With both neighbours known it is a **doubly linked list**.' },
      ],
    },
    {
      t: 'steps',
      title: 'Delete 7 from 4 ⇄ 7 ⇄ 9, holding only 7',
      items: [
        { title: 'Ask 7 for its neighbours', md: 'prev is 4 and next is 9. No search was needed.' },
        { title: 'Forward arrow', md: 'Let 4.next point to 9.' },
        { title: 'Backward arrow', md: 'Let 9.prev point to 4. Now 4 ⇄ 9.' },
        { title: 'What it cost', md: 'Two writes. The price was paid earlier: one more pointer in every node, and four writes for an insert.' },
      ],
    },
    {
      t: 'md',
      md: `
        ## Doubly linked

        Each node has \`next\` and \`prev\`. Inserting writes four pointers; deleting a node you hold rewires its two neighbours. The new node learns its neighbours first, so the list is never broken.
      `,
    },
    {
      t: 'viz',
      algo: 'll-doubly-ops',
      ask: [{ at: 'nfirst', q: 'll-q-ask-dll-writes' }],
      caption: 'Insert at index 6, then delete the new node: four writes to insert, two to delete.',
    },
    {
      t: 'code',
      title: 'Doubly linked insert-between and delete — the exact write order',
      code: {
        cpp: `struct DNode { int val; DNode* prev; DNode* next;
               DNode(int x) : val(x), prev(nullptr), next(nullptr) {} };

// insert n strictly between a and b (= a->next); b may be null (tail insert)
void insertBetween(DNode* a, DNode* b, DNode* n) {
    n->prev = a;               // (1) new node learns both neighbours…
    n->next = b;               // (2) …before any existing link is touched
    a->next = n;               // (3) forward chain sees n
    if (b) b->prev = n;        // (4) backward chain sees n (b null ⇒ n is tail)
}

// delete held node d; head/tail are by-reference so extremes can move
void erase(DNode*& head, DNode*& tail, DNode* d) {
    if (d->prev) d->prev->next = d->next;   else head = d->next;
    if (d->next) d->next->prev = d->prev;   else tail = d->prev;
    delete d;
}`,
        java: `static class DNode { int val; DNode prev, next; DNode(int x) { val = x; } }

static void insertBetween(DNode a, DNode b, DNode n) {
    n.prev = a; n.next = b;        // new node first
    a.next = n;
    if (b != null) b.prev = n;
}

static DNode erase(DNode head, DNode d) {     // returns (possibly new) head
    if (d.prev != null) d.prev.next = d.next; else head = d.next;
    if (d.next != null) d.next.prev = d.prev;
    return head;
}`,
        python: `class DNode:
    __slots__ = ('val', 'prev', 'next')
    def __init__(self, x):
        self.val, self.prev, self.next = x, None, None

def insert_between(a, b, n):
    n.prev, n.next = a, b
    a.next = n
    if b: b.prev = n

def erase(head, d):
    if d.prev: d.prev.next = d.next
    else:      head = d.next
    if d.next: d.next.prev = d.prev
    return head`,
        js: `class DNode {
    constructor(x) { this.val = x; this.prev = null; this.next = null; }
}
const insertBetween = (a, b, n) => {
    n.prev = a; n.next = b;
    a.next = n;
    if (b) b.prev = n;
};
const erase = (head, d) => {
    if (d.prev) d.prev.next = d.next; else head = d.next;
    if (d.next) d.next.prev = d.prev;
    return head;
};`,
        c: `struct DNode { int val; struct DNode *prev, *next; };

void insert_between(struct DNode* a, struct DNode* b, struct DNode* n) {
    n->prev = a; n->next = b;
    a->next = n;
    if (b) b->prev = n;
}

struct DNode* erase(struct DNode* head, struct DNode* d) {
    if (d->prev) d->prev->next = d->next; else head = d->next;
    if (d->next) d->next->prev = d->prev;
    free(d);
    return head;
}`,
      },
      note: 'Why write n’s pointers FIRST? Between writes (1)–(2) and (3)–(4) the structure is inconsistent; doing them in this order means the new node is fully informed before the old links move, and a concurrent reader walking either direction never lands on a half-built node (this is exactly how lock-free list algorithms order their writes, with CAS instead of assignment).',
    },
    {
      t: 'idea',
      md: 'A **prev** pointer lets you delete any node you hold in O(1). A **ring** has no null at the end, so a walk stops when it comes back to the start.',
      points: ['Doubly insert: 4 writes. Doubly delete: 2 writes', 'Walk a ring with do … while (cur != head)', 'Doubly list + hash map = LRU cache (the Design chapter)'],
    },
    {
      t: 'md',
      md: `
        ## Circular lists and Josephus

        In a ring the tail points back to the head. People stand in a circle and every k-th person leaves: in a ring, each removal is a single pointer write.
      `,
    },
    {
      t: 'steps',
      title: 'Five people, every 2nd one leaves',
      items: [
        { title: 'The circle is 1 2 3 4 5', md: 'Start counting at 1. The 2nd person is 2, so 2 leaves.' },
        { title: 'Count again from 3', md: '3 is one, 4 is two. 4 leaves. Left: 1 3 5.' },
        { title: 'Count again from 5', md: '5 is one, 1 is two. 1 leaves. Left: 3 5.' },
        { title: 'Count again from 3', md: '3 is one, 5 is two. 5 leaves, and 3 is the last one standing.' },
      ],
    },
    {
      t: 'viz',
      algo: 'll-circular-build',
      caption: 'Build a ring one node at a time, then walk it. The walk stops when it comes back to the head.',
    },
    {
      t: 'viz',
      algo: 'll-josephus',
      ask: [{ at: 'start', q: 'll-q-ask-josephus-first' }],
      caption: 'Ten people, every 4th leaves. Each removal is one pointer write. Try other n and k.',
    },
    {
      t: 'code',
      title: 'Josephus — both the list simulation and the O(n) recurrence',
      code: {
        cpp: `// simulation: O(n·k) pointer hops
int josephusSim(int n, int k) {
    Node* head = new Node(1); head->next = head;
    Node* tail = head;
    for (int v = 2; v <= n; v++) {
        tail->next = new Node(v);
        tail = tail->next;
        tail->next = head;                 // ring stays closed
    }
    Node* cur = head;
    while (cur->next != cur) {             // more than one left
        for (int i = 1; i < k; i++) cur = cur->next;   // count k incl. cur
        Node* victim = cur->next;
        cur->next = victim->next;
        delete victim;
        cur = cur->next;                   // counting resumes after victim
    }
    return cur->val;
}
// recurrence: O(n) time, O(1) space — 1-based answer
int josephus(int n, int k) {
    int seat = 0;                          // J(1, k) = 0
    for (int size = 2; size <= n; size++)
        seat = (seat + k) % size;          // J(size) = (J(size-1)+k) mod size
    return seat + 1;
}`,
        java: `static int josephus(int n, int k) {
    int seat = 0;
    for (int size = 2; size <= n; size++)
        seat = (seat + k) % size;
    return seat + 1;
}`,
        python: `def josephus(n, k):
    seat = 0                      # J(1, k) = 0
    for size in range(2, n + 1):
        seat = (seat + k) % size
    return seat + 1               # 1-based`,
        js: `const josephus = (n, k) => {
    let seat = 0;
    for (let size = 2; size <= n; size++) seat = (seat + k) % size;
    return seat + 1;
};`,
        c: `int josephus(int n, int k) {
    int seat = 0;
    for (int size = 2; size <= n; size++)
        seat = (seat + k) % size;
    return seat + 1;
}`,
      },
      note: 'For k = 2 there is an even slicker closed form: write n = 2^m + l with 0 ≤ l < 2^m; the survivor (1-based) is 2l + 1. Deriving it from the binary representation is a lovely exercise — rotating the leading bit to the end doubles-and-adds-one, exactly what the recurrence does for k = 2.',
    },
    {
      t: 'complexity',
      rows: [
        { op: 'doubly: delete a HELD node', time: 'O(1)', space: '—', note: 'the prev pointer’s entire purpose' },
        { op: 'doubly: insert between held a and b', time: 'O(1)', space: '—', note: 'four writes' },
        { op: 'doubly: walk backward from tail', time: 'O(n)', space: '—', note: 'impossible in a singly list' },
        { op: 'circular: rotate right by k', time: 'O(n)', space: 'O(1)', note: 'ring + one cut (page 11)' },
        { op: 'Josephus by simulation', time: 'O(n·k)', space: 'O(n)', note: 'n unlinks, k hops each' },
        { op: 'Josephus by recurrence', time: 'O(n)', space: 'O(1)', note: 'or O(1) closed form for k = 2' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Close a browser tab',
          ask: 'Tabs: Mail ⇄ News ⇄ Shop. You close News. Which pointers are written?',
          work: ['News names Mail and Shop.', 'Mail.next = Shop.', 'Shop.prev = Mail.'],
          answer: '2 writes, and no search',
        },
        {
          title: 'Insert between two',
          ask: 'Put 6 between 4 ⇄ 9. How many pointers change?',
          work: ['6.prev = 4 and 6.next = 9.', '4.next = 6 and 9.prev = 6.'],
          answer: '4 writes',
        },
        {
          title: 'A counting-out game',
          ask: 'Children 1 2 3 4 stand in a circle, and every 3rd leaves. Who is left?',
          work: ['1, 2, 3: child 3 leaves.', 'Go on from 4: 4, 1, 2. Child 2 leaves.', 'Go on from 4: 4, 1, 4. Child 4 leaves.'],
          answer: 'child 1',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Browser tabs and photo viewers', md: 'Moving one step either way needs both neighbours.' },
        { place: 'LRU cache', md: 'A used item is unhooked from the middle and moved to the end, in O(1).' },
        { place: 'Turn-based games', md: 'After the last player comes the first again: a circular list.' },
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'Which one do I need?',
      md: 'Only walking forward: singly. Must delete a node you already hold, or walk both ways: doubly. Turns that repeat for ever: circular.',
    },
    {
      t: 'check',
      ids: ['ll-q-doubly-writes', 'll-q-doubly-why', 'll-q-circular-walk', 'll-q-josephus-numeric', 'll-q-josephus-k2', 'll-q-doubly-circular-multi', 'll-q-doubly-lru'],
    },
    {
      t: 'deeper',
      title: "Why prev costs memory, circular walks, Josephus maths and the LRU preview",
      blocks: [
        {
          t: 'md',
          md: `
            A singly list's deepest limitation: given a node, you cannot find its predecessor without an O(n) walk from the head. Deletion shows the cost — \`deleteAfter(p)\` is O(1), but "delete THIS node" is O(n) unless you happen to hold the node before it.

            A **doubly linked list** stores \`prev\` beside \`next\` in every node:

            \`\`\`
            struct DNode { int val; DNode* prev; DNode* next; };
            \`\`\`

            Now deleting a **held** node touches exactly its two neighbours:

            $$p.\\text{next} \\leftarrow d.\\text{next}, \\qquad (d.\\text{next}).\\text{prev} \\leftarrow p$$

            (with the two null cases: $d$ is head, $d$ is tail). **O(1), no walk, given the node.** This is not a curiosity — it is the mechanism under LRU caches (evict any held entry instantly), browser histories (go back), text-editor buffers (cursor moves both ways), and every deque implementation in every standard library: C++ \`std::list\`, Java \`LinkedList\` and \`ArrayDeque\`'s cousin designs, Python's \`collections.deque\`.

            The bill: an extra pointer per node (8 bytes on 64-bit — often more than the payload itself for ints), two writes per link instead of one, and more invariants to keep consistent. **A doubly list is only correct if prev and next agree at every moment**: $u.\\text{next} = v \\iff v.\\text{prev} = u$.
          `,
        },
        {
          t: 'md',
          md: `
            ## Circular lists

            A **circular** list connects the tail back to the head (singly: \`tail->next = head\`; doubly: also \`head->prev = tail\`). There is no null anywhere. What changes:

            - **Traversal** can never test for null. The stop rule is identity: \`do { … cur = cur->next; } while (cur != head);\` — or keep a count. A \`while (cur)\` loop on a circular list is an infinite loop, and on a *corrupted* singly list (an accidental cycle) it is the hang you must detect with Floyd's algorithm (page 7).
            - **There is no "end"** to fall off, which makes rotation natural: to rotate a list, close the ring, walk to the new tail, cut once (page 11 animates exactly this).
            - **Head choice is arbitrary** — the ring is the structure; "head" is just where you started looking. Circular doubly lists often keep a distinguished sentinel node instead (the design inside many STL implementations), so "empty" means \`sentinel->next == sentinel\`.

            ### Where they earn their keep

            Round-robin scheduling (the OS cycles through runnable processes forever), multiplayer turn order, ring buffers conceptually (though real ring buffers use an array + modular indices — Queues topic), buffer pools, and any "next after the last is the first" domain. The Josephus problem below is the classic exercise.

            ## Josephus — elimination on a ring

            $n$ people stand in a circle; counting starts at person 1 and every $k$-th person is eliminated; the survivor wins. On a circular list: hold \`cur\` at the person *before* the next victim, count $k-1$ hops, unlink \`cur->next\` in O(1), repeat until one node remains. Each elimination is one pointer write — an array would shift O(n) per elimination for $O(n^2)$ total.

            There is also a beautiful O(n) recurrence with no structure at all. Number seats $0 \\dots n-1$. After the first elimination (seat $(k-1) \\bmod n$), the circle "restarts" at seat $k \\bmod n$, and the remaining problem is the same game on $n-1$ people with a rotation:

            $$J(1, k) = 0, \\qquad J(n, k) = \\big(J(n-1, k) + k\\big) \\bmod n.$$

            *Why it is correct:* map the survivor's seat $s$ in the $(n-1)$-game back to the original numbering: after removing seat $(k-1)\\bmod n$, seat $j$ of the smaller game is seat $(j + k) \\bmod n$ of the original — unwinding that shift one elimination at a time gives the recurrence. Add 1 at the end for 1-based answers.
          `,
        },
        {
          t: 'callout',
          kind: 'pitfall',
          title: 'Asymmetric updates',
          md: `The #1 doubly-list bug: updating \`next\` and forgetting \`prev\` (or vice versa). The list still "works" walking forward and fails mysteriously walking backward — often many operations later. Discipline: every splice is FOUR writes for insert (n.prev, n.next, a.next, b.prev) and TWO for delete (p.next, q.prev); count them in your head as you write. The second bug: on a circular list, testing \`cur->next != nullptr\` — it never is. The stop condition must compare against head (or count nodes).`,
        },
        {
          t: 'callout',
          kind: 'interview',
          md: `**"Design an LRU cache"** (the single most asked design question) is a doubly-list problem wearing a hashmap costume: hashmap for O(1) lookup, doubly list for O(1) move-to-front and evict-from-back. We build the list half here and the full cache in the Hashing topic — but the reason the list must be DOUBLY is exactly this page: on a cache hit you hold the node and must unlink it in O(1), which a singly list cannot do. Also expect: "flatten a multilevel doubly list" (page 11) and "insert into a sorted circular doubly list" (the tricky case: where does the new maximum go? between tail and head — and when is the list one node?).`,
        },
      ],
    },
  ],
}
