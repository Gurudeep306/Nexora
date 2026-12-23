import type { LangPack } from '../../pack'
import { arrange, java, mistake } from '../../javaProgram'
import { prog } from '../../prog'

/* Generics in Java. Outputs and messages are recorded from real runs. */

const LISTS = 'util.ArrayList util.List'

const pack: LangPack = {
  lang: 'java',
  animations: {
    'pl-java-ge-early': prog`
{=s} prices =
    new ArrayList<>();
prices.add(40);
prices.add(25);             // @start
prices.add("free");         // @add
for (Object p : prices)
  sum += (Integer) p;       // @get
// early or late?           @after
`,
    'pl-java-ge-bound': prog`
// T is {=s}, from {=a}
static <T extends Comparable<T>>
    T max(List<T> xs) {     // @start
  T best = xs.get(0);
  for (T x : xs)
    if (x.compareTo(best) > 0)  // @look
      best = x;
  return best;              // @after
}
`,
    'pl-java-ge-fits': prog`
static void use(
  {=s} xs)                  // @start
  { … }
use(yourList);              // @try
// which ones may come in?  @after
`,
    'pl-java-ge-erase': prog`
class Box<T> {              // @start
  private T value;          // @field
  T get() { return value; }
}
Box<{=s}> b = …;            // @type
{=s} x = b.get();           // @cast
// at run time: a Box       @after
`,
  },
  syntax: {
    box: [
      'class Box',
      ['<T>', 'T is a type that is filled in later'],
      ' {\n    private T value;\n\n    ',
      ['T get()', 'gives back whatever T is'],
      ' {\n        return value;\n    }\n}\n\n',
      ['Box<String> b = new Box<>();', 'T is String here; <> works it out'],
      '\n\nstatic ',
      ['<T>', 'a method can have a T of its own'],
      ' T first(List<T> xs) {\n    return xs.get(0);\n}',
    ],
    bound: [
      'static <T ',
      ['extends Comparable<T>', 'only types that have compareTo'],
      '> T max(List<T> xs) {\n    T best = xs.get(0);\n    for (T x : xs)\n        if (',
      ['x.compareTo(best) > 0', 'never x > best: that is for numbers'],
      ') best = x;\n    return best;\n}\n\nclass Stats<T ',
      ['extends Number', 'then T has doubleValue()'],
      '> { … }',
    ],
    wild: [
      'double sum(',
      ['List<? extends Number> xs', 'reads: any list of some Number'],
      ') { … }\n\nvoid fill(',
      ['List<? super Integer> xs', 'writes: any list that can take Integers'],
      ') { … }\n\nint count(',
      ['List<?> xs', 'does not care what is inside'],
      ') { … }',
    ],
    left: [
      ['x instanceof List<?>', 'a list of something: all you can ask'],
      ';\n\n',
      ['Class<T> type', 'the class itself, handed in as an object'],
      '\n',
      ['type.isInstance(x)', 'instead of x instanceof T'],
      ';\n',
      ['type.cast(x)', 'instead of (T) x'],
      ';\n\nonly(things, ',
      ['Integer.class', 'how you write that object'],
      ');',
    ],
  },
  bridge: {},
  labs: {
    inferred: { code: java('System.out.println(twice(7));\nSystem.out.println(twice("hi"));', { uses: 'util.List', helpers: 'static <T> List<T> twice(T x) {\n    return List.of(x, x);\n}' }), out: '[7, 7]\n[hi, hi]\n' },
    dates: {
      code: java('System.out.println(max(List.of(\n        LocalDate.of(2027, 2, 6), LocalDate.of(2026, 12, 24))));\nSystem.out.println(max(List.of("fig", "tea", "dal")));', { uses: 'time.LocalDate util.List', helpers: 'static <T extends Comparable<? super T>> T max(List<T> xs) {\n    T best = xs.get(0);\n    for (T x : xs) if (x.compareTo(best) > 0) best = x;\n    return best;\n}' }),
      out: '2027-02-06\ntea\n',
    },
    'array-trap': {
      code: java('Number[] a = new Integer[1];\ntry {\n    a[0] = 3.5;\n} catch (ArrayStoreException e) {\n    System.out.println(e);\n}'),
      out: 'java.lang.ArrayStoreException: java.lang.Double\n',
    },
    'same-class': { code: java('var a = new ArrayList<String>();\nvar b = new ArrayList<Integer>();\nSystem.out.println(a.getClass() == b.getClass());\nSystem.out.println(a.getClass());', { uses: 'util.ArrayList' }), out: 'true\nclass java.util.ArrayList\n' },
  },
  breaks: {
    primitive: mistake(java('List<int> xs = new ArrayList<>();\nxs.add(5);\nSystem.out.println(xs);', { uses: LISTS }), 'List<int> xs', [['List<int>', 'List<Integer>']], {
      kind: 'compile',
      shows: 'Main.java:6: error: unexpected type\n        List<int> xs = new ArrayList<>();\n             ^\n  required: reference\n  found:    int',
      match: 'error: unexpected type',
      why: 'T can only be a class, and int is none. Integer is the box for it. Java packs and unpacks for you.',
      out: '[5]\n',
    }),
    greater: mistake(java('System.out.println(larger(4, 9));', { helpers: 'static <T extends Comparable<T>> T larger(T a, T b) {\n    return a > b ? a : b;\n}' }), 'a > b', [['a > b', 'a.compareTo(b) > 0']], {
      kind: 'compile',
      shows: "Main.java:3: error: bad operand types for binary operator '>'\n        return a > b ? a : b;\n                 ^\n  first type:  T\n  second type: T",
      match: "error: bad operand types for binary operator '>'",
      why: '> is only for numbers, and T could be a String or a date. What every Comparable has is compareTo.',
      out: '9\n',
    }),
    'sum-numbers': mistake(java('List<Integer> xs = List.of(1, 2, 3);\nSystem.out.println(sum(xs));', { uses: 'util.List', helpers: 'static double sum(List<Number> xs) {\n    double s = 0;\n    for (Number x : xs) s += x.doubleValue();\n    return s;\n}' }), ['sum(List<Number> xs)', 'List<Integer> xs = List.of'], [['List<Number> xs', 'List<? extends Number> xs']], {
      kind: 'compile',
      shows: 'Main.java:12: error: incompatible types: List<Integer> cannot be converted to List<Number>\n        System.out.println(sum(xs));\n                               ^',
      match: 'error: incompatible types: List<Integer> cannot be converted to List<Number>',
      why: 'A List<Number> would have to take 3.5 as well, and yours can’t. sum only reads, so let it ask for ? extends Number.',
      out: '6.0\n',
    }),
    instance: mistake(java('Object x = List.of("tea", "milk");\nif (x instanceof List<String> l) System.out.println(l.size() + " items");', { uses: 'util.List' }), 'x instanceof List<String> l', [['List<String> l', 'List<?> l']], {
      kind: 'compile',
      shows: 'Main.java:6: error: Object cannot be safely cast to List<String>\n        if (x instanceof List<String> l) System.out.println(l.size() + " items");\n            ^',
      match: 'error: Object cannot be safely cast to List<String>',
      why: 'While it runs, the list no longer knows what it was a list of. You can only ask if it is a list at all: List<?>.',
      out: '2 items\n',
    }),
  },
  arrange: {
    swap: {
      ...arrange([], '1 a\n'),
      before: 'record Pair<A, B>(A first, B second) {',
      lines: ['    {{Pair<B, A>|Pair<A, B>}} swapped() {', '        return new Pair<>({{second, first|first, second}});', '    }'],
      after: '}\n\npublic class Main {\n    public static void main(String[] args) {\n        Pair<String, Integer> p = new Pair<>("a", 1);\n        Pair<Integer, String> q = p.swapped();\n        System.out.println(q.first() + " " + q.second());\n    }\n}\n',
    },
    copy: {
      ...arrange([], '[1, 2]\n'),
      before: 'import java.util.ArrayList;\nimport java.util.List;\n\npublic class Main {',
      lines: ['    static <T> void copy(List<{{? extends T|? super T}}> from, List<T> to) {', '        for ({{T|List<T>}} x : from) {', '            to.add(x);', '        }'],
      after: '    }\n\n    public static void main(String[] args) {\n        List<Number> to = new ArrayList<>();\n        copy(List.<Integer>of(1, 2), to);\n        System.out.println(to);\n    }\n}\n',
    },
  },
  makes: {
    reversed: {
      starter: java('Scanner in = new Scanner(System.in);\nList<Integer> numbers = new ArrayList<>();\nfor (String s : in.nextLine().split(" ")) numbers.add(Integer.parseInt(s));\nList<String> words = List.of(in.nextLine().split(" "));\nSystem.out.println(reversed(numbers));\nSystem.out.println(reversed(words));', { uses: `${LISTS} util.Scanner`, helpers: 'static <T> List<T> reversed(List<T> xs) {\n    // your code here\n    return xs;\n}' }),
      idiom: 'One letter by habit: T for a type, E for an element, K and V for key and value.',
    },
    clamp: {
      starter: java('Scanner in = new Scanner(System.in);\nSystem.out.println(clamp(in.nextInt(), in.nextInt(), in.nextInt()));\nSystem.out.println(clamp(in.next(), in.next(), in.next()));', { uses: 'util.Scanner', helpers: 'static <T extends Comparable<T>> T clamp(T x, T low, T high) {\n    // your code here\n    return x;\n}' }),
      idiom: 'In libraries you see `T extends Comparable<? super T>`: then a parent class may bring the order.',
    },
    longest: {
      starter: java('Scanner in = new Scanner(System.in);\nList<Integer> whole = new ArrayList<>();\nfor (String s : in.nextLine().split(" ")) whole.add(Integer.parseInt(s));\nList<Double> parts = new ArrayList<>();\nfor (String s : in.nextLine().split(" ")) parts.add(Double.parseDouble(s));\nSystem.out.println(largest(whole));\nSystem.out.println(largest(parts));', { uses: `${LISTS} util.Scanner`, helpers: 'static double largest(List<? extends Number> xs) {\n    // your code here\n    return 0;\n}' }),
      idiom: 'If the type is named only once, take a wildcard, not a `<T extends Number>`.',
    },
    only: {
      starter: java('Scanner in = new Scanner(System.in);\nList<Object> things = new ArrayList<>();\nwhile (in.hasNext()) things.add(in.hasNextInt() ? (Object) in.nextInt() : in.next());\nList<Integer> numbers = only(things, Integer.class);\nList<String> words = only(things, String.class);\nSystem.out.println(numbers);\nSystem.out.println(words);', { uses: `${LISTS} util.Scanner`, helpers: 'static <T> List<T> only(List<?> things, Class<T> type) {\n    List<T> out = new ArrayList<>();\n    // your code here\n    return out;\n}' }),
      idiom: 'As a stream: `things.stream().filter(type::isInstance).map(type::cast).toList()`.',
    },
  },
}
export default pack
