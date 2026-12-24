import type { LangPack } from '../../pack'
import { arrange, java, mistake } from '../../javaProgram'
import { prog } from '../../prog'

/* Inside the JVM. Outputs and messages are recorded from real runs. */

const DEQUE = 'util.ArrayDeque util.Deque'
const LISTS = 'util.ArrayList util.List'

const pack: LangPack = {
  lang: 'java',
  animations: {
    'pl-java-jv-bytecode': prog`
// int r = a + b * 2;       @start
// a is {=a}, b is {=b}
iload a                     // @a
iload b                     // @b
iconst_2                    // @two
imul                        // @mul
iadd                        // @add
istore r                    // @store
`,
    'pl-java-jv-hot': prog`
// inside the JVM           @start
void call(Method m) {
  m.calls++;                // @call
  if (m.calls == HOT)
    jit.compile(m);         // @compile
}
// {=s}
// from now on              @after
`,
    'pl-java-jv-mark': prog`
// inside the collector     @start
// {=s}
void mark(Obj o) {
  if (o.alive) return;
  o.alive = true;           // @mark
  for (Obj p : o.arrows) mark(p);
}
// free all that is not alive  @sweep
// main never notices       @after
`,
    'pl-java-jv-ages': prog`
// young: 3 places          @start
// {=s}
Obj make() {
  if (next == 3)
    moveLivingToOld();      // @minor
  return young[next++];     // @make
}
// cheap, and often         @after
`,
  },
  syntax: {
    tools: [
      ['javac Main.java', 'makes Main.class: bytecode'],
      '\n',
      ['java Main', 'starts a JVM, which runs it'],
      '\n',
      ['javap -c Main', 'shows you the bytecode'],
      '\n\n',
      ['iload_1', 'put variable 1 on the stack'],
      '\n',
      ['iconst_2', 'put the number 2 on it'],
      '\n',
      ['imul', 'take two off, put the product back'],
      '\n',
      ['invokevirtual', 'call a method of an object'],
    ],
    measure: [
      ['for (int i = 0; i < 20_000; i++) work();', 'warm up: let the JIT do its job'],
      '\n\nlong t = ',
      ['System.nanoTime()', 'a clock for differences'],
      ';\nlong sum = work();\nlong ns = System.nanoTime() - t;\n',
      ['System.out.println(sum + " in " + ns);', 'use the result, or work may be left out'],
    ],
    roots: [
      ['static List<User> all', 'a static field: for the whole program'],
      ' = new ArrayList<>();\n\nvoid f() {\n    ',
      ['User u = new User();', 'a variable: until its call is over'],
      '\n    ',
      ['all.add(u);', 'now all leads to it as well'],
      '\n}\n\n',
      ['all.remove(u);', 'let go, and it may be cleared'],
    ],
    options: [
      'java ',
      ['-Xmx512m', 'at most 512 MB of heap'],
      ' ',
      ['-Xlog:gc', 'write a line for each collection'],
      ' ',
      ['-XX:+UseZGC', 'choose another collector'],
      ' Main\n\n',
      ['Runtime.getRuntime().maxMemory()', 'ask from inside: how much may I use?'],
      ';',
    ],
  },
  bridge: {},
  labs: {
    magic: { code: java('try (InputStream in = Main.class.getResourceAsStream("Main.class")) {\n    for (byte b : in.readNBytes(4)) System.out.print("%02X".formatted(b));\n} catch (IOException e) {\n    System.out.println(e);\n}\nSystem.out.println();', { uses: 'io.IOException io.InputStream' }), out: 'CAFEBABE\n' },
    folded: { code: java('System.out.println("ja" + "va" == "java");\n\nString s = "ja";\nSystem.out.println(s + "va" == "java");'), out: 'true\nfalse\n' },
    'still-there': { code: java('int[] a = {7};\nint[] b = a;\na = null;\nSystem.gc();\nSystem.out.println(b[0]);'), out: '7\n' },
    'four-gb': { code: java('long sum = 0;\nfor (int i = 0; i < 1_000_000; i++) {\n    int[] a = new int[1000];\n    a[i % 1000] = 1;\n    sum += a[i % 1000];\n}\nSystem.out.println(sum);'), out: '1000000\n' },
  },
  breaks: {
    'init-order': mistake(java('System.out.println(seats.length);', { helpers: 'static int[] seats = new int[size()];\nstatic int rows = 5;\n\nstatic int size() {\n    return rows;\n}' }), ['static int[] seats', 'static int rows = 5;'], [['    static int[] seats = new int[size()];\n    static int rows = 5;\n', '    static int rows = 5;\n    static int[] seats = new int[size()];\n']], {
      kind: 'wrong',
      shows: '0\n',
      why: 'The JVM sets up a class from top to bottom. When seats was made, rows was still 0. Put rows first.',
      out: '5\n',
    }),
    year: mistake(java('long ms = 1000 * 60 * 60 * 24 * 365;\nSystem.out.println(ms);'), 'long ms = 1000', [['1000 *', '1000L *']], {
      kind: 'wrong',
      shows: '1471228928\n',
      why: 'All five are ints, so javac works it out as an int, and that is too small. Only then does it go into a long. Start with 1000L.',
      out: '31536000000\n',
    }),
    leak: mistake(java('for (String s : List.of("a", "b", "c", "d")) remember(s);\nSystem.out.println(last);', { uses: LISTS, helpers: 'static List<String> last = new ArrayList<>();\n\nstatic void remember(String s) {\n    last.add(s);\n}' }), 'last.add(s);', [['last.add(s);\n', 'last.add(s);\n        if (last.size() > 2) last.remove(0);\n']], {
      kind: 'wrong',
      missing: true,
      shows: '[a, b, c, d]\n',
      why: 'Nothing is ever taken out, and a static list lives as long as the program. On a server, this eats all the memory in the end.',
      out: '[c, d]\n',
    }),
    reuse: mistake(java('List<int[]> cells = new ArrayList<>();\nint[] cell = new int[1];\nfor (int i = 0; i < 3; i++) {\n    cell[0] = i;\n    cells.add(cell);\n}\nfor (int[] c : cells) System.out.print(c[0] + " ");\nSystem.out.println();', { uses: LISTS }), ['int[] cell = new int[1];', 'cell[0] = i;'], [['        int[] cell = new int[1];\n        for (int i = 0; i < 3; i++) {\n', '        for (int i = 0; i < 3; i++) {\n            int[] cell = new int[1];\n']], {
      kind: 'wrong',
      shows: '2 2 2 \n',
      why: 'The list has three arrows to one array. Make a new one in each round: that is cheap, and it is right.',
      out: '0 1 2 \n',
    }),
  },
  arrange: {
    'by-hand': arrange(['s.push(10);', 's.push(2);', 's.push(3);', 's.push(s.pop() {{*|+}} s.pop());', 'int right = s.pop();', 'System.out.println({{s.pop() - right|right - s.pop()}});'], '4\n', { uses: DEQUE, first: 'Deque<Integer> s = new ArrayDeque<>();', free: [[1, 2]] }),
    'count-hot': arrange(['for (String m : List.of("tax", "tax", "log", "tax", "tax")) {', '    int n = calls.merge(m, {{1|n}}, Integer::sum);', '    if (n {{==|>=}} 3) System.out.println("compile " + m);', '}'], 'compile tax\n', { uses: 'util.HashMap util.List util.Map', first: 'Map<String, Integer> calls = new HashMap<>();' }),
  },
  makes: {
    machine: {
      starter: java('Scanner in = new Scanner(System.in);\nDeque<Integer> s = new ArrayDeque<>();\nwhile (in.hasNext()) {\n    switch (in.next()) {\n        case "push" -> s.push(in.nextInt());\n        // your code here\n        default -> System.out.print("");\n    }\n}', { uses: `${DEQUE} util.Scanner` }),
      idiom: 'A real JVM is this loop with about two hundred cases, plus the JIT.',
    },
    'warm-up': {
      starter: java('Scanner in = new Scanner(System.in);\nint k = in.nextInt();\nMap<String, Integer> calls = new HashMap<>();\nint total = 0;\nwhile (in.hasNext()) {\n    String name = in.next();\n    // your code here\n}\nSystem.out.println(total);', { uses: 'util.HashMap util.Map util.Scanner' }),
      idiom: 'merge adds 1, or puts 1 if the name is new, and gives back the count.',
    },
    collector: {
      starter: java('Scanner in = new Scanner(System.in);\nint n = in.nextInt();\nList<List<Integer>> to = new ArrayList<>();\nfor (int i = 0; i <= n; i++) to.add(new ArrayList<>());\nwhile (in.hasNextInt()) to.get(in.nextInt()).add(in.nextInt());\n\nSet<Integer> alive = new HashSet<>();\nDeque<Integer> todo = new ArrayDeque<>(List.of(1));\n// your code here\n\nList<Integer> garbage = new ArrayList<>();\nfor (int i = 1; i <= n; i++) if (!alive.contains(i)) garbage.add(i);\nSystem.out.println(garbage);', { uses: `${DEQUE} ${LISTS} util.HashSet util.Scanner util.Set` }),
      idiom: '`set.add` says true if it was new. That is the mark and the test in one.',
    },
    'young-old': {
      starter: java('Scanner in = new Scanner(System.in);\nint k = in.nextInt();\nList<String> young = new ArrayList<>();\nList<String> old = new ArrayList<>();\nint cleared = 0;\nwhile (in.hasNext()) {\n    String o = in.next();\n    // your code here\n    young.add(o);\n}\nSystem.out.println(cleared + " " + old);', { uses: `${LISTS} util.Scanner` }),
      idiom: 'Real collectors let an object survive a few rounds before it counts as old.',
    },
  },
}
export default pack
