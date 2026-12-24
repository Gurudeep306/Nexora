import type { LangPack } from '../../pack'
import { arrange, java, mistake } from '../../javaProgram'
import { prog } from '../../prog'

/* Maps and sets in Java. Outputs and messages are recorded from real runs. */

const SEAT = prog`
class Seat {
    final int row, no;

    Seat(int row, int no) {
        this.row = row;
        this.no = no;
    }
}
`

const pack: LangPack = {
  lang: 'java',
  animations: {
    'pl-java-map-hash': prog`
// buckets, all empty      @start
// put(key, value):
int h = key.hashCode();
h = h ^ (h >>> 16);
int b = h & (size - 1);     // @get
buckets[b].add(key, value); // @put
// get(key): the same b, then
for (var e : buckets[b])    // @look
  if (e.key.equals(key))
    return e.value;
return null;
`,
    'pl-java-map-same': prog`
// Seat overrides: {=s}
Seat a = new Seat(3, 2);
Seat b = new Seat(3, 2);    // @start
seats.add(a);               // @add
// contains asks for
//   b.hashCode(), then     @hash
//   b.equals(a)            @equal
System.out.println(
    seats.contains(b));     // @after
`,
    'pl-java-map-merge': prog`
Map<String, Integer> count =
    new HashMap<>();        // @start
for (String w : words) {
  count.merge(w, 1,
      Integer::sum);        // @merge
}
// counted                  @after
`,
    'pl-java-map-order': prog`
// keys: {=a}               @start
new LinkedHashMap<>();      // @linked
new TreeMap<>();            // @tree
new HashMap<>();            // @hash
// never count on it        @after
`,
    'pl-java-map-floor': prog`
// fares.floorKey({=x})     @start
// what the tree does inside:
while (node != null) {
  if (node.key <= {=x}) {   // @look
    best = node;
    node = node.right;
  } else {
    node = node.left;
  }
}
return best.key;            // @after
`,
  },
  syntax: {
    map: [
      'Map<',
      ['String', 'the type of the keys'],
      ', ',
      ['Integer', 'the type of the values'],
      '> ages = new HashMap<>();\n',
      ['ages.put("Asha", 21);', 'stores, or replaces'],
      '\n',
      ['ages.get("Asha")', 'the value, or null'],
      ';\n',
      ['ages.containsKey("Ravi")', 'yes or no'],
      ';\n\nfor (',
      ['var e : ages.entrySet()', 'walks the pairs'],
      ')\n    System.out.println(e.getKey() + " " + e.getValue());',
    ],
    both: [
      'class Seat {\n    int row, no;\n\n    @Override\n    public boolean equals(',
      ['Object o', 'always Object, never Seat'],
      ') {\n        return ',
      ['o instanceof Seat s', 'is it a seat? Then call it s'],
      ' && row == s.row && no == s.no;\n    }\n\n    @Override\n    public int hashCode() {\n        return ',
      ['Objects.hash(row, no)', 'one number from the same fields'],
      ';\n    }\n}\n\n',
      ['record Seat(int row, int no) {}', 'or this: a record writes both for you'],
    ],
    'one-line': [
      ['count.merge(w, 1, Integer::sum);', 'store 1, or add 1 to what is there'],
      '\n\n',
      ['groups.computeIfAbsent(k, x -> new ArrayList<>())', 'the list of k, made now if it is missing'],
      '.add(w);\n\n',
      ['count.getOrDefault(w, 0)', 'reads, and says 0 if it is missing'],
      ';',
    ],
    three: [
      'Map<String, Integer> m;\nm = new ',
      ['HashMap', 'the fastest; no order'],
      '<>();\nm = new ',
      ['LinkedHashMap', 'as the keys came in'],
      '<>();\nm = new ',
      ['TreeMap', 'sorted by key'],
      '<>();\n\nSet<String> s = new ',
      ['TreeSet', 'the sets have the same three kinds'],
      '<>();',
    ],
    near: [
      ['TreeMap<Integer, String>', 'declared as such, or as a NavigableMap'],
      ' m = new TreeMap<>();\n',
      ['m.floorKey(12)', 'the largest key up to 12'],
      ';\n',
      ['m.ceilingKey(12)', 'the smallest key from 12 on'],
      ';\n',
      ['m.floorEntry(12).getValue()', 'the value that goes with it'],
      ';\n',
      ['m.firstKey()', 'the smallest of all'],
      ';\n',
      ['m.pollFirstEntry()', 'takes the smallest pair out'],
      ';',
    ],
  },
  bridge: {},
  labs: {
    'put-returns': {
      code: java('Map<String, Integer> m = new HashMap<>();\nSystem.out.println(m.put("tea", 1));\nSystem.out.println(m.put("tea", 2));', { uses: 'util.HashMap util.Map' }),
      out: 'null\n1\n',
    },
    'record-key': {
      code: java('Set<Seat> seats = new HashSet<>();\nseats.add(new Seat(3, 2));\nseats.add(new Seat(3, 2));\nSet<Place> places = new HashSet<>();\nplaces.add(new Place(3, 2));\nplaces.add(new Place(3, 2));\nSystem.out.println(seats.size() + " " + places.size());', {
        uses: 'util.HashSet util.Set',
        types: `${SEAT}\nrecord Place(int row, int no) {}`,
      }),
      out: '2 1\n',
    },
    grouping: {
      code: java('Map<Integer, List<String>> groups = new HashMap<>();\nfor (String w : List.of("fig", "plum", "egg")) {\n    groups.computeIfAbsent(w.length(), k -> new ArrayList<>()).add(w);\n}\nSystem.out.println(groups);', { uses: 'util.ArrayList util.HashMap util.List util.Map' }),
      out: '{3=[fig, egg], 4=[plum]}\n',
    },
    again: {
      code: java('Map<String, Integer> m = new LinkedHashMap<>();\nm.put("a", 1);\nm.put("b", 2);\nm.put("a", 9);\nSystem.out.println(m);', { uses: 'util.LinkedHashMap util.Map' }),
      out: '{a=9, b=2}\n',
    },
    lru: {
      code: java('Cache cache = new Cache();\ncache.put("a", 1);\ncache.put("b", 2);\ncache.get("a");\ncache.put("c", 3);\nSystem.out.println(cache.keySet());', {
        uses: 'util.LinkedHashMap util.Map',
        types: prog`
class Cache extends LinkedHashMap<String, Integer> {
    private static final long serialVersionUID = 1L;

    Cache() {
        super(16, 0.75f, true);    // true: reading counts as use
    }

    @Override
    protected boolean removeEldestEntry(Map.Entry<String, Integer> eldest) {
        return size() > 2;
    }
}
`,
      }),
      out: '[a, c]\n',
    },
    'four-questions': {
      code: java('TreeMap<Integer, String> m = new TreeMap<>(Map.of(10, "a", 20, "b", 30, "c"));\nSystem.out.println(m.floorKey(20));\nSystem.out.println(m.lowerKey(20));\nSystem.out.println(m.ceilingKey(35));', { uses: 'util.Map util.TreeMap' }),
      out: '20\n10\nnull\n',
    },
  },
  breaks: {
    'wrong-type': mistake(java('Map<Long, String> byRoll = new HashMap<>();\nbyRoll.put(7L, "Asha");\nSystem.out.println(byRoll.get(7));', { uses: 'util.HashMap util.Map' }), 'byRoll.get(7)', [['byRoll.get(7)', 'byRoll.get(7L)']], {
      kind: 'wrong',
      shows: 'null\n',
      why: '7 goes into an Integer box, and an Integer never equals a Long. get accepts any object, so the compiler says nothing. put is stricter.',
      out: 'Asha\n',
    }),
    'only-equals': { ...mistake(
      java('Set<Seat> taken = new HashSet<>();\ntaken.add(new Seat(3, 2));\nSystem.out.println(taken.contains(new Seat(3, 2)));', {
        uses: 'util.HashSet util.Objects util.Set',
        types: SEAT.replace(/}\n$/, '\n    @Override\n    public boolean equals(Object o) {\n        return o instanceof Seat s && row == s.row && no == s.no;\n    }\n}\n'),
      }),
      'return o instanceof Seat s',
      [['no == s.no;\n    }\n', 'no == s.no;\n    }\n\n    @Override\n    public int hashCode() {\n        return Objects.hash(row, no);\n    }\n']],
      {
        kind: 'wrong',
        missing: true,
        shows: 'false\n',
        why: 'The two are equal, but each has a hash of its own, so contains looks into another bucket. hashCode has to go with equals.',
        out: 'true\n',
      },
    ), line: [15, 16] },
    'first-count': mistake(
      java('Map<Character, Integer> count = new TreeMap<>();\nfor (char c : "aab".toCharArray()) {\n    count.put(c, count.get(c) + 1);\n}\nSystem.out.println(count);', { uses: 'util.Map util.TreeMap' }),
      'count.get(c) + 1',
      [['count.put(c, count.get(c) + 1)', 'count.merge(c, 1, Integer::sum)']],
      {
        kind: 'runtime',
        shows: 'Exception in thread "main" java.lang.NullPointerException: Cannot invoke "java.lang.Integer.intValue()" because the return value of "java.util.Map.get(Object)" is null',
        match: 'because the return value of "java.util.Map.get(Object)" is null',
        why: 'The first a is not in the map yet, so get gives null, and null + 1 can’t be done. merge knows what to do with a new key.',
        out: '{a=2, b=1}\n',
      },
    ),
    'as-they-came': mistake(
      java('Set<String> line = new HashSet<>();\nline.add("Asha");\nline.add("Ravi");\nline.add("Meera");\nSystem.out.println(line);', { uses: 'util.HashSet util.LinkedHashSet util.Set' }),
      'new HashSet<>()',
      [['new HashSet<>()', 'new LinkedHashSet<>()']],
      {
        kind: 'wrong',
        shows: '[Meera, Asha, Ravi]\n',
        why: 'A HashSet hands them out bucket by bucket. LinkedHashSet remembers who came first.',
        out: '[Asha, Ravi, Meera]\n',
      },
    ),
    'only-a-map': mistake(
      java('Map<Integer, String> grades = new TreeMap<>();\ngrades.put(0, "C");\ngrades.put(60, "B");\ngrades.put(80, "A");\nSystem.out.println(grades.floorEntry(78).getValue());', { uses: 'util.Map util.TreeMap' }),
      ['Map<Integer, String> grades', 'floorEntry'],
      [['Map<Integer, String> grades', 'TreeMap<Integer, String> grades']],
      {
        kind: 'compile',
        shows: 'Main.java:10: error: cannot find symbol\n        System.out.println(grades.floorEntry(78).getValue());\n                                 ^\n  symbol:   method floorEntry(int)\n  location: variable grades of type Map<Integer,String>',
        match: 'symbol:   method floorEntry(int)',
        why: 'As a Map, grades offers only what every map can do. floorEntry belongs to sorted maps, so the type on the left has to say it.',
        out: 'B\n',
      },
    ),
  },
  arrange: {
    votes: arrange(['Map<String, Integer> count = new HashMap<>();', 'for (String name : votes) {', '    count.{{merge(name, 1, Integer::sum)|put(name, 1)}};', '}', 'System.out.println(count.get({{"Asha"|0}}));'], '2\n', { uses: 'util.HashMap util.List util.Map', first: 'List<String> votes = List.of("Asha", "Ravi", "Asha");' }),
    'next-train': arrange(['TreeSet<Integer> trains = new TreeSet<>();', 'trains.addAll(List.of(17, 9, 12));', 'Integer next = trains.{{ceiling|floor}}(now);', 'System.out.println(next);'], '12\n', { uses: 'util.List util.TreeSet', first: 'int now = 10;' }),
  },
  makes: {
    translate: {
      starter: java('Scanner in = new Scanner(System.in);\nint n = in.nextInt();\nMap<String, String> map = new HashMap<>();\nfor (int i = 0; i < n; i++) map.put(in.next(), in.next());\nwhile (in.hasNext()) {\n    String word = in.next();\n    // your code here\n}', { uses: 'util.HashMap util.Map util.Scanner' }),
      idiom: '`getOrDefault` instead of containsKey and get: one look into the map, not two.',
    },
    seats: {
      starter: java('Scanner in = new Scanner(System.in);\nSet<Seat> seats = new HashSet<>();\nwhile (in.hasNextInt()) seats.add(new Seat(in.nextInt(), in.nextInt()));\nSystem.out.println(seats.size());', { uses: 'util.HashSet util.Objects util.Scanner util.Set', types: SEAT.replace(/}\n$/, '\n    // your code here\n}\n') }),
      idiom: 'For plain values, one line does it all: `record Seat(int row, int no) {}`.',
    },
    spent: {
      starter: java('Scanner in = new Scanner(System.in);\nMap<String, Integer> total = new TreeMap<>();\nwhile (in.hasNext()) {\n    String name = in.next();\n    int amount = in.nextInt();\n    // your code here\n}\n// print the totals', { uses: 'util.Map util.Scanner util.TreeMap' }),
      idiom: 'To print, many write `total.forEach((name, sum) -> …)`: key and value come by name.',
    },
    'first-seen': {
      starter: java('Scanner in = new Scanner(System.in);\n// make the map\nwhile (in.hasNext()) {\n    String word = in.next();\n    // your code here\n}\n// print it', { uses: 'util.HashMap util.LinkedHashMap util.Map util.Scanner util.TreeMap' }),
      idiom: 'Declare it as `Map`. Which order you need is said once, after `new`.',
    },
    fare: {
      starter: java('Scanner in = new Scanner(System.in);\nint n = in.nextInt();\n// your code here\nfor (int i = 0; i < n; i++) {\n    int from = in.nextInt();\n    int price = in.nextInt();\n}\nwhile (in.hasNextInt()) {\n    int km = in.nextInt();\n    // print the price for km\n}', { uses: 'util.Scanner util.TreeMap' }),
      idiom: 'A TreeMap replaces a long chain of ifs, and new steps need no new code.',
    },
  },
}
export default pack
