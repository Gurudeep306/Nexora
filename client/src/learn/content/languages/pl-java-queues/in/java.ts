import type { LangPack } from '../../pack'
import { arrange, java, mistake } from '../../javaProgram'
import { prog } from '../../prog'

/* ArrayDeque and PriorityQueue. Outputs and messages are recorded from real runs. */

const DEQUE = 'util.ArrayDeque util.Deque'
const JOB = 'record Job(String name, int minutes) {}'

const pack: LangPack = {
  lang: 'java',
  animations: {
    'pl-java-q-ring': prog`
Object[] es = new Object[6];  // @start
// offer(x):
es[tail] = x;
tail = (tail + 1) % 6;      // @offer
// poll():
x = es[head];
es[head] = null;
head = (head + 1) % 6;      // @poll
// a ring                   @after
`,
    'pl-java-q-ends': prog`
Deque<Integer> d =
    new ArrayDeque<>();     // @start
// {=s}
d.offer(n);  // back        @offer
d.push(n);   // front       @push
d.poll();    // front       @poll
d.pop();     // front       @pop
// done                     @after
`,
    'pl-java-q-heap': prog`
// pq got {=a}              @start
// poll(): top leaves,
//   the last goes up       @move
while (hasChild(i)) {
  int c = smallerChild(i);
  if (h[i] <= h[c])         // @look
    break;
  swap(i, c);               // @swap
  i = c;
}                           // @after
`,
    'pl-java-q-topk': prog`
var best =
    new PriorityQueue<Integer>();  // @start
for (int x : numbers) {
  best.offer(x);            // @add
  if (best.size() > {=k})
    best.poll();            // @poll
}
// the {=k} largest         @after
`,
  },
  syntax: {
    queue: [
      ['Queue<String>', 'what it can do: in and out'],
      ' line = new ',
      ['ArrayDeque', 'say: array deck'],
      '<>();\n',
      ['line.offer("Asha");', 'joins at the back'],
      '\n',
      ['line.peek()', 'looks at the front one, or null'],
      ';\n',
      ['line.poll()', 'takes the front one, or null'],
      ';\n\nwhile (',
      ['!line.isEmpty()', 'until nobody is left'],
      ')\n    System.out.println(line.poll());',
    ],
    stack: [
      ['Deque<Integer>', 'double-ended queue: both ends are open'],
      ' s = new ArrayDeque<>();\n',
      ['s.push(1);', 'on top, which is the front'],
      '\n',
      ['s.peek()', 'the top one, or null'],
      ';\n',
      ['s.pop()', 'takes the top one; throws if there is none'],
      ';\n\n',
      ['s.offerFirst(2);', 'or say the end by name'],
      '\n',
      ['s.pollLast()', 'takes from the back'],
      ';',
    ],
    pq: [
      'PriorityQueue<Integer> pq = new PriorityQueue<>();\n',
      ['pq.offer(5);', 'goes in, and rises to its place'],
      '\n',
      ['pq.peek()', 'the smallest, or null'],
      ';\n',
      ['pq.poll()', 'takes the smallest, or gives null'],
      ';\n\nnew PriorityQueue<Integer>(',
      ['Comparator.reverseOrder()', 'now the largest comes first'],
      ');',
    ],
    orders: [
      'record Job(String name, int minutes) {}\n\nvar jobs = new PriorityQueue<Job>(\n    ',
      ['Comparator.comparingInt(Job::minutes)', 'the fewest minutes first'],
      ');\n\n',
      ['Comparator.comparingInt(Job::minutes).reversed()', 'the most minutes first'],
      ';\n',
      ['.thenComparing(Job::name)', 'the same minutes? Then by name'],
      ';',
    ],
  },
  bridge: {},
  labs: {
    empty: {
      code: java('Queue<Integer> q = new ArrayDeque<>();\nSystem.out.println(q.poll());\nSystem.out.println(q.peek());\nSystem.out.println(q.size());', { uses: 'util.ArrayDeque util.Queue' }),
      out: 'null\nnull\n0\n',
    },
    'print-both': {
      code: java('Deque<String> deque = new ArrayDeque<>();\nStack<String> old = new Stack<>();\nfor (String x : new String[] {"a", "b", "c"}) {\n    deque.push(x);\n    old.push(x);\n}\nSystem.out.println(deque + " " + old);\nSystem.out.println(deque.pop() + " " + old.pop());', { uses: `${DEQUE} util.Stack` }),
      out: '[c, b, a] [a, b, c]\nc c\n',
    },
    'print-pq': {
      code: java('PriorityQueue<Integer> pq = new PriorityQueue<>();\npq.offer(3);\npq.offer(1);\npq.offer(2);\nSystem.out.println(pq);\nwhile (!pq.isEmpty()) System.out.println(pq.poll());', { uses: 'util.PriorityQueue' }),
      out: '[1, 3, 2]\n1\n2\n3\n',
    },
    jobs: {
      code: java('var jobs = new PriorityQueue<Job>(\n        Comparator.comparingInt(Job::minutes).reversed());\njobs.offer(new Job("print", 9));\njobs.offer(new Job("scan", 2));\njobs.offer(new Job("mail", 5));\nSystem.out.println(jobs.poll().name());', { uses: 'util.Comparator util.PriorityQueue', types: JOB }),
      out: 'print\n',
    },
  },
  breaks: {
    'one-more': mistake(
      java('Queue<String> line = new ArrayDeque<>(List.of("Asha", "Ravi"));\nString next = line.remove();\nwhile (next != null) {\n    System.out.println(next);\n    next = line.remove();\n}', { uses: 'util.ArrayDeque util.List util.Queue' }).replace('String next = line.remove()', 'String next = line.poll()'),
      'next = line.remove()',
      [['line.remove()', 'line.poll()']],
      {
        kind: 'runtime',
        shows: 'Asha\nRavi\nException in thread "main" java.util.NoSuchElementException',
        match: 'java.util.NoSuchElementException',
        why: 'After Ravi, the queue is empty. remove then throws. poll gives null, which is what the loop is waiting for.',
        out: 'Asha\nRavi\n',
      },
    ),
    backwards: mistake(
      java('Deque<Character> letters = new ArrayDeque<>();\nfor (char c : "java".toCharArray()) letters.offer(c);\nwhile (!letters.isEmpty()) System.out.print(letters.pop());\nSystem.out.println();', { uses: DEQUE }),
      ['letters.offer(c)', 'letters.pop()'],
      [['letters.offer(c)', 'letters.push(c)']],
      {
        kind: 'wrong',
        shows: 'java\n',
        why: 'offer puts each letter at the back, and pop takes from the front. That is a queue. push and pop work on the same end. (Taking with pollLast is right too.)',
        out: 'avaj\n',
      },
    ),
    'walk-it': mistake(
      java('PriorityQueue<Integer> pq = new PriorityQueue<>(List.of(2, 4, 1, 3));\nfor (int x : pq) System.out.println(x);', { uses: 'util.List util.PriorityQueue' }),
      'for (int x : pq)',
      [['for (int x : pq) System.out.println(x);', 'while (!pq.isEmpty()) System.out.println(pq.poll());']],
      {
        kind: 'wrong',
        shows: '1\n3\n2\n4\n',
        why: 'for walks along the array of the heap, level by level. Only poll finds the smallest each time.',
        out: '1\n2\n3\n4\n',
      },
    ),
    'no-order': mistake(
      java('var jobs = new PriorityQueue<Job>();\njobs.offer(new Job("print", 9));\njobs.offer(new Job("scan", 2));\nSystem.out.println(jobs.poll().name());', { uses: 'util.Comparator util.PriorityQueue', types: JOB }),
      ['new PriorityQueue<Job>()', 'record Job'],
      [['new PriorityQueue<Job>()', 'new PriorityQueue<Job>(Comparator.comparingInt(Job::minutes))']],
      {
        kind: 'runtime',
        shows: 'Exception in thread "main" java.lang.ClassCastException: class Job cannot be cast to class java.lang.Comparable',
        match: 'java.lang.ClassCastException: class Job cannot be cast to class java.lang.Comparable',
        why: 'Which of two jobs is smaller? Nobody said so. Give the queue a Comparator, or let Job implement Comparable.',
        out: 'scan\n',
      },
    ),
  },
  arrange: {
    undo: arrange(['Deque<String> done = new ArrayDeque<>();', 'for (String w : words) {', '    done.{{push|offer}}(w);', '}', 'done.pop();', 'System.out.println(done.{{peek|size}}());'], 'rice\n', { uses: DEQUE, first: 'String[] words = {"milk", "tea", "rice", "salt"};' }),
    'two-best': arrange(['var best = new PriorityQueue<Integer>();', 'for (int m : marks) {', '    best.offer(m);', '    if (best.size() > {{2|3}}) best.poll();', '}', 'System.out.println(best.{{peek|size}}());'], '8\n', { uses: 'util.PriorityQueue', first: 'int[] marks = {4, 9, 2, 7, 8};' }),
  },
  makes: {
    counter: {
      starter: java('Scanner in = new Scanner(System.in);\nDeque<String> line = new ArrayDeque<>();\nwhile (in.hasNext()) {\n    String word = in.next();\n    // your code here\n}', { uses: `${DEQUE} util.Scanner` }),
      idiom: 'If you only offer and poll, declare it as `Queue`. Then nobody can push by mistake.',
    },
    brackets: {
      starter: java('String line = new Scanner(System.in).nextLine();\nboolean ok = true;\n// your code here\nSystem.out.println(ok ? "yes" : "no");', { uses: `${DEQUE} util.Scanner` }),
      idiom: 'Pushing the bracket you wait for turns three comparisons into one.',
    },
    ropes: {
      starter: java('Scanner in = new Scanner(System.in);\nint n = in.nextInt();\n// your code here', { uses: 'util.Comparator util.PriorityQueue util.Scanner' }),
      idiom: '`poll() + poll()` is fine here: Java works out the left side first, always.',
    },
    'k-largest': {
      starter: java('Scanner in = new Scanner(System.in);\nint k = in.nextInt();\n// your code here', { uses: 'util.Comparator util.PriorityQueue util.Scanner' }),
      idiom: 'If everything is in memory anyway, `stream().sorted(…).limit(k)` is shorter.',
    },
  },
}
export default pack
