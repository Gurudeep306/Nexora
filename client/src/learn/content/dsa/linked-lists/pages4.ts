import type { Page } from '../../../types'

/* ═══════════════════════════════ 12. Lists with extra pointers ═══════════════════════════════ */

export const extraPointers: Page = {
  id: 'extra-pointers',
  title: 'Copying with random pointers',
  summary: 'Deep-copy a list whose nodes point anywhere, flatten child lists with a stack, and add numbers stored as digit lists.',
  minutes: 10,
  blocks: [
    {
      t: 'md',
      md: `
        Every node now has two pointers: next, and **random**, which can point at any node or at null. Make a full copy in which no copied node points into the original. The catch: a random target may not be copied yet.
      `,
    },
    {
      t: 'why',
      problem: 'Each student in a class names one best friend, who may be anyone. For a play you need a double of every student, and each double’s friend must be a double.',
      first: 'Walk through the class and make the doubles one by one, setting the friend as you go.',
      hurts: 'You copy Asha. Her friend is Ravi, but Ravi’s double does not exist yet. Point to the real Ravi, and the copy is tied to the original.',
      idea: 'First make **all** the doubles, in a way that lets you find anyone’s double. Then set the friends.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Deep copy', md: 'A copy that shares nothing with the original.' },
        { term: 'random', md: 'The extra arrow. It may lead forwards, backwards, to itself or to null.' },
        { term: 'Weave', md: 'Put each copied node directly behind its original.' },
        { term: 'Child list', md: 'A whole list hanging from one node.' },
      ],
    },
    {
      t: 'viz',
      algo: 'll-scene-friends',
      caption: 'The upper row is the class, the lower row its doubles. No arrow may cross at the end.',
    },
    {
      t: 'think',
      items: [
        { ask: 'Why does copying in one walk fail?', md: 'A friend may stand further on. Their double does not exist yet when I need it.' },
        { ask: 'What if I separate the two jobs?', md: 'First make all doubles, then set the friends. In the second walk everybody exists.' },
        { ask: 'Now what is missing?', md: 'A way from a real student to their double. I could keep a register: original → double.' },
        { ask: 'Can the list itself be the register?', md: 'Yes. Put each double directly behind its original. Then "the double of X" is simply X.next.' },
        { ask: 'So what is the method?', md: '**Two walks**: create, then connect, with a hash map or with the doubles woven into the list, and pull the lists apart at the end.' },
      ],
    },
    {
      t: 'md',
      md: `## Two ways to know "who is the double of X?"

- **A register.** Make all doubles first and note original → double in a hash map. Then fill in the friends by looking them up. Simple, O(n) extra memory.
- **Stand next to your double.** Put every double directly **behind** its original. Then nobody needs a register: the double of X is always \`X.next\`.`,
    },
    {
      t: 'steps',
      title: 'The three passes on A → B, where A.random = B',
      items: [
        { title: 'Weave', md: 'A → A′ → B → B′.' },
        { title: 'Set the randoms', md: 'A.random is B, so A′.random = B.next, which is B′.' },
        { title: 'Unweave', md: 'Pull the two lists apart: A → B and A′ → B′. The original is as it was.' },
      ],
    },
    {
      t: 'viz',
      algo: 'll-copy-random',
      ask: [{ at: 'random', nth: 2, q: 'll-q-ask-random' }],
      caption: 'Weave copies in, set each copy\'s random one hop past the original\'s, then unweave.',
    },
    {
      t: 'idea',
      md: '**Weave each copy right after its original.** Then the copy of any node X is X.next, so copy.random = original.random.next.',
      points: ['Pass 1 inserts copies, pass 2 sets randoms, pass 3 unweaves', 'A hash map from original to copy is the simpler O(n)-memory answer', 'Restore the original list before returning'],
    },
    {
      t: 'code',
      title: 'The weave (five languages) — flatten and add in three, animation tabs have the rest',
      code: {
        cpp: `Node* copyRandomList(Node* head) {
    if (!head) return nullptr;
    for (Node* u = head; u; u = u->next->next) {     // pass 1: weave
        Node* c = new Node(u->val);
        c->next = u->next;
        u->next = c;
    }
    for (Node* u = head; u; u = u->next->next)       // pass 2: randoms
        u->next->random = u->random ? u->random->next : nullptr;
    Node dummy(0); Node* tail = &dummy;              // pass 3: unweave
    for (Node* u = head; u; u = u->next) {
        Node* c = u->next;
        u->next = c->next;                           // original healed…
        tail->next = c; tail = c;                    // …clone collected
    }
    return dummy.next;
}`,
        java: `Node copyRandomList(Node head) {
    if (head == null) return null;
    for (Node u = head; u != null; u = u.next.next) {
        Node c = new Node(u.val);
        c.next = u.next; u.next = c;
    }
    for (Node u = head; u != null; u = u.next.next)
        u.next.random = (u.random != null) ? u.random.next : null;
    Node dummy = new Node(0), tail = dummy;
    for (Node u = head; u != null; u = u.next) {
        Node c = u.next;
        u.next = c.next;
        tail.next = c; tail = c;
    }
    return dummy.next;
}`,
        python: `def copy_random_list(head):
    if not head: return None
    u = head
    while u:                              # weave
        c = Node(u.val)
        c.next = u.next
        u.next = c
        u = c.next
    u = head
    while u:                              # randoms
        u.next.random = u.random.next if u.random else None
        u = u.next.next
    dummy = Node(0); tail = dummy         # unweave
    u = head
    while u:
        c = u.next
        u.next = c.next
        tail.next = c; tail = c
        u = u.next
    return dummy.next`,
        js: `const copyRandomList = (head) => {
    if (!head) return null;
    for (let u = head; u; u = u.next.next) {
        const c = new Node(u.val);
        c.next = u.next; u.next = c;
    }
    for (let u = head; u; u = u.next.next)
        u.next.random = u.random ? u.random.next : null;
    const dummy = new Node(0); let tail = dummy;
    for (let u = head; u; u = u.next) {
        const c = u.next;
        u.next = c.next;
        tail.next = c; tail = c;
    }
    return dummy.next;
};`,
        c: `/* C has no Node class; assume struct RNode { int val; struct RNode *next, *random; }; */
struct RNode* copy_random_list(struct RNode* head) {
    for (struct RNode* u = head; u; u = u->next->next) {
        struct RNode* c = malloc(sizeof *c);
        c->val = u->val;
        c->next = u->next; u->next = c;
    }
    for (struct RNode* u = head; u; u = u->next->next)
        u->next->random = u->random ? u->random->next : NULL;
    struct RNode dummy = {0, NULL, NULL};
    struct RNode* tail = &dummy;
    for (struct RNode* u = head; u; u = u->next) {
        struct RNode* c = u->next;
        u->next = c->next;
        tail->next = c; tail = c;
    }
    return dummy.next;
}`,
      },
      note: 'The unweave loop advances u = u->next AFTER healing — at that moment u->next is already the NEXT ORIGINAL, so the stride is right without the ->next->next dance. Getting this stride wrong (advancing into a clone) is the classic weave bug; the animation shows both chains separating frame by frame.',
    },
    {
      t: 'md',
      md: `
        ## Child pointers and digit lists

        Two more shapes: a node with a **child** list (flatten it with a stack of places to come back to), and a list whose nodes are the **digits** of a number (add two of them with a carry).
      `,
    },
    {
      t: 'viz',
      algo: 'll-flatten',
      caption: 'A child list pauses the walk: push the place to come back to, finish the child, pop and carry on.',
    },
    {
      t: 'viz',
      algo: 'll-add-numbers',
      caption: 'Add digit by digit from the heads with a carry. Try 9 9 9 plus 1.',
    },
    {
      t: 'code',
      title: 'Flatten a multilevel list, and add two digit lists',
      code: {
        cpp: `Node* flatten(Node* head) {
    Node* cur = head;
    stack<Node*> st;
    while (cur) {
        if (cur->child) {
            if (cur->next) st.push(cur->next);       // return point
            cur->next = cur->child;
            cur->child->prev = cur;
            cur->child = nullptr;
        }
        if (!cur->next && !st.empty()) {             // level exhausted
            Node* resume = st.top(); st.pop();
            cur->next = resume;
            resume->prev = cur;
        }
        cur = cur->next;
    }
    return head;
}

ListNode* addTwoNumbers(ListNode* a, ListNode* b) {
    ListNode dummy(0); ListNode* tail = &dummy;
    int carry = 0;
    while (a || b || carry) {                        // ragged ends + final carry
        int s = carry + (a ? a->val : 0) + (b ? b->val : 0);
        carry = s / 10;
        tail->next = new ListNode(s % 10);
        tail = tail->next;
        if (a) a = a->next;
        if (b) b = b->next;
    }
    return dummy.next;
}`,
        python: `def flatten(head):
    cur, stack = head, []
    while cur:
        if cur.child:
            if cur.next: stack.append(cur.next)
            cur.next = cur.child
            cur.child.prev = cur
            cur.child = None
        if not cur.next and stack:
            resume = stack.pop()
            cur.next = resume
            resume.prev = cur
        cur = cur.next
    return head

def add_two_numbers(a, b):
    dummy = Node(0); tail = dummy; carry = 0
    while a or b or carry:
        s = carry + (a.val if a else 0) + (b.val if b else 0)
        carry, digit = divmod(s, 10)
        tail.next = Node(digit); tail = tail.next
        a = a.next if a else None
        b = b.next if b else None
    return dummy.next`,
        java: `Node flatten(Node head) {
    Node cur = head;
    Deque<Node> st = new ArrayDeque<>();
    while (cur != null) {
        if (cur.child != null) {
            if (cur.next != null) st.push(cur.next);   // return point
            cur.next = cur.child;
            cur.child.prev = cur;
            cur.child = null;
        }
        if (cur.next == null && !st.isEmpty()) {      // level exhausted
            Node resume = st.pop();
            cur.next = resume;
            resume.prev = cur;
        }
        cur = cur.next;
    }
    return head;
}

ListNode addTwoNumbers(ListNode a, ListNode b) {
    ListNode dummy = new ListNode(0), tail = dummy;
    int carry = 0;
    while (a != null || b != null || carry != 0) {
        int s = carry + (a != null ? a.val : 0) + (b != null ? b.val : 0);
        carry = s / 10;
        tail.next = new ListNode(s % 10);
        tail = tail.next;
        if (a != null) a = a.next;
        if (b != null) b = b.next;
    }
    return dummy.next;
}`,
        js: `function flatten(head) {
    let cur = head;
    const stack = [];
    while (cur) {
        if (cur.child) {
            if (cur.next) stack.push(cur.next);       // return point
            cur.next = cur.child;
            cur.child.prev = cur;
            cur.child = null;
        }
        if (!cur.next && stack.length) {              // level exhausted
            const resume = stack.pop();
            cur.next = resume;
            resume.prev = cur;
        }
        cur = cur.next;
    }
    return head;
}

function addTwoNumbers(a, b) {
    const dummy = new ListNode(0);
    let tail = dummy, carry = 0;
    while (a || b || carry) {
        const s = carry + (a ? a.val : 0) + (b ? b.val : 0);
        carry = Math.floor(s / 10);
        tail.next = new ListNode(s % 10);
        tail = tail.next;
        if (a) a = a.next;
        if (b) b = b.next;
    }
    return dummy.next;
}`,
        c: `struct MNode { int val; struct MNode *prev, *next, *child; };

struct MNode* flatten(struct MNode* head) {
    struct MNode* stack[10000];                     /* return points */
    int top = 0;
    struct MNode* cur = head;
    while (cur) {
        if (cur->child) {
            if (cur->next) stack[top++] = cur->next;
            cur->next = cur->child;
            cur->child->prev = cur;
            cur->child = NULL;
        }
        if (!cur->next && top > 0) {                /* level exhausted */
            struct MNode* resume = stack[--top];
            cur->next = resume;
            resume->prev = cur;
        }
        cur = cur->next;
    }
    return head;
}

struct Node* addTwoNumbers(struct Node* a, struct Node* b) {
    struct Node dummy = {0, NULL};
    struct Node* tail = &dummy;
    int carry = 0;
    while (a || b || carry) {
        int s = carry + (a ? a->val : 0) + (b ? b->val : 0);
        carry = s / 10;
        struct Node* n = malloc(sizeof *n);
        n->val = s % 10; n->next = NULL;
        tail->next = n; tail = n;
        if (a) a = a->next;
        if (b) b = b->next;
    }
    return dummy.next;
}`,
      },
      note: 'Overflow note for add: the numbers can have hundreds of digits — converting to int/long is the trap the problem exists to prevent. Process digit by digit and you never hold the number at all.',
    },
    {
      t: 'complexity',
      rows: [
        { op: 'copyRandomList (weave)', time: 'O(n)', space: 'O(1)', note: '3 passes; mutates the input temporarily' },
        { op: 'copyRandomList (map)', time: 'O(n)', space: 'O(n)', note: 'never touches the input — parallel-safe' },
        { op: 'flatten', time: 'O(n)', space: 'O(depth)', note: 'explicit stack = recursion without recursion' },
        { op: 'addTwoNumbers', time: 'O(max(na, nb))', space: 'O(1) aux', note: 'output list excluded; never forms the number' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'A friend of oneself',
          ask: 'One node A, and A.random = A. What must the copy look like?',
          work: ['Weave: A → A′.', 'A′.random = A.random.next = A.next = A′.', 'Pull apart.'],
          answer: 'A′.random = A′, not A',
        },
        {
          title: 'Add two numbers',
          ask: 'Digits are stored from the back: 5 → 6 is 65 and 7 → 8 is 87. Add them.',
          work: ['5 + 7 = 12: write 2, carry 1.', '6 + 8 + 1 = 15: write 5, carry 1.', 'Both lists are over, the carry is left: write 1.'],
          answer: '2 → 5 → 1, which is 152',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Save and duplicate', md: 'Copying a drawing or a game level whose parts point at each other needs exactly this care.' },
        { place: 'Copying objects in code', md: 'Python’s `copy.deepcopy` keeps a register of what it has already copied, for the same reason.' },
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'Where deep copies matter',
      md: 'Saving a game state, duplicating a drawing with linked shapes, copying any structure whose parts point at each other. If one pointer still leads into the original, changing the copy changes the original too.',
    },
    {
      t: 'check',
      ids: ['ll-q-weave-order', 'll-q-weave-why', 'll-q-flatten-stack', 'll-q-add-carry', 'll-q-add-forward', 'll-q-extra-multi'],
    },
    {
      t: 'deeper',
      title: "The hash map version, why the weave works, and the pitfalls",
      blocks: [
        {
          t: 'md',
          md: `
            Everything so far used exactly one pointer per node. Real structures — and the interview problems modelled on them — carry a second: a **random** pointer into anywhere in the list, a **child** pointer to a whole sublist, or digits that make the list a *number*. Each breaks an assumption you have been leaning on, and each has a canonical fix.

            ## Deep copy with random pointers

            Node: \`{ val, next, random }\` where random points at ANY node of the list (or null). Copy the structure so no node is shared. The next chain is easy — the hard part: when you clone node u, \`u'.random\` must point at the CLONE of u.random, which may not exist yet, and there is no index to look it up by.

            **Solution A (hash map, O(n) space):** pass 1 clones every node and stores original → clone in a map; pass 2 sets \`clone.next = map[u.next]\`, \`clone.random = map[u.random]\`. Simple, always works, say it first.

            **Solution B (the weave, O(1) space):** three passes over ONE list:

            1. **Weave:** after each original u, splice its clone u′: A→A′→B→B′→C→C′. Now "the clone of x" is exactly \`x->next\` — the list itself is the lookup table.
            2. **Random:** for each original u: \`u->next->random = u->random ? u->random->next : null\`. One hop from any original lands on its clone — no map.
            3. **Unweave:** restore every original's next (\`u->next = u->next->next\`) while threading the clones into their own chain. Two independent lists come out.

            *Why the weave is legitimate:* it temporarily corrupts the input — if another thread reads it mid-copy, it sees doubled nodes. In an interview, note this trade ("the map version doesn't touch the input; the weave needs exclusive access") — knowing when the clever solution is DISQUALIFIED is the senior signal. Both are O(n) time; the weave is O(1) space.

            ## Flatten a multilevel doubly list

            Nodes have \`prev, next, child\`; a child points at another (doubly linked) list that must be spliced **between the node and its next**, recursively: depth-first, children before the parent's own successor. The flattening walk:

            \`\`\`
            cur ← head; stack ← []
            while cur:
                if cur.child:
                    if cur.next: push cur.next            # the return point
                    cur.next ← cur.child; cur.child.prev ← cur
                    cur.child ← null
                if cur.next = null and stack not empty:
                    tail ← pop(); cur.next ← tail; tail.prev ← cur
                cur ← cur.next
            \`\`\`

            The stack holds exactly what recursion would hold on its frames: **the next pointers we must return to after a child chain finishes**. It IS the recursion, made explicit — which means it is also the answer to "do it without recursion" and the template for every DFS-with-resume you will write on trees and graphs later.

            ## Numbers as reversed-digit lists

            342 stored as 2→4→3 (ones digit first). Add two such numbers. The reversal is a gift: **school arithmetic proceeds from the ones digit**, which is the head — so the addition streams forward through both lists with a carry, no reversal needed:

            \`\`\`
            while a or b or carry:
                s ← carry + (a?.val or 0) + (b?.val or 0)
                append Node(s mod 10); carry ← s div 10
            \`\`\`

            The loop condition \`a || b || carry\` absorbs both ragged ends AND the final carry (999 + 1 = 1000 grows a digit) with zero special cases. **The forward-stored variant** (digits head-first: 3→4→2) is the famous follow-up: you need the ones digits first, so either reverse both lists (O(1) space, mutate), recurse to the end (O(n) stack), or copy to arrays (O(n) space). Naming all three options with costs is the complete answer.
          `,
        },
        {
          t: 'callout',
          kind: 'pitfall',
          title: 'Extra-pointer traps',
          md: `- **Weave stride bug:** pass 2 and the unweave iterate originals; after weaving, an original's next is its CLONE. Pass 2 strides \`u = u->next->next\`; the unweave heals first and strides \`u = u->next\`. Mixing them up processes clones as originals.
    - **Forgetting \`cur.child = null\`** in flatten: judges that verify the output structure reject leftover child pointers; conceptually the node keeps a dangling second route into the flattened region.
    - **Flatten's doubly discipline:** every splice writes BOTH directions (\`cur.next = child; child.prev = cur\`; resume gets \`resume.prev = cur\`). Half-written doubly links are the page-4 disease again.
    - **Add: stopping on \`a && b\`** instead of \`a || b || carry\`: ragged lengths lose the longer tail; a final carry (99+1) loses the new leading 1. Both are one-character fixes and both are favourite hidden tests.
    - **Digits forward-stored:** do NOT reverse in place unless mutation is allowed; recursion needs the depth caveat; say which you pick and why.`,
        },
        {
          t: 'callout',
          kind: 'interview',
          md: `**Copy-random-pointer** is a favorite because it has a clean ladder: brute clone-then-search-for-random-target O(n²) → hash map O(n)/O(n) → weave O(n)/O(1). Climb it out loud. Follow-up: "without mutating the input and O(1) space?" — impossible in general (say so, and why: you need SOME original→clone association, and the input can't hold it). **Flatten multilevel** tests explicit-stack thinking — the same muscle as iterative tree DFS (Binary Trees topic). **Add two numbers** is the warm-up at many banks/fintechs; the real question is the forward-digit follow-up and refusing to overflow by converting.`,
        },
      ],
    },
  ],
}

/* ═══════════════════════════════ 13. Cheatsheet ═══════════════════════════════ */

export const cheatsheet: Page = {
  id: 'cheatsheet',
  title: 'Linked lists cheatsheet',
  summary: 'Every pattern on one page: how to recognise it, the five templates, and the costs.',
  minutes: 6,
  blocks: [
    {
      t: 'md',
      md: `
        ## If the problem says X, think Y

        | the problem says | think |
        |---|---|
        | reverse the list, or part of it | prev, cur, nxt; dummy for a range |
        | reverse in groups of k | probe k ahead, flip k, stitch both ends |
        | middle in one pass | fast and slow |
        | n-th from the end | fixed gap of n |
        | loop, cycle, never ends | Floyd, then head + meeting point |
        | palindrome in O(1) memory | middle, reverse half, compare |
      `,
    },
    {
      t: 'md',
      md: `
        | the problem says | think |
        |---|---|
        | merge sorted lists, sort a list | tail-pointer merge, merge sort |
        | two lists share nodes | walk A then B, B then A |
        | remove duplicates | sorted: compare neighbours; unsorted: a set |
        | odd/even, partition, rotate, reorder | grow chains, seal tails, join |
        | random pointers, deep copy | weave, or a map |
        | child lists, nesting | a stack of return points |
      `,
    },
    {
      t: 'md',
      md: `
        | the problem says | think |
        |---|---|
        | digits of a number | add with a carry, never build the number |
        | the head may change | dummy head, always |
        | insert or delete near a node | walk with prev |
        | LRU, browser history, playlist | doubly list (plus a hash map) |
        | turns, rounds, a circle | circular list, stop when back at start |
      `,
    },
    {
      t: 'md',
      md: `
        ## Five templates cover most questions

        1. **Reverse**: save next, flip, step; return prev.
        2. **Fast and slow**: \`fast && fast.next\` stops slow at the second middle.
        3. **Fixed gap**: front pointer n ahead, slide both.
        4. **Dummy + prev**: look at prev.next; after an unlink, prev stays.
        5. **Chains**: grow with tail pointers, seal every tail, join last.
      `,
    },
    {
      t: 'complexity',
      title: 'The whole topic, one ledger',
      rows: [
        { op: 'reverse (iter / rec)', time: 'O(n)', space: 'O(1) / O(n) stack' },
        { op: 'reverseBetween(m,n)', time: 'O(n)', space: 'O(1)' },
        { op: 'reverseKGroup', time: 'O(n)', space: 'O(1)', note: 'node touched ≤ twice' },
        { op: 'middle / nth-from-end', time: 'O(n)', space: 'O(1)', note: 'one pass' },
        { op: 'Floyd detect / + entrance / + length', time: 'O(n)', space: 'O(1)' },
        { op: 'palindrome (reverse-half)', time: 'O(n)', space: 'O(1)' },
        { op: 'merge two lists', time: 'O(na+nb)', space: 'O(1)', note: 'stable if ties go left' },
        { op: 'merge sort (list)', time: 'O(n log n)', space: 'O(log n) stack' },
        { op: 'insertion sort (list)', time: 'O(n²)', space: 'O(1)', note: 'stable; great for small n' },
        { op: 'intersection (switch)', time: 'O(n+m)', space: 'O(1)' },
        { op: 'dedup sorted / unsorted', time: 'O(n)', space: 'O(1) / O(n)' },
        { op: 'swapPairs / oddEven / partition', time: 'O(n)', space: 'O(1)' },
        { op: 'rotateRight', time: 'O(n)', space: 'O(1)' },
        { op: 'reorder', time: 'O(n)', space: 'O(1)' },
        { op: 'copyRandom (weave / map)', time: 'O(n)', space: 'O(1) / O(n)' },
        { op: 'flatten multilevel', time: 'O(n)', space: 'O(depth)' },
        { op: 'addTwoNumbers', time: 'O(max)', space: 'O(1) aux' },
        { op: 'Josephus (sim / recurrence)', time: 'O(nk) / O(n)', space: 'O(n) / O(1)' },
      ],
    },
    {
      t: 'check',
      ids: ['ll-q-cheat-match', 'll-q-cheat-multi', 'll-q-cheat-pick', 'll-q-cheat-complexity', 'll-q-cheat-order', 'll-q-cheat-fill', 'll-q-cheat-lru'],
    },
    {
      t: 'deeper',
      title: "The bug checklist, design patterns lists enable, and the from-memory drill",
      blocks: [
        {
          t: 'steps',
          title: 'The universal bug checklist (run it before saying "done")',
          items: [
            { title: 'Empty list', md: 'head = null — does every branch survive it?' },
            { title: 'One node', md: 'head->next = null — pairs, middles, reversals all degenerate here.' },
            { title: 'Two nodes', md: 'the merge-sort split guard and swap-pairs both live or die here.' },
            { title: 'Head changes', md: 'did you return the NEW head (dummy.next / prev), and did the caller rebind?' },
            { title: 'Write order', md: 'every overwrite: was everything it needed read first? (nxt before flip; n.next before p.next.)' },
            { title: 'Tails sealed', md: 'every grown chain ends in null; every ring you closed got cut.' },
            { title: 'prev after unlink', md: 'prev does NOT advance past an unlinked candidate.' },
            { title: 'Identity vs value', md: 'pointer comparisons compare ADDRESSES (Python: is, not ==).' },
            { title: 'Restored?', md: 'query functions that mutated the list put it back.' },
            { title: 'Freed?', md: 'C/C++: every unlinked node is freed; nothing is freed twice.' },
          ],
        },
        {
          t: 'md',
          md: `
            ## Design patterns lists enable (where the topic goes next)

            - **LRU cache** — hashmap key→node + doubly list by recency; every op O(1). The doubly-ness is mandatory (evict/move a HELD node). Built in the Hashing topic.
            - **Skip list** — sorted singly lists stacked as express lanes, each node promoted with probability ½: O(log n) expected search/insert/delete with O(1) splices. Redis's sorted sets are a skip list.
            - **Unrolled linked list** — nodes hold small ARRAYS of elements: keeps O(1) splices, regains cache locality. The honest hybrid of this topic's first page.
            - **XOR list** — a "doubly" list storing \`prev XOR next\` in one field: two-way traversal with singly-list memory. A bits-topic cameo.
            - **Adjacency lists** — graphs stored as an array of linked lists of edges: the Graphs topic's default representation.
            - **Free lists** — allocators chain freed blocks through their own bodies; \`malloc\`'s internals are a linked-list algorithm.
            - **Kernel queues** — Linux's \`list_head\` embeds the LINKS inside your struct (intrusive lists): splicing two lists is O(1) and no element is ever copied — the industrial endpoint of "nodes, not values".

            ## The one-paragraph theory

            A linked list trades **locality for mutability**: an array is one contiguous block where position is arithmetic and change is expensive (shifts); a list is a scattered chain where position is a walk and change is two writes. Every algorithm in this topic is a consequence: the walk-based algorithms (traversal, search, Floyd) pay the locality price once per node; the splice-based algorithms (insert, delete, merge, partition, reorder) collect the mutability payoff with zero data movement; and the two-pointer family exists precisely because positions cannot be computed, only *related* — twice as fast, exactly n behind, equal total distance. Master the five templates, run the ten-point checklist, and every list problem becomes assembly.
          `,
        },
        {
          t: 'callout',
          kind: 'interview',
          title: 'The 30-second self-test before any list interview',
          md: `Write from memory, no hints: (1) iterative reverse, (2) middle with the correct guard for YOUR split convention, (3) merge of two sorted lists with the tie rule, (4) Floyd detect + entrance, (5) removeAll with a dummy. Ten minutes, five functions. If any one is shaky, re-run its animation on this topic's pages and rewrite it — these five are the atoms; everything else on the cheatsheet is molecules made of them.`,
        },
      ],
    },
  ],
}

/* ═══════════════════════════════ Chapter test ═══════════════════════════════ */

export const chapterTest: Page = {
  id: 'chapter-test',
  title: 'Linked lists: chapter test',
  summary: 'Eighteen mixed questions from the whole chapter: traces, costs, bugs and patterns.',
  minutes: 15,
  blocks: [
    {
      t: 'md',
      md: `
        Eighteen questions from every lesson, mixed. Answer from memory first, then read the explanation of any you miss and go back to that lesson.
      `,
    },
    {
      t: 'check',
      title: 'Chapter test',
      ids: [
        'll-q-test-pick', 'll-q-test-range', 'll-q-test-pairs', 'll-q-test-middle-odd', 'll-q-test-middle-even',
        'll-q-test-entrance', 'll-q-test-cycle-len', 'll-q-test-costs', 'll-q-test-weave-order', 'll-q-test-merge-fill',
        'll-q-test-no-meet', 'll-q-test-o1', 'll-q-test-rotate', 'll-q-test-oddeven', 'll-q-test-partition',
        'll-q-test-josephus', 'll-q-test-bug', 'll-q-test-name',
      ],
    },
  ],
}
