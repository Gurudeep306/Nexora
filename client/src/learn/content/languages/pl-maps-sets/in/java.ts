import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* HashMap, TreeMap and HashSet in Java. Outputs and messages are recorded from real runs. */

/** A whole program around the lines of main; `top` is what stands before main in the class. */
export const main = (body: string, use: string[] = [], top = '') => {
  const all = use.sort().map((u) => `import java.util.${u};\n`).join('')
  return `${all}${all && '\n'}public class Main {\n${top}    public static void main(String[] args) {\n${body}    }\n}\n`
}
/** The same program up to where the lines to arrange go. */
const open = (use: string[], body = '', top = '') => main(body, use, top).slice(0, -'\n    }\n}\n'.length)
const POINT = '    record Point(int x, int y) {}\n\n'
const IN = '        Scanner in = new Scanner(System.in);\n'

const pack: LangPack = {
  lang: 'java',
  animations: {
    'pl-map-put': prog`
Map<String, Integer> m =
    new HashMap<>();         // @start
for (String key : keys) {
    // key.hashCode() → bucket  @hash
    m.put(key, value);       // @put
}
System.out.println(m.size()); // @after
`,
    'pl-set-add': prog`
Set<Integer> seen =
    new HashSet<>();            // @start
for (int x : xs) {
    seen.add(x);                // @add
}
System.out.println(seen.size()); // @after
`,
    'pl-map-count': prog`
Map<Character, Integer> count =
    new HashMap<>();             // @start
for (var c : word.toCharArray()) {
    count.merge(c, 1,            // @count
                Integer::sum);
}
// count is ready                @after
`,
    'pl-map-tree': prog`
Map<String, Integer> m =
    new TreeMap<>();          // @start
m.put(name, mark);            // @put
for (String k : m.keySet())
    System.out.println(k);    // @walk
// a to z, without a sort       @after
`,
    'pl-map-get': prog`
// key.hashCode() → bucket  @start,hash
// then equals inside it    @equal,found
if (m.containsKey(key)) {
    System.out.println("yes");
} else {
    System.out.println("no"); // @missing
}
`,
  },
  syntax: {
    maps: [
      'Map<',
      ['String', 'the type of the keys'],
      ', ',
      ['Integer', 'the type of the values: never a plain int'],
      '> marks = ',
      ['new HashMap<>()', 'an empty map'],
      ';\n',
      ['marks.put("asha", 91)', 'put, or replace what was there'],
      ';\nSystem.out.println(',
      ['marks.get("asha")', 'get; null if it is missing'],
      ');\nif (',
      ['marks.containsKey("asha")', 'is this key there?'],
      ') {\n    ',
      ['marks.remove("asha")', 'take the key out'],
      ';\n}',
    ],
    sets: [
      'Set<Integer> seen = ',
      ['new HashSet<>()', 'an empty set'],
      ';\n',
      ['seen.add(3)', 'put it in; true if it was new'],
      ';\nif (',
      ['seen.contains(3)', 'one step, however big the set'],
      ') {\n    System.out.println(',
      ['seen.size()', 'how many different ones'],
      ');\n}',
    ],
    count: [
      'for (char c : "banana".toCharArray()) {\n    ',
      ['count.merge(c,', 'go to the place of this letter'],
      ' ',
      ['1,', 'nothing there yet: put 1'],
      ' ',
      ['Integer::sum', 'something there: add the 1 to it'],
      ');\n}\nfor (var e : ',
      ['count.entrySet()', 'all pairs, in no order'],
      ') {\n    System.out.println(',
      ['e.getKey()', 'the key of this pair'],
      ' + " " + ',
      ['e.getValue()', 'and its value'],
      ');\n}',
    ],
    ordered: [
      'Map<String, Integer> marks = ',
      ['new TreeMap<>()', 'a map that keeps its keys sorted'],
      ';\nmarks.put("ravi", 2);\nmarks.put("asha", 5);\nfor (var e : ',
      ['marks.entrySet()', 'all pairs, by key: asha comes first'],
      ') {\n    System.out.println(e.getKey() + " " + e.getValue());\n}',
    ],
    keys: [
      ['record Point(int x, int y) {}', 'two numbers that belong together'],
      '\n\nSet<Point> seen = new HashSet<>();\nseen.add(',
      ['new Point(1, 2)', 'a record compares by what is inside'],
      ');\nSystem.out.println(seen.contains(',
      ['new Point(1, 2)', 'another object, but equal: true'],
      '));',
    ],
  },
  bridge: {
    maps: {
      code: 'Map<String, Integer> marks = new HashMap<>();\nmarks.put("asha", 91);\nSystem.out.println(marks.get("asha"));',
      rows: {
        empty: { code: 'new HashMap<>()', look: 'new HashMap' },
        put: { code: 'm.put(k, v)', look: 'put' },
        get: { code: 'm.get(k)', look: 'get' },
        missing: { code: 'm.get("john")', look: 'get', means: 'null', note: 'null. `m.getOrDefault("john", 0)` gives 0.' },
        has: { code: 'm.containsKey(k)', look: 'containsKey' },
        remove: { code: 'm.remove(k)', look: 'remove' },
      },
    },
    sets: {
      code: 'Set<Integer> s = new HashSet<>(List.of(1, 2, 3));\ns.add(4);\nSystem.out.println(s.contains(4));',
      rows: {
        make: { code: 'Set.of(1, 2, 3)', look: 'Set.of', note: 'This one can’t change. For more, `new HashSet<>(…)`.' },
        add: { code: 's.add(x)', look: 'add' },
        has: { code: 's.contains(x)', look: 'contains' },
        size: { code: 's.size()', look: 'size()' },
        both: { code: 'a.retainAll(b)', look: 'retainAll', note: 'Changes a itself.' },
      },
    },
    count: {
      code: 'for (char c : word.toCharArray()) {\n    count.merge(c, 1, Integer::sum);\n}',
      rows: {
        more: { code: 'count.merge(c, 1, Integer::sum)', look: 'merge' },
        each: { code: 'for (var e : count.entrySet())', look: 'entrySet' },
        order: { code: 'for (var e : count.entrySet())', look: 'entrySet', means: 'none', note: 'No order you can count on. `LinkedHashMap` keeps the order of adding.' },
        group: { code: 'groups.computeIfAbsent(k, x -> new ArrayList<>()).add(v)', look: 'computeIfAbsent' },
      },
    },
    ordered: {
      code: 'Map<String, Integer> marks = new TreeMap<>();\nfor (var e : marks.entrySet()) {\n    System.out.println(e.getKey());\n}',
      rows: {
        sorted: { code: 'new TreeMap<>()', look: 'TreeMap' },
        walk: { code: 'for (var e : m.entrySet())', look: 'entrySet', means: 'sorted' },
        smallest: { code: 'm.firstKey()', look: 'firstKey' },
        plain: { code: 'new HashMap<>()', look: 'new HashMap', means: 'none', note: 'No order.' },
      },
    },
    keys: {
      code: 'record Point(int x, int y) {}\n\nseen.add(new Point(1, 2));',
      rows: {
        pair: { code: 'new Point(1, 2)', look: 'record', note: 'A `record` brings the right `equals` and `hashCode`.' },
        list: { code: 'seen.add(List.of(1, 2))', look: 'List.of', means: 'content', note: 'Works. But don’t change a list while it is a key.' },
        equal: { code: 'a.equals(b)', look: 'equals', means: 'content', note: 'With `==` you ask whether it is the same object.' },
      },
    },
  },
  labs: {
    marks: {
      code: main(prog`
        Map<String, Integer> marks = new HashMap<>();
        marks.put("asha", 91);
        marks.put("ravi", 78);
        marks.put("ravi", 80);
        System.out.println("keys " + marks.size());
        System.out.println("ravi " + marks.get("ravi"));
        marks.remove("asha");
        System.out.println("asha " + (marks.containsKey("asha") ? "yes" : "no"));
`, ['HashMap', 'Map']),
      out: 'keys 2\nravi 80\nasha no\n',
    },
    different: {
      code: main(prog`
        int[] xs = {3, 1, 3, 2, 1};
        Set<Integer> seen = new HashSet<>();
        for (int x : xs) {
            seen.add(x);
        }
        System.out.println("different " + seen.size());
        System.out.println("2 " + (seen.contains(2) ? "yes" : "no"));
        System.out.println("9 " + (seen.contains(9) ? "yes" : "no"));
`, ['HashSet', 'Set']),
      out: 'different 3\n2 yes\n9 no\n',
    },
    groups: {
      code: main(prog`
        Set<Integer> a = Set.of(1, 2, 3);
        Set<Integer> b = Set.of(2, 3, 4);
        Set<Integer> both = new HashSet<>(a);
        both.retainAll(b);
        Set<Integer> any = new HashSet<>(a);
        any.addAll(b);
        System.out.println("both " + both.size());
        System.out.println("any " + any.size());
`, ['HashSet', 'Set']),
      out: 'both 2\nany 4\n',
    },
    letters: {
      code: main(prog`
        Map<Character, Integer> count = new HashMap<>();
        for (char c : "mississippi".toCharArray()) {
            count.merge(c, 1, Integer::sum);
        }
        for (char c : "misp".toCharArray()) {
            System.out.println(c + " " + count.get(c));
        }
`, ['HashMap', 'Map']),
      out: 'm 1\ni 4\ns 4\np 2\n',
    },
    group: {
      code: main(prog`
        Map<Character, List<String>> groups = new HashMap<>();
        for (String w : List.of("ant", "bee", "ape", "bat", "cow")) {
            groups.computeIfAbsent(w.charAt(0), k -> new ArrayList<>()).add(w);
        }
        System.out.println(String.join(" ", groups.get('a')));
`, ['ArrayList', 'HashMap', 'List', 'Map']),
      out: 'ant ape\n',
    },
    names: {
      code: main(prog`
        Map<String, Integer> marks = new TreeMap<>();
        marks.put("ravi", 2);
        marks.put("asha", 5);
        marks.put("meena", 1);
        for (var e : marks.entrySet()) {
            System.out.println(e.getKey() + " " + e.getValue());
        }
`, ['Map', 'TreeMap']),
      out: 'asha 5\nmeena 1\nravi 2\n',
    },
    board: {
      code: main(prog`
        Map<Point, String> board = new HashMap<>();
        board.put(new Point(0, 1), "X");
        System.out.println("0 1 " + board.getOrDefault(new Point(0, 1), "empty"));
        System.out.println("1 0 " + board.getOrDefault(new Point(1, 0), "empty"));
`, ['HashMap', 'Map'], POINT),
      out: '0 1 X\n1 0 empty\n',
    },
    'own-table': { none: true, instead: '`HashMap` is a hash table already.' },
  },
  breaks: {
    missing: {
      code: main(prog`
        Map<String, Integer> marks = new HashMap<>();
        marks.put("asha", 91);
        int john = marks.get("john");
        System.out.println("john " + john);
`, ['HashMap', 'Map']),
      line: 8,
      kind: 'runtime',
      shows: 'Exception in thread "main" java.lang.NullPointerException: Cannot invoke "java.lang.Integer.intValue()" because the return value of "java.util.Map.get(Object)" is null\n\tat Main.main(Main.java:8)\n',
      match: 'NullPointerException',
      why: 'A missing key gives `null`. An `int` can’t be null, so Java stops when it tries to make one.',
      fix: main(prog`
        Map<String, Integer> marks = new HashMap<>();
        marks.put("asha", 91);
        if (marks.containsKey("john")) {
            System.out.println("john " + marks.get("john"));
        } else {
            System.out.println("john is not here");
        }
`, ['HashMap', 'Map']),
      out: 'john is not here\n',
    },
    'first-set': {
      code: main(prog`
        Set<Integer> seen = Set.of(3, 3);
        System.out.println(seen.size());
`, ['Set']),
      line: 5,
      kind: 'runtime',
      shows: 'Exception in thread "main" java.lang.IllegalArgumentException: duplicate element: 3\n\tat Main.main(Main.java:5)\n',
      match: 'IllegalArgumentException: duplicate element: 3',
      why: '`Set.of` is for writing down a finished set, so a repeat there must be a slip. A `HashSet` just ignores it.',
      fix: main(prog`
        Set<Integer> seen = new HashSet<>();
        seen.add(3);
        seen.add(3);
        System.out.println(seen.size());
`, ['HashSet', 'Set']),
      out: '1\n',
    },
    'first-time': {
      code: main(prog`
        Map<Character, Integer> count = new HashMap<>();
        for (char c : "banana".toCharArray()) {
            count.put(c, count.get(c) + 1);
        }
        System.out.println("a " + count.get('a'));
`, ['HashMap', 'Map']),
      line: 8,
      kind: 'runtime',
      shows: 'Exception in thread "main" java.lang.NullPointerException: Cannot invoke "java.lang.Integer.intValue()" because the return value of "java.util.Map.get(Object)" is null\n\tat Main.main(Main.java:8)\n',
      match: 'NullPointerException',
      why: 'At the very first b, `count.get(c)` is `null`, and null + 1 is not possible.',
      fix: main(prog`
        Map<Character, Integer> count = new HashMap<>();
        for (char c : "banana".toCharArray()) {
            count.put(c, count.getOrDefault(c, 0) + 1);
        }
        System.out.println("a " + count.get('a'));
`, ['HashMap', 'Map']),
      out: 'a 3\n',
    },
    'ten-nine': {
      code: main(prog`
        Map<String, String> floors = new TreeMap<>();
        floors.put("9", "roof");
        floors.put("10", "sky");
        for (String f : floors.keySet()) {
            System.out.println(f);
        }
`, ['Map', 'TreeMap']),
      line: [6, 7, 8],
      kind: 'wrong',
      shows: '10\n9\n',
      why: 'The keys are texts, and texts are compared letter by letter. “1” comes before “9”.',
      fix: main(prog`
        Map<Integer, String> floors = new TreeMap<>();
        floors.put(9, "roof");
        floors.put(10, "sky");
        for (int f : floors.keySet()) {
            System.out.println(f);
        }
`, ['Map', 'TreeMap']),
      out: '9\n10\n',
    },
    'same-place': {
      code: main(prog`
        Set<int[]> seen = new HashSet<>();
        seen.add(new int[] {1, 2});
        seen.add(new int[] {1, 2});
        System.out.println(seen.size());
`, ['HashSet', 'Set']),
      line: [6, 7, 8],
      kind: 'wrong',
      shows: '2\n',
      why: 'These are two arrays that look alike. An array is equal only to itself. A record compares what is inside.',
      fix: main(prog`
        Set<Point> seen = new HashSet<>();
        seen.add(new Point(1, 2));
        seen.add(new Point(1, 2));
        System.out.println(seen.size());
`, ['HashSet', 'Set'], POINT),
      out: '1\n',
    },
  },
  arrange: {
    stock: {
      before: open(['HashMap', 'Map']),
      lines: ['        Map<String, Integer> stock = new HashMap<>();', '        stock.put("apple", 5);', '        stock.put("apple", {{stock.get("apple") + 3|3}});', '        System.out.println(stock.get("apple"));'],
      after: '    }\n}',
      out: '8\n',
    },
    'first-repeat': {
      before: open(['HashSet', 'Set'], '        int[] xs = {3, 1, 2, 1, 3};\n        Set<Integer> seen = new HashSet<>();\n'),
      lines: ['        for (int x : xs) {', '            if ({{seen.contains(x)|!seen.contains(x)}}) {', '                System.out.println(x);', '                break;', '            }', '            seen.add(x);'],
      after: '        }\n    }\n}',
      out: '1\n',
    },
    most: {
      before: open(['Map'], "        Map<Character, Integer> count = Map.of('b', 1, 'a', 3, 'n', 2);\n"),
      lines: ["        char best = 'b';", '        for (char c : new char[] {\'b\', \'a\', \'n\'}) {', '            if (count.get(c) {{>|<}} count.get(best)) {', '                best = c;'],
      after: '            }\n        }\n        System.out.println(best);\n    }\n}',
      out: 'a\n',
    },
    'in-order': {
      before: open(['HashMap', 'Map', 'TreeMap']),
      lines: ['        Map<String, Integer> stock = new {{TreeMap|HashMap}}<>();', '        stock.put("pear", 3);', '        stock.put("fig", 5);', '        stock.put("apple", 7);', '        for (String name : stock.keySet()) {', '            System.out.println(name);'],
      after: '        }\n    }\n}',
      free: [[1, 2, 3]],
      out: 'apple\nfig\npear\n',
    },
    places: {
      before: open(['HashSet', 'Set'], '        int[] xs = {1, 2, 1};\n        int[] ys = {2, 1, 2};\n', POINT),
      lines: ['        Set<Object> seen = new HashSet<>();', '        for (int i = 0; i < 3; i++) {', '            Object place = {{new Point(xs[i], ys[i])|xs[i] + ys[i]}};', '            seen.add(place);', '        }', '        System.out.println(seen.size());'],
      after: '    }\n}',
      out: '2\n',
    },
  },
  makes: {
    'phone-book': { idiom: '`getOrDefault` has an answer ready for a missing key, when it is of the same type.', starter: main(`${IN}        int n = in.nextInt();\n\n        // your code here: in.next() reads a name, in.nextInt() a number\n`, ['HashMap', 'Map', 'Scanner']) },
    'no-repeats': { idiom: '`add` says whether it was new, so nobody asks `contains` first.', starter: main(`${IN}        Set<Integer> seen = new HashSet<>();\n        while (in.hasNextInt()) {\n            int x = in.nextInt();\n            // your code here\n        }\n`, ['HashSet', 'Scanner', 'Set']) },
    anagram: { idiom: '`count.merge(c, 1, Integer::sum)` is the usual line for counting.', starter: main(`${IN}        String a = in.next(), b = in.next();\n\n        // your code here\n`, ['HashMap', 'Map', 'Scanner']) },
    'word-count': { idiom: '`TreeMap` keeps its keys sorted. `HashMap` is faster, without an order to rely on.', starter: main(`${IN}        while (in.hasNext()) {\n            String w = in.next();\n            // your code here\n        }\n`, ['Map', 'Scanner', 'TreeMap']) },
    walk: { idiom: 'A `record` brings its own `equals` and `hashCode`. An array would not.', starter: main(`${IN}        String moves = in.next();\n\n        // your code here: new Point(x, y) is one place\n`, ['HashSet', 'Scanner', 'Set'], POINT) },
  },
  questions: {
    'ms-ord-cost': { prompt: 'A search tree holds about 1,000,000 keys, and it isn’t lopsided: left and right are about equally large everywhere. About how many comparisons does it take to find one?' },
    'ms-map-none': { code: 'm.get("john")', options: ['It gives 0', 'It throws an exception', 'It gives null'], answer: 2, miss: ['That is what `m.getOrDefault("john", 0)` does.', 'Not here. That may come later, when you count with the null.', ''], explain: 'null means “not there”. Put it into an `int` and the program stops.' },
    'ms-set-ask': { options: ['s.has(7)', 's.contains(7)', 's.get(7)'], answer: 1, miss: ['A Java set has no has.', '', 'A set has no positions and no values. There is nothing to get.'], explain: '`contains` works for lists too. But there it walks along, and here it takes one step.' },
    'ms-cnt-walk': { prompt: 'A `HashMap` counts the words of “the cat and the dog”. Then a loop walks over it. In which order do the words come?', explain: 'The keys lie in their buckets, and the hash decides which. A `LinkedHashMap` keeps the order of adding.' },
    'ms-cnt-more': { options: ['count.put(w, count.get(w) + 1)', 'count.put(w, 1)', 'count.merge(w, 1, Integer::sum)'], answer: 2, miss: ['The first time, get gives null. Counting with null stops the program.', 'That starts again at 1 every time.', ''], explain: '`merge` puts 1 the first time. After that it adds the 1 to the old number.' },
    'ms-ord-way': { options: ['new TreeMap<>(m)', 'm.sort()', 'm.keySet()'], answer: 0, miss: ['', 'A map has no sort.', 'Those are the keys, but in no order.'], explain: 'A TreeMap keeps its keys sorted all the time.' },
    'ms-key-twice': { code: 'Set<int[]> s = new HashSet<>();\ns.add(new int[] {1, 2});\ns.add(new int[] {1, 2});\nSystem.out.println(s.size());', answer: 2, explain: 'An array is only equal to itself, so both stay. A `record` with two fields is compared by its content.' },
  },
}
export default pack
