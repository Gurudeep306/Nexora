import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/java'

/* The known wrong programs: each is the solution with one thing wrong. */
const slips: PackSlips = {
  'phone-book': {
    'first-stays': right['phone-book'].replace('book.put(', 'book.putIfAbsent('),
    'prints-key': right['phone-book'].replace('println(book.get(name))', 'println(name)'),
    'says-null': swap(right['phone-book'], ['        if (book.containsKey(name)) {\n            System.out.println(book.get(name));\n        } else {\n            System.out.println("none");\n        }', '        System.out.println(book.get(name));']),
  },
  'no-repeats': {
    neighbours: right['no-repeats'].replace('Set<Integer> seen = new HashSet<>();', 'int last = -1;').replace('seen.add(x)', 'x != last').replace('println(x);', 'println(x);\n                last = x;'),
    sorted: right['no-repeats'].replace('            if (seen.add(x)) {      // true if it was new\n                System.out.println(x);\n            }\n        }', '            seen.add(x);\n        }\n        for (int k = 0; k < 100; k++) {\n            if (seen.contains(k)) System.out.println(k);\n        }'),
    'only-single': swap(right['no-repeats'], ['import java.util.HashSet;\n', 'import java.util.ArrayList;\nimport java.util.Collections;\nimport java.util.List;\n'], ['import java.util.Set;\n', ''], ['        Set<Integer> seen = new HashSet<>();\n        while (in.hasNextInt()) {\n            int x = in.nextInt();\n            if (seen.add(x)) {      // true if it was new\n                System.out.println(x);\n            }\n        }', '        List<Integer> xs = new ArrayList<>();\n        while (in.hasNextInt()) xs.add(in.nextInt());\n        for (int x : xs) {\n            if (Collections.frequency(xs, x) == 1) System.out.println(x);\n        }']),
    'only-repeats': swap(right['no-repeats'], ['if (seen.add(x)) {      // true if it was new', 'if (!seen.add(x)) {']),
  },
  anagram: {
    'only-looks': right.anagram.replace('count.merge(c, -1, Integer::sum)', 'count.put(c, 0)'),
    'one-way': right.anagram.replace('n != 0', 'n > 0'),
    'letters-and-length': swap(right.anagram, ['import java.util.HashMap;\nimport java.util.Map;\nimport java.util.Scanner;\n', 'import java.util.HashSet;\nimport java.util.Scanner;\nimport java.util.Set;\n'], ['        Map<Character, Integer> count = new HashMap<>();\n        for (char c : a.toCharArray()) {\n            count.merge(c, 1, Integer::sum);\n        }\n        for (char c : b.toCharArray()) {\n            count.merge(c, -1, Integer::sum);\n        }\n        boolean same = true;\n        for (int n : count.values()) {\n            if (n != 0) same = false;\n        }', '        Set<Character> inA = new HashSet<>(), inB = new HashSet<>();\n        for (char c : a.toCharArray()) inA.add(c);\n        for (char c : b.toCharArray()) inB.add(c);\n        boolean same = a.length() == b.length() && inA.equals(inB);']),
  },
  'word-count': {
    'as-they-came': right['word-count'].replace('new TreeMap', 'new java.util.LinkedHashMap'),
    'words-only': right['word-count'].replace('e.getKey() + " " + e.getValue()', 'e.getKey()'),
    'one-short': right['word-count'].replace('e.getValue())', '(e.getValue() - 1))'),
  },
  walk: {
    'no-start': right.walk.replace('        seen.add(new Point(0, 0));\n', ''),
    'counts-moves': right.walk.replace('seen.size()', 'moves.length() + 1'),
    'moves-only': swap(right.walk, ['seen.size()', 'moves.length()']),
    'sum-as-key': swap(right.walk, ['    record Point(int x, int y) {}\n\n', ''], ['Set<Point>', 'Set<Integer>'], ['new Point(0, 0)', '0'], ['new Point(x, y)', 'x + y']),
    glued: swap(right.walk, ['    record Point(int x, int y) {}\n\n', ''], ['Set<Point>', 'Set<String>'], ['new Point(0, 0)', '"00"'], ['new Point(x, y)', '"" + x + y']),
  },
}
export default slips
