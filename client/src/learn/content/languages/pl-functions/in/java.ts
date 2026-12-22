import { prog } from '../../prog'
import type { InLanguage } from '../draft'

export const java: InLanguage = {
  viz: {
    call: prog`
static int square(int x) {
    return x * x;                // @run
}
int y = square(a) + square(b);   // @start,call,ret,add
System.out.println(y);           // @done`,
    args: prog`
record Parts(int q, int r) {}
static Parts divide(int total, int size) { // @bind
    return new Parts(total / size, total % size); // @work,pack
}
Parts p = divide(a, b);          // @start,call,unpack
System.out.println(p.q() + " " + p.r()); // @done`,
    stack: prog`
static int max2(int a, int b) {
    return a > b ? a : b;        // @m2,ret2
}
static int max3(int a, int b, int c) {
    int first = max2(a, b);      // @m3,got1
    return max2(first, c);       // @got2,ret3
}
System.out.println(max3(a, b, c)); // @start,done`,
    overload: prog`
static int area(int side) { … }     // @one
static int area(int w, int h) { … } // @two
static double area(double r) { … }  // @three

area(args);                      // @start,count,types,pick,error`,
    defaults: prog`
static int total(int price, int percent) { // @bind
    return price + price * percent / 100;  // @work
}
static int total(int price) {
    return total(price, 18);     // @fill
}
System.out.println(total(a));    // @call1,done1
System.out.println(total(a, b)); // @call2,done2`,
  },
  syntax: {
    define: [['static', 'callable without making an object first'], [' '], ['int', 'the type it hands back'], [' '], ['square', 'the name you will call'], ['('], ['int x', 'the parameter: its type, then its name'], [') '], ['{', 'the body starts'], ['\n    '], ['return', 'ends the call and hands a value back'], [' '], ['x * x', 'the value handed back'], [';\n'], ['}', 'the body ends']],
    params: [['Parts p', 'one record holding both results'], [' = '], ['divide', 'the method to call'], ['('], ['17', 'first argument: goes to total'], [', '], ['5', 'second argument: goes to size'], [');']],
    stack: [['int '], ['got', 'filled only after b returns'], [' = '], ['b', 'the method to run now'], ['()', 'the call: this method waits here'], [';']],
    overloading: [['static int '], ['area', 'the shared name'], ['('], ['int side', 'chosen for a whole number'], [') { ... }\nstatic double '], ['area', 'the same name again'], ['('], ['double r', 'chosen for a decimal number'], [') { ... }']],
    defaults: [['static void greet('], ['String name', 'the shorter version: no greeting'], [') {\n    '], ['greet(name, "Hello")', 'calls the full version with the default'], [';\n}']],
  },
  bridge: {
    define: {
      Start: { text: 'static', means: 'result type starts it', note: 'Inside a class, as every method is.' },
      'Parameter type': { text: 'int x', means: 'type' },
      'Result type': { text: 'int square', means: 'type' },
      Body: { text: '{ … }', means: 'body' },
      'Give a value back': { text: 'return x * x', means: 'hand back' },
      'Nothing to give back': { text: 'void', means: 'no value at all' },
    },
    params: {
      'Two results': { text: 'return new Parts(q, r)', means: 'record', note: 'record Parts(int q, int r) {}' },
      'Take them apart': { text: 'p.q(), p.r()', means: 'by field' },
      'Arguments by name': { text: null, means: 'by name', note: 'Order is all that counts.' },
    },
    overloading: {
      'Two functions named area': { text: 'allowed', means: 'the arguments choose' },
      'What to write': { text: 'area, area', means: 'one shared name' },
    },
    defaults: {
      'A default value': { text: null, means: 'default', note: 'Write a shorter overload that calls the full one.' },
      'When it is worked out': { text: 'at each call', means: 'at each call' },
      'Any number of arguments': { text: 'int... xs', means: 'rest' },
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
      shows: 'error: missing return statement',
      why: 'The method promises an int but never hands one back.',
      fixed: prog`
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
      shows: 'cannot be applied to given types',
      why: 'Two parameters need two arguments. The compiler counts them.',
      fixed: prog`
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
    static int half(int n) {
        return n / 2;
    }

    static double half(int n) {
        return n / 2.0;
    }

    public static void main(String[] args) {
        System.out.println(half(5));
    }
}
`,
      kind: 'compile',
      shows: 'error: method half(int) is already defined in class Main',
      why: 'half(5) fits both. The result type never helps to choose.',
      fixed: prog`
public class Main {
    static int half(int n) {
        return n / 2;
    }

    static double exactHalf(int n) {
        return n / 2.0;
    }

    public static void main(String[] args) {
        System.out.println(half(5));
        System.out.println(exactHalf(5));
    }
}
`,
      out: '2\n2.5\n',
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
      shows: "error: ',', ')', or '[' expected",
      why: 'Java has no default values. A shorter overload does the job.',
      fixed: prog`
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
    before: prog`
public class Main {
    static int square(int x) {
        return x * x;
    }

`,
    lines: ['    static int sumSquares(int a, int b) {', '        int left = square(a);', '        int total = left + square(b);', '        return total;', '    }'],
    after: prog`

    public static void main(String[] args) {
        System.out.println(sumSquares(3, 4));
    }
}
`,
    blank: { line: 2, answer: 'square(b)', others: ['square(a)', 'b'] },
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
      solution: prog`
import java.util.Scanner;

public class Main {
    static int cube(int n) {
        return n * n * n;
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        System.out.println(cube(in.nextInt()));
    }
}
`,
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
      solution: prog`
import java.util.Scanner;

public class Main {
    record Pair(int low, int high) {}

    static Pair order(int a, int b) {
        if (a < b) return new Pair(a, b);
        return new Pair(b, a);
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        Pair p = order(in.nextInt(), in.nextInt());
        System.out.println(p.low() + " " + p.high());
    }
}
`,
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
      solution: prog`
import java.util.Scanner;

public class Main {
    static int total(int price, int percent) {
        return price + price * percent / 100;
    }

    static int total(int price) {
        return total(price, 18);
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int price = in.nextInt();
        if (in.hasNextInt()) System.out.println(total(price, in.nextInt()));
        else System.out.println(total(price));
    }
}
`,
    },
  },
}
