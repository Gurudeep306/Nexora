import { prog } from '../../prog'
import type { LangPack } from '../../pack'

const pack: LangPack = {
  lang: 'java',
  animations: {
    'pl-dbg-crash': {
      words: { none: 'null', msg: 'NullPointerException' },
      code: prog`
static void report(String name) {
    Student s = find(name);      // @find,back
    System.out.println(s.mark()); // @stop
}
// in main
report(name);                    // @call,cause`,
    },
    'pl-dbg-shrink': prog`
static int largest(int[] xs) {
    int best = xs[0];
    int last = xs.length - 1;    // @done
    for (int i = 1; i < last; i++)
        if (xs[i] > best)
            best = xs[i];
    return best;
}
// in main
System.out.println(largest(xs)); // @start
System.out.println(largest(part)); // @cut`,
    'pl-dbg-freeze': prog`
int total = 0;                   // @start
for (int m : marks) {            // @hand
    total = m;                   // @pause,done
}
System.out.println(total);`,
    'pl-dbg-halves': prog`
int lo = 0, hi = 8;              // @start
while (hi - lo > 1) {
    int mid = (lo + hi) / 2;
    if (rightAfter(mid))         // @look
        lo = mid;                // @right
    else
        hi = mid;                // @wrong
}
System.out.println(lo + 1); // @done`,
    'pl-dbg-table': prog`
// first version                 // @start
return y % 4 == 0;               // @first

// second version
return y % 4 == 0 && y % 100 != 0; // @second

// third version
return (y % 4 == 0
    && y % 100 != 0)
    || y % 400 == 0;             // @third,done`,
  },
  syntax: {
    message: [
      'Exception in thread "main" ',
      ['java.lang.NullPointerException', 'the kind of error'],
      ': ',
      ['Cannot invoke "Main$Student.mark()"', 'what could not be done'],
      ' ',
      ['because "s" is null', 'why: there is nothing there'],
      '\n\tat Main.report(',
      ['Main.java:10', 'file and line where it stopped'],
      ')\n\tat ',
      ['Main.main', 'the call before it'],
      '(Main.java:14)',
    ],
    repeat: [
      'int got = ',
      ['largest(new int[]{4, 9})', 'the smallest list that fails'],
      ';\nif (got ',
      ['!= 9', 'the answer you worked out yourself'],
      ')\n    ',
      ['throw new AssertionError', 'stops the program with an error'],
      '(',
      ['"got " + got', 'shown when it fails'],
      ');',
    ],
    look: [
      ['System.err', 'the error output, beside the answer'],
      '.println(',
      ['"i=" + i', 'the name, then its value'],
      ' + ',
      ['" total=" + total', 'a second one in the same line'],
      ');',
    ],
    halve: [
      'int ',
      ['mid', 'the step to look at next'],
      ' = (',
      ['lo', 'up to here everything was right'],
      ' + ',
      ['hi', 'from here on it was wrong'],
      ') ',
      ['/ 2', 'whole numbers: the half is dropped'],
      ';',
    ],
    tests: [
      ['record Test(int year, boolean want) {}', 'the input and the expected answer'],
      '\n\nfor (Test t : ',
      ['tests', 'one record for each test'],
      ') {\n    boolean got = leap(t.year());\n    if (',
      ['got != t.want()', 'only failures speak'],
      ')\n        System.out.println(',
      ['t + " got " + got', 'all you need to repeat it'],
      ');\n}',
    ],
  },
  bridge: {
    message: {
      code: prog`
Student s = find("Zoya");
System.out.println(s.mark());`,
      rows: {
        says: { code: 'NullPointerException', look: 'NullPointerException' },
        line: { code: 'below it, (Main.java:10)', look: 'first lines' },
        before: { code: 'no', look: 'no', note: '`Optional` makes “nothing” visible in the type.' },
      },
    },
    repeat: {
      code: prog`
int got = largest(new int[]{4, 9});
if (got != 9) throw new AssertionError("got " + got);`,
      rows: {
        claim: { code: 'if (…) throw …', look: 'if and stop' },
        fails: { code: 'AssertionError', look: 'stops with an error' },
        always: { code: 'yes', look: 'yes', note: 'The word `assert` exists, but is skipped unless you start with `-ea`.' },
      },
    },
    look: {
      code: prog`
for (int i = 0; i < marks.length; i++) {
    total = marks[i];
    System.err.println(i + " " + total);
}`,
      rows: {
        print: { code: 'System.err.println(x)', look: 'stderr' },
        pause: { code: 'a red dot in the editor', look: 'set in the tool' },
        tool: { code: 'the IDE, or jdb', look: 'IDE, jdb' },
      },
    },
    halve: {
      code: prog`
while (hi - lo > 1) {
    mid = (lo + hi) / 2;
}`,
      rows: {
        mid: { code: '(lo + hi) / 2', look: '/' },
        loop: { code: 'while (hi - lo > 1)', look: 'while (c)' },
        early: { code: 'System.exit(0)', look: 'exit()' },
      },
    },
    tests: {
      code: prog`
record Test(int year, boolean want) {}
Test[] tests = { new Test(2024, true), new Test(1900, false) };
for (Test t : tests)
    if (leap(t.year()) != t.want())
        System.out.println(t);`,
      rows: {
        table: { code: 'Test[] tests', look: 'list of records' },
        tool: { code: 'JUnit', look: 'JUnit' },
        run: { code: 'mvn test', look: 'mvn test', note: 'With Gradle: `gradle test`.' },
      },
    },
  },
  labs: {
    message: {
      code: prog`
public class Main {
    record Student(String name, int mark) {}

    static Student[] students = { new Student("Asha", 82), new Student("Ravi", 74) };

    static Student find(String name) {
        for (Student s : students) if (s.name().equals(name)) return s;
        return null;
    }

    public static void main(String[] args) {
        for (String name : new String[]{"Ravi", "Zoya"}) {
            Student s = find(name);
            if (s == null) System.out.println("no " + name);
            else System.out.println(s.mark());
        }
    }
}
`,
      out: '74\nno Zoya\n',
    },
    repeat: {
      code: prog`
public class Main {
    static int largest(int[] xs) {
        int best = xs[0];
        for (int i = 1; i < xs.length - 1; i++) {
            if (xs[i] > best) best = xs[i];
        }
        return best;
    }

    public static void main(String[] args) {
        System.out.println(largest(new int[]{9, 4}));
        System.out.println(largest(new int[]{4, 9}));
    }
}
`,
      out: '9\n4\n',
    },
    look: {
      code: prog`
public class Main {
    public static void main(String[] args) {
        int[] marks = {70, 80, 60};
        int total = 0;
        for (int m : marks) {
            total = m;
            System.out.println("mark " + m + " total " + total);
        }
    }
}
`,
      out: 'mark 70 total 70\nmark 80 total 80\nmark 60 total 60\n',
    },
    halve: {
      code: prog`
public class Main {
    static int discount(int price) { return price + price / 10; }
    static int delivery(int price) { return price + 40; }
    static int tax(int price) { return price + price / 10; }

    public static void main(String[] args) {
        int price = discount(200);
        System.out.println(price);
        price = delivery(price);
        System.out.println(price);
        price = tax(price);
        System.out.println(price);
    }
}
`,
      out: '220\n260\n286\n',
    },
    tests: {
      code: prog`
public class Main {
    record Test(int year, boolean want) {}

    static boolean leap(int y) {
        return y % 4 == 0 && y % 100 != 0;
    }

    public static void main(String[] args) {
        Test[] tests = { new Test(2023, false), new Test(1900, false), new Test(2000, true) };
        for (Test t : tests) {
            boolean ok = leap(t.year()) == t.want();
            System.out.println(t.year() + (ok ? " ok" : " wrong"));
        }
    }
}
`,
      out: '2023 ok\n1900 ok\n2000 wrong\n',
    },
  },
  breaks: {
    message: {
      code: prog`
public class Main {
    record Student(String name, int mark) {}

    static Student[] students = { new Student("Asha", 82), new Student("Ravi", 74) };

    static Student find(String name) {
        for (Student s : students) if (s.name().equals(name)) return s;
        return null;
    }

    public static void main(String[] args) {
        for (String name : new String[]{"Asha", "Zoya", "Ravi"}) {
            Student s = find(name);
            System.out.println(s.mark());
        }
    }
}
`,
      kind: 'runtime',
      line: 14,
      shows: '82\nException in thread "main" java.lang.NullPointerException',
      match: 'java.lang.NullPointerException',
      why: 'The first report worked. For Zoya, find handed back `null`, and null has no mark. Ravi was never reached.',
      fix: prog`
public class Main {
    record Student(String name, int mark) {}

    static Student[] students = { new Student("Asha", 82), new Student("Ravi", 74) };

    static Student find(String name) {
        for (Student s : students) if (s.name().equals(name)) return s;
        return null;
    }

    public static void main(String[] args) {
        for (String name : new String[]{"Asha", "Zoya", "Ravi"}) {
            Student s = find(name);
            if (s == null) System.out.println("no " + name);
            else System.out.println(s.mark());
        }
    }
}
`,
      out: '82\nno Zoya\n74\n',
    },
    repeat: {
      code: prog`
public class Main {
    static int evens(int[] xs) {
        int count = 0;
        for (int i = 1; i < xs.length; i++) {
            if (xs[i] % 2 == 0) count++;
        }
        return count;
    }

    public static void main(String[] args) {
        System.out.println(evens(new int[]{4, 7, 8, 10}));
    }
}
`,
      kind: 'wrong',
      line: 4,
      shows: '2\n',
      why: 'There are three. Make the list smaller: {4} gives 0. The loop starts at 1 and never sees number 0.',
      fix: prog`
public class Main {
    static int evens(int[] xs) {
        int count = 0;
        for (int i = 0; i < xs.length; i++) {
            if (xs[i] % 2 == 0) count++;
        }
        return count;
    }

    public static void main(String[] args) {
        System.out.println(evens(new int[]{4, 7, 8, 10}));
    }
}
`,
      out: '3\n',
    },
    look: {
      code: prog`
public class Main {
    public static void main(String[] args) {
        int[] marks = {70, 30, 90};
        int passed = 0;
        int i = 0;
        while (i < marks.length) {
            System.out.println("looking at " + marks[i]);
            if (marks[i] >= 40) {
                passed++;
                i++;
            }
        }
        System.out.println(passed + " passed");
    }
}
`,
      kind: 'forever',
      line: [10, 8],
      shows: 'looking at 70\nlooking at 30\nlooking at 30\nlooking at 30\nlooking at 30\n',
      why: 'The printed line gives it away: i stops moving at 30. The step to the next mark sits inside the if.',
      fix: prog`
public class Main {
    public static void main(String[] args) {
        int[] marks = {70, 30, 90};
        int passed = 0;
        int i = 0;
        while (i < marks.length) {
            System.out.println("looking at " + marks[i]);
            if (marks[i] >= 40) {
                passed++;
            }
            i++;
        }
        System.out.println(passed + " passed");
    }
}
`,
      out: 'looking at 70\nlooking at 30\nlooking at 90\n2 passed\n',
    },
    halve: {
      code: prog`
public class Main {
    public static void main(String[] args) {
        int total = 3725;
        int hours = total / 3600;
        int minutes = total / 60;
        int seconds = total % 60;
        System.out.println(hours + " h " + minutes + " min " + seconds + " s");
    }
}
`,
      kind: 'wrong',
      line: 5,
      shows: '1 h 62 min 5 s\n',
      why: 'Hours and seconds are right, so the middle step is broken. 62 minutes still contain the full hour.',
      fix: prog`
public class Main {
    public static void main(String[] args) {
        int total = 3725;
        int hours = total / 3600;
        int minutes = total % 3600 / 60;
        int seconds = total % 60;
        System.out.println(hours + " h " + minutes + " min " + seconds + " s");
    }
}
`,
      out: '1 h 2 min 5 s\n',
    },
    tests: {
      code: prog`
public class Main {
    record Test(int w, int h, int want) {}

    static int area(int w, int h) {
        return w * h;
    }

    public static void main(String[] args) {
        Test[] tests = { new Test(2, 3, 6), new Test(3, 4, 12), new Test(5, 1, 6) };
        for (Test t : tests) {
            int got = area(t.w(), t.h());
            String say = got == t.want() ? "ok" : "got " + got + " want " + t.want();
            System.out.println(t.w() + " " + t.h() + " " + say);
        }
    }
}
`,
      kind: 'wrong',
      line: 9,
      shows: '2 3 ok\n3 4 ok\n5 1 got 5 want 6\n',
      why: '5 times 1 is 5, so area is right. The expected answer was wrong. Check the test too before you change the code.',
      fix: prog`
public class Main {
    record Test(int w, int h, int want) {}

    static int area(int w, int h) {
        return w * h;
    }

    public static void main(String[] args) {
        Test[] tests = { new Test(2, 3, 6), new Test(3, 4, 12), new Test(5, 1, 5) };
        for (Test t : tests) {
            int got = area(t.w(), t.h());
            String say = got == t.want() ? "ok" : "got " + got + " want " + t.want();
            System.out.println(t.w() + " " + t.h() + " " + say);
        }
    }
}
`,
      out: '2 3 ok\n3 4 ok\n5 1 ok\n',
    },
  },
  arrange: {
    case: {
      before: prog`
public class Main {
    static int largest(int[] xs) {
        int best = xs[0];
        for (int i = 1; i < xs.length - 1; i++) {
            if (xs[i] > best) best = xs[i];
        }
        return best;
    }

    public static void main(String[] args) {`,
      lines: [
        '        int got = largest(new int[]{4, 9});',
        '        int want = {{9|4}};',
        '        if (got {{==|!=}} want) {',
        '            System.out.println("right");',
        '        } else {',
        '            System.out.println("got " + {{got|want}} + " want " + want);',
      ],
      after: prog`
        }
    }
}
`,
      free: [[0, 1]],
      out: 'got 4 want 9\n',
    },
    table: {
      before: prog`
public class Main {
    record Test(int year, boolean want) {}

    static boolean leap(int y) {
        return y % 4 == 0;
    }

    public static void main(String[] args) {
        Test[] tests = { new Test(2024, true), new Test(2023, false), new Test(1900, false) };`,
      lines: [
        '        int failed = 0;',
        '        for (Test t : tests) {',
        '            if (leap(t.year()) {{!=|==}} t.want()) {',
        '                failed += {{1|failed}};',
        '            }',
      ],
      after: prog`
        }
        System.out.println(failed + " failed");
    }
}
`,
      out: '1 failed\n',
    },
  },
  makes: {
    message: {
      idiom: 'Newer code hands back an `Optional<Student>`, so nobody can forget the check.',
      starter: prog`
import java.util.Scanner;

public class Main {
    record Student(String name, int mark) {}

    static Student[] students = { new Student("Asha", 82), new Student("Ravi", 74), new Student("Meena", 91) };

    static Student find(String name) {
        for (Student s : students) if (s.name().equals(name)) return s;
        return null;
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int n = in.nextInt();
        for (int i = 0; i < n; i++) {
            Student s = find(in.next());
            System.out.println(s.mark());
        }
    }
}
`,
    },
    repeat: {
      idiom: '`Arrays.stream(xs).min()` is ready. In your own loop, start from `xs[0]`.',
      starter: prog`
import java.util.Scanner;

public class Main {
    static int smallest(int[] xs) {
        int best = 0;
        for (int x : xs) {
            if (x < best) best = x;
        }
        return best;
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int[] xs = new int[in.nextInt()];
        for (int i = 0; i < xs.length; i++) xs[i] = in.nextInt();
        System.out.println(smallest(xs));
    }
}
`,
    },
    look: {
      idiom: '`best = Math.max(best, run)` replaces the inner if.',
      starter: prog`
import java.util.Scanner;

public class Main {
    static int streak(int[] marks) {
        int run = 0;
        int best = 0;
        for (int m : marks) {
            if (m >= 40) {
                run++;
                if (run > best) best = run;
            }
        }
        return best;
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int[] marks = new int[in.nextInt()];
        for (int i = 0; i < marks.length; i++) marks[i] = in.nextInt();
        System.out.println(streak(marks));
    }
}
`,
    },
    halve: {
      idiom: 'Money in whole paise as `long`, or `BigDecimal`. Never `double`.',
      starter: prog`
import java.util.Scanner;

public class Main {
    static int subtotal(int count, int price) {
        return count * price;
    }

    static int discount(int amount) {
        if (amount >= 100) return amount / 10;
        return amount;
    }

    static int delivery(int amount) {
        if (amount >= 200) return amount;
        return amount + 20;
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        System.out.println(delivery(discount(subtotal(in.nextInt(), in.nextInt()))));
    }
}
`,
    },
    tests: {
      idiom: 'In JUnit, `@ParameterizedTest` runs one test for each edge.',
      starter: prog`
import java.util.Scanner;

public class Main {
    static int price(int age) {
        if (age < 5) return 0;
        if (age < 17) return 50;
        if (age >= 17) return 100;
        return 70;
    }

    public static void main(String[] args) {
        System.out.println(price(new Scanner(System.in).nextInt()));
    }
}
`,
    },
  },
}
export default pack
