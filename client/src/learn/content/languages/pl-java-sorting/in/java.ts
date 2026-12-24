import type { LangPack } from '../../pack'
import { arrange, java, mistake } from '../../javaProgram'
import { prog } from '../../prog'

/* Comparable and Comparator. Outputs and messages are recorded from real runs. */

const LISTS = 'util.ArrayList util.Comparator util.List'
const STUDENT = 'record Student(String name, int marks) {}'
const ITEM = prog`
class Item implements Comparable<Item> {
    final String name;
    final int price;

    Item(String name, int price) {
        this.name = name;
        this.price = price;
    }

    @Override
    public int compareTo(Item o) {
        return Integer.compare(o.price, price);
    }
}
`

const pack: LangPack = {
  lang: 'java',
  animations: {
    'pl-java-so-sign': prog`
// marks: {=a}
marks.sort(null);           // @start
// inside, for two neighbours:
if (x.compareTo(y) < 0)     // @ask
  swap(x, y);
// sorted                   @after
`,
    'pl-java-so-then': prog`
students.sort(              // @start
  Comparator
  .comparingInt(S::marks)   // @marks
  .thenComparing(S::name)   // @name
);
// marks were {=a}          @after
`,
    'pl-java-so-stable': prog`
// numbers: {=a}            @start
cards.sort(Comparator
  .comparingInt(C::number));  // @move
// ties kept their order    @after
`,
    'pl-java-so-minus': prog`
int a = {=a};
int b = {=b};               // @start
// what we mean:  a - b     @real
int d = a - b;              // @int
Integer.compare(a, b);      // @after
`,
  },
  syntax: {
    comparable: [
      'record Time(int hour, int minute) ',
      ['implements Comparable<Time>', 'says: my objects have an order'],
      ' {\n    @Override\n    public int ',
      ['compareTo(Time o)', 'I against the other'],
      ' {\n        return ',
      ['Integer.compare(hour, o.hour)', 'minus, zero or plus'],
      ';\n    }\n}\n\n',
      ['times.sort(null);', 'null: take the natural order'],
      '\n',
      ['Collections.max(times)', 'uses it too, as do TreeSet and TreeMap'],
      ';',
    ],
    comparing: [
      'xs.sort(',
      ['Comparator.comparing(Student::name)', 'by one property'],
      ');\nxs.sort(Comparator.comparingInt(Student::marks)',
      ['.reversed()', 'turns round all that stands before it'],
      '\n          ',
      ['.thenComparing(Student::name)', 'asked only for ties'],
      ');\n\nxs.sort(',
      ['(a, b) -> a.name().compareTo(b.name())', 'or by hand, as a lambda'],
      ');',
    ],
    'which-sort': [
      ['list.sort(order);', 'the list itself, stable'],
      '\n',
      ['Arrays.sort(numbers);', 'an int[], from small to large only'],
      '\nvar sorted = list.stream()',
      ['.sorted(order)', 'the list stays as it is'],
      '.toList();',
    ],
    safe: [
      ['Integer.compare(a, b)', 'never a - b'],
      ';\n',
      ['Double.compare(x, y)', 'never (int) (x - y)'],
      ';\n\n',
      ['Comparator.comparingInt(P::age)', 'compares safely inside'],
      ';\n',
      ['a.compareTo(b) == 0', 'the same place in the order, but not always equals'],
      ';',
    ],
  },
  bridge: {},
  labs: {
    strings: {
      code: java('System.out.println("a".compareTo("d"));\nSystem.out.println("d".compareTo("a"));\nSystem.out.println(Integer.compare(5, 500));'),
      out: '-3\n3\n-1\n',
    },
    reversed: {
      code: java('List<Student> xs = new ArrayList<>(List.of(\n        new Student("Asha", 7), new Student("Zoya", 7), new Student("Ravi", 4)));\nxs.sort(Comparator.comparingInt(Student::marks)\n        .thenComparing(Student::name)\n        .reversed());\nfor (Student s : xs) System.out.println(s.name());', { uses: LISTS, types: STUDENT }),
      out: 'Zoya\nAsha\nRavi\n',
    },
    twice: {
      code: java('List<Student> xs = new ArrayList<>(List.of(\n        new Student("Zoya", 2), new Student("Ravi", 1),\n        new Student("Asha", 2), new Student("Dev", 1)));\nxs.sort(Comparator.comparing(Student::name));\nxs.sort(Comparator.comparingInt(Student::grade));\nfor (Student s : xs) System.out.println(s.grade() + " " + s.name());', { uses: LISTS, types: 'record Student(String name, int grade) {}' }),
      out: '1 Dev\n1 Ravi\n2 Asha\n2 Zoya\n',
    },
    decimals: {
      code: java('var a = new BigDecimal("1.0");\nvar b = new BigDecimal("1.00");\nvar hash = new HashSet<>(List.of(a, b));\nvar tree = new TreeSet<>(List.of(a, b));\nSystem.out.println(hash.size() + " " + tree.size());', { uses: 'math.BigDecimal util.HashSet util.List util.TreeSet' }),
      out: '2 1\n',
    },
  },
  breaks: {
    dearest: mistake(
      java('List<Item> items = new ArrayList<>(List.of(\n        new Item("bag", 900), new Item("pen", 10), new Item("book", 250)));\nitems.sort(null);\nfor (Item i : items) System.out.println(i.name);', { uses: 'util.ArrayList util.List', types: ITEM }),
      'Integer.compare(o.price, price)',
      [['Integer.compare(o.price, price)', 'Integer.compare(price, o.price)']],
      {
        kind: 'wrong',
        shows: 'bag\nbook\npen\n',
        why: 'The two are the wrong way round, so the dearest one says "I go first". For small to large, your own value stands on the left.',
        out: 'pen\nbook\nbag\n',
      },
    ),
    object: mistake(
      java('List<Student> xs = new ArrayList<>(List.of(\n        new Student("Asha", 7), new Student("Zoya", 7), new Student("Ravi", 4)));\nxs.sort(Comparator.comparing(s -> s.name()).reversed());\nSystem.out.println(xs.stream().map(Student::name).toList());', { uses: LISTS, types: STUDENT }),
      'comparing(s -> s.name())',
      [['comparing(s -> s.name())', 'comparing(Student::name)']],
      {
        kind: 'compile',
        shows: 'Main.java:11: error: cannot find symbol\n        xs.sort(Comparator.comparing(s -> s.name()).reversed());\n                                           ^\n  symbol:   method name()\n  location: variable s of type Object',
        match: 'location: variable s of type Object',
        why: 'With .reversed() behind it, Java can’t work out what s is, and takes Object. Say the type: Student::name, or (Student s) -> s.name().',
        out: '[Zoya, Ravi, Asha]\n',
      },
    ),
    'int-array': mistake(
      java('int[] a = {5, 9, 1};\nArrays.sort(a, Comparator.reverseOrder());\nSystem.out.println(Arrays.toString(a));', { uses: 'util.Arrays util.Comparator' }),
      ['Arrays.sort(a, Comparator.reverseOrder())', 'int[] a'],
      [['int[] a', 'Integer[] a']],
      {
        kind: 'compile',
        shows: 'Main.java:7: error: no suitable method found for sort(int[],Comparator<T#1>)\n        Arrays.sort(a, Comparator.reverseOrder());\n              ^',
        match: 'error: no suitable method found for sort(int[],Comparator<T#1>)',
        why: 'A Comparator compares objects, and an int is none. With Integer[] it works. Or sort upwards, and walk from the end.',
        out: '[9, 5, 1]\n',
      },
    ),
    overflow: mistake(
      java('List<Integer> xs = new ArrayList<>(List.of(2_000_000_000, -2_000_000_000, 1));\nxs.sort((a, b) -> a - b);\nSystem.out.println(xs);', { uses: 'util.ArrayList util.List' }),
      '(a, b) -> a - b',
      [['(a, b) -> a - b', 'Integer::compare']],
      {
        kind: 'wrong',
        shows: '[2000000000, -2000000000, 1]\n',
        why: '−2 billion minus 2 billion does not fit into an int. It comes out positive, so the largest stays in front.',
        out: '[-2000000000, 1, 2000000000]\n',
      },
    ),
  },
  arrange: {
    'short-first': arrange(['words.sort(Comparator', '        .{{comparingInt(String::length)|comparing(String::toString)}}', '        .thenComparing(Comparator.{{naturalOrder|reverseOrder}}()));', 'System.out.println(words);'], '[egg, fig, apple]\n', { uses: LISTS, first: 'List<String> words = new ArrayList<>(List.of("apple", "fig", "egg"));' }),
    'two-sorts': arrange(['words.sort(null);', 'words.sort(Comparator.comparing(String::{{length|toString}}));', 'System.out.println(words);'], '[egg, fig, apple]\n', { uses: LISTS, first: 'List<String> words = new ArrayList<>(List.of("fig", "apple", "egg"));' }),
  },
  makes: {
    times: {
      starter: java('Scanner in = new Scanner(System.in);\nList<Time> times = new ArrayList<>();\nwhile (in.hasNextInt()) times.add(new Time(in.nextInt(), in.nextInt()));\ntimes.sort(null);\nfor (Time t : times) System.out.println(t.hour() + ":" + t.minute());', {
        uses: 'util.ArrayList util.List util.Scanner',
        types: 'record Time(int hour, int minute) implements Comparable<Time> {\n    @Override\n    public int compareTo(Time o) {\n        // your code here\n        return 0;\n    }\n}',
      }),
      idiom: 'For values from java.time, such as LocalTime, the order is built in.',
    },
    merit: {
      starter: java('Scanner in = new Scanner(System.in);\nList<Student> xs = new ArrayList<>();\nwhile (in.hasNext()) xs.add(new Student(in.next(), in.nextInt()));\n// your code here\nfor (Student s : xs) System.out.println(s.name());', { uses: `${LISTS} util.Scanner`, types: STUDENT }),
      idiom: 'Each question goes on a line of its own, so the order can be read like a sentence.',
    },
    zeros: {
      starter: java('Scanner in = new Scanner(System.in);\nList<Integer> xs = new ArrayList<>();\nwhile (in.hasNextInt()) xs.add(in.nextInt());\n// your code here\nSystem.out.println(xs);', { uses: `${LISTS} util.Scanner` }),
      idiom: 'Sorting by a yes/no question splits a list in two and keeps both halves in order.',
    },
    nearest: {
      starter: java('Scanner in = new Scanner(System.in);\nint x = in.nextInt();\nList<Integer> xs = new ArrayList<>();\nwhile (in.hasNextInt()) xs.add(in.nextInt());\n// your code here\nfor (int n : xs) System.out.println(n);', { uses: `${LISTS} util.Scanner` }),
      idiom: 'The comparingInt, comparingLong and comparingDouble family avoids boxing, and subtracting.',
    },
  },
}
export default pack
