import type { LangPack } from '../../pack'
import { arrange, java, mistake } from '../../javaProgram'
import { prog } from '../../prog'

/* ArrayList and LinkedList. Outputs and messages are recorded from real runs. */

const READ_WORDS = `Scanner in = new Scanner(System.in);
List<String> xs = new LinkedList<>();
while (in.hasNext()) xs.add(in.next());`
const READ_NUMBERS = `Scanner in = new Scanner(System.in);
List<Integer> xs = new ArrayList<>();
while (in.hasNextInt()) xs.add(in.nextInt());`

const pack: LangPack = {
  lang: 'java',
  animations: {
    'pl-java-li-shift': prog`
// xs.add({=i}, 99);        @start
// what the list does inside:
for (int k = size; k > {=i}; k--)
  items[k] = items[k - 1];  // @move
items[{=i}] = 99;           // @put
size++;                     // @after
`,
    'pl-java-li-walk': prog`
// xs.get({=i});            @start
// what the list does inside:
if ({=i} < size / 2) {      // @end
  node = first;
  for (int k = 0; k < {=i}; k++)
    node = node.next;       // @next
} else {
  node = last;
  for (int k = size - 1;
       k > {=i}; k--)
    node = node.prev;       // @prev
}
return node.item;           // @found
`,
    'pl-java-li-mod': prog`
// xs: {=a}
for (Integer x : xs) {      // @start,stop
  if (x % 2 == 0) {         // @look
    xs.remove(x);           // @remove
  }
}
// the loop is over         @after
`,
    'pl-java-li-sub': prog`
// xs: 10, 20, 30, 40, 50   @start
List<Integer> part =
  xs.subList({=from}, {=to});  // @cut
part.set(0, 99);            // @set
part.clear();               // @clear
System.out.println(
    xs.size());             // @clear
// a window, not a copy     @after
`,
  },
  syntax: {
    'by-position': [
      ['xs.add("tea");', 'to the end'],
      '\n',
      ['xs.add(0, "milk");', 'to position 0; the others move over'],
      '\n',
      ['xs.set(0, "egg");', 'replaces what is at position 0'],
      '\n',
      ['xs.get(0)', 'reads it'],
      ';\n',
      ['xs.remove(0);', 'takes it out; the others move back'],
      '\n',
      ['xs.indexOf("tea")', 'the first position, or -1'],
      ';',
    ],
    ends: [
      ['LinkedList<String>', 'so named, it is a List and a Deque'],
      ' xs = new LinkedList<>();\n',
      ['xs.addFirst("a");', 'one step'],
      '\n',
      ['xs.removeLast();', 'one step as well'],
      '\n\n',
      ['ListIterator<String> it', 'a cursor between two items'],
      ' = xs.listIterator();\n',
      ['it.next();', 'step over one item, and get it'],
      '\n',
      ['it.add("b");', 'puts one in where the cursor stands'],
    ],
    'remove-if': [
      ['xs.removeIf(', 'removes every item that passes the test'],
      ['x -> x < 0', 'the test'],
      ');\n\nIterator<Integer> it = xs.iterator();\nwhile (it.hasNext()) {\n    if (it.next() < 0) ',
      ['it.remove();', 'the iterator removes, so it knows'],
      '\n}',
    ],
    sub: [
      'xs.subList(',
      ['1', 'the first position in the window'],
      ', ',
      ['4', 'the first one that is not'],
      ')\n\nxs.subList(1, 4)',
      ['.clear();', 'removes those three from xs'],
      '\n',
      ['new ArrayList<>(xs.subList(1, 4))', 'three items of your own'],
    ],
  },
  bridge: {},
  labs: {
    'two-inserts': {
      code: java('List<Integer> xs = new ArrayList<>(List.of(1, 2, 3));\nxs.add(0, 9);\nxs.add(2, 8);\nSystem.out.println(xs);', { uses: 'util.ArrayList util.List' }),
      out: '[9, 1, 8, 2, 3]\n',
    },
    steps: {
      code: java(
        prog`
int size = 1000;
int arrows = 0;
for (int i = 0; i < size; i++) {
    // get(i) starts at the nearer end
    arrows += Math.min(i, size - 1 - i);
}
System.out.println("with get(i): " + arrows);
System.out.println("with for-each: " + (size - 1));
`,
      ),
      out: 'with get(i): 249500\nwith for-each: 999\n',
    },
    lucky: {
      code: java(
        prog`
List<Integer> xs = new ArrayList<>(List.of(1, 2, 3));
for (Integer x : xs) {
    System.out.print(x + " ");
    if (x == 2) xs.remove(x);
}
System.out.println(xs);
`,
        { uses: 'util.ArrayList util.List' },
      ),
      out: '1 2 [1, 3]\n',
    },
    'sort-part': {
      code: java('List<Integer> xs = new ArrayList<>(List.of(5, 4, 3, 2, 1));\nCollections.sort(xs.subList(1, 4));\nSystem.out.println(xs);', { uses: 'util.ArrayList util.Collections util.List' }),
      out: '[5, 2, 3, 4, 1]\n',
    },
  },
  breaks: {
    'room-for-three': mistake(java('List<String> xs = new ArrayList<>(3);\nxs.set(0, "tea");\nSystem.out.println(xs);', { uses: 'util.ArrayList util.List' }), 'xs.set', [['xs.set(0, "tea")', 'xs.add("tea")']], {
      kind: 'runtime',
      shows: 'Exception in thread "main" java.lang.IndexOutOfBoundsException: Index 0 out of bounds for length 0',
      match: 'Index 0 out of bounds for length 0',
      why: 'The 3 only keeps room ready. The list is still empty, so there is nothing at position 0 to replace. add makes the item.',
      out: '[tea]\n',
    }),
    'poll-list': mistake(
      java('List<String> line = new LinkedList<>();\nline.add("Asha");\nline.add("Ravi");\nSystem.out.println(line.poll());', { uses: 'util.LinkedList util.List util.Queue' }),
      ['List<String> line', 'line.poll()'],
      [['List<String> line', 'Queue<String> line']],
      {
        kind: 'compile',
        shows: 'Main.java:10: error: cannot find symbol\n        System.out.println(line.poll());\n                               ^\n  symbol:   method poll()\n  location: variable line of type List<String>',
        match: 'symbol:   method poll()',
        why: 'The object could do it, but line is declared as a List, and a List has no poll. Say what you use it as: a Queue.',
        out: 'Asha\n',
      },
    ),
    'in-loop': mistake(
      java('List<String> xs = new ArrayList<>(List.of("egg", "milk", "tea", "rice"));\nfor (String s : xs) {\n    if (s.length() < 4) xs.remove(s);\n}\nSystem.out.println(xs);', { uses: 'util.ArrayList util.List' }),
      'xs.remove(s)',
      [['for (String s : xs) {\n            if (s.length() < 4) xs.remove(s);\n        }', 'xs.removeIf(s -> s.length() < 4);']],
      {
        kind: 'runtime',
        shows: 'Exception in thread "main" java.util.ConcurrentModificationException',
        match: 'java.util.ConcurrentModificationException',
        why: 'egg was removed while the loop was walking. At the next step the loop finds the list changed. Let removeIf do both.',
        out: '[milk, rice]\n',
      },
    ),
    'old-window': mistake(
      java('List<Integer> xs = new ArrayList<>(List.of(1, 2, 3));\nList<Integer> two = xs.subList(0, 2);\nxs.add(4);\nSystem.out.println(two);', { uses: 'util.ArrayList util.List' }),
      ['xs.subList(0, 2)', 'xs.add(4)'],
      [['xs.subList(0, 2)', 'new ArrayList<>(xs.subList(0, 2))']],
      {
        kind: 'runtime',
        shows: 'Exception in thread "main" java.util.ConcurrentModificationException',
        match: 'java.util.ConcurrentModificationException',
        why: 'xs got longer, so the old window no longer fits it, and refuses to work. If you want to keep the two, copy them.',
        out: '[1, 2]\n',
      },
    ),
  },
  arrange: {
    'to-the-back': arrange(['String first = xs.{{remove|get}}(0);', 'xs.add({{first|0, first}});', 'System.out.println(xs);'], '[Ravi, Zoya, Asha]\n', { uses: 'util.ArrayList util.List', first: 'List<String> xs = new ArrayList<>(List.of("Asha", "Ravi", "Zoya"));' }),
    'drop-two': arrange(['List<Integer> xs = new ArrayList<>(List.of(10, 20, 30, 40));', 'List<Integer> head = xs.subList({{0|1}}, {{2|1}});', 'head.clear();', 'System.out.println({{xs|head}});'], '[30, 40]\n', { uses: 'util.ArrayList util.List' }),
  },
  makes: {
    'stay-sorted': {
      starter: java('Scanner in = new Scanner(System.in);\nList<Integer> xs = new ArrayList<>();\nwhile (in.hasNextInt()) {\n    int x = in.nextInt();\n    // find the place, put x there\n    System.out.println(xs);\n}', { uses: 'util.ArrayList util.List util.Scanner' }),
      idiom: 'For a longer list, `Collections.binarySearch` finds the place in a few steps.',
    },
    'after-stop': {
      starter: java(`${READ_WORDS}\n// your code here\nSystem.out.println(xs);`, { uses: 'util.LinkedList util.List util.ListIterator util.Scanner' }),
      idiom: 'Most Java code builds a new ArrayList here: add each word, and wait after a stop.',
    },
    'no-minus': {
      starter: java(`${READ_NUMBERS}\n// your code here\nSystem.out.println(xs);`, { uses: 'util.ArrayList util.List util.Scanner' }),
      idiom: '`removeIf` changes the list. If it should stay as it is, use a stream with `filter`.',
    },
    rotate: {
      starter: java(`Scanner in = new Scanner(System.in);
int k = in.nextInt();
List<Integer> xs = new ArrayList<>();
while (in.hasNextInt()) xs.add(in.nextInt());
// your code here
System.out.println(xs);`, { uses: 'util.ArrayList util.List util.Scanner' }),
      idiom: 'The library has it: `Collections.rotate(xs, -k)`. A positive number turns it the other way.',
    },
  },
}
export default pack
