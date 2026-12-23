import { prog } from '../../prog'
import type { LangPack } from '../../pack'

const pack: LangPack = {
  lang: 'java',
  animations: {
    'pl-fn-call': prog`
static int square(int x) {
    return x * x;                // @run
}
int y = square(a) + square(b);   // @start,call,ret,add
System.out.println(y);           // @done`,
    'pl-fn-args': prog`
record Parts(int q, int r) {}

static Parts divide(             // @bind
        int total, int size) {
    return new Parts(            // @pack
        total / size,            // @work1
        total % size);           // @work2
}
Parts p = divide({=a}, {=b});    // @start,call,unpack
System.out.println(              // @done
    p.q() + " " + p.r());`,
    'pl-fn-stack': prog`
static int max2(int a, int b) {
    return a > b ? a : b;        // @m2,ret2
}
static int max3(
        int a, int b, int c) {
    int first = max2(a, b);      // @m3,got1
    return max2(first, c);       // @got2
}
System.out.println(max3(a, b, c)); // @start,done`,
    'pl-fn-overload': prog`
static int area(int side) {      // @one
    return side * side;
}
static int area(int w, int h) {  // @two
    return w * h;
}
static double area(double r) {   // @three
    return 3.14 * r * r;
}
// in main
System.out.println(area({=args})); // @start,count,types,pick,error`,
    'pl-fn-default': prog`
static int total(int price,      // @bind
                 int percent) {
    return price                 // @work
        + price * percent / 100;
}
static int total(int price) {
    return total(price, 18);     // @fill
}
System.out.println(total({=a})); // @call1,done1
System.out.println(
    total({=a}, {=b}));          // @call2,done2`,
  },
  syntax: {
    define: [
      ['static', 'callable without making an object first'],
      ' ',
      ['int', 'the type it hands back'],
      ' ',
      ['square', 'the name you will call'],
      '(',
      ['int x', 'the parameter: its type, then its name'],
      ') ',
      ['{', 'the body starts'],
      '\n    ',
      ['return', 'ends the call and hands a value back'],
      ' ',
      ['x * x', 'the value handed back'],
      ';\n',
      ['}', 'the body ends'],
    ],
    params: [
      ['Parts p', 'one record holding both results'],
      ' = ',
      ['divide', 'the method to call'],
      '(',
      ['17', 'first argument: goes to total'],
      ', ',
      ['5', 'second argument: goes to size'],
      ');',
    ],
    stack: [
      'int ',
      ['got', 'filled only after b returns'],
      ' = ',
      ['b', 'the method to run now'],
      ['()', 'the call: this method waits here'],
      ';',
    ],
    overloading: [
      'static int ',
      ['area', 'the shared name'],
      '(',
      ['int side', 'chosen for a whole number'],
      ') { ... }\nstatic double ',
      ['area', 'the same name again'],
      '(',
      ['double r', 'chosen for a decimal number'],
      ') { ... }',
    ],
    defaults: [
      'static void greet(',
      ['String name', 'the shorter version: no greeting'],
      ') {\n    ',
      ['greet(name, "Hello")', 'calls the full version with the default'],
      ';\n}',
    ],
  },
  bridge: {
    define: {
      code: prog`
static int square(int x) {
    return x * x;
}

static void hello() {
    System.out.println("hello");
}`,
      rows: {
        start: { code: 'static int', look: 'static type', note: 'Every method lives inside a class.' },
        param: { code: 'int x', look: 'type name' },
        result: { code: 'int square', look: 'type before' },
        give: { code: 'return x * x;', look: 'return x * x' },
        nothing: { code: 'void', look: 'void' },
      },
    },
    params: {
      code: prog`
record Parts(int q, int r) {}

static Parts divide(int total, int size) {
    return new Parts(total / size, total % size);
}

Parts p = divide(17, 5);`,
      rows: {
        two: { code: 'return new Parts(a, b);', look: 'new Parts', means: 'one pair', note: 'You name the two parts in a record.' },
        apart: { code: 'p.q()', look: 'p.q()' },
        names: { none: true, instead: 'Only the order counts.' },
      },
    },
    overloading: {
      code: prog`
static int area(int side) {
    return side * side;
}

static int area(int w, int h) {
    return w * h;
}`,
      rows: {
        twice: { code: 'area … area', look: 'area twice', means: 'arguments choose', note: 'Allowed. The arguments choose which one runs.' },
        names: { code: 'area', look: 'one name' },
      },
    },
    defaults: {
      code: prog`
static void greet(String name, String greeting) {
    System.out.println(greeting + " " + name);
}

static void greet(String name) {
    greet(name, "Hello");
}

greet("Asha");`,
      rows: {
        value: { none: true, instead: 'Write a shorter overload that calls the full one.' },
        list: { none: true, instead: 'The shorter overload passes new ArrayList<>().' },
        rest: { code: 'int... xs', look: 'int... xs' },
      },
    },
  },
  labs: {
    define: {
      code: prog`
public class Main {
    static int square(int x) {
        return x * x;
    }

    static void rule(int width) {     // void: gives nothing back
        System.out.println("-".repeat(width));
    }

    public static void main(String[] args) {
        System.out.println(square(3) + square(4));
        System.out.println(square(square(2)));
        rule(5);
    }
}
`,
      out: '25\n16\n-----\n',
    },
    params: {
      code: prog`
public class Main {
    record Parts(int q, int r) {}

    static Parts divide(int total, int size) {
        return new Parts(total / size, total % size);
    }

    public static void main(String[] args) {
        Parts p = divide(17, 5);
        System.out.println(p.q() + " " + p.r());
        p = divide(5, 17);            // same values, other order
        System.out.println(p.q() + " " + p.r());
    }
}
`,
      out: '3 2\n0 5\n',
    },
    stack: {
      code: prog`
public class Main {
    static int b() {
        int x = 3;
        return x * 10;
    }

    static int a() {
        int x = 2;
        int got = b();                // a waits here
        System.out.println("a: " + x + " " + got);
        return x + got;
    }

    public static void main(String[] args) {
        int x = 1;
        int got = a();
        System.out.println("main: " + x + " " + got);
    }
}
`,
      out: 'a: 2 30\nmain: 1 32\n',
    },
    overloading: {
      code: prog`
public class Main {
    static int area(int side) {
        return side * side;
    }

    static double area(double r) {
        return Math.PI * r * r;
    }

    public static void main(String[] args) {
        System.out.println(area(4));
        System.out.printf("%.2f%n", area(4.0));
    }
}
`,
      out: '16\n50.27\n',
    },
    defaults: {
      code: prog`
public class Main {
    static void greet(String name, String greeting) {
        System.out.println(greeting + " " + name);
    }

    static void greet(String name) {  // the shorter overload
        greet(name, "Hello");
    }

    public static void main(String[] args) {
        greet("Asha");
        greet("Ravi", "Namaste");
    }
}
`,
      out: 'Hello Asha\nNamaste Ravi\n',
    },
  },
  breaks: {
    define: {
      code: prog`
public class Main {
    static int square(int x) {
        int result = x * x;
    }

    public static void main(String[] args) {
        System.out.println(square(7));
    }
}
`,
      kind: 'compile',
      line: 4,
      shows: 'Main.java:4: error: missing return statement\n    }\n    ^',
      match: 'missing return statement',
      why: 'The method promises an int but never hands one back.',
      fix: prog`
public class Main {
    static int square(int x) {
        int result = x * x;
        return result;
    }

    public static void main(String[] args) {
        System.out.println(square(7));
    }
}
`,
      out: '49\n',
    },
    params: {
      code: prog`
public class Main {
    static int quotient(int total, int size) {
        return total / size;
    }

    public static void main(String[] args) {
        System.out.println(quotient(17));
    }
}
`,
      kind: 'compile',
      line: 7,
      shows: 'Main.java:7: error: method quotient in class Main cannot be applied to given types;\n  required: int,int\n  found:    int',
      match: 'cannot be applied to given types',
      why: 'Two parameters need two arguments. The compiler counts them.',
      fix: prog`
public class Main {
    static int quotient(int total, int size) {
        return total / size;
    }

    public static void main(String[] args) {
        System.out.println(quotient(17, 5));
    }
}
`,
      out: '3\n',
    },
    overloading: {
      code: prog`
public class Main {
    static int area(int side) {
        return side * side;
    }

    static double area(int radius) {
        return 3.14159 * radius * radius;
    }

    public static void main(String[] args) {
        System.out.println(area(4));
        System.out.println(area(1));
    }
}
`,
      kind: 'compile',
      line: [6, 12],
      shows: 'Main.java:6: error: method area(int) is already defined in class Main',
      match: 'is already defined',
      why: 'area(4) fits both. The result type never helps to choose.',
      fix: prog`
public class Main {
    static int area(int side) {
        return side * side;
    }

    static double circleArea(int radius) {
        return 3.14159 * radius * radius;
    }

    public static void main(String[] args) {
        System.out.println(area(4));
        System.out.println(circleArea(1));
    }
}
`,
      out: '16\n3.14159\n',
    },
    defaults: {
      code: prog`
public class Main {
    static void greet(String name, String greeting = "Hello") {
        System.out.println(greeting + " " + name);
    }

    public static void main(String[] args) {
        greet("Asha");
    }
}
`,
      kind: 'compile',
      line: [2, 4],
      shows: "Main.java:2: error: ',', ')', or '[' expected",
      match: 'expected',
      why: 'Java has no default values. A shorter overload does the job.',
      fix: prog`
public class Main {
    static void greet(String name, String greeting) {
        System.out.println(greeting + " " + name);
    }

    static void greet(String name) {
        greet(name, "Hello");
    }

    public static void main(String[] args) {
        greet("Asha");
    }
}
`,
      out: 'Hello Asha\n',
    },
  },
  arrange: {
    sum: {
      before: prog`
public class Main {
    static int square(int x) {
        return x * x;
    }
`,
      lines: [
        '    static int sumSquares(int a, int b) {',
        '        int left = square(a);',
        '        int total = left + {{square(b)|square(a)|b}};',
        '        return total;',
        '    }',
      ],
      after: prog`

    public static void main(String[] args) {
        System.out.println(sumSquares(3, 4));
    }
}
`,
      out: '25\n',
    },
    minutes: {
      before: prog`
public class Main {
    record Time(int minutes, int seconds) {}
`,
      lines: [
        '    static Time split(int all) {',
        '        int minutes = {{all / 60|all % 60}};',
        '        int seconds = all % 60;',
        '        return new Time({{minutes, seconds|seconds, minutes}});',
        '    }',
      ],
      free: [[1, 2]],
      after: prog`
    public static void main(String[] args) {
        Time t = split(130);
        System.out.println(t.minutes() + " " + t.seconds());
    }
}
`,
      out: '2 10\n',
    },
  },
  makes: {
    cube: {
      starter: prog`
import java.util.Scanner;

public class Main {
    static int cube(int n) {
        // write the body here
        return 0;
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        System.out.println(cube(in.nextInt()));
    }
}
`,
      idiom: 'For whole numbers people multiply. `Math.pow` gives a `double`.',
    },
    order: {
      starter: prog`
import java.util.Scanner;

public class Main {
    record Pair(int low, int high) {}

    static Pair order(int a, int b) {
        // give back the smaller, then the larger
        return new Pair(a, b);
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        Pair p = order(in.nextInt(), in.nextInt());
        System.out.println(p.low() + " " + p.high());
    }
}
`,
      idiom: '`new Pair(Math.min(a, b), Math.max(a, b))` says it in one line.',
    },
    total: {
      starter: prog`
import java.util.Scanner;

public class Main {
    static int total(int price, int percent) {
        // add percent % to the price
        return price;
    }

    static int total(int price) {
        // the shorter version: use 18 percent
        return price;
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int price = in.nextInt();
        if (in.hasNextInt()) System.out.println(total(price, in.nextInt()));
        else System.out.println(total(price));
    }
}
`,
      idiom: 'The short overload calls the full one, so the sum stands in one place.',
    },
    four: {
      starter: prog`
import java.util.Scanner;

public class Main {
    static int max2(int a, int b) {
        return a > b ? a : b;
    }

    static int max4(int a, int b, int c, int d) {
        // only call max2 in here
        return max2(a, b);
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        System.out.println(max4(in.nextInt(), in.nextInt(), in.nextInt(), in.nextInt()));
    }
}
`,
      idiom: '`Math.max` takes two, so people nest it just like you did.',
    },
    area: {
      starter: prog`
import java.util.Scanner;

public class Main {
    static int area(int w, int h) {
        return w * h;
    }

    static int area(int side) {
        return side;
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int w = in.nextInt();
        if (in.hasNextInt()) System.out.println(area(w, in.nextInt()));
        else System.out.println(area(w));
    }
}
`,
      idiom: 'Short overloads that call the long one are everyday Java.',
    },
  },
  questions: {
    'fn-stk-locals': { code: prog`
static int f() {
    int x = 50;
    return x;
}

public static void main(String[] args) {
    int x = 1;
    int y = f();
    System.out.println(x + y);
}` },
    'fn-ovl-which': { answer: 0, explain: 'One argument fits only the one-parameter version, so that one runs.' },
    'fn-dflt-how': { answer: 1, explain: 'Java has no default values. The short overload passes the usual value to the full one.' },
    'fn-par-two': { options: ['`int low, high = order(9, 4);`', '`int[] p = order(9, 4);`', '`Pair p = order(9, 4);`'], answer: 2, miss: ['That makes low without a value, and a Pair does not fit into an int.', 'A Pair is not an array.', ''], explain: 'The method hands back one record. p.low() is 4 and p.high() is 9.' },
    'fn-ovl-langs': { answer: 0, explain: 'The arguments say which one is meant: one number or two. That is overloading.' },
  },
}
export default pack
