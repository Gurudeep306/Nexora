import { prog } from '../../prog'
import type { LangPack } from '../../pack'

const pack: LangPack = {
  lang: 'java',
  animations: {
    'pl-err-parse': prog`
int total = 0;                   // @start
for (String w : words) {
    try {
        total += parseInt(w);    // @try,add
    } catch (BadNumber e) {
        out.println("skip " + w); // @fail
    }
}
out.println(total);              // @done`,
    'pl-err-way': prog`
int price(String item) {         // @price
    if (!MENU.containsKey(item))
        throw new MenuError();   // @fail
    return MENU.get(item);
}
int bill(String item) {          // @bill
    int p = price(item);
    return p + 5;                // @add
}
try {                            // @start
    out.println(bill("{=item}")); // @show
} catch (MenuError e) {
    out.println("no bill");      // @catch
}`,
    'pl-err-refuse': prog`
void take(int n) {               // @start
    if (n > balance)
        throw new TooMuch();     // @refuse
    balance -= n;                // @take
}

out.println(balance + " left");  // @done`,
    'pl-err-hide': prog`
for (String w : words) {         // @start
    try {
        total += parseInt(w);    // @read
        count++;
    } catch (BadNumber e) {
        skipped++;               // @bad
    }
}
// hide it
out.println(total / words.length); // @hide
// say it
out.println(total / count
    + " " + skipped);            // @say`,
  },
  syntax: {
    catch: [
      ['try {', 'start of what may fail'],
      '\n    ',
      ['n = Integer.parseInt(word);', 'if this throws, leave the block'],
      '\n} ',
      ['catch', 'only runs after a failure'],
      ' (',
      ['NumberFormatException', 'the kind of error you expect'],
      ' ',
      ['e', 'the error that was thrown'],
      ') {\n    n = 0;\n}',
    ],
    way: [
      'static int bill(String item) {\n    int p = ',
      ['price(item)', 'if this throws, bill ends here'],
      ';\n    ',
      ['return p + 5;', 'reached only if all went well'],
      '\n}\n\ntry {\n    System.out.println(',
      ['bill("cake")', 'catches errors from any depth below'],
      ');\n} catch (IllegalArgumentException e) {\n    System.out.println("no bill");\n}',
    ],
    refuse: [
      ['if (n > balance)', 'check before anything changes'],
      '\n    ',
      ['throw', 'stop here and report an error'],
      ' new ',
      ['IllegalArgumentException', 'the kind: a value that makes no sense'],
      '(',
      ['"not enough"', 'the reason, for whoever reads it'],
      ');',
    ],
    quiet: [
      'static ',
      ['OptionalInt', 'a number, or nothing'],
      ' average(int[] marks) {\n    if (marks.length == 0) return ',
      ['OptionalInt.empty()', 'says: there is no answer'],
      ';\n    return ',
      ['OptionalInt.of', 'wraps a real answer'],
      '(sum(marks) / marks.length);\n}\n\nif (average(marks)',
      ['.isEmpty()', 'the caller has to look'],
      ') System.out.println("no marks");',
    ],
  },
  bridge: {
    catch: {
      code: prog`
try {
    n = Integer.parseInt(word);
} catch (NumberFormatException e) {
    n = 0;
}
System.out.println(n);`,
      rows: {
        try: { code: 'Integer.parseInt(word)', look: 'plain call', means: 'throws' },
        fail: { code: 'catch (NumberFormatException e) {', look: 'catch', means: 'takes the kind you name' },
        quiet: { code: 'the program stops', look: 'stops', note: 'A checked exception, such as IOException, is refused by the compiler if you forget it.' },
      },
    },
    way: {
      code: prog`
static int bill(String item) {
    int p = price(item);
    return p + 5;
}`,
      rows: {
        on: { code: 'write nothing', look: 'nothing', means: 'by itself', note: 'A checked exception needs `throws` in the function’s first line.' },
        see: { code: 'throws IOException', look: 'throws', note: 'Only for checked exceptions.' },
        nobody: { code: 'Exception in thread "main" …', look: 'stops with the calls' },
      },
    },
    refuse: {
      code: prog`
if (n > balance)
    throw new IllegalArgumentException("not enough");
balance -= n;`,
      rows: {
        refuse: { code: 'throw new …("…")', look: 'throw' },
        type: { code: 'IllegalArgumentException', look: 'IllegalArgument' },
        text: { code: 'e.getMessage()', look: 'message' },
      },
    },
    quiet: {
      code: prog`
static OptionalInt average(int[] marks) {
    if (marks.length == 0) return OptionalInt.empty();
    return OptionalInt.of(sum(marks) / marks.length);
}`,
      rows: {
        only: { code: 'catch (NumberFormatException e)', look: 'catch (Kind e)' },
        none: { code: 'OptionalInt.empty()', look: 'Optional', note: 'For objects it is `Optional<T>`; older code hands back `null`.' },
        bug: { code: 'let it throw', look: 'let it pass' },
      },
    },
  },
  labs: {
    catch: {
      code: prog`
public class Main {
    public static void main(String[] args) {
        for (String word : new String[] {"7", "x", "5"}) {
            try {
                int n = Integer.parseInt(word);
                System.out.println("read " + n);
            } catch (NumberFormatException e) {
                System.out.println(word + " is not a number");
            }
        }
    }
}
`,
      out: 'read 7\nx is not a number\nread 5\n',
    },
    way: {
      code: prog`
import java.util.Map;

public class Main {
    static final Map<String, Integer> MENU = Map.of("tea", 20, "milk", 30);

    static int price(String item) {
        if (!MENU.containsKey(item)) {
            throw new IllegalArgumentException("not on the menu");
        }
        return MENU.get(item);
    }

    static int bill(String item) {
        int p = price(item);
        System.out.println("bill ready");
        return p + 5;
    }

    public static void main(String[] args) {
        for (String item : new String[] {"tea", "cake"}) {
            try {
                System.out.println(bill(item));
            } catch (IllegalArgumentException e) {
                System.out.println("no bill");
            }
        }
    }
}
`,
      out: 'bill ready\n25\nno bill\n',
    },
    refuse: {
      code: prog`
public class Main {
    static int balance = 100;

    static void take(int n) {
        if (n > balance) {
            throw new IllegalArgumentException("can't take " + n + ", only " + balance + " left");
        }
        balance -= n;
    }

    public static void main(String[] args) {
        for (int n : new int[] {30, 90}) {
            try {
                take(n);
            } catch (IllegalArgumentException e) {
                System.out.println(e.getMessage());
            }
            System.out.println(balance + " left");
        }
    }
}
`,
      out: "70 left\ncan't take 90, only 70 left\n70 left\n",
    },
    quiet: {
      code: prog`
import java.util.OptionalInt;

public class Main {
    static OptionalInt average(int[] marks) {
        if (marks.length == 0) return OptionalInt.empty();
        int total = 0;
        for (int m : marks) total += m;
        return OptionalInt.of(total / marks.length);
    }

    public static void main(String[] args) {
        for (int[] marks : new int[][] {{80, 90}, {}}) {
            OptionalInt a = average(marks);
            if (a.isEmpty()) System.out.println("no marks");
            else System.out.println(a.getAsInt());
        }
    }
}
`,
      out: '85\nno marks\n',
    },
  },
  breaks: {
    catch: {
      code: prog`
public class Main {
    public static void main(String[] args) {
        int total = 0;
        int count = 0;
        for (String word : new String[] {"7", "x", "5"}) {
            total += Integer.parseInt(word);
            count++;
        }
        System.out.println(total + " from " + count + " numbers");
    }
}
`,
      kind: 'runtime',
      line: 6,
      shows: 'Exception in thread "main" java.lang.NumberFormatException: For input string: "x"\n\tat java.base/java.lang.Integer.parseInt(Integer.java)\n\tat Main.main(Main.java:6)',
      match: 'NumberFormatException: For input string: "x"',
      why: 'parseInt can’t make a number from x, and nobody catches the error. So the whole program ends, and 5 is never read.',
      fix: prog`
public class Main {
    public static void main(String[] args) {
        int total = 0;
        int count = 0;
        for (String word : new String[] {"7", "x", "5"}) {
            try {
                total += Integer.parseInt(word);
                count++;
            } catch (NumberFormatException e) {
                // not a number: leave it out
            }
        }
        System.out.println(total + " from " + count + " numbers");
    }
}
`,
      out: '12 from 2 numbers\n',
    },
    way: {
      code: prog`
import java.util.Map;

public class Main {
    static final Map<String, Integer> MENU = Map.of("tea", 20, "milk", 30);

    static int bill(String item) {
        if (!MENU.containsKey(item)) throw new IllegalArgumentException("no " + item);
        return MENU.get(item) + 5;
    }

    public static void main(String[] args) {
        try {
            System.out.println(bill("cake"));
        } catch (ArithmeticException e) {
            System.out.println("no bill");
        }
        System.out.println("bye");
    }
}
`,
      kind: 'runtime',
      line: 14,
      shows: 'Exception in thread "main" java.lang.IllegalArgumentException: no cake\n\tat Main.bill(Main.java:7)\n\tat Main.main(Main.java:13)',
      match: 'IllegalArgumentException: no cake',
      why: 'bill throws an IllegalArgumentException. This catch waits for another kind, so the error goes past it and out of the program.',
      fix: prog`
import java.util.Map;

public class Main {
    static final Map<String, Integer> MENU = Map.of("tea", 20, "milk", 30);

    static int bill(String item) {
        if (!MENU.containsKey(item)) throw new IllegalArgumentException("no " + item);
        return MENU.get(item) + 5;
    }

    public static void main(String[] args) {
        try {
            System.out.println(bill("cake"));
        } catch (IllegalArgumentException e) {
            System.out.println("no bill");
        }
        System.out.println("bye");
    }
}
`,
      out: 'no bill\nbye\n',
    },
    refuse: {
      code: prog`
public class Main {
    static int balance = 100;

    static void take(int n) {
        balance -= n;
        if (balance < 0) throw new IllegalArgumentException("refused");
    }

    public static void main(String[] args) {
        try {
            take(120);
        } catch (IllegalArgumentException e) {
            System.out.println(e.getMessage());
        }
        System.out.println(balance + " left");
    }
}
`,
      kind: 'wrong',
      line: [5, 6],
      shows: 'refused\n-20 left\n',
      why: 'It refuses, but the money is already gone. Throwing an error does not undo the lines before it.',
      fix: prog`
public class Main {
    static int balance = 100;

    static void take(int n) {
        if (n > balance) throw new IllegalArgumentException("refused");
        balance -= n;
    }

    public static void main(String[] args) {
        try {
            take(120);
        } catch (IllegalArgumentException e) {
            System.out.println(e.getMessage());
        }
        System.out.println(balance + " left");
    }
}
`,
      out: 'refused\n100 left\n',
    },
    quiet: {
      code: prog`
public class Main {
    public static void main(String[] args) {
        int[] marks = {80, 90};
        int total = 0;
        for (int i = 1; i <= 2; i++) {
            try {
                total += marks[i];
            } catch (Exception e) {
            }
        }
        System.out.println(total / marks.length);
    }
}
`,
      kind: 'wrong',
      line: [5, 8, 9],
      shows: '45\n',
      why: 'The loop starts at 1 and runs past the end. That bug throws an exception, and the empty `catch (Exception e)` throws it away.',
      fix: prog`
public class Main {
    public static void main(String[] args) {
        int[] marks = {80, 90};
        int total = 0;
        for (int i = 0; i < 2; i++) {
            total += marks[i];
        }
        System.out.println(total / marks.length);
    }
}
`,
      out: '85\n',
    },
  },
  arrange: {
    try: {
      before: prog`
public class Main {
    public static void main(String[] args) {
        for (String word : new String[] {"7", "x"}) {`,
      lines: [
        '            int n;',
        '            try {',
        '                n = {{Integer.parseInt(word)|word|word.length()}};',
        '            } catch ({{NumberFormatException|ArithmeticException}} e) {',
        '                n = -1;',
        '            }',
        '            System.out.println(n);',
      ],
      after: prog`
        }
    }
}
`,
      out: '7\n-1\n',
    },
    take: {
      before: prog`
public class Main {
    static int balance = 100;

    static int take(int n) {`,
      lines: [
        '        if ({{n > balance|n >= balance|balance > n}}) {',
        '            {{throw|return}} new IllegalArgumentException("refused");',
        '        }',
        '        balance -= n;',
        '        return balance;',
      ],
      after: prog`
    }

    public static void main(String[] args) {
        for (int n : new int[] {100, 1}) {
            try {
                System.out.println(take(n) + " left");
            } catch (IllegalArgumentException e) {
                System.out.println(e.getMessage());
            }
        }
    }
}
`,
      out: '0 left\nrefused\n',
    },
  },
  makes: {
    sum: {
      idiom: 'Keep the `try` short: only the call that may fail.',
      starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int count = in.nextInt();
        int total = 0;
        int bad = 0;
        for (int i = 0; i < count; i++) {
            String word = in.next();
            // a number goes into total, anything else is counted in bad
            bad++;
        }
        System.out.println(total + " " + bad);
    }
}
`,
    },
    order: {
      idiom: 'Only main has a `try`. price and total stay free of it.',
      starter: prog`
import java.util.Map;
import java.util.Scanner;

public class Main {
    static final Map<String, Integer> MENU = Map.of("tea", 20, "milk", 30);

    static int price(String item) {
        if (!MENU.containsKey(item)) throw new IllegalArgumentException("not on the menu");
        return MENU.get(item);
    }

    static int total(String[] items) {
        int result = 0;
        for (String item : items) result += price(item);
        return result;
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        String[] items = new String[in.nextInt()];
        for (int i = 0; i < items.length; i++) items[i] = in.next();
        // what if an item is not on the menu?
        System.out.println(total(items));
    }
}
`,
    },
    withdraw: {
      idiom: '`if (n <= 0 || n > balance)` says both reasons in one line.',
      starter: prog`
import java.util.Scanner;

public class Main {
    static int balance = 100;

    static int take(int n) {
        // refuse first: throw new IllegalArgumentException("refused")
        balance -= n;
        return balance;
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int count = in.nextInt();
        for (int i = 0; i < count; i++) {
            try {
                System.out.println(take(in.nextInt()));
            } catch (IllegalArgumentException e) {
                System.out.println(e.getMessage());
            }
        }
    }
}
`,
    },
    average: {
      idiom: 'A function for this would hand back an `OptionalInt`.',
      starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int words = in.nextInt();
        int total = 0;
        int count = 0;
        int skipped = 0;
        for (int i = 0; i < words; i++) {
            String word = in.next();
            // which words count, and which are skipped?
            total += word.length();
        }
        System.out.println(total + " " + skipped);
    }
}
`,
    },
  },
  questions: {
    'err-says': { options: ['It throws an exception', 'It hands back an error beside the number', 'It hands back a box: either the number or an error', 'It hands back something that looks like an answer, without a word'], explain: '`Integer.parseInt` has no number to hand back, so it throws. Without somebody to catch it, the program stops.' },
  },
}
export default pack
