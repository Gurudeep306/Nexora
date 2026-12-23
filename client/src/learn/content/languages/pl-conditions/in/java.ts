import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/** Booleans and conditions, in Java. */
const pack: LangPack = {
  lang: 'java',
  animations: {
    'pl-cond-question': prog`
int marks = in.nextInt();       // @start
boolean passed = marks >= 40;   // @ask,answer,store
`,
    'pl-cond-range': prog`
boolean ok = 3 <= x             // @start,low,out
          && x <= 7;            // @high,both,!out
`,
    'pl-cond-leap': prog`
boolean leap = (y % 4 == 0      // @start,d4,skip100
         && y % 100 != 0)       // @d100,and,skip400,!skip100
         || y % 400 == 0;       // @d400,done,!skip400
`,
    'pl-cond-short': prog`
boolean big = x != 0            // @start,left,skip,off,done
           && 10 / x >= 2;      // @right,!skip,!off
`,
    'pl-cond-demorgan': prog`
boolean left1 = !(a && b);      // @start1,row1
boolean right1 = !a || !b;      // @row1,same1
boolean left2 = !(a || b);      // @start2,row2
boolean right2 = !a && !b;      // @row2,same2
`,
    'pl-cond-truthy': prog`
boolean truth = value;          // @start,test,done
`,
  },
  syntax: {
    store: [['boolean', 'the type: true or false'], ' ', ['passed', 'the name of the box'], ' ', ['=', 'stores what is on its right'], ' ', ['marks >= 40', 'a question; its answer is true or false'], ';'],
    six: [['<', 'below'], '   ', ['<=', 'below or equal'], '   ', ['>', 'above'], '   ', ['>=', 'above or equal'], '   ', ['==', 'equal'], '   ', ['!=', 'not equal']],
    range: [['3 <= x', 'first question: is x at least 3?'], ' ', ['&&', 'and: both answers must be true'], ' ', ['x <= 7', 'second question: is x at most 7?']],
    logic: ['(', ['sat || sun', 'or: true when at least one is'], ') ', ['&&', 'and: true when both sides are'], ' ', ['!exam', 'not: turns true into false, false into true']],
    guard: [['x != 0', 'the guard, always checked first'], ' ', ['&&', 'stops here when the guard is false'], ' ', ['10 / x >= 2', 'runs only when dividing is safe']],
    empty: ['boolean typed = ', ['!', 'not: turns the answer round'], ['name', 'the text to test'], ['.isEmpty()', 'true when there is nothing in it'], ';'],
  },
  bridge: {
    store: {
      code: prog`
boolean passed = marks >= 40;
System.out.println(passed);`,
      rows: {
        name: { code: 'boolean passed = …', look: 'boolean x =', note: 'The type is written in full.' },
        prints: { code: 'true', look: 'true' },
      },
    },
    range: {
      code: 'boolean ok = 3 <= x && x <= 7;',
      rows: {
        both: { code: '3 <= x && x <= 7', look: '&&' },
        chain: { none: true, instead: 'Does not compile. Write both questions, joined with &&.' },
        equal: { code: 'x == 9', look: '==' },
      },
    },
    logic: {
      code: 'boolean free = (sat || sun) && !exam;',
      rows: {
        and: { code: 'sat && sun', look: '&&' },
        or: { code: 'sat || sun', look: '||' },
        not: { code: '!exam', look: '!' },
      },
    },
    guard: {
      code: 'boolean big = x != 0 && 10 / x >= 2;',
      rows: {
        stop: { code: 'a && b', look: '&&' },
        fallback: { none: true, instead: 'Text can\'t stand beside ||. Use name.isEmpty() ? "guest" : name.' },
      },
    },
    empty: {
      code: 'boolean typed = !name.isEmpty();',
      rows: {
        number: { none: true, instead: 'Does not compile: only a real true or false can be a condition. Write count != 0.' },
        text: { code: '!name.isEmpty()', look: '!isEmpty()' },
        list: { none: true, instead: "A list can't be a condition. Ask !cart.isEmpty()." },
      },
    },
  },
  labs: {
    store: {
      code: prog`
public class Main {
    public static void main(String[] args) {
        int marks = 72;
        boolean passed = marks >= 40;
        boolean topper = marks > 90;
        System.out.println(passed);
        System.out.println(topper);
    }
}
`,
      out: 'true\nfalse\n',
      ask: { why: '72 is at least 40 but not above 90. Java prints the words, never 1 and 0.' },
    },
    edges: {
      code: prog`
public class Main {
    public static void main(String[] args) {
        int x = 10;
        System.out.println(x < 10);
        System.out.println(x <= 10);
        System.out.println(x != 10);
    }
}
`,
      out: 'false\ntrue\nfalse\n',
    },
    not: {
      code: prog`
public class Main {
    public static void main(String[] args) {
        boolean rain = false;
        boolean cold = false;
        System.out.println(!rain && cold);
        System.out.println(!(rain && cold));
    }
}
`,
      out: 'false\ntrue\n',
    },
    guard: {
      code: prog`
public class Main {
    public static void main(String[] args) {
        int x = 0;
        System.out.println(x != 0 && 10 / x >= 2);
        System.out.println("still running");
    }
}
`,
      out: 'false\nstill running\n',
    },
    truthy: {
      code: prog`
public class Main {
    public static void main(String[] args) {
        int count = -1;
        String name = "";
        System.out.println(count != 0);
        System.out.println(!name.isEmpty());
    }
}
`,
      out: 'true\nfalse\n',
      ask: { why: 'Each line asks a real question, so Java accepts it: -1 is not 0, and the name is empty.' },
    },
  },
  breaks: {
    spelling: {
      kind: 'compile',
      line: 3,
      code: prog`
public class Main {
    public static void main(String[] args) {
        bool passed = true;
        System.out.println(passed);
    }
}
`,
      shows: prog`
Main.java:3: error: cannot find symbol
        bool passed = true;
        ^
  symbol:   class bool
  location: class Main
1 error`,
      match: 'error: cannot find symbol',
      why: 'Java writes the type in full: boolean.',
      fix: prog`
public class Main {
    public static void main(String[] args) {
        boolean passed = true;
        System.out.println(passed);
    }
}
`,
      out: 'true\n',
    },
    assign: {
      kind: 'compile',
      line: 4,
      code: prog`
public class Main {
    public static void main(String[] args) {
        int x = 3;
        boolean same = (x = 5);
        System.out.println(same);
        System.out.println("x is " + x);
    }
}
`,
      shows: prog`
Main.java:4: error: incompatible types: int cannot be converted to boolean
        boolean same = (x = 5);
                          ^
1 error`,
      match: 'error: incompatible types: int cannot be converted to boolean',
      why: 'One = stores 5, and 5 is an int, not a boolean. Two == ask.',
      fix: prog`
public class Main {
    public static void main(String[] args) {
        int x = 3;
        boolean same = (x == 5);
        System.out.println(same);
        System.out.println("x is " + x);
    }
}
`,
      out: 'false\nx is 3\n',
    },
    either: {
      kind: 'compile',
      line: 4,
      code: prog`
public class Main {
    public static void main(String[] args) {
        int day = 2;
        boolean weekend = day == 6 || 7;
        System.out.println(weekend);
    }
}
`,
      shows: prog`
Main.java:4: error: bad operand types for binary operator '||'
        boolean weekend = day == 6 || 7;
                                   ^
  first type:  boolean
  second type: int
1 error`,
      match: "error: bad operand types for binary operator '||'",
      why: 'The right side is just 7, not a question. Ask the full question twice.',
      fix: prog`
public class Main {
    public static void main(String[] args) {
        int day = 2;
        boolean weekend = day == 6 || day == 7;
        System.out.println(weekend);
    }
}
`,
      out: 'false\n',
    },
    order: {
      kind: 'runtime',
      line: 6,
      code: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        int x = new Scanner(System.in).nextInt();
        System.out.println(10 / x >= 2 && x != 0);
    }
}
`,
      shows: prog`
Exception in thread "main" java.lang.ArithmeticException: / by zero
	at Main.main(Main.java:6)`,
      match: 'java.lang.ArithmeticException: / by zero',
      why: 'The left side runs first. A guard on the right is too late.',
      fix: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        int x = new Scanner(System.in).nextInt();
        System.out.println(x != 0 && 10 / x >= 2);
    }
}
`,
      out: 'false\n',
    },
    truthy: {
      kind: 'compile',
      line: 4,
      code: prog`
public class Main {
    public static void main(String[] args) {
        int count = 3;
        boolean any = count;
        System.out.println(any);
    }
}
`,
      shows: prog`
Main.java:4: error: incompatible types: int cannot be converted to boolean
        boolean any = count;
                      ^
1 error`,
      match: 'error: incompatible types: int cannot be converted to boolean',
      why: 'A number is never true or false in Java. Say what you mean: count != 0.',
      fix: prog`
public class Main {
    public static void main(String[] args) {
        int count = 3;
        boolean any = count != 0;
        System.out.println(any);
    }
}
`,
      out: 'true\n',
    },
  },
  arrange: {
    range: {
      before: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int youngest = in.nextInt();
        int oldest = in.nextInt();`,
      lines: [
        '        boolean above = youngest {{>=|>}} 13;',
        '        boolean below = oldest {{<=|<}} 19;',
        '        boolean teens = above && below;',
        '        System.out.println(teens ? "yes" : "no");',
      ],
      after: prog`
    }
}
`,
      out: 'yes\n',
      free: [[0, 1]],
    },
    bonus: {
      before: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        int marks = new Scanner(System.in).nextInt();`,
      lines: [
        '        marks = marks + 5;',
        '        boolean passed = marks {{>=|>}} 40;',
        '        System.out.println(passed ? "yes" : "no");',
      ],
      after: prog`
    }
}
`,
      out: 'yes\n',
    },
  },
  makes: {
    pass: {
      starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        int marks = new Scanner(System.in).nextInt();
        boolean passed = false;   // change this
        System.out.println(passed ? "yes" : "no");
    }
}
`,
      idiom: 'Yes-or-no methods start with `is` or `has`: `isEmpty()`, `hasNext()`.',
    },
    leap: {
      starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        int year = new Scanner(System.in).nextInt();
        boolean leap = year % 4 == 0;   // not the whole rule yet
        System.out.println(leap ? "yes" : "no");
    }
}
`,
      idiom: 'It comes with Java: `Year.isLeap(2024)`, from `java.time`.',
    },
    average: {
      starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int total = in.nextInt();
        int count = in.nextInt();
        boolean good = total / count >= 40;   // unsafe when count is 0
        System.out.println(good ? "yes" : "no");
    }
}
`,
      idiom: 'Check first, then use: this order is everywhere in Java, as in `name != null && name.length() > 3`.',
    },
    digits: {
      starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        int n = new Scanner(System.in).nextInt();
        boolean two = n >= 10;
        System.out.println(two ? "yes" : "no");
    }
}
`,
      idiom: 'Many write it along the number line: `10 <= n && n <= 99`.',
    },
    left: {
      starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        int left = new Scanner(System.in).nextInt();
        boolean some = left != 0;
        System.out.println(some ? "yes" : "no");
    }
}
`,
      idiom: 'For a list the usual question is `!tickets.isEmpty()`.',
    },
  },
}
export default pack
