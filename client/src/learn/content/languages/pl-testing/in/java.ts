import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Testing in Java. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'java',
  animations: {
    'pl-test-guard': prog`
// version 1                        @start
static int cost(int weight) {
  if (weight <= 500) return 40;  // @v1,fix
  if (weight <= 2000) return 70;
  return 100;
}

// version 2: one line differs
  if (weight < 500) return 40;   // @change,run,miss

// the tests
check(cost(100), 40);
check(cost(middle), want);
check(cost(3000), 100);
`,
    'pl-test-edges': prog`
// limit is {=limit}                   @start
static int upTo(int w) {            // @start
  return w <= limit ? 40 : 70;
}
static int below(int w) {
  return w < limit ? 40 : 70;       // @differ
}

for (int d = -2; d <= 2; d++) {
  int w = limit + d;
  check(below(w), upTo(w));         // @same
}
// keep: limit, and its neighbours     @done
`,
    'pl-test-ring': prog`
// tests                               @start
check(plural(3, "pen"), "3 pens");  // @red1
check(plural(5, "pen"), "5 pens");  // @red2
check(plural(1, "pen"), "1 pen");   // @red3

// round 1
return "3 pens";                    // @green1,tidy1
// round 2
return n + " " + word + "s";        // @green2
// round 3
if (n == 1) return n + " " + word;  // @green3
return n + " " + word + "s";
// tidied
String ending = n == 1 ? "" : "s";  // @tidy3
return n + " " + word + ending;     // @done
`,
    'pl-test-fresh': prog`
static List<Integer> cart =      // @shared,why
    new ArrayList<>();           // @shared,why

@Test void one() {
  cart.addAll(List.of(40, 20));  // @one
  check(sum(cart), 60);          // @one-check
}
@Test void two() {
  cart.add(5);                   // @two
  check(sum(cart), 5);           // @two-check
}
@@ own
@Test void one() {
  List<Integer> cart =           // @own,fresh
      new ArrayList<>();         // @own,fresh
  cart.addAll(List.of(40, 20));  // @one
  check(sum(cart), 60);          // @one-check
}
@Test void two() {
  List<Integer> cart =           // @own,fresh
      new ArrayList<>();         // @own,fresh
  cart.add(5);                   // @two
  check(sum(cart), 5);           // @two-check
}
`,
    'pl-test-tool': {
      code: prog`
class PricesTest {                // @start,find

  @Test void small() {            // @small
    assertEquals(40, cost(100));
  }
  @Test void edge() {             // @edge
    assertEquals(40, cost(500));  // @report
  }
  @Test void large() {            // @large
    assertEquals(100, cost(3000));
  }
}
`,
      words: {
        tool: 'mvn test',
        tests: 'PricesTest.java',
        code: 'Prices.java',
        small: 'small()',
        edge: 'edge()',
        large: 'large()',
        finds: 'JUnit looks through the test classes for methods marked @Test.',
        report: 'It reports: expected: <40> but was: <70>, Failures: 1.',
      },
    },
  },
  syntax: {
    check: [
      ['assert', 'checks only when Java runs with -ea'],
      ' ',
      ['cost(500)', 'what the program gives'],
      ' == ',
      ['40', 'what it should give'],
      ' : ',
      ['"500 g is still small"', 'shown when it fails'],
      ';',
    ],
    sweep: [
      'for (int n = 0; ',
      ['n <= 1000', 'every number from 0 to 1000'],
      '; n++) {\n    assert ',
      ['quick(n)', 'the new, clever way'],
      ' == ',
      ['slow(n)', 'the old way you trust'],
      ' : ',
      ['n', 'which number it was'],
      ';\n}',
    ],
    texts: [
      'assert ',
      ['plural(1, "pen")', 'the text it gives'],
      ['.equals', 'compares the texts letter by letter'],
      '(',
      ['"1 pen"', 'the text you want, written out'],
      ');',
    ],
    setup: [
      'class CartTest {\n    List<Integer> cart;\n\n    ',
      ['@BeforeEach', 'JUnit runs this before every test'],
      ' void setUp() {\n        ',
      ['cart = new ArrayList<>();', 'a new, empty list each time'],
      '\n    }\n\n    @Test void total() {\n        ',
      ['cart.add(40);', 'this test’s own cart'],
      '\n    }\n}',
    ],
    tool: [
      ['@Test', 'marks a method as a test'],
      '\nvoid ',
      ['edge', 'its name in the report'],
      '() {\n    ',
      ['assertEquals', 'compares, and shows both if they differ'],
      '(',
      ['40', 'the wanted one comes first here'],
      ', Prices.cost(500));\n}',
    ],
  },
  bridge: {
    check: {
      code: prog`
assert cost(500) == 40;
`,
      rows: {
        check: { code: 'assert x == y;', look: 'assert x == y' },
        after: { code: 'AssertionError', look: 'AssertionError' },
        off: { code: 'it is off', look: 'off at first', note: 'Switch it on with `java -ea`. Test tools do that for you.' },
      },
    },
    sweep: {
      code: prog`
for (int n = 0; n <= 1000; n++) {
    assert quick(n) == slow(n);
}
`,
      rows: {
        loop: { code: 'for (int n = 0; …)', look: 'for (;;)' },
        tool: { code: 'jqwik', look: 'jqwik' },
      },
    },
    texts: {
      code: prog`
assert plural(1, "pen").equals("1 pen");
`,
      rows: {
        equal: { code: 'a.equals(b)', look: 'equals', means: 'text' },
        sign: {
          code: 'a == b: the same object?',
          look: '==?',
          means: 'place',
          note: 'Two equal texts can be two objects, and then `==` is false.',
        },
      },
    },
    setup: {
      code: prog`
@BeforeEach void setUp() {
    cart = new ArrayList<>();
}
`,
      rows: {
        before: { code: '@BeforeEach', look: '@BeforeEach' },
        order: {
          code: 'fixed, but not obvious',
          look: 'junit',
          note: 'JUnit does this on purpose, so that nobody leans on it.',
        },
      },
    },
    tool: {
      code: prog`
import static org.junit.jupiter.api.Assertions.assertEquals;
import org.junit.jupiter.api.Test;

class PricesTest {
    @Test void edge() {
        assertEquals(40, Prices.cost(500));
    }
}
`,
      rows: {
        comes: { none: true, instead: 'Java brings no test tool. Maven or Gradle fetches JUnit.' },
        often: { code: 'JUnit', look: 'JUnit' },
        run: { code: 'mvn test', look: 'mvn test', note: 'With Gradle: `gradle test`.' },
        find: { code: '@Test', look: '@Test' },
      },
    },
  },
  labs: {
    rewrite: {
      code: prog`
public class Main {
    static int cost(int weight) {
        if (weight < 500) return 40;
        if (weight <= 2000) return 70;
        return 100;
    }

    static void check(int weight, int want) {
        int got = cost(weight);
        System.out.println((got == want ? "ok " : "FAIL ") + weight);
    }

    public static void main(String[] args) {
        check(100, 40);
        check(500, 40);
        check(3000, 100);
    }
}
`,
      out: 'ok 100\nFAIL 500\nok 3000\n',
    },
    five: {
      code: prog`
public class Main {
    static int cost(int weight) {
        return weight < 500 ? 40 : 70;
    }

    public static void main(String[] args) {
        int[][] tests = {{1, 40}, {250, 40}, {499, 40}, {501, 70}, {900, 70}};
        int failed = 0;
        for (int[] test : tests) {
            if (cost(test[0]) != test[1]) failed++;
        }
        System.out.println("failed: " + failed);
    }
}
`,
      out: 'failed: 0\n',
    },
    zero: {
      code: prog`
public class Main {
    static String plural(int n, String word) {
        String ending = n > 1 ? "s" : "";
        return n + " " + word + ending;
    }

    public static void main(String[] args) {
        System.out.println(plural(3, "pen"));
        System.out.println(plural(1, "pen"));
        System.out.println(plural(0, "pen"));
    }
}
`,
      out: '3 pens\n1 pen\n0 pen\n',
    },
    again: {
      code: prog`
import java.util.ArrayList;
import java.util.List;

public class Main {
    static List<Integer> cart = new ArrayList<>();

    static void testTotal() {
        cart.add(40);
        cart.add(20);
        int total = 0;
        for (int price : cart) total += price;
        System.out.println("total " + total);
    }

    public static void main(String[] args) {
        testTotal();
        testTotal();
    }
}
`,
      out: 'total 60\ntotal 120\n',
    },
    runner: {
      code: prog`
public class Main {
    static int cost(int weight) {
        if (weight <= 500) return 40;
        if (weight < 2000) return 70;
        return 100;
    }

    public static void main(String[] args) {
        int[][] tests = {{100, 40}, {2000, 70}, {3000, 100}};
        int passed = 0;
        for (int[] test : tests) {
            if (cost(test[0]) == test[1]) passed++;
            else System.out.println("FAIL " + test[0]);
        }
        System.out.println(passed + " of " + tests.length + " passed");
    }
}
`,
      out: 'FAIL 2000\n2 of 3 passed\n',
    },
  },
  breaks: {
    fail: {
      code: prog`
public class Main {
    static int cost(int weight) {
        if (weight <= 500) return 40;
        if (weight < 2000) return 70;
        return 100;
    }

    static void check(int got, int want, String what) {
        if (got != want) throw new AssertionError(what + ": " + got);
    }

    public static void main(String[] args) {
        check(cost(2000), 70, "2000 g is still medium");
        System.out.println("all fine");
    }
}
`,
      line: 4,
      kind: 'runtime',
      shows: 'Exception in thread "main" java.lang.AssertionError: 2000 g is still medium: 100\n\tat Main.check(Main.java:9)\n\tat Main.main(Main.java:13)\n',
      match: 'AssertionError: 2000 g is still medium',
      why: 'The test is right: 2000 belongs to the medium parcels. `<` leaves it out, `<=` takes it in.',
      fix: prog`
public class Main {
    static int cost(int weight) {
        if (weight <= 500) return 40;
        if (weight <= 2000) return 70;
        return 100;
    }

    static void check(int got, int want, String what) {
        if (got != want) throw new AssertionError(what + ": " + got);
    }

    public static void main(String[] args) {
        check(cost(2000), 70, "2000 g is still medium");
        System.out.println("all fine");
    }
}
`,
      out: 'all fine\n',
    },
    empty: {
      code: prog`
public class Main {
    static void show(int[] marks) {
        int sum = 0;
        for (int mark : marks) sum += mark;
        System.out.println("average " + sum / marks.length);
    }

    public static void main(String[] args) {
        show(new int[] {80, 90});
        show(new int[] {});
    }
}
`,
      line: 5,
      kind: 'runtime',
      shows: 'average 85\nException in thread "main" java.lang.ArithmeticException: / by zero\n\tat Main.show(Main.java:5)\n\tat Main.main(Main.java:10)\n',
      match: 'ArithmeticException: / by zero',
      why: 'With no marks it divides by 0. The empty list is an edge, and no test had asked for it. The repair says so instead of making up a mark.',
      fix: prog`
public class Main {
    static void show(int[] marks) {
        int sum = 0;
        for (int mark : marks) sum += mark;
        if (marks.length == 0) System.out.println("no marks");
        else System.out.println("average " + sum / marks.length);
    }

    public static void main(String[] args) {
        show(new int[] {80, 90});
        show(new int[] {});
    }
}
`,
      out: 'average 85\nno marks\n',
    },
    self: {
      code: prog`
public class Main {
    static String plural(int n, String word) {
        return n + " " + word + "s";
    }

    public static void main(String[] args) {
        String got = plural(1, "pen");
        String want = plural(1, "pen");
        System.out.println(got.equals(want) ? "ok" : "FAIL: " + got + ", not " + want);
    }
}
`,
      line: 8,
      kind: 'wrong',
      shows: 'ok\n',
      why: 'The function is compared with itself, so it always agrees. Write the answer you want by hand, and the test can see the mistake.',
      fix: prog`
public class Main {
    static String plural(int n, String word) {
        return n + " " + word + "s";
    }

    public static void main(String[] args) {
        String got = plural(1, "pen");
        String want = "1 pen";
        System.out.println(got.equals(want) ? "ok" : "FAIL: " + got + ", not " + want);
    }
}
`,
      out: 'FAIL: 1 pens, not 1 pen\n',
    },
  },
  arrange: {
    around: {
      before: 'public class Main {\n    public static void main(String[] args) {\n        int[] limits = {500, 2000};',
      lines: [
        '        for (int limit : limits) {',
        '            for (int step = {{-1|0}}; step <= 1; step++) {',
        '                System.out.println({{limit + step|limit * step}});',
      ],
      after: '            }\n        }\n    }\n}',
      out: '499\n500\n501\n1999\n2000\n2001\n',
    },
    aaa: {
      before: 'import java.util.ArrayList;\n\npublic class Main {\n    static int sum(ArrayList<Integer> list) {\n        int sum = 0;\n        for (int x : list) sum += x;\n        return sum;\n    }\n\n    public static void main(String[] args) {',
      lines: [
        '        var cart = new ArrayList<Integer>();',
        '        cart.add(40);',
        '        cart.add({{20|60}});',
        '        int total = {{sum(cart)|cart.size()}};',
        '        System.out.println(total == 60 ? "ok" : "FAIL");',
      ],
      after: '    }\n}',
      out: 'ok\n',
      free: [[1, 2]],
    },
  },
  makes: {
    changed: {
      starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int changed = 0;
        while (in.hasNextInt()) {
            int was = in.nextInt();
            int now = in.nextInt();
            // your code here
        }
    }
}
`,
      idiom: '`!=` is right for `int`. For texts it would have to be `!was.equals(now)`.',
    },
    differ: {
      starter: prog`
import java.util.Scanner;

public class Main {
    static int slow(int n) {
        int digits = 1;
        while (n >= 10) {
            n /= 10;
            digits++;
        }
        return digits;
    }

    static int quick(int n) {
        if (n < 10) return 1;
        if (n < 100) return 2;
        if (n <= 1000) return 3;
        return 4;
    }

    public static void main(String[] args) {
        int top = new Scanner(System.in).nextInt();
        // your code here
    }
}
`,
      idiom: 'Java programmers would put the search in a method of its own that returns the number.',
    },
    ago: {
      starter: prog`
import java.util.Scanner;

public class Main {
    static String ago(int minutes) {
        return "just now";    // your code here
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        while (in.hasNextInt()) {
            System.out.println(ago(in.nextInt()));
        }
    }
}
`,
      idiom: 'In a real app, `Duration.ofMinutes(…)` carries the time, and only the last step makes text.',
    },
    carts: {
      starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int total = 0;
        while (in.hasNext()) {
            String word = in.next();
            // your code here
        }
    }
}
`,
      idiom: 'A `switch (word)` with `case "new" -> …` reads well here. It compares texts by their letters.',
    },
    report: {
      starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int passed = 0;
        int tests = 0;
        while (in.hasNext()) {
            String name = in.next();
            int got = in.nextInt();
            int want = in.nextInt();
            // your code here
        }
    }
}
`,
      idiom: '`System.out.printf("%d of %d passed%n", …)` keeps the sentence in one piece.',
    },
  },
  projects: {
    tool: {
      files: [
        { name: 'PricesTest.java', code: prog`
public class PricesTest {
    static void small() { check(40, Prices.cost(100)); }
    static void edge() { check(40, Prices.cost(500)); }
    static void large() { check(100, Prices.cost(3000)); }

    static void check(int want, int got) {
        if (want != got) throw new AssertionError("expected " + want + " but was " + got);
    }

    // What JUnit does for you: run each test, and go on after a failure.
    public static void main(String[] args) {
        var names = new String[] {"small", "edge", "large"};
        var tests = new Runnable[] {PricesTest::small, PricesTest::edge, PricesTest::large};
        int failed = 0;
        for (int i = 0; i < tests.length; i++) {
            try {
                tests[i].run();
                System.out.println("ok   " + names[i]);
            } catch (AssertionError e) {
                failed++;
                System.out.println("FAIL " + names[i] + ": " + e.getMessage());
            }
        }
        System.exit(failed);
    }
}
` },
        { name: 'Prices.java', code: prog`
public class Prices {
    static int cost(int weight) {
        if (weight < 500) return 40;
        if (weight <= 2000) return 70;
        return 100;
    }
}
` },
      ],
      run: [
        { cmd: 'javac PricesTest.java', out: '' },
        { cmd: 'java PricesTest', out: 'ok   small\nFAIL edge: expected 40 but was 70\nok   large\n', fails: true },
      ],
    },
  },
}
export default pack
