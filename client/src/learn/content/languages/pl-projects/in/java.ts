import type { LangPack } from '../../pack'
import { prog } from '../../prog'
import done from '../solutions/java'

/* The three projects in Java. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'java',
  animations: {
    'pl-proj-ledger': prog`
List<Integer> kept =          // @start
  new ArrayList<>();          // @start
for (int n : new int[]
    {{=amounts}}) {
  if (n == 0) {
    if (!kept.isEmpty())
      kept.removeLast();      // @undo
  } else if (n < 1) {
    print("refused");         // @refuse
  } else {
    kept.add(n);              // @keep
  }
}
print(total(kept));           // @total
`,
    'pl-proj-report': prog`
Map<String, Integer> sums =   // @start
  new LinkedHashMap<>();      // @start
for (Expense e : expenses) {
  sums.merge(e.name, e.n,     // @add
    Integer::sum);            // @add
}

var ranked = new ArrayList<>( // @sort
  sums.entrySet());           // @sort
ranked.sort((a, b) ->         // @sort
  b.getValue() - a.getValue()); // @sort
for (var row : ranked) {
  print(row.getKey(),         // @print
    row.getValue());          // @print
}
`,
    'pl-proj-clean': prog`
static String clean(String w) {
  return w.toLowerCase()
    .replaceAll("[^a-z]", "");
}

Set<String> different =
  new HashSet<>();
for (String piece :
    text.split(" ")) {      // @split
  String word = clean(piece);
  if (word.isEmpty())
    continue;               // @empty
  different.add(word);      // @new,old
}
print(different.size());    // @print
`,
    'pl-proj-index': prog`
var counts =                  // @start
  new TreeMap<String, Integer>(); // @start
for (String line : lines) {
  number++;
  for (String w : wordsOf(line)) {
    counts.merge(w, 1,        // @count
      Integer::sum);          // @count
    linesOf.get(w)
      .add(number);           // @line
  }
}
var top = mostUsed(counts);   // @done
print(top.get(0),             // @print
  linesOf.get(top.get(0)));   // @print
`,
    'pl-proj-walk': prog`
int r = 0, c = 0;             // @start
for (char move :
    "{=moves}".toCharArray()) {
  int down = STEPS.get(move)[0];
  int right = STEPS.get(move)[1];
  if (!canEnter(              // @stay
      r + down, c + right))
    continue;                 // @stay
  r += down;                  // @go,coin
  c += right;                 // @go,coin
  if (grid[r][c] == 'o') {
    coins++;                  // @coin
    grid[r][c] = '.';         // @coin
  }
}
print("at", r + 1, c + 1);    // @print
`,
    'pl-proj-lamp': prog`
int oil = {=oil};           // @start
for (char move : moves) {
  if (!canEnter(move))
    continue;             // @shut
  steps++;                // @go
  if (here == 'k')
    hasKey = true;        // @key
  if (here == 'D')
    grid[r][c] = '.';     // @open
  if (here == 'X') {
    end = "out";          // @out
    break;
  }
  if (steps == oil) {
    end = "dark";         // @dark
    break;
  }
}
`,
  },
  syntax: {
    commands: [
      'Scanner in = new Scanner(System.in);\nwhile (in.',
      ['hasNext()', 'is there another word?'],
      ') {\n    String command = in.',
      ['next()', 'reads the next word'],
      ';\n    int amount = in.',
      ['nextInt()', 'reads the next word as a number'],
      ';\n}',
    ],
    add: [
      'sums.',
      ['merge', 'adds to what is there'],
      '(category, ',
      ['amount', 'the first sum, or what is added'],
      ', ',
      ['Integer::sum', 'how to join old and new'],
      ');',
    ],
    clean: [
      'word.',
      ['toLowerCase()', 'the word in small letters'],
      '.replaceAll("',
      ['[^a-z]', 'anything that is not a to z'],
      '", ',
      ['""', 'put nothing in its place'],
      ')',
    ],
    step: [
      'Map<Character, int[]> ',
      ['STEPS', 'one table instead of four ifs'],
      ' = Map.of(\n    ',
      ["'n'", 'the letter you look up'],
      ', new int[] ',
      ['{-1, 0}', 'one row up, same column'],
      ',\n    \'e\', new int[] {0, 1},\n    \'s\', new int[] {1, 0},\n    \'w\', new int[] {0, -1});',
    ],
  },
  bridge: {
    commands: {
      code: prog`
while (in.hasNext()) {
    String command = in.next();
    if (command.equals("undo")) expenses.remove(expenses.size() - 1);
}
`,
      rows: {
        until: { code: 'while (in.hasNext())', look: 'java-hasNext' },
        last: {
          code: 'expenses.remove(expenses.size() - 1)',
          look: 'java-remove',
          note: 'Give it a place. With an empty list it stops with an error.',
        },
      },
    },
    sums: {
      code: prog`
sums.merge(name, n, Integer::sum);
ranked.sort((a, b) -> b.getValue() - a.getValue());
`,
      rows: {
        add: { code: 'sums.merge(name, n, Integer::sum)', look: 'java-merge' },
        rank: {
          code: 'ranked.sort((a, b) -> b.getValue() - a.getValue())',
          look: 'java-sort',
          note: 'Below 0 means: a comes first.',
        },
      },
    },
    clean: {
      code: prog`
letter = c >= 'a' && c <= 'z';
words = line.trim().split("\\s+");
`,
      rows: {
        letters: { code: "c >= 'a' && c <= 'z'", look: 'two-tests' },
        split: {
          code: 'line.trim().split("\\\\s+")',
          look: 'java-split',
          note: 'Without `trim`, spaces at the start give an empty piece.',
        },
      },
    },
    index: {
      code: prog`
if (!ignored.contains(word)) {
    System.out.println(length + " " + "#".repeat(n));
}
`,
      rows: {
        has: { code: 'ignored.contains(word)', look: 'contains()' },
        row: { code: '"#".repeat(n)', look: 'repeat()' },
      },
    },
    map: {
      code: prog`
place = grid[r][c];
row = row.substring(0, c) + "." + row.substring(c + 1);
`,
      rows: {
        cell: { code: 'grid[r][c]', look: '[][]', note: 'Only for a `char[][]`. A String needs `charAt(c)`.' },
        change: {
          code: 'row = row.substring(0, c) + "." + row.substring(c + 1)',
          look: 'java-slice',
          note: 'A String can’t be changed. Build a new one, or use a `char[]`.',
        },
      },
    },
    end: {
      code: prog`
boolean hasKey = false;
System.out.println(end + ", steps " + steps);
`,
      rows: {
        yes: { code: 'boolean hasKey = false', look: 'false' },
        say: { code: 'end + ", steps " + steps', look: 'plus', note: 'A number joins a text by itself.' },
      },
    },
  },
  labs: {
    replay: {
      code: prog`
import java.util.*;

public class Main {
    public static void main(String[] args) {
        List<Integer> expenses = new ArrayList<>(List.of(120, 40));
        expenses.remove(expenses.size() - 1);
        expenses.add(5);
        int total = 0;
        for (int amount : expenses) total += amount;
        System.out.println("total " + total);
    }
}
`,
      out: 'total 125\n',
    },
    equal: {
      code: prog`
import java.util.*;

public class Main {
    public static void main(String[] args) {
        Map<String, Integer> sums = new LinkedHashMap<>();
        sums.put("tea", 50);
        sums.put("bus", 90);
        sums.put("pen", 50);
        List<String> names = new ArrayList<>(sums.keySet());
        names.sort((a, b) -> sums.get(b) - sums.get(a));
        System.out.println(String.join(" ", names));
    }
}
`,
      out: 'bus tea pen\n',
    },
    pieces: {
      code: prog`
import java.util.*;

public class Main {
    public static void main(String[] args) {
        String text = "a  b";
        System.out.println(text.split(" ").length);
    }
}
`,
      out: '3\n',
    },
    two: {
      code: prog`
import java.util.*;

public class Main {
    public static void main(String[] args) {
        Map<String, Integer> counts = Map.of("sea", 2, "the", 3, "big", 2);
        List<String> names = new ArrayList<>(new TreeSet<>(counts.keySet()));
        names.sort((a, b) -> counts.get(b) - counts.get(a));
        System.out.println(names.get(0) + " " + names.get(1));
    }
}
`,
      out: 'the big\n',
    },
    bump: {
      code: prog`
import java.util.*;

public class Main {
    public static void main(String[] args) {
        String row = "@..#.";
        int c = 0;
        for (int i = 0; i < 5; i++) {
            if (c + 1 < row.length() && row.charAt(c + 1) != '#') c++;
        }
        System.out.println(c + 1);
    }
}
`,
      out: '3\n',
    },
    drop: {
      code: prog`
import java.util.*;

public class Main {
    public static void main(String[] args) {
        int oil = 2;
        int exitAt = 2;
        for (int step = 1; step <= 5; step++) {
            if (step == exitAt) {
                System.out.println("out");
                break;
            }
            if (step == oil) {
                System.out.println("dark");
                break;
            }
        }
    }
}
`,
      out: 'out\n',
    },
  },
  breaks: {
    left: {
      code: prog`
import java.util.*;

public class Main {
    public static void main(String[] args) {
        Map<String, Integer> limits = Map.of("food", 200);
        Map<String, Integer> sums = new LinkedHashMap<>();
        sums.put("food", 120);
        sums.put("bus", 40);
        for (String category : sums.keySet()) {
            int left = limits.get(category) - sums.get(category);
            System.out.println(category + " has " + left + " left");
        }
    }
}
`,
      kind: 'runtime',
      line: 10,
      shows: 'food has 80 left\nException in thread "main" java.lang.NullPointerException: Cannot invoke "java.lang.Integer.intValue()" because the return value of "java.util.Map.get(Object)" is null\n\tat Main.main(Main.java:10)',
      match: 'NullPointerException',
      why: 'There is no limit for bus, so `get` hands back `null`, and `null` is no number to count with. Ask with `containsKey` first.',
      fix: prog`
import java.util.*;

public class Main {
    public static void main(String[] args) {
        Map<String, Integer> limits = Map.of("food", 200);
        Map<String, Integer> sums = new LinkedHashMap<>();
        sums.put("food", 120);
        sums.put("bus", 40);
        for (String category : sums.keySet()) {
            if (!limits.containsKey(category)) continue;
            int left = limits.get(category) - sums.get(category);
            System.out.println(category + " has " + left + " left");
        }
    }
}
`,
      out: 'food has 80 left\n',
    },
    edge: {
      code: prog`
public class Main {
    public static void main(String[] args) {
        String row = "@.";
        int c = 0;
        for (int i = 0; i < 3; i++) {
            if (row.charAt(c + 1) != '#') c++;
        }
        System.out.println("at " + (c + 1));
    }
}
`,
      kind: 'runtime',
      line: 6,
      shows: 'Exception in thread "main" java.lang.StringIndexOutOfBoundsException: Index 2 out of bounds for length 2\n\t…\n\tat Main.main(Main.java:6)',
      match: 'StringIndexOutOfBoundsException',
      why: 'After the first step, `c + 1` is 2, and the row has only places 0 and 1. Ask whether it is on the map first.',
      fix: prog`
public class Main {
    public static void main(String[] args) {
        String row = "@.";
        int c = 0;
        for (int i = 0; i < 3; i++) {
            if (c + 1 < row.length() && row.charAt(c + 1) != '#') c++;
        }
        System.out.println("at " + (c + 1));
    }
}
`,
      out: 'at 2\n',
    },
  },
  arrange: {
    kinds: {
      before: prog`
import java.util.*;

public class Main {
    public static void main(String[] args) {
`,
      lines: [
        '        List<Integer> kept = new ArrayList<>();',
        '        for (int n : new int[] {5, 4, 0, 7, -3}) {',
        '            if (n == 0) {',
        '                kept.remove({{kept.size() - 1|0}});',
        '            } else if (n {{<|>}} 0) {',
        '                System.out.println("refused " + n);',
        '            } else {',
        '                kept.add(n);',
        '            }',
        '        }',
        '        System.out.println(kept.stream().mapToInt(n -> n).{{sum|count}}());',
      ],
      after: prog`
    }
}
`,
      out: 'refused -3\n12\n',
      free: [[8, 9]],
    },
    best: {
      before: prog`
public class Main {
    public static void main(String[] args) {
        String[] words = {"sea", "big", "bag", "the"};
        int[] counts = {2, 3, 3, 1};
`,
      lines: [
        '        int best = 0;',
        '        for (int i = 0; i < words.length; i++) {',
        '            int more = counts[i] - counts[best];',
        '            if (more {{>|<}} 0 || (more == 0 && words[i].compareTo(words[best]) {{<|>}} 0)) {',
        '                best = i;',
        '            }',
        '        }',
        '        System.out.println({{words[best]|best}});',
      ],
      after: prog`
    }
}
`,
      out: 'bag\n',
      free: [[5, 6]],
    },
  },
  makes: {
    total: {
      starter: prog`
import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        while (in.hasNext()) {
            String command = in.next();
            String name = in.next();
            int amount = in.nextInt();
            // command is "add", name is "food", amount is 120
        }
        System.out.println("total " + 0);
    }
}
`,
      idiom: '`amounts.stream().mapToInt(n -> n).sum()` does the same in one line.',
    },
    refuse: { starter: done.total, idiom: '`continue` early, so the good case is not indented.' },
    undo: { starter: done.refuse, idiom: '`removeLast()` says it better, from Java 21 on.' },
    groups: {
      starter: done.undo,
      idiom: 'A `LinkedHashMap` keeps the order in which keys came. A `HashMap` does not.',
    },
    order: { starter: done.groups, idiom: '`sort` on a list never swaps equal items.' },
    limits: { starter: done.order, idiom: '`getOrDefault` gives a value for a missing key, so no `null` appears.' },
    count: {
      starter: prog`
import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int lines = 0;
        while (in.hasNextLine()) {
            String line = in.nextLine();
            lines++;
        }

        System.out.println("lines " + lines);
    }
}
`,
      idiom: '`line.isBlank()` is true for a line of nothing but spaces.',
    },
    clean: {
      starter: done.count,
      idiom: '`Character.isLetter` knows the letters of every language, not only a to z.',
    },
    top: { starter: done.clean, idiom: '`Comparator.comparing(...).thenComparing(...)` says both rules in order.' },
    ignore: { starter: done.top, idiom: '`removeAll` takes out everything that is in the other list.' },
    where: { starter: done.ignore, idiom: '`computeIfAbsent` makes the empty set the first time a word comes.' },
    lengths: { starter: done.where, idiom: 'A `TreeMap` keeps its keys sorted, so no sort is needed.' },
    place: {
      starter: prog`
import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int rows = in.nextInt();
        char[][] grid = new char[rows][];
        for (int i = 0; i < rows; i++) grid[i] = in.next().toCharArray();
        System.out.println("at " + rows + " " + grid[0].length);
    }
}
`,
      idiom: '`indexOf` gives −1 when the letter is not there.',
    },
    walk: { starter: done.place, idiom: 'A `Map` of pairs replaces four `if`s. An `enum` would do it too.' },
    coins: { starter: done.walk, idiom: 'A String can’t be changed, so each row is a `char[]`.' },
    door: { starter: done.coins, idiom: 'Methods that answer yes or no often begin with `is`, `has` or `can`.' },
    lamp: { starter: done.door, idiom: '`break` leaves the nearest loop, and only that one.' },
    draw: { starter: done.lamp, idiom: '`println` prints a `char[]` as text, but only when it stands alone.' },
  },
  reviews: {
    tracker: {
      names: {
        before: prog`
    static int total(List<Integer> a) {
        int x = 0;
        for (int b : a) x += b;
        return x;
    }
`,
        after: prog`
    static int total(List<Integer> amounts) {
        int sum = 0;
        for (int amount : amounts) sum += amount;
        return sum;
    }
`,
      },
      once: {
        before: prog`
            if (over > 0) {
                System.out.println(entry.getKey() + " " + entry.getValue() + " over by " + over);
            } else {
                System.out.println(entry.getKey() + " " + entry.getValue());
            }
`,
        after: prog`
            String line = entry.getKey() + " " + entry.getValue();
            if (over > 0) line += " over by " + over;
            System.out.println(line);
`,
      },
    },
    counter: {
      number: {
        before: prog`
        return names.subList(0, Math.min(3, names.size()));
`,
        after: prog`
        return names.subList(0, Math.min(TOP, names.size()));
`,
      },
      job: {
        before: prog`
            for (String piece : line.split("\\s+")) {
                String word = piece.toLowerCase().replaceAll("[^a-z]", "");
                if (word.isEmpty()) continue;
`,
        after: prog`
            for (String word : wordsOf(line)) {
`,
      },
    },
    game: {
      table: {
        before: prog`
            int down = 0;
            int right = 0;
            if (move == 'n') down = -1;
            else if (move == 'e') right = 1;
            else if (move == 's') down = 1;
            else right = -1;
`,
        after: prog`
            int down = STEPS.get(move)[0];
            int right = STEPS.get(move)[1];
`,
      },
      question: {
        before: prog`
            if (r + down < 0 || r + down == grid.length || c + right < 0 || c + right == grid[0].length || grid[r + down][c + right] == '#' || (grid[r + down][c + right] == 'D' && !hasKey)) continue;
`,
        after: prog`
            if (!canEnter(grid, r + down, c + right, hasKey)) continue;
`,
      },
    },
  },
}
export default pack
