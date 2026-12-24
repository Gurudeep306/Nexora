import { prog } from '../../prog'
import type { LangPack } from '../../pack'

const pack: LangPack = {
  lang: 'java',
  animations: {
    'pl-rec-fact': prog`
static int fact(int n) {
    if (n <= 1) return 1;        // @base
    int rest = fact(n - 1);      // @call,ret
    return n * rest;             // @give
}
// in main
System.out.println(fact({=n}));  // @start,done`,
    'pl-rec-sum': prog`
static int total(
        List<Integer> xs) {
    if (xs.isEmpty()) return 0;  // @base
    int rest = total(            // @call,ret
        xs.subList(1, xs.size()));
    return xs.get(0) + rest;     // @give
}
// in main
System.out.println(total(xs));   // @start,done`,
    'pl-rec-order': prog`
static void steps(int n) {
    if (n == 0) return;          // @base
    System.out.println(          // @before
        "down " + n);
    steps(n - 1);
    System.out.println(          // @after
        "up " + n);
}
// in main
steps({=n});                     // @start,done`,
    'pl-rec-fib': prog`
static int fib(int n) {
    if (n < 2) return n;         // @base
    return fib(n - 1)            // @call
         + fib(n - 2);           // @ret
}
// in main
System.out.println(fib({=n}));   // @start,done`,
    'pl-rec-depth': prog`
static int upTo(int n) {
    if (n == 0) return 0;        // @base
    return n + upTo(n - 1);      // @call,full
}

int total = 0;                   // @loop
for (int k = 1; k <= {=n}; k++)
    total += k;                  // @add
System.out.println(total);       // @done`,
  },
  syntax: {
    basics: [
      'static int fact(int n) {\n    ',
      ['if (n <= 1) return 1;', 'the smallest problem, answered at once'],
      '\n    return ',
      ['n *', 'this call\'s own small part'],
      ' ',
      ['fact(n - 1)', 'the same question, one step smaller'],
      ';\n}',
    ],
    thinking: [
      'return ',
      ['xs.get(0)', 'the first number'],
      ' + total(',
      ['xs.subList(1, xs.size())', 'everything but the first, not copied'],
      ');',
    ],
    order: [
      ['System.out.println("down " + n);', 'runs on the way down'],
      '\n',
      ['steps(n - 1);', 'everything smaller happens here'],
      '\n',
      ['System.out.println("up " + n);', 'runs on the way back up'],
    ],
    tree: [
      'if (',
      ['n < 2', 'two smallest problems: 0 and 1'],
      ') return n;\nreturn ',
      ['fib(n - 1)', 'runs to its very end first'],
      ' + ',
      ['fib(n - 2)', 'starts only after that'],
      ';',
    ],
    limits: [
      'int ',
      ['total = 0', 'one box, instead of one per call'],
      ';\nfor (int k = 1; ',
      ['k <= n', 'the end takes the base case\'s place'],
      '; k++)\n    ',
      ['total += k;', 'the waiting work, done at once'],
    ],
  },
  bridge: {
    basics: {
      code: prog`
static int fact(int n) {
    if (n <= 1) {
        return 1;
    }
    return n * fact(n - 1);
}`,
      rows: {
        stop: { code: 'if (n <= 1) return 1;', look: 'if (…) return' },
        call: { code: 'fact(n - 1)', look: 'fact(n - 1)' },
        types: { code: 'static int fact(int n)', look: 'int fact(int n)' },
      },
    },
    thinking: {
      code: prog`
static int total(List<Integer> xs) {
    if (xs.isEmpty()) {
        return 0;
    }
    return xs.get(0) + total(xs.subList(1, xs.size()));
}`,
      rows: {
        empty: { code: 'xs.isEmpty()', look: 'xs.isEmpty()' },
        rest: { code: 'xs.subList(1, xs.size())', look: 'xs.subList(1, …)', means: 'shares', note: 'A view: nothing is copied.' },
      },
    },
    order: {
      code: prog`
static void steps(int n) {
    if (n == 0) return;
    System.out.print(n + " ");
    steps(n - 1);
    System.out.print(n + " ");
}`,
      rows: {
        early: { code: 'return;', look: 'return;' },
        line: { code: 'System.out.print(n + " ");', look: 'System.out.print', note: 'print, not println.' },
      },
    },
    tree: {
      code: prog`
static long[] memo = new long[91];

static long fib(int n) {
    if (n < 2) return n;
    if (memo[n] != 0) return memo[n];
    memo[n] = fib(n - 1) + fib(n - 2);
    return memo[n];
}`,
      rows: {
        keep: { code: 'new long[91]', look: 'list', note: 'It starts full of zeros.' },
        seen: { code: 'if (memo[n] != 0)', look: 'memo[n]' },
      },
    },
    limits: {
      code: prog`
int total = 0;
for (int k = 1; k <= n; k++) {
    total += k;
}`,
      rows: {
        full: { code: 'StackOverflowError', look: 'StackOverflowError', means: 'error', note: 'Can be caught. Usually after some ten thousand calls.' },
        loop: { code: 'for (int k = 1; k <= n; k++)', look: 'for (int k = 1; …)' },
      },
    },
  },
  labs: {
    basics: {
      code: prog`
public class Main {
    static int upTo(int n) {
        if (n == 0) return 0;
        return n + upTo(n - 1);
    }

    public static void main(String[] args) {
        System.out.println(upTo(4));
    }
}
`,
      out: '10\n',
    },
    thinking: {
      code: prog`
public class Main {
    static int digitSum(int n) {
        if (n < 10) return n;
        return n % 10 + digitSum(n / 10);
    }

    public static void main(String[] args) {
        System.out.println(digitSum(508));
    }
}
`,
      out: '13\n',
    },
    order: {
      code: prog`
public class Main {
    static void show(int n) {
        if (n == 0) return;
        show(n - 1);
        System.out.println(n);
    }

    public static void main(String[] args) {
        show(3);
    }
}
`,
      out: '1\n2\n3\n',
    },
    tree: {
      code: prog`
public class Main {
    static int calls(int n) {
        if (n < 2) return 1;
        return 1 + calls(n - 1) + calls(n - 2);
    }

    public static void main(String[] args) {
        System.out.println(calls(5));
    }
}
`,
      out: '15\n',
    },
    limits: {
      code: prog`
public class Main {
    static int halvings(int n) {
        if (n <= 1) return 0;
        return 1 + halvings(n / 2);
    }

    public static void main(String[] args) {
        System.out.println(halvings(1_000_000));
    }
}
`,
      out: '19\n',
    },
  },
  breaks: {
    basics: {
      code: prog`
public class Main {
    static int fact(int n) {
        if (n == 0) return 0;
        return n * fact(n - 1);
    }

    public static void main(String[] args) {
        System.out.println(fact(4));
    }
}
`,
      kind: 'wrong',
      line: 3,
      shows: '0\n',
      why: 'The last call answers 0, and every call above it multiplies by that. A base case must be the true answer for the smallest problem.',
      fix: prog`
public class Main {
    static int fact(int n) {
        if (n == 0) return 1;
        return n * fact(n - 1);
    }

    public static void main(String[] args) {
        System.out.println(fact(4));
    }
}
`,
      out: '24\n',
    },
    thinking: {
      code: prog`
public class Main {
    static int digitSum(int n) {
        if (n < 10) return n;
        digitSum(n / 10);
        return n % 10;
    }

    public static void main(String[] args) {
        System.out.println(digitSum(508));
    }
}
`,
      kind: 'wrong',
      line: [4, 5],
      shows: '8\n',
      why: 'The inner call did hand back an answer, and nobody took it. Its result has to be added.',
      fix: prog`
public class Main {
    static int digitSum(int n) {
        if (n < 10) return n;
        return n % 10 + digitSum(n / 10);
    }

    public static void main(String[] args) {
        System.out.println(digitSum(508));
    }
}
`,
      out: '13\n',
    },
    order: {
      code: prog`
public class Main {
    static void countdown(int n) {
        if (n == 0) return;
        countdown(n - 1);
        System.out.println(n);
    }

    public static void main(String[] args) {
        countdown(3);
    }
}
`,
      kind: 'wrong',
      line: [4, 5],
      shows: '1\n2\n3\n',
      why: 'Printing waits until the smaller countdown is over. Print first, then call.',
      fix: prog`
public class Main {
    static void countdown(int n) {
        if (n == 0) return;
        System.out.println(n);
        countdown(n - 1);
    }

    public static void main(String[] args) {
        countdown(3);
    }
}
`,
      out: '3\n2\n1\n',
    },
    tree: {
      code: prog`
public class Main {
    static int calls = 0;

    static int fib(int n) {
        int[] memo = new int[21];
        calls++;
        if (n < 2) return n;
        if (memo[n] != 0) return memo[n];
        memo[n] = fib(n - 1) + fib(n - 2);
        return memo[n];
    }

    public static void main(String[] args) {
        System.out.println(fib(20));
        System.out.println(calls + " calls");
    }
}
`,
      kind: 'wrong',
      line: 5,
      shows: '6765\n21891 calls\n',
      why: 'Every call makes a new, empty memo. To be remembered, answers must live outside the call.',
      fix: prog`
public class Main {
    static int calls = 0;
    static int[] memo = new int[21];

    static int fib(int n) {
        calls++;
        if (n < 2) return n;
        if (memo[n] != 0) return memo[n];
        memo[n] = fib(n - 1) + fib(n - 2);
        return memo[n];
    }

    public static void main(String[] args) {
        System.out.println(fib(20));
        System.out.println(calls + " calls");
    }
}
`,
      out: '6765\n39 calls\n',
    },
    limits: {
      code: prog`
public class Main {
    static int pairs(int n) {
        if (n == 0) return 0;
        return 1 + pairs(n - 2);
    }

    public static void main(String[] args) {
        System.out.println(pairs(7));
    }
}
`,
      kind: 'runtime',
      line: 3,
      shows: 'Exception in thread "main" java.lang.StackOverflowError',
      match: 'StackOverflowError',
      why: '7, 5, 3, 1, −1 and on: it jumps over 0. A base case has to catch every way down.',
      fix: prog`
public class Main {
    static int pairs(int n) {
        if (n < 2) return 0;
        return 1 + pairs(n - 2);
    }

    public static void main(String[] args) {
        System.out.println(pairs(7));
    }
}
`,
      out: '3\n',
    },
  },
  arrange: {
    gcd: {
      before: prog`
public class Main {
`,
      lines: [
        '    static int gcd(int a, int b) {',
        '        if (b == 0) return a;',
        '        return gcd({{b, a % b|b % a, a|a, a % b}});',
        '    }',
      ],
      after: prog`
    public static void main(String[] args) {
        System.out.println(gcd(12, 18));
    }
}
`,
      out: '6\n',
    },
    binary: {
      before: prog`
public class Main {
`,
      lines: [
        '    static void binary(int n) {',
        '        if (n >= 2) binary({{n / 2|n - 1|n % 2}});',
        '        System.out.print(n % 2);',
        '    }',
      ],
      after: prog`
    public static void main(String[] args) {
        binary(6);
        System.out.println();
    }
}
`,
      out: '110\n',
    },
  },
  makes: {
    power: {
      starter: prog`
import java.util.Scanner;

public class Main {
    static int power(int b, int e) {
        if (e == 0) return 1;
        return b;
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        System.out.println(power(in.nextInt(), in.nextInt()));
    }
}
`,
      idiom: '`Math.pow` gives a `double`. For big whole powers there is `BigInteger.pow`.',
    },
    digits: {
      starter: prog`
import java.util.Scanner;

public class Main {
    static int digits(int n) {
        if (n < 10) return 1;
        return digits(n / 10);
    }

    public static void main(String[] args) {
        System.out.println(digits(new Scanner(System.in).nextInt()));
    }
}
`,
      idiom: '`String.valueOf(n).length()` is the short way.',
    },
    there: {
      starter: prog`
import java.util.Scanner;

public class Main {
    static void thereAndBack(int n) {
        System.out.println(n);
        if (n == 1) return;
        thereAndBack(n - 1);
    }

    public static void main(String[] args) {
        thereAndBack(new Scanner(System.in).nextInt());
    }
}
`,
      idiom: 'Two loops do it as well. For lists and trees, the way back is free.',
    },
    climb: {
      starter: prog`
import java.util.Scanner;

public class Main {
    static int climb(int n) {
        if (n <= 1) return 1;
        return climb(n - 1);
    }

    public static void main(String[] args) {
        System.out.println(climb(new Scanner(System.in).nextInt()));
    }
}
`,
      idiom: 'For n = 40 this is slow. Two variables in a loop answer at once.',
    },
    loop: {
      starter: prog`
import java.util.Scanner;

public class Main {
    // if n is 0: 0, else n + upTo(n - 1)
    static long upTo(long n) {
        long total = 0;
        total += n;
        return total;
    }

    public static void main(String[] args) {
        System.out.println(upTo(new Scanner(System.in).nextLong()));
    }
}
`,
      idiom: '`LongStream.rangeClosed(1, n).sum()` is the stream version.',
    },
  },
  questions: {
    'rc-ord-out': { code: prog`
static void p(int n) {
    if (n == 0) return;
    p(n - 1);
    System.out.print(n + " ");
}

p(4);` },
    'rc-bas-out': { code: prog`
static int f(int n) {
    if (n == 0) return 0;
    return 2 + f(n - 1);
}` },
    'rc-lim-python': { answer: 1, explain: 'Java throws a `StackOverflowError`. Catching it is possible, and rarely wise.' },
    'rc-lim-match': { code: prog`
Exception in thread "main"
java.lang.StackOverflowError` },
  },
}
export default pack
