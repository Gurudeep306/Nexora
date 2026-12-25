import type { Page } from '../../../types'

/* ═══════════════════════════════ 1. First in, first out ═══════════════════════════════ */

export const fifo: Page = {
  id: 'fifo',
  title: 'First in, first out',
  summary: 'The queue: join at the back, leave from the front. An array with two indices, the trap of shift(), and the first problems a queue solves.',
  minutes: 10,
  blocks: [
    {
      t: 'md',
      md: `
        People at a ticket counter join at the back and are served from the front. Whoever came first leaves first. That rule, **first in, first out**, is a queue. Printers, network buffers and the breadth-first search of the graphs chapter all run on it.
      `,
    },
    {
      t: 'why',
      problem: 'One office printer, and everybody presses Print around nine o’clock. Jobs arrive faster than paper comes out, so some must wait. Who goes next?',
      first: 'Keep the jobs in an array. Print the first one, then move all the others one place forward.',
      hurts: 'With 100,000 waiting items, every single one served causes about 100,000 moves.',
      idea: 'A real counter does not move the people. It moves the **"now serving" number**. Keep an index for the front and step it forward.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Queue', md: 'A line: join at the back, leave from the front.' },
        { term: 'FIFO', md: 'First in, first out. Nobody is overtaken.' },
        { term: 'Enqueue and dequeue', md: 'Join at the back. Leave from the front.' },
        { term: 'head and tail', md: 'The index of the front item, and of the next free cell at the back.' },
      ],
    },
    {
      t: 'viz',
      algo: 'que-story-printer',
      caption: 'One printer, five people. Jobs join at the back while the printer works from the front, so nobody is overtaken.',
    },
    {
      t: 'think',
      items: [
        { ask: 'Which job do I need next?', md: 'The one that has waited longest. New ones do not matter yet.' },
        { ask: 'Where do changes happen?', md: 'New jobs come in at one end, old ones leave at the other. The middle is never touched.' },
        { ask: 'Why did the array way cost so much?', md: 'After taking the first, everyone moved up. But their order had not changed, only the start of the line.' },
        { ask: 'Can the start move instead?', md: 'Yes. Remember the position of the first and of the next free place. Serving means: first + 1.' },
        { ask: 'So what is the structure?', md: 'Two positions that only step forward, one move each: **first in, first out**, a **queue**.' },
      ],
    },
    {
      t: 'steps',
      title: 'enqueue 5, enqueue 8, dequeue, enqueue 3',
      items: [
        { title: 'Start', md: 'head = 0, tail = 0. The two are equal, so the queue is empty.' },
        { title: '5 and 8 join', md: 'They go into cells 0 and 1. tail = 2.' },
        { title: 'dequeue', md: 'Read cell 0: that is 5. head = 1. The 8 did not move.' },
        { title: '3 joins', md: 'It goes into cell 2, and tail = 3. Waiting: tail − head = 2 items, 8 and 3.' },
      ],
    },
    {
      t: 'viz',
      algo: 'que-ops',
      ask: [{ at: 'enq', nth: 4, q: 'que-q-ask-five' }],
      caption: 'Cells head … tail − 1 are the queue. Enqueue writes at tail; dequeue reads at head. Both indices only move right.',
    },
    {
      t: 'idea',
      md: '**A queue touches two ends: add at the back, remove at the front.** Two indices make both O(1); nothing ever shifts.',
      points: ['enqueue: a[tail++] = x', 'dequeue: return a[head++]', 'size = tail − head; empty when head = tail'],
    },
    {
      t: 'code',
      title: 'A queue in each language',
      code: {
        cpp: `queue<int> q;            // or deque<int>
q.push(4);               // enqueue
int x = q.front();       // read the front
q.pop();                 // dequeue (returns nothing)
bool e = q.empty();`,
        java: `ArrayDeque<Integer> q = new ArrayDeque<>();
q.addLast(4);            // enqueue
int x = q.peekFirst();   // read the front
q.pollFirst();           // dequeue
boolean e = q.isEmpty();`,
        python: `from collections import deque
q = deque()
q.append(4)              # enqueue
x = q[0]                 # read the front
q.popleft()              # dequeue, O(1)
empty = not q            # never list.pop(0): O(n)`,
        js: `// No built-in queue: shift() is O(n). Keep a head index.
const q = []; let head = 0;
q.push(4);               // enqueue
const x = q[head];       // read the front
head++;                  // dequeue
const empty = head === q.length;`,
        c: `int a[MAXQ], head = 0, tail = 0;
a[tail++] = 4;           /* enqueue */
int x = a[head];         /* read the front */
head++;                  /* dequeue */
int empty = head == tail;`,
      },
    },
    {
      t: 'md',
      md: `
        ## When old things stop mattering

        A queue is the right tool when items arrive in order and **expire in the same order**. Requests older than 3000 ms leave from the front; the newest join at the back.
      `,
    },
    {
      t: 'viz',
      algo: 'que-recent',
      caption: 'Times only grow, so the expired ones are always at the front. Each request enters once and leaves once.',
    },
    {
      t: 'md',
      md: `
        ## Order, plus a cleanup rule

        The first unique letter of a stream: keep letters in arrival order, and drop a repeated letter only when it reaches the front.
      `,
    },
    {
      t: 'viz',
      algo: 'que-first-unique',
      caption: 'Only the front is ever cleaned. A repeat in the middle waits until it gets there.',
    },
    {
      t: 'md',
      md: `
        ## Level by level

        Take x from the front, add its children at the back: the queue visits a tree level by level. Here it lists binary numbers in order; in the graphs chapter it becomes breadth-first search.
      `,
    },
    {
      t: 'viz',
      algo: 'que-binary',
      caption: 'Shorter strings come out first, and x0 before x1: exactly the order 1, 2, 3, …',
    },
    {
      t: 'md',
      md: `
        ## Going round in a circle

        Pass the parcel: each pass sends the front child to the back. After k − 1 passes the front child is out.
      `,
    },
    {
      t: 'viz',
      algo: 'que-hot-potato',
      caption: 'Rotating a queue keeps the circle’s order. With a huge k, rotate (k − 1) mod size times instead.',
    },
    {
      t: 'examples',
      items: [
        {
          title: 'At the bank',
          ask: 'Tickets 7, 8, 9 wait. Two are served, 10 and 11 arrive, one is served. Who is next?',
          work: ['7 and 8 are served: 9.', '9, 10, 11.', '9 is served.'],
          answer: 'number 10',
        },
        {
          title: 'Calls in the last 3 seconds',
          ask: 'Calls at 1, 2, 5, 6. How many lie in the 3 seconds up to 6 (from 3 on)?',
          work: ['Remove from the front what is older than 3: 1 and 2.', 'Left: 5, 6.'],
          answer: '2',
        },
        {
          title: 'Pass the parcel',
          ask: 'Anu, Ben, Cem in a circle, and every 2nd leaves. Who wins?',
          work: ['Anu goes to the back, Ben leaves: Cem, Anu.', 'Cem goes to the back, Anu leaves.'],
          answer: 'Cem',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Printers', md: 'Jobs wait in a print queue and come out in order.' },
        { place: 'Networks', md: 'A router keeps packets in a queue while the line is busy.' },
        { place: 'Breadth-first search', md: 'A queue makes a search spread evenly, step by step. The Graphs chapter is built on it.' },
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'How to spot a queue problem',
      md: '"In the order they arrive", "take turns", "the last 3 seconds", "one step at a time from here". In each, the **oldest** waiting item is dealt with next.',
    },
    {
      t: 'md',
      md: `**The road through this chapter.** First a queue that never wastes space, and one that is open at both ends. Then the star of the chapter, the **monotonic queue**, which finds the best value in every sliding window. Last, whole stories played out with queues.`,
    },
    {
      t: 'check',
      ids: ['que-q-ask-five', 'que-q-fifo-trace', 'que-q-shift', 'que-q-size', 'que-q-recent', 'que-q-unique', 'que-q-binary', 'que-q-potato'],
    },
    {
      t: 'deeper',
      title: 'Queues in real systems, and the Josephus formula',
      blocks: [
        {
          t: 'md',
          md: `
            **Where queues live.** A keyboard buffer, a print spooler, the packets waiting at a router, the tasks of a thread pool, the event loop of JavaScript: each serves the oldest item first, so nobody starves.

            **Fair and bounded.** FIFO is fair: an item waits for exactly the items in front of it. Real queues are also bounded: when the buffer is full, a router drops packets (tail drop) and a producer blocks. The next lesson builds that fixed-size queue.

            **Unbounded growth.** The two-index array wastes the cells before head. That is fine when the total number of enqueues is known (as in most contest problems), but a long-running queue needs the circular buffer, or a linked list with a tail pointer (the linked lists chapter).

            **Josephus.** Pass the parcel with k fixed is the Josephus problem. The winner satisfies J(1) = 0 and J(n) = (J(n − 1) + k) mod n (0-indexed), an O(n) recurrence with no queue at all. The queue is still the right way to print the whole leaving order; a Fenwick tree makes that O(n log n) for very large n.
          `,
        },
      ],
    },
  ],
}

/* ═══════════════════════════════ 2. The circular buffer ═══════════════════════════════ */

export const circularBuffer: Page = {
  id: 'circular-buffer',
  title: 'The circular buffer',
  summary: 'A fixed array reused forever: indices wrap with mod k, and a size counter tells full from empty. Moving averages and a circle of petrol pumps.',
  minutes: 10,
  blocks: [
    {
      t: 'md',
      md: `
        The two-index queue keeps moving right and leaves dead cells behind. A buffer that runs for days cannot do that. Bend the array into a ring: **after the last cell comes cell 0**. Four cells then hold a queue of up to four values forever.
      `,
    },
    {
      t: 'why',
      problem: 'A sound recorder has room for 4 pieces of sound. Pieces arrive and are played all day long.',
      first: 'Use the two-index queue from the last lesson: the back writes at `tail`, the front reads at `head`.',
      hurts: 'Add A B C D, then play A and B. Two cells are free, but the back is at the end, so E does not fit. Half empty, yet "full".',
      idea: 'After 12 a clock goes back to 1. Let the index do the same: **after the last cell comes cell 0**.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Circular buffer', md: 'A fixed array used as a ring. It is also called a ring buffer.' },
        { term: 'Capacity k', md: 'How many items fit.' },
        { term: 'Wrap round', md: 'Going from the last cell back to cell 0.' },
        { term: 'mod', md: 'The remainder of a division: 4 mod 4 = 0 and 5 mod 4 = 1.' },
      ],
    },
    {
      t: 'viz',
      algo: 'que-scene-recorder',
      caption: 'Two places are free, but the back stands at the end. Then the row becomes a ring.',
    },
    {
      t: 'think',
      items: [
        { ask: 'Is there really no room?', md: 'There is, at the front, where pieces have already been played. The back simply cannot reach it.' },
        { ask: 'Should I move everything forward?', md: 'That costs a move for every waiting piece, again and again. The pieces are fine where they are.' },
        { ask: 'What if the last place had a neighbour?', md: 'Let place 0 follow place 3. Then the back walks on into the free places.' },
        { ask: 'How does an index do that?', md: '(i + 1) mod 4. The remainder turns 4 into 0 and changes nothing else.' },
        { ask: 'How do I tell full from empty?', md: 'In both cases front and back meet. So also keep the number of items. That is a **circular buffer**.' },
      ],
    },
    {
      t: 'md',
      md: `## The clock idea

After 12 a clock does not go to 13. It goes back to 1. Let the index do the same: after cell 3 comes cell 0. That is what **mod** does: (3 + 1) mod 4 = 0.

So E goes into cell 0, the place A left. The array never moved; only our idea of "next cell" changed.`,
    },
    {
      t: 'steps',
      title: 'Capacity 4: add A B C D, serve two, add E',
      items: [
        { title: 'Four added', md: 'head = 0, size = 4. The ring is full.' },
        { title: 'Serve A and B', md: 'head = 2, size = 2.' },
        { title: 'Where does E go?', md: '(head + size) mod 4 = (2 + 2) mod 4 = 0. Cell 0 is free.' },
        { title: 'Reading order', md: 'Start at head: cells 2, 3, 0, which is C D E. Still first in, first out.' },
      ],
    },
    {
      t: 'viz',
      algo: 'que-circular',
      ask: [{ at: 'enq', nth: 4, q: 'que-q-ask-wrap' }],
      caption: 'The back is (head + size) mod k. When it passes the end it wraps into cells freed at the start.',
    },
    {
      t: 'idea',
      md: '**Store head and size, and compute every position with mod k.** With only head and tail, a full ring and an empty ring both have head = tail.',
      points: ['back = (head + size) mod k', 'dequeue: head = (head + 1) mod k', 'full: size = k; empty: size = 0'],
    },
    {
      t: 'code',
      title: 'A circular queue of capacity k',
      code: {
        cpp: `struct Ring {
    vector<int> a; int head = 0, size = 0;
    Ring(int k) : a(k) {}
    bool push(int x) {
        if (size == (int)a.size()) return false;      // full
        a[(head + size++) % a.size()] = x; return true;
    }
    int pop() { int x = a[head]; head = (head + 1) % a.size(); size--; return x; }
};`,
        java: `class Ring {
    int[] a; int head = 0, size = 0;
    Ring(int k) { a = new int[k]; }
    boolean push(int x) {
        if (size == a.length) return false;           // full
        a[(head + size++) % a.length] = x; return true;
    }
    int pop() { int x = a[head]; head = (head + 1) % a.length; size--; return x; }
}`,
        python: `class Ring:
    def __init__(self, k):
        self.a, self.head, self.size = [0] * k, 0, 0
    def push(self, x):
        if self.size == len(self.a): return False      # full
        self.a[(self.head + self.size) % len(self.a)] = x
        self.size += 1; return True
    def pop(self):
        x = self.a[self.head]
        self.head = (self.head + 1) % len(self.a); self.size -= 1
        return x`,
        js: `class Ring {
  constructor(k) { this.a = new Array(k); this.head = 0; this.size = 0; }
  push(x) {
    if (this.size === this.a.length) return false;    // full
    this.a[(this.head + this.size++) % this.a.length] = x; return true;
  }
  pop() {
    const x = this.a[this.head];
    this.head = (this.head + 1) % this.a.length; this.size--; return x;
  }
}`,
        c: `int a[K], head = 0, size = 0;
int push(int x) {
    if (size == K) return 0;                          /* full */
    a[(head + size++) % K] = x; return 1;
}
int pop(void) { int x = a[head]; head = (head + 1) % K; size--; return x; }`,
      },
    },
    {
      t: 'md',
      md: `
        ## A window that slides

        A moving average of the last k numbers is a ring of k cells plus a running total: the newest number overwrites the oldest one, and the total changes by both. O(1) per number.

        ## A circle of pumps

        A truck drives round a ring of petrol pumps. Where can it start without running dry?
      `,
    },
    {
      t: 'viz',
      algo: 'que-tour',
      caption: 'The pumps since the start form a queue. When the tank goes negative, none of them can be the start: empty it and begin after the failure.',
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Where does it go?',
          ask: 'Capacity 5, head = 3, size = 4. Into which cell goes the next item?',
          work: ['(head + size) mod 5.', '(3 + 4) mod 5 = 7 mod 5.'],
          answer: 'cell 2',
        },
        {
          title: 'Average of the last 3',
          ask: 'Values 4, 8, 3, 7 arrive. What is the average of the last 3 after the 7?',
          work: ['The sum of 4, 8, 3 is 15.', '7 takes the cell of the 4: 15 − 4 + 7 = 18.'],
          answer: '18 / 3 = 6',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Sound and video', md: 'Players fill a small ring at one end and play from the other.' },
        { place: 'Keyboards and network cards', md: 'What arrives while the processor is busy waits in a ring.' },
        { place: 'Dashcams', md: 'When the card is full, the newest minutes overwrite the oldest.' },
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'Where rings run',
      md: 'The sound going to your headphones, keys you type while the computer is busy, packets waiting in a network card, the last few minutes in a dashcam. Fixed memory, endless data.',
    },
    {
      t: 'check',
      ids: ['que-q-ask-wrap', 'que-q-full-empty', 'que-q-mod-neg', 'que-q-ring-trace', 'que-q-moving', 'que-q-tour', 'que-q-tour-total'],
    },
    {
      t: 'deeper',
      title: 'Ring buffers in hardware and in lock-free code',
      blocks: [
        {
          t: 'md',
          md: `
            **The one-empty-cell trick.** Instead of a size counter, many libraries keep head and tail and leave one cell unused: empty is head = tail, full is (tail + 1) mod k = head. It costs a cell and saves a variable that both ends would otherwise write.

            **Power-of-two sizes.** With k = 2ᵐ, i mod k is i & (k − 1), a single instruction. Linux's kfifo and many network drivers let head and tail grow without bound and mask them only when indexing: size = tail − head works even after the counters overflow.

            **One producer, one consumer.** If only one thread enqueues and one thread dequeues, the producer writes only tail and the consumer writes only head. With the right memory ordering, the ring needs no lock at all. Audio buffers, logging pipelines and the LMAX Disruptor are built this way.

            **Overwrite instead of FULL.** A log or a "last k readings" buffer often overwrites the oldest value when full: enqueue moves head on as well. That is exactly the moving-average window.

            **Why the petrol-pump greedy is right.** If the tank first goes negative at pump i starting from s, every pump j between s and i arrives at i with less fuel than the run from s had at j, and that was ≥ 0. So all of s … i fail, and the scan can restart at i + 1. It never needs to look back, which is why the whole circle takes one pass.
          `,
        },
      ],
    },
  ],
}

/* ═══════════════════════════════ 3. Queues from stacks ═══════════════════════════════ */

export const queueFromStacks: Page = {
  id: 'queue-from-stacks',
  title: 'Queues from stacks, stacks from queues',
  summary: 'Two stacks make a queue with O(1) amortised operations; one queue makes a stack by rotating. Plus reversing and interleaving a queue.',
  minutes: 11,
  blocks: [
    {
      t: 'md',
      md: `
        A classic interview question: you have only stacks. Build a queue. A stack reverses order; reverse twice and the order is back. So values go into an **in** stack, and when needed they are poured into an **out** stack, where the oldest lands on top.
      `,
    },
    {
      t: 'why',
      problem: 'You have only stacks, which hand out the newest item. You need the oldest one first.',
      first: 'For every dequeue, move all items to a second stack, take the bottom one, and move everything back.',
      hurts: 'With n items waiting, each dequeue costs about 2n moves. A thousand dequeues on a thousand items: roughly a million.',
      idea: 'Turning a pile over once already puts the oldest on top. So **do not turn it back**. Keep serving from the turned pile until it is empty.',
    },
    {
      t: 'terms',
      items: [
        { term: 'in and out', md: 'Two stacks: new items go onto in, and items are served from out.' },
        { term: 'Pour', md: 'Move everything from in to out. This reverses the order.' },
        { term: 'Amortised', md: 'The average cost per operation over a long run, even if one of them is expensive.' },
      ],
    },
    {
      t: 'viz',
      algo: 'que-scene-plates',
      caption: 'The same plates, served in two ways. Compare the moves.',
    },
    {
      t: 'think',
      items: [
        { ask: 'What does a stack do to an order?', md: 'It turns it round. 1 2 3 go in, 3 2 1 come out.' },
        { ask: 'And two stacks?', md: 'Round twice is the old order. So pouring one into the other puts the oldest on top.' },
        { ask: 'Must I pour back?', md: 'No. The turned pile is already in serving order, and it stays right while I take from it.' },
        { ask: 'Where do newcomers go?', md: 'Not on the turned pile: they would be served too early. They wait on the first pile until the other one is empty.' },
        { ask: 'What does it cost per plate?', md: 'In, across, out: three moves in its whole life. So the **queue from two stacks** takes O(1) on average.' },
      ],
    },
    {
      t: 'steps',
      title: 'enqueue 1 2 3, dequeue, enqueue 4, dequeue',
      items: [
        { title: '1 2 3 go in', md: 'in = 1 2 3, out is empty.' },
        { title: 'Dequeue', md: 'out is empty, so pour: out has 1 on top. Take 1.' },
        { title: 'Enqueue 4', md: 'It goes onto in. out still holds 2 and 3.' },
        { title: 'Dequeue', md: 'out is not empty, so just take its top: 2. No pouring.' },
        { title: 'Why 4 must wait', md: 'If you poured 4 now it would land on top of 3 and be served too early. So pour only when out is empty.' },
      ],
    },
    {
      t: 'md',
      md: `## Is pouring slow?

One dequeue may move many plates. But follow a single plate: it is pushed onto in, moved once, and taken once. **Three small jobs in its whole life**, whatever the order of calls. An occasional big pour is already paid for by the many cheap calls around it. That is what amortised means.`,
    },
    {
      t: 'viz',
      algo: 'que-two-stacks',
      ask: [{ at: 'enq', nth: 4, q: 'que-q-ask-pours' }],
      caption: 'Pour only when out is empty. Then everything in out is older than everything in in, and the order never mixes.',
    },
    {
      t: 'idea',
      md: '**Each value is pushed once, poured once and popped once.** One dequeue can cost O(n), but the total over any sequence is O(1) per operation: amortised.',
      points: ['enqueue: push onto in', 'dequeue: if out is empty, pour all of in; pop out', 'never pour while out still holds values'],
    },
    {
      t: 'code',
      title: 'Queue from two stacks',
      code: {
        cpp: `stack<int> in, out;
void enqueue(int x) { in.push(x); }
int dequeue() {
    if (out.empty())
        while (!in.empty()) { out.push(in.top()); in.pop(); }
    int x = out.top(); out.pop(); return x;
}`,
        java: `ArrayDeque<Integer> in = new ArrayDeque<>(), out = new ArrayDeque<>();
void enqueue(int x) { in.push(x); }
int dequeue() {
    if (out.isEmpty())
        while (!in.isEmpty()) out.push(in.pop());
    return out.pop();
}`,
        python: `inn, out = [], []
def enqueue(x): inn.append(x)
def dequeue():
    if not out:
        while inn: out.append(inn.pop())
    return out.pop()`,
        js: `const inn = [], out = [];
const enqueue = (x) => inn.push(x);
function dequeue() {
  if (!out.length) while (inn.length) out.push(inn.pop());
  return out.pop();
}`,
        c: `int in[MAXQ], out[MAXQ], ni = 0, no = 0;
void enqueue(int x) { in[ni++] = x; }
int dequeue(void) {
    if (no == 0) while (ni) out[no++] = in[--ni];
    return out[--no];
}`,
      },
    },
    {
      t: 'md',
      md: `
        ## The other way round

        With one queue, make a stack: after enqueuing x, rotate every older value from the front to the back. x reaches the front, the top.
      `,
    },
    {
      t: 'viz',
      algo: 'que-stack-from-queue',
      caption: 'Push pays O(n) to rotate; pop is O(1). Paying at pop time instead works too.',
    },
    {
      t: 'md',
      md: `
        ## A stack as a reversing tool

        To reverse the first k values of a queue, pass them through a stack and back, then rotate the other n − k behind them.
      `,
    },
    {
      t: 'viz',
      algo: 'que-reverse-k',
      caption: 'After the stack, the reversed block sits at the back. n − k rotations move the rest behind it.',
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Count the pours',
          ask: 'enqueue a, b; dequeue; enqueue c; dequeue; dequeue. How often is something poured?',
          work: ['First dequeue: pour a, b; take a.', 'Second: take b, no pouring.', 'Third: out is empty, pour c, take c.'],
          answer: 'twice',
        },
        {
          title: 'A stack from one queue',
          ask: 'The queue holds 1 (front). Push 2 so that 2 comes out first.',
          work: ['Add 2 at the back: 1 2.', 'Take 1 from the front and put it at the back: 2 1.'],
          answer: 'the front is 2',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Functional languages', md: 'Their basic list grows at one end only, and a pair of such lists is a well-known way to build a queue.' },
        { place: 'Interviews', md: 'It tests whether you can explain an amortised cost in plain words.' },
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'Is it only a puzzle?',
      md: 'No. It is how queues are built in languages where lists only grow at one end, and the idea (collect cheaply now, reorganise rarely) returns in many real systems.',
    },
    {
      t: 'check',
      ids: ['que-q-ask-pours', 'que-q-amortised', 'que-q-pour-early', 'que-q-worst-single', 'que-q-rotate-count', 'que-q-reverse-k', 'que-q-interleave'],
    },
    {
      t: 'deeper',
      title: 'The potential argument, and a real-time queue',
      blocks: [
        {
          t: 'md',
          md: `
            **Amortised by potential.** Let Φ = 2 × (size of in). An enqueue costs 1 and raises Φ by 2: amortised 3. A dequeue that pours m values costs about 2m + 1 and lowers Φ by 2m: amortised about 1. Φ starts at 0 and never goes negative, so any sequence of q operations costs at most 3q.

            **Where it is used.** Purely functional languages have no mutable arrays, so their standard queue is exactly this pair of lists (the "banker's queue"). Okasaki's real-time queue goes further and spreads the reversal over later operations, so even the worst single operation is O(1).

            **Interleaving halves.** Move the first half into a second queue; then alternate: one from that queue, then rotate one of the main queue. Each value moves at most twice: O(n).

            **Which way to pay.** In the one-queue stack, push O(n) / pop O(1) suits push-rarely-pop-often loads; the other choice suits the opposite. With two queues you can also swap their names after each push, but one queue is enough.
          `,
        },
      ],
    },
  ],
}

/* ═══════════════════════════════ 4. The deque ═══════════════════════════════ */

export const deque: Page = {
  id: 'deque',
  title: 'The deque: both ends',
  summary: 'A double-ended queue: push and pop at the front and at the back, all O(1). Palindromes, a greedy order, the reveal trick and 0-1 BFS.',
  minutes: 12,
  blocks: [
    {
      t: 'md',
      md: `
        A queue adds at the back and removes at the front. A **deque** (double-ended queue, said "deck") does both at both ends. On a circular array the front can step back as easily as the back steps forward.
      `,
    },
    {
      t: 'why',
      problem: 'Your browser remembers the last 50 pages. New pages come in on top, Back takes the top one, and page 51 pushes out the very oldest.',
      first: 'Use a stack. New page and Back are both easy.',
      hurts: 'The oldest page lies at the bottom. To drop it, all 50 must move, on every new page from then on.',
      idea: 'Open the other end as well. Items may enter and leave **at both ends**, and never in the middle.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Deque', md: 'A double-ended queue, said "deck".' },
        { term: 'pushFront, pushBack', md: 'Add an item at the front, or at the back.' },
        { term: 'popFront, popBack', md: 'Take an item from the front, or from the back.' },
      ],
    },
    {
      t: 'viz',
      algo: 'que-scene-history',
      caption: 'Pages come and go at both ends. Nobody in the middle is ever touched.',
    },
    {
      t: 'think',
      items: [
        { ask: 'What does Back need?', md: 'The newest page. A stack does that.' },
        { ask: 'What does the limit of 50 need?', md: 'To drop the oldest page. A queue does that.' },
        { ask: 'Must I choose one of them?', md: 'Both only touch the ends. So one row that is open at both ends can do everything.' },
        { ask: 'How can the front step backwards?', md: 'In a ring, the cell before 0 is the last one: (head − 1 + n) mod n.' },
        { ask: 'So what is the structure?', md: 'Four moves, add and remove at each end, all in O(1): a **deque**. It is a stack and a queue in one.' },
      ],
    },
    {
      t: 'md',
      md: `## How can the front step backwards?

In the ring from the last lesson, the back moves forward: 2, 3, 0, 1. The front can move the other way: from 0 it goes to 3. To avoid a negative index, add k first: (0 − 1 + 4) mod 4 = 3.

So a deque needs no new memory layout. It is the same ring, used in both directions.`,
    },
    {
      t: 'steps',
      title: 'pushBack 5, pushBack 8, pushFront 2, popBack on a ring of 4',
      items: [
        { title: '5 and 8 at the back', md: 'Cells 0 and 1. head = 0, size = 2.' },
        { title: '2 at the front', md: 'head steps back: (0 − 1 + 4) mod 4 = 3. Cell 3 holds 2. From the front the order is 2 5 8.' },
        { title: 'popBack', md: 'The back is (3 + 3 − 1) mod 4 = 1, which holds 8. It leaves: 2 5.' },
        { title: 'What moved?', md: 'Nothing. Only head and size changed.' },
      ],
    },
    {
      t: 'viz',
      algo: 'que-deque',
      caption: 'pushFront moves head one cell back (wrapping). Nothing in the middle ever moves.',
    },
    {
      t: 'idea',
      md: '**A deque is a stack at either end and a queue from end to end.** Use it when a problem needs to look at, or remove, the oldest and the newest item.',
      points: ['pushFront: head = (head − 1 + k) mod k', 'popBack: size − 1; the back is (head + size − 1) mod k', 'C++ deque, Java ArrayDeque, Python collections.deque'],
    },
    {
      t: 'code',
      title: 'The deque in each language',
      code: {
        cpp: `deque<int> d;
d.push_front(1); d.push_back(2);
int f = d.front(), b = d.back();
d.pop_front(); d.pop_back();`,
        java: `ArrayDeque<Integer> d = new ArrayDeque<>();
d.addFirst(1); d.addLast(2);
int f = d.peekFirst(), b = d.peekLast();
d.pollFirst(); d.pollLast();`,
        python: `from collections import deque
d = deque()
d.appendleft(1); d.append(2)
f, b = d[0], d[-1]
d.popleft(); d.pop()`,
        js: `// No built-in deque: a ring buffer (lesson 2) with
// pushFront: head = (head - 1 + k) % k; a[head] = x; size++
// popBack:   size--; x = a[(head + size) % k]
// Or, when the total is known, an array of 2n cells filled from the middle.`,
        c: `/* a ring of K cells */
void push_front(int x) { head = (head - 1 + K) % K; a[head] = x; size++; }
void push_back(int x)  { a[(head + size++) % K] = x; }
int pop_front(void) { int x = a[head]; head = (head + 1) % K; size--; return x; }
int pop_back(void)  { return a[(head + --size) % K]; }`,
      },
    },
    {
      t: 'md',
      md: `
        ## Front or back?

        Numbers arrive one at a time; each goes to the front or the back. To make the final sequence as small as possible, put a number in front only when it beats the current front.
      `,
    },
    {
      t: 'steps',
      title: 'Try it: 3 1 4 1 5, smallest result',
      items: [
        { title: '3', md: 'The deque is 3.' },
        { title: '1', md: '1 is smaller than the front, so put it in front: 1 3.' },
        { title: '4', md: 'Bigger than the front. To the back: 1 3 4.' },
        { title: '1', md: 'Not smaller than the front 1. To the back: 1 3 4 1.' },
        { title: '5', md: 'To the back: 1 3 4 1 5.' },
      ],
    },
    {
      t: 'viz',
      algo: 'que-deque-min',
      ask: [{ at: 'front', nth: 2, q: 'que-q-ask-dequemin' }],
      caption: 'A number placed at the front now stays ahead of everything already there, so only the front decides.',
    },
    {
      t: 'md',
      md: `
        ## Replay on positions

        Arrange a deck so the reveal-then-move-to-bottom process shows the cards sorted. Do not search: run the process on positions and fill them with the sorted cards.
      `,
    },
    {
      t: 'viz',
      algo: 'que-reveal',
      caption: 'The process only moves positions. Whatever it reveals first gets the smallest card.',
    },
    {
      t: 'md',
      md: `
        ## 0-1 BFS

        Steps cost 0 (open cell) or 1 (break a wall). A free step goes to the **front**, a paid one to the **back**. The deque stays sorted, so it replaces Dijkstra's heap.
      `,
    },
    {
      t: 'viz',
      algo: 'que-zero-one',
      caption: 'The deque only ever holds distances d and d + 1, in order. The front is always a smallest one.',
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Where does the front go?',
          ask: 'A ring of 6 cells with head = 0. pushFront. Into which cell?',
          work: ['(0 − 1 + 6) mod 6.'],
          answer: 'cell 5',
        },
        {
          title: 'Cards on two ends',
          ask: 'Start empty: back 4, front 1, back 6, take front, take back. What is left?',
          work: ['4, then 1 4, then 1 4 6.', 'Take 1: 4 6. Take 6: 4.'],
          answer: '4',
        },
        {
          title: 'Free and paid steps',
          ask: 'From a cell at cost 2 you reach X for free and Y for 1. Where do they join the deque?',
          work: ['X still costs 2, as little as anything waiting: front.', 'Y costs 3, as much as the most expensive: back.'],
          answer: 'X at the front, Y at the back',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Limited histories', md: 'New entries at one end, the oldest dropped at the other.' },
        { place: 'Work stealing', md: 'In many thread pools a worker takes tasks from one end of its own deque, and idle workers steal from the other end.' },
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'Good to know',
      md: 'You can use a deque as your everyday stack and your everyday queue. In Java that is even the advice: `ArrayDeque` for both.',
    },
    {
      t: 'check',
      ids: ['que-q-ask-dequemin', 'que-q-deque-ops', 'que-q-palindrome', 'que-q-reveal', 'que-q-zero-one', 'que-q-zero-one-why', 'que-q-deque-which'],
    },
    {
      t: 'deeper',
      title: 'How real deques are built, and why 0-1 BFS is correct',
      blocks: [
        {
          t: 'md',
          md: `
            **Inside the libraries.** Java's ArrayDeque is a power-of-two ring that doubles when full. Python's deque is a doubly linked list of 64-slot blocks, so it never copies on growth. C++'s std::deque is an array of pointers to fixed blocks, so push_front and push_back are O(1) and indexing d[i] is still O(1), but elements are not contiguous.

            **Why 0-1 BFS works.** Claim: the deque's distances never decrease from front to back and differ by at most 1. Popping u with distance d, a free neighbour gets d and goes to the front (≤ every distance there), a paid one gets d + 1 and goes to the back (≥ every distance there, since all are ≤ d + 1). So the front is always a minimum, exactly what Dijkstra would pick, without a heap: O(V + E).

            **Palindromes.** Comparing front and back and popping both is the two-pointer scan written with a deque. The deque version is handy when characters arrive as a stream and you want to process both ends as they become known.

            **The reveal trick, reversed.** You can also build the deck backwards: take the sorted cards largest first; for each, move the bottom card to the top, then put the new card on top. That is the reveal process run in reverse on a deque.
          `,
        },
      ],
    },
  ],
}
