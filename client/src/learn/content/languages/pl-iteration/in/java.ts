import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Iterators, streams and suppliers in Java. Outputs and messages are recorded from real runs. */

/** A whole program: its imports, helpers above main, and the lines of main. */
export const main = (uses: string[], body: string, above = '') => `${uses.map((u) => `import java.${u};\n`).join('')}${uses.length ? '\n' : ''}public class Main {\n${above}    public static void main(String[] args) {\n${body}    }\n}\n`
/** The same program up to where the lines to arrange go. */
const open = (uses: string[], body = '', above = '') => main(uses, body, above).slice(0, -'\n    }\n}\n'.length)
export const NUMS = '        Scanner in = new Scanner(System.in);\n        List<Integer> xs = new ArrayList<>();\n        while (in.hasNextInt()) xs.add(in.nextInt());\n'
const FIB = prog`
    static LongSupplier fib() {
        long[] s = {0, 1};
        return () -> {
            long now = s[0];
            s[0] = s[1];
            s[1] += now;
            return now;
        };
    }

`

const pack: LangPack = {
  lang: 'java',
  animations: {
    'pl-it-next': prog`
var it = xs.iterator();  // @start
while (it.hasNext()) {   // @done
    int x = it.next();   // @next
    System.out.println(x);
}
// for (int x : xs) does the same
`,
    'pl-it-zip': prog`
int n = Math.min(a.size(),
                 b.size()); // @start
for (int i = 0; i < n; i++) {
    pairs.add(new Pair(
        a.get(i), b.get(i))); // @pair
}
System.out.println(n);   // @stop
`,
    'pl-it-ride': prog`
int total = xs.stream()  // @start
    .filter(x -> x % 2 == 1) // @filter,skip
    .mapToInt(x -> x * x)  // @map
    .sum();              // @reduce
System.out.println(total); // @after
`,
    'pl-it-lazy': prog`
nums.stream()            // @start
    .filter(n -> n % 2 == 1) // @filter,skip
    .map(n -> n * n)     // @map
    .filter(s -> s > limit) // @look
    .findFirst()         // @find,none
    .ifPresent(s ->
        System.out.println(s));
`,
    'pl-it-gen': prog`
long[] s = {0, 1};       // @start
LongSupplier next = () -> {
    long now = s[0];
    s[0] = s[1];
    s[1] += now;
    return now;          // @yield
};
for (int i = 0; i < k; i++)
    System.out.println(
        next.getAsLong());
// nobody calls it again    @stop
`,
  },
  syntax: {
    next: [
      'var it = ',
      ['xs.iterator()', 'something that remembers where it is'],
      ';\nwhile (',
      ['it.hasNext()', 'is anything left?'],
      ') {\n    int x = ',
      ['it.next()', 'hand out one item and move on'],
      ';\n    System.out.println(x);\n}\n\n',
      ['for (int x : xs)', 'does all of the above for you'],
      ' System.out.println(x);',
    ],
    pairs: [
      'int n = ',
      ['Math.min(names.size(), marks.size())', 'stop at the shorter one'],
      ';\nfor (int i = 0; i < n; i++) {\n    System.out.println(',
      ['(i + 1)', 'the position, counted from 1'],
      ' + ". " + ',
      ['names.get(i)', 'one from the first list'],
      ' + " " + ',
      ['marks.get(i)', 'its partner in the second'],
      ');\n}',
    ],
    chain: [
      'int total = ',
      ['xs.stream()', 'send the items off, one by one'],
      '\n    ',
      ['.filter(x -> x % 2 == 1)', 'only these may go on'],
      '\n    ',
      ['.mapToInt(x -> x * x)', 'change each one into an int'],
      '\n    ',
      ['.sum()', 'reduce: many become one'],
      ';',
    ],
    lazy: [
      'int answer = ',
      ['IntStream.iterate(1, n -> n + 1)', '1, 2, 3, … without an end'],
      '\n    .filter(n -> n % 2 == 1)\n    .map(n -> n * n)\n    ',
      ['.filter(s -> s > 50)', 'the ones we want'],
      '\n    ',
      ['.findFirst()', 'now it runs, up to the first one'],
      '\n    ',
      ['.getAsInt()', 'open the Optional and take the number out'],
      ';',
    ],
    gen: [
      'long[] s = ',
      ['{0, 1}', 'what it must remember between two calls'],
      ';\n',
      ['LongSupplier', 'a function that takes nothing and gives a long'],
      ' next = () -> {\n    long now = s[0];\n    ',
      ['s[0] = s[1]', 'get ready for the next call'],
      ';\n    s[1] += now;\n    return now;\n};\nSystem.out.println(',
      ['next.getAsLong()', 'each call hands out one more number'],
      ');',
    ],
  },
  bridge: {
    next: {
      code: 'var it = xs.iterator();\nint x = it.next();\nSystem.out.println(x);',
      rows: {
        get: { code: 'var it = xs.iterator();', look: 'iterator()' },
        next: { code: 'it.next()', look: 'it.next()' },
        none: { code: '!it.hasNext()', look: 'hasNext', means: 'ask first', note: 'Ask first. `next()` at the end stops the program.' },
        each: { code: 'for (int x : xs)', look: 'for (:)' },
      },
    },
    pairs: {
      code: 'for (int i = 0; i < names.size(); i++) {\n    System.out.println(names.get(i) + " " + marks.get(i));\n}',
      rows: {
        index: { code: 'for (int i = 0; i < n; i++)', look: 'for (;;)' },
        zip: { code: 'a.get(i), b.get(i)', look: 'one position', means: 'yours', note: 'Java has no zip.' },
        sort: { code: 'xs.sort(Comparator.reverseOrder());', look: 'Comparator', means: 'in place' },
        back: { code: 'for (int x : xs.reversed())', look: 'reversed', note: 'Since Java 21.' },
      },
    },
    chain: {
      code: 'int total = xs.stream().filter(x -> x % 2 == 1).mapToInt(x -> x * x).sum();\nSystem.out.println(total);',
      rows: {
        keep: { code: '.filter(x -> x % 2 == 1)', look: '.filter' },
        change: { code: '.map(x -> x * x)', look: '.map' },
        fold: { code: '.reduce(0, Integer::sum)', look: '.reduce', note: 'On an IntStream, just `.sum()`.' },
        collect: { code: '.toList()', look: 'toList', note: 'The new list can’t be changed.' },
      },
    },
    lazy: {
      code: 'IntStream.iterate(1, n -> n + 1)\n    .limit(3)\n    .forEach(System.out::println);',
      rows: {
        endless: { code: 'IntStream.iterate(1, n -> n + 1)', look: 'iterate' },
        usual: { code: 'xs.stream().filter(…)', look: '.stream()', means: 'lazy' },
        first: { code: '.filter(n -> n > 5).findFirst()', look: 'findFirst', note: 'If none fits: an empty Optional.' },
        take: { code: '.limit(3)', look: '.limit' },
      },
    },
    gen: {
      code: 'long[] s = {0, 1};\nLongSupplier next = () -> {\n    long now = s[0];\n    s[0] = s[1];\n    s[1] += now;\n    return now;\n};',
      rows: {
        write: { code: '() -> { … }', look: 'supplier', note: 'Java has no yield for this. A class with `next()` does it too.' },
        hand: { code: 'return now;', look: 'return now' },
        keep: { code: 'long[] s = {0, 1};', look: 'array', means: 'by hand', note: 'In an array, because a lambda can’t change a plain variable.' },
        end: { code: 'return 0;', look: 'your own sign', means: 'your own', note: 'An Iterator says it with `hasNext()`.' },
      },
    },
  },
  labs: {
    'by-hand': {
      code: main(['util.List'], prog`
        List<Integer> xs = List.of(10, 20, 30);
        var it = xs.iterator();
        int asked = 0;
        while (true) {
            asked++;
            if (!it.hasNext()) break;    // anything left?
            System.out.println(it.next());
        }
        System.out.println("asked " + asked);
`),
      out: '10\n20\n30\nasked 4\n',
    },
    ranked: {
      code: main(['util.ArrayList', 'util.Comparator', 'util.List'], prog`
        List<String> names = List.of("ravi", "asha", "meena");
        List<Integer> marks = List.of(78, 91, 85);
        List<Row> rows = new ArrayList<>();
        for (int i = 0; i < names.size(); i++) {
            rows.add(new Row(names.get(i), marks.get(i)));
        }
        rows.sort(Comparator.comparing(Row::mark).reversed());
        for (int i = 0; i < rows.size(); i++) {
            Row r = rows.get(i);
            System.out.println((i + 1) + ". " + r.name() + " " + r.mark());
        }
`, '    record Row(String name, int mark) {}\n\n'),
      out: '1. asha 91\n2. meena 85\n3. ravi 78\n',
    },
    'odd-squares': {
      code: main(['util.List'], prog`
        List<Integer> xs = List.of(1, 2, 3, 4, 5);
        List<Integer> squares = xs.stream()
                .filter(x -> x % 2 == 1)
                .map(x -> x * x)
                .toList();
        for (int s : squares) System.out.println(s);
        System.out.println("total " + squares.stream().reduce(0, Integer::sum));
`),
      out: '1\n9\n25\ntotal 35\n',
    },
    'first-over': {
      code: main(['util.stream.IntStream'], prog`
        int[] looked = {0};
        int answer = IntStream.iterate(1, n -> n + 1)
                .peek(n -> looked[0]++)          // count each one that comes by
                .filter(n -> n % 2 == 1)
                .map(n -> n * n)
                .filter(s -> s > 50)
                .findFirst()
                .getAsInt();
        System.out.println(answer);
        System.out.println("looked at " + looked[0]);
`),
      out: '81\nlooked at 9\n',
    },
    fib: {
      code: main(['util.function.LongSupplier'], prog`
        LongSupplier next = fib();
        StringBuilder line = new StringBuilder("" + next.getAsLong());
        for (int i = 1; i < 10; i++) line.append(" ").append(next.getAsLong());
        System.out.println(line);
        LongSupplier again = fib();      // a new one, from the start
        long x;
        do {
            x = again.getAsLong();
        } while (x <= 1000);
        System.out.println("above 1000: " + x);
`, FIB),
      out: '0 1 1 2 3 5 8 13 21 34\nabove 1000: 1597\n',
      ask: { q: 'There is always one more number. What does the program do?' },
    },
  },
  breaks: {
    'while-walking': {
      code: main(['util.ArrayList', 'util.List'], prog`
        List<Integer> xs = new ArrayList<>(List.of(1, 2, 4, 5));
        for (Integer x : xs) {
            if (x % 2 == 0) xs.remove(x);
        }
        System.out.println(xs);
`),
      line: [8, 7],
      kind: 'runtime',
      shows: 'Exception in thread "main" java.util.ConcurrentModificationException\n\tat java.base/java.util.ArrayList$Itr.checkForComodification(ArrayList.java)\n\tat java.base/java.util.ArrayList$Itr.next(ArrayList.java)\n\tat Main.main(Main.java:7)\n',
      match: 'java.util.ConcurrentModificationException',
      why: 'The iterator noticed that the list was changed behind its back. It stops rather than skip an item without a word.',
      fix: main(['util.ArrayList', 'util.List'], prog`
        List<Integer> xs = new ArrayList<>(List.of(1, 2, 4, 5));
        xs.removeIf(x -> x % 2 == 0);
        System.out.println(xs);
`),
      out: '[1, 5]\n',
    },
    'lost-pair': {
      code: main(['util.ArrayList', 'util.Comparator', 'util.List'], prog`
        List<String> names = List.of("ravi", "asha");
        List<Integer> marks = new ArrayList<>(List.of(78, 91));
        marks.sort(Comparator.reverseOrder());
        System.out.println(names.get(0) + " " + marks.get(0));
`),
      line: 9,
      kind: 'wrong',
      shows: 'ravi 91\n',
      why: 'Only the marks moved. The names stayed, so ravi now stands beside a mark that belongs to asha.',
      fix: main(['util.ArrayList', 'util.Comparator', 'util.List'], prog`
        List<Row> rows = new ArrayList<>(List.of(new Row("ravi", 78), new Row("asha", 91)));
        rows.sort(Comparator.comparing(Row::mark).reversed());
        System.out.println(rows.get(0).name() + " " + rows.get(0).mark());
`, '    record Row(String name, int mark) {}\n\n'),
      out: 'asha 91\n',
    },
    'wrong-order': {
      code: main(['util.stream.IntStream'], prog`
        int total = IntStream.rangeClosed(1, 5)
                .map(x -> x * 2)
                .filter(x -> x % 2 == 1)
                .sum();
        System.out.println(total);
`),
      line: [6, 7],
      kind: 'wrong',
      shows: '0\n',
      why: 'After doubling, every number is even. The filter asks its question too late.',
      fix: main(['util.stream.IntStream'], prog`
        int total = IntStream.rangeClosed(1, 5)
                .filter(x -> x % 2 == 1)
                .map(x -> x * 2)
                .sum();
        System.out.println(total);
`),
      out: '18\n',
    },
    'never-runs': {
      code: main(['util.List'], prog`
        List<Integer> xs = List.of(1, 2, 3);
        xs.stream().peek(x -> System.out.println(x));
        System.out.println("done");
`),
      line: 6,
      kind: 'wrong',
      shows: 'done\n',
      why: 'A stream is lazy: it runs only when the last step asks for a result. `peek` only looks on, so nothing ever starts.',
      fix: main(['util.List'], prog`
        List<Integer> xs = List.of(1, 2, 3);
        xs.forEach(x -> System.out.println(x));
        System.out.println("done");
`),
      out: '1\n2\n3\ndone\n',
    },
    'ask-twice': {
      code: main(['util.function.LongSupplier'], '        System.out.println(fib().getAsLong());\n        System.out.println(fib().getAsLong());\n', FIB),
      line: [16, 15],
      kind: 'wrong',
      shows: '0\n0\n',
      why: 'Each `fib()` starts a new sequence at the beginning. Start one, keep it in a variable, and ask that one twice.',
      fix: main(['util.function.LongSupplier'], '        LongSupplier next = fib();\n        System.out.println(next.getAsLong());\n        System.out.println(next.getAsLong());\n', FIB),
      out: '0\n1\n',
    },
  },
  arrange: {
    'skip-first': {
      before: open(['util.List'], '        List<Integer> xs = List.of(99, 5, 8);\n'),
      lines: ['        var it = xs.iterator();', '        it.next();', '        while ({{it.hasNext()|!it.hasNext()}}) {', '            System.out.println(it.next());'],
      after: '        }\n    }\n}',
      out: '5\n8\n',
    },
    bill: {
      before: open([], '        int[] prices = {2, 5};\n        int[] amounts = {3, 4};\n'),
      lines: ['        int total = 0;', '        for (int i = 0; i < prices.length; i++) {', '            total += prices[i] * amounts[{{i|0}}];'],
      after: '        }\n        System.out.println(total);\n    }\n}',
      out: '26\n',
    },
    letters: {
      before: open(['util.List'], '        List<String> words = List.of("go", "rust", "c", "java");\n        int total = words.stream()\n'),
      lines: ['                .filter(w -> w.length() {{> 2|< 2}})', '                .mapToInt(w -> {{w.length()|1}})', '                .sum();'],
      after: '        System.out.println(total);\n    }\n}',
      out: '8\n',
    },
    sevens: {
      before: open(['util.stream.IntStream'], '        IntStream.iterate(1, n -> n + 1)\n'),
      lines: ['                .filter(n -> n % 7 == 0)', '                .limit({{3|21}})', '                .forEach(n -> System.out.println(n));'],
      after: '    }\n}',
      out: '7\n14\n21\n',
    },
    down: {
      before: 'import java.util.function.IntSupplier;\n\npublic class Main {\n    static IntSupplier down(int start) {\n        int[] n = {start};\n        return () -> {',
      lines: ['            int now = n[0];', '            n[0] = now {{- 1|- 2}};', '            return now;'],
      after: '        };\n    }\n\n    public static void main(String[] args) {\n        IntSupplier next = down(3);\n        for (int i = 0; i < 3; i++) System.out.println(next.getAsInt());\n    }\n}',
      out: '3\n2\n1\n',
    },
  },
  makes: {
    groups: { idiom: 'A `Scanner` is an iterator too: here you could even do without the list.', starter: main(['util.ArrayList', 'util.List', 'util.Scanner'], `${NUMS}        var it = xs.iterator();\n\n        // your code here: it.next() is the next number\n        System.out.println(it.next());\n`) },
    winners: { idiom: '`Comparator.comparing(Row::mark).reversed()` reads like the sentence. Java’s list sort is stable.', starter: main(['util.ArrayList', 'util.List', 'util.Scanner'], '        Scanner in = new Scanner(System.in);\n        int n = in.nextInt();\n        List<String> names = new ArrayList<>();\n        List<Integer> marks = new ArrayList<>();\n        for (int i = 0; i < n; i++) names.add(in.next());\n        for (int i = 0; i < n; i++) marks.add(in.nextInt());\n\n        // your code here\n        System.out.println(names);\n', '    record Row(String name, int mark) {}\n\n') },
    sale: { idiom: '`mapToInt(p -> p).sum()` is the usual way to add up a stream of numbers.', starter: main(['util.ArrayList', 'util.List', 'util.Scanner'], `${NUMS}\n        // your code here\n        System.out.println(xs);\n`) },
    mirror: { idiom: '`IntStream.iterate(n + 1, x -> x + 1)` never ends by itself. `limit` makes it safe.', starter: main(['util.Scanner'], '        Scanner in = new Scanner(System.in);\n        int n = in.nextInt();\n        int k = in.nextInt();\n\n        // your code here: new StringBuilder(s).reverse().toString() turns a text round\n        System.out.println(n);\n') },
    turns: { idiom: 'An `Iterator` with `hasNext` and `next` is the full form. A supplier is the short one.', starter: main(['util.Scanner', 'util.function.IntSupplier'], '        Scanner in = new Scanner(System.in);\n        int a = in.nextInt();\n        int b = in.nextInt();\n        IntSupplier first = steps(a);\n\n        // your code here\n        System.out.println(first.getAsInt());\n', '    // Each call hands out one number. 0 can mean: it is over.\n    static IntSupplier steps(int start) {\n        int[] x = {start};\n        return () -> x[0];\n    }\n\n') },
  },
  questions: {
    'it-pro-used': { code: 'var xs = List.of(1, 2, 3);\nvar it = xs.iterator();\nint a = 0, b = 0;\nwhile (it.hasNext())\n    a += it.next();\nwhile (it.hasNext())\n    b += it.next();\nSystem.out.print(a + " " + b);' },
    'it-pro-over': { options: ['hasNext() gives false', 'next() gives null', 'next() gives 0'], answer: 0, miss: ['', 'null could be a real item. At the end, next throws an exception.', 'A 0 could be a real item of the list.'], explain: 'Ask with hasNext() before each next().' },
    'it-com-read': { code: 'IntStream.range(0, 5)\n    .filter(x -> x % 2 == 1)\n    .map(x -> x * 10)\n    .forEach(\n        System.out::println);', explain: 'range(0, 5) is 0 to 4. 1 and 3 are odd, and ten times that is 10 and 30.' },
    'it-pip-first': { code: 'IntStream.rangeClosed(1, 4)\n    .filter(x -> x % 2 == 1)\n    .map(x -> x * x)\n    .forEach(\n        System.out::println);', explain: 'A stream is lazy: it takes one number all the way before it takes the next.' },
    'it-pip-asks': { code: 'var xs = Stream.of(1, 2, 3);\nvar line = xs.map(x -> {\n    System.out.println(x);\n    return x;\n});', explain: 'A stream runs only when a last step asks for the values. `line.toList()` would print 1, 2 and 3.' },
    'it-gen-call': { code: 'IntSupplier x = () -> {\n    System.out.println("hi");\n    return 1;\n};', explain: 'x holds the function, and nobody has called it. `x.getAsInt()` would print hi.' },
    'it-gen-take': { code: 'IntStream.iterate(1, x -> x + 1)\n    .limit(3)\n    .forEach(\n        System.out::println);' },
  },
}
export default pack
