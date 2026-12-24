import type { LangPack } from '../../pack'
import { arrange, java, mistake } from '../../javaProgram'
import { prog } from '../../prog'

/* The collections family tree. Outputs and messages are recorded from real runs. */

export const NUMBERS = prog`
Scanner in = new Scanner(System.in);
List<Integer> xs = new ArrayList<>();
while (in.hasNextInt()) xs.add(in.nextInt());
`

const pack: LangPack = {
  lang: 'java',
  animations: {
    'pl-java-col-tree': prog`
// left what, right how     @start
List<String> songs =
    new ArrayList<>();      // @List
Set<String> cities =
    new HashSet<>();        // @Set
Queue<String> jobs =
    new ArrayDeque<>();     // @Queue
Map<String, Integer> ages =
    new HashMap<>();        // @Map
// or one that sorts        @after
`,
    'pl-java-col-plug': prog`
static void show(
    List<String> list) {
  String s = list.get(0);   // @get
  System.out.println(s);
}

var xs = new {=s}<String>();
xs.add("tea");
xs.add("milk");             // @make
show(xs);                   // @call
// show stays as it is      @after
`,
    'pl-java-col-box': prog`
Integer a = {=n};           // @a
Integer b = {=n};           // @b
System.out.println(
    a == b);                // @same
System.out.println(
    a.equals(b));           // @equals
// use equals               @after
`,
    'pl-java-col-view': prog`
var xs = new ArrayList<>(
    List.of(4, 7));         // @start
var view = Collections
    .unmodifiableList(xs);  // @view
var copy = List.copyOf(xs); // @copy
xs.add({=n});               // @add
System.out.println(view.size()
    + " " + copy.size());   // @size
// window or photo?         @after
`,
  },
  syntax: {
    four: [
      ['List<String>', 'in order, with positions, repeats allowed'],
      ' songs = new ArrayList<>();\n',
      ['Set<String>', 'each item once'],
      ' cities = new HashSet<>();\n',
      ['Queue<String>', 'the first in is the first out'],
      ' jobs = new ArrayDeque<>();\n',
      ['Map<String, Integer>', 'from a key to its value'],
      ' ages = new HashMap<>();\n\n',
      ['ages.put("Asha", 21);', 'a map takes two things: put, not add'],
    ],
    declare: [
      ['List', 'the interface: what you can do with it'],
      ['<String>', 'what is inside'],
      ' names = new ',
      ['ArrayList', 'the class: how it is done'],
      ['<>', 'the same as on the left; Java fills it in'],
      '();\n\nstatic void show(',
      ['List<String> names', 'takes every class that is a List'],
      ')',
    ],
    boxing: [
      'List<',
      ['Integer', 'the box; List<int> is refused'],
      '> xs = new ArrayList<>();\n',
      ['xs.add(1000);', 'Java puts the int into a box'],
      '\n',
      ['int n = xs.get(0);', 'and takes it out again'],
      '\n\nxs.get(0)',
      ['.equals(', 'compares what is inside'],
      'xs.get(1))',
    ],
    'three-ways': [
      ['List.of(4, 7)', 'a new, fixed list with these items'],
      '\n',
      ['List.copyOf(xs)', 'a fixed copy of xs'],
      '\n',
      ['Collections.unmodifiableList(xs)', 'a view: it shows xs, and refuses changes'],
      '\n\n',
      ['new ArrayList<>(xs)', 'a copy that you can change'],
    ],
  },
  bridge: {},
  labs: {
    'same-adds': {
      code: java(
        prog`
List<String> list = new ArrayList<>();
Set<String> set = new HashSet<>();
for (String s : List.of("tea", "milk", "tea")) {
    list.add(s);
    set.add(s);
}
System.out.println(list.size() + " " + set.size());
`,
        { uses: 'util.ArrayList util.HashSet util.List util.Set' },
      ),
      out: '3 2\n',
    },
    'equal-lists': {
      code: java(
        prog`
List<String> a = new ArrayList<>(List.of("tea", "milk"));
List<String> b = new LinkedList<>(List.of("tea", "milk"));
System.out.println(a.equals(b));
`,
        { uses: 'util.ArrayList util.LinkedList util.List' },
      ),
      out: 'true\n',
    },
    'two-ways': {
      code: java(
        prog`
List<Integer> xs = List.of(100, 100, 1000, 1000);
System.out.println(xs.get(0) == xs.get(1));
System.out.println(xs.get(2) == xs.get(3));
System.out.println(xs.get(2).equals(xs.get(3)));
`,
        { uses: 'util.List' },
      ),
      out: 'true\nfalse\ntrue\n',
    },
    'final-list': {
      code: java(
        prog`
final List<Integer> xs = new ArrayList<>();
xs.add(1);
xs.add(2);
System.out.println(xs);
`,
        { uses: 'util.ArrayList util.List' },
      ),
      out: '[1, 2]\n',
    },
  },
  breaks: {
    'walk-map': mistake(
      java(
        prog`
Map<String, Integer> ages = new HashMap<>();
ages.put("Asha", 21);
for (var e : ages) {
    System.out.println(e.getKey() + " " + e.getValue());
}
`,
        { uses: 'util.HashMap util.Map' },
      ),
      ': ages)',
      [[': ages)', ': ages.entrySet())']],
      {
        kind: 'compile',
        shows: 'Main.java:8: error: for-each not applicable to expression type\n        for (var e : ages) {\n                     ^\n  required: array or java.lang.Iterable\n  found:    Map<String,Integer>',
        match: 'for-each not applicable to expression type',
        why: 'A map is no collection, so it can’t be walked itself. Its entrySet is a Set of pairs, and that can.',
        out: 'Asha 21\n',
      },
    ),
    'new-list': mistake(
      java(
        prog`
List<String> xs = new List<>();
xs.add("tea");
System.out.println(xs);
`,
        { uses: 'util.ArrayList util.List' },
      ),
      'new List<>()',
      [['new List<>()', 'new ArrayList<>()']],
      {
        kind: 'compile',
        shows: 'Main.java:6: error: List is abstract; cannot be instantiated\n        List<String> xs = new List<>();\n                          ^',
        match: 'List is abstract; cannot be instantiated',
        why: 'List only says what a list can do. After new must stand a class that does it, such as ArrayList.',
        out: '[tea]\n',
      },
    ),
    'remove-ten': mistake(
      java(
        prog`
List<Integer> xs = new ArrayList<>(List.of(10, 20, 30));
xs.remove(10);
System.out.println(xs);
`,
        { uses: 'util.ArrayList util.List' },
      ),
      'xs.remove(10)',
      [['xs.remove(10)', 'xs.remove(Integer.valueOf(10))']],
      {
        kind: 'runtime',
        shows: 'Exception in thread "main" java.lang.IndexOutOfBoundsException: Index 10 out of bounds for length 3',
        match: 'Index 10 out of bounds for length 3',
        why: 'An int means a position, and there is no position 10. Integer.valueOf(10) is a box, so Java looks for the value.',
        out: '[20, 30]\n',
      },
    ),
    'list-of': mistake(
      java(
        prog`
List<String> colours = List.of("red", "blue");
colours.add("green");
System.out.println(colours);
`,
        { uses: 'util.ArrayList util.List' },
      ),
      ['List.of("red", "blue")', 'colours.add'],
      [['List.of("red", "blue")', 'new ArrayList<>(List.of("red", "blue"))']],
      {
        kind: 'runtime',
        shows: 'Exception in thread "main" java.lang.UnsupportedOperationException',
        match: 'java.lang.UnsupportedOperationException',
        why: 'A list from List.of never changes. The compiler can’t tell, because its type is just List. Copy it into an ArrayList first.',
        out: '[red, blue, green]\n',
      },
    ),
  },
  arrange: {
    guests: arrange(
      ['Set<String> guests = new {{HashSet|ArrayList}}<>();', 'System.out.println(guests.add("Asha"));', 'System.out.println(guests.add("Asha"));', 'System.out.println(guests.{{size()|length}});'],
      'true\nfalse\n1\n',
      { uses: 'util.ArrayList util.HashSet util.Set' },
    ),
    'same-number': arrange(
      ['Integer first = xs.get({{0|1}});', 'Integer last = xs.get(xs.size() {{- 1|- 2}});', 'boolean same = first{{.equals(last)| == last}};', 'System.out.println(same ? "same" : "different");'],
      'same\n',
      { uses: 'util.List', first: 'List<Integer> xs = List.of(500, 7, 500);', free: [[0, 1]] },
    ),
  },
  makes: {
    words: {
      starter: java(
        prog`
Scanner in = new Scanner(System.in);
List<String> list = new ArrayList<>();
while (in.hasNext()) {
    String word = in.next();
    // your code here
}
System.out.println(list.size());
`,
        { uses: 'util.ArrayList util.HashSet util.List util.Scanner util.Set' },
      ),
      idiom: 'With the list at hand, `new HashSet<>(list).size()` counts the different ones in one step.',
    },
    total: {
      starter: java(
        prog`
${NUMBERS.trim()}
Set<Integer> once = new HashSet<>(xs);
// once total takes both, print both sums:
// System.out.println(total(xs) + " " + total(once));
System.out.println(total(xs));
`,
        {
          uses: 'util.ArrayList util.Collection util.HashSet util.List util.Scanner util.Set',
          helpers: prog`
static int total(List<Integer> xs) {
    return 0;
}
`,
        },
      ),
      idiom: 'Take the most general type that has the methods you call. Often that is `Collection` or `Iterable`.',
    },
    'take-out': {
      starter: java(
        prog`
Scanner in = new Scanner(System.in);
int x = in.nextInt();
List<Integer> xs = new ArrayList<>();
while (in.hasNextInt()) xs.add(in.nextInt());
// your code here
System.out.println(xs);
`,
        { uses: 'util.ArrayList util.List util.Scanner' },
      ),
      idiom: 'To remove every x, not only the first: `xs.removeIf(n -> n == x)`.',
    },
    'keep-order': {
      starter: java(
        prog`
${NUMBERS.trim()}
// your code here
System.out.println(xs);
`,
        { uses: 'util.ArrayList util.Collections util.List util.Scanner' },
      ),
      idiom: 'With a stream it is one line: `xs.stream().sorted().toList()` gives a new list and leaves xs alone.',
    },
  },
}
export default pack
