import { prog } from '../../prog'
import type { LangPack } from '../../pack'

const pack: LangPack = {
  lang: 'java',
  animations: {
    'pl-fn-value': prog`
static int addStep(int n) {
    return n + {=step};
}
static int twice(                // @call
    IntUnaryOperator f, int x) {
    int once = f.applyAsInt(x);  // @run1
    return f.applyAsInt(once);   // @run2
}
// in main
int y = twice(Main::addStep, x); // @start
System.out.println(y);           // @done`,
    'pl-fn-lambda': prog`
// in countIf
for (int x : xs)
    if (test.test(x)) count++;   // @test

// in main
int odd = countIf(xs,            // @start
    k -> k % 2 != 0);
System.out.println(odd);         // @done`,
    'pl-fn-closure': prog`
static IntSupplier makeCounter(
        int start) {
    int[] count = {start};       // @make
    return () -> ++count[0];     // @back
}
// in main
var a = makeCounter({=start});
System.out.println(a.getAsInt()); // @call1
System.out.println(a.getAsInt()); // @call2
var b = makeCounter({=start});   // @second
System.out.println(b.getAsInt()); // @call3,done`,
    'pl-fn-binding': prog`
int n = {=n};                    // @start
int kept = n;
IntSupplier show = () -> kept;   // @make
n = {=m};                        // @change
System.out.println(
    show.getAsInt());            // @call,done`,
    'pl-fn-pipeline': prog`
int total = IntStream.of(xs)     // @start
    .filter(x -> x % 2 == 0)     // @filter
    .map(x -> x * x)             // @map
    .reduce(0, (a, b) -> a + b); // @reduce
System.out.println(total);       // @done`,
  },
  syntax: {
    values: [
      'static int twice(',
      ['IntUnaryOperator f', 'a function that takes and gives an int'],
      ', int x) {\n    return ',
      ['f.applyAsInt', 'calls the function'],
      '(f.applyAsInt(x));\n}\n\ntwice(',
      ['Main::addThree', ':: means the function itself'],
      ', 4);',
    ],
    lambdas: [
      ['k', 'what it gets'],
      ' ',
      ['->', 'read: becomes'],
      ' ',
      ['k % 2 != 0', 'what it hands back'],
    ],
    capture: [
      'static IntSupplier makeCounter() {\n    ',
      ['int[] count = {0};', 'a box of one, so it can change'],
      '\n    return () -> ',
      ['++count[0]', 'uses the box from outside'],
      ';\n}',
    ],
    binding: [
      'int ',
      ['kept', 'never changed again, so a lambda may use it'],
      ' = n;\nIntSupplier show = () -> ',
      ['kept', 'a copy of the value'],
      ';',
    ],
    higher: [
      'int total = IntStream.of(xs)\n    .',
      ['filter(x -> x % 2 == 0)', 'keeps those that get a yes'],
      '\n    .',
      ['map(x -> x * x)', 'puts each one through the function'],
      '\n    .',
      ['sum()', 'many become one'],
      ';',
    ],
  },
  bridge: {
    values: {
      code: prog`
static int twice(IntUnaryOperator f, int x) {
    return f.applyAsInt(f.applyAsInt(x));
}

twice(Main::addThree, 4);`,
      rows: {
        type: { code: 'IntUnaryOperator f', look: 'IntUnaryOperator', note: 'An interface with one method.' },
        hand: { code: 'twice(Main::addThree, 4)', look: 'Main::addThree' },
        run: { code: 'f.applyAsInt(x)', look: 'f.applyAsInt(x)' },
      },
    },
    lambdas: {
      code: prog`
countIf(xs, k -> k % 2 != 0);`,
      rows: {
        short: { code: 'k -> k % 2 != 0', look: 'k -> …' },
        long: { code: 'k -> { …; return r; }', look: 'k -> { … }' },
      },
    },
    capture: {
      code: prog`
static IntSupplier makeCounter() {
    int[] count = {0};
    return () -> ++count[0];
}`,
      rows: {
        carry: { code: '() -> count[0]', look: 'by name', note: 'Only variables that are never set again.' },
        change: { code: 'int[] count = {0};', look: 'int[]', note: 'The variable stays; what is in the array changes.' },
      },
    },
    binding: {
      code: prog`
int kept = n;
IntSupplier show = () -> kept;
n = 20;
System.out.println(show.getAsInt());`,
      rows: {
        what: { code: '() -> kept', look: '() -> n', means: 'copies', note: 'The number from before. A variable that changes is refused.' },
        other: { code: 'int[] n = {10};', look: 'int[] n', note: 'Share an array of one.' },
      },
    },
    higher: {
      code: prog`
int total = IntStream.of(xs)
    .filter(x -> x % 2 == 0)
    .map(x -> x * x)
    .sum();`,
      rows: {
        keep: { code: '.filter(x -> x % 2 == 0)', look: '.filter', note: 'On a stream.' },
        turn: { code: '.map(x -> x * x)', look: '.map' },
        fold: { code: '.reduce(0, (a, b) -> a + b)', look: '.reduce', note: 'Or sum().' },
      },
    },
  },
  labs: {
    values: {
      code: prog`
import java.util.List;
import java.util.function.IntUnaryOperator;

public class Main {
    static int doubled(int n) { return n * 2; }
    static int squared(int n) { return n * n; }

    public static void main(String[] args) {
        List<IntUnaryOperator> todo = List.of(Main::doubled, Main::squared);
        for (IntUnaryOperator f : todo) {
            System.out.println(f.applyAsInt(5));
        }
    }
}
`,
      out: '10\n25\n',
    },
    lambdas: {
      code: prog`
import java.util.ArrayList;
import java.util.List;

public class Main {
    public static void main(String[] args) {
        List<String> words = new ArrayList<>(List.of("pear", "fig", "banana"));
        words.sort((a, b) -> a.length() - b.length());
        System.out.println(String.join(" ", words));
    }
}
`,
      out: 'fig pear banana\n',
    },
    capture: {
      code: prog`
import java.util.function.IntSupplier;

public class Main {
    static IntSupplier makeCounter() {
        int[] count = {0};
        return () -> ++count[0];
    }

    public static void main(String[] args) {
        IntSupplier a = makeCounter();
        IntSupplier b = makeCounter();
        System.out.println(a.getAsInt());
        System.out.println(a.getAsInt());
        System.out.println(b.getAsInt());
    }
}
`,
      out: '1\n2\n1\n',
    },
    binding: {
      code: prog`
import java.util.ArrayList;
import java.util.List;
import java.util.function.IntSupplier;

public class Main {
    public static void main(String[] args) {
        List<IntSupplier> shows = new ArrayList<>();
        for (int k = 0; k < 3; k++) {
            int mine = k;
            shows.add(() -> mine);
        }
        for (IntSupplier show : shows) {
            System.out.println(show.getAsInt());
        }
    }
}
`,
      out: '0\n1\n2\n',
    },
    higher: {
      code: prog`
import java.util.stream.IntStream;

public class Main {
    public static void main(String[] args) {
        int total = IntStream.of(1, 2, 3, 4)
            .filter(x -> x % 2 == 0)
            .map(x -> x * x)
            .sum();
        System.out.println(total);
    }
}
`,
      out: '20\n',
    },
  },
  breaks: {
    values: {
      code: prog`
import java.util.function.IntUnaryOperator;

public class Main {
    static int addThree(int n) { return n + 3; }

    static int twice(IntUnaryOperator f, int x) {
        return f.applyAsInt(f.applyAsInt(x));
    }

    public static void main(String[] args) {
        System.out.println(twice(addThree(4), 4));
    }
}
`,
      kind: 'compile',
      line: 11,
      shows: 'error: incompatible types: int cannot be converted to IntUnaryOperator',
      match: 'int cannot be converted to IntUnaryOperator',
      why: 'The brackets call the function on the spot. What goes over is the number 7, and a number cannot be called.',
      fix: prog`
import java.util.function.IntUnaryOperator;

public class Main {
    static int addThree(int n) { return n + 3; }

    static int twice(IntUnaryOperator f, int x) {
        return f.applyAsInt(f.applyAsInt(x));
    }

    public static void main(String[] args) {
        System.out.println(twice(Main::addThree, 4));
    }
}
`,
      out: '10\n',
    },
    lambdas: {
      code: prog`
import java.util.function.IntUnaryOperator;

public class Main {
    public static void main(String[] args) {
        IntUnaryOperator twice = k -> { int y = k * 2; };
        System.out.println(twice.applyAsInt(4));
    }
}
`,
      kind: 'compile',
      line: 5,
      shows: 'error: incompatible types: bad return type in lambda expression',
      match: 'incompatible types',
      why: 'With braces the body needs return and a semicolon. Without braces the value goes back by itself.',
      fix: prog`
import java.util.function.IntUnaryOperator;

public class Main {
    public static void main(String[] args) {
        IntUnaryOperator twice = k -> k * 2;
        System.out.println(twice.applyAsInt(4));
    }
}
`,
      out: '8\n',
    },
    capture: {
      code: prog`
import java.util.function.IntSupplier;

public class Main {
    static IntSupplier makeCounter() {
        int count = 0;
        return () -> ++count;
    }

    public static void main(String[] args) {
        IntSupplier a = makeCounter();
        System.out.println(a.getAsInt());
        System.out.println(a.getAsInt());
    }
}
`,
      kind: 'compile',
      line: [6, 5],
      shows: 'error: local variables referenced from a lambda expression must be final or effectively final',
      match: 'must be final or effectively final',
      why: 'Java copies the number, so it must never change. An array of one can change inside.',
      fix: prog`
import java.util.function.IntSupplier;

public class Main {
    static IntSupplier makeCounter() {
        int[] count = {0};
        return () -> ++count[0];
    }

    public static void main(String[] args) {
        IntSupplier a = makeCounter();
        System.out.println(a.getAsInt());
        System.out.println(a.getAsInt());
    }
}
`,
      out: '1\n2\n',
    },
    binding: {
      code: prog`
import java.util.ArrayList;
import java.util.List;
import java.util.function.IntSupplier;

public class Main {
    public static void main(String[] args) {
        List<IntSupplier> shows = new ArrayList<>();
        for (int k = 0; k < 3; k++) {
            shows.add(() -> k);
        }
        for (IntSupplier show : shows) {
            System.out.println(show.getAsInt());
        }
    }
}
`,
      kind: 'compile',
      line: 9,
      shows: 'error: local variables referenced from a lambda expression must be final or effectively final',
      match: 'must be final or effectively final',
      why: 'k changes every round, and Java copies only what never changes. A new variable per round does it.',
      fix: prog`
import java.util.ArrayList;
import java.util.List;
import java.util.function.IntSupplier;

public class Main {
    public static void main(String[] args) {
        List<IntSupplier> shows = new ArrayList<>();
        for (int k = 0; k < 3; k++) {
            int mine = k;
            shows.add(() -> mine);
        }
        for (IntSupplier show : shows) {
            System.out.println(show.getAsInt());
        }
    }
}
`,
      out: '0\n1\n2\n',
    },
    higher: {
      code: prog`
import java.util.stream.IntStream;

public class Main {
    public static void main(String[] args) {
        IntStream xs = IntStream.of(1, 3);
        if (xs.count() > 0) {
            System.out.println(xs.sum());
        }
    }
}
`,
      kind: 'runtime',
      line: [7, 5],
      shows: 'java.lang.IllegalStateException: stream has already been operated upon or closed',
      match: 'stream has already been operated upon',
      why: 'A stream runs once. Keep the list, and ask it for a new stream each time.',
      fix: prog`
import java.util.stream.IntStream;

public class Main {
    public static void main(String[] args) {
        int[] xs = {1, 3};
        if (IntStream.of(xs).count() > 0) {
            System.out.println(IntStream.of(xs).sum());
        }
    }
}
`,
      out: '4\n',
    },
  },
  arrange: {
    adder: {
      before: prog`
import java.util.function.IntUnaryOperator;

public class Main {
`,
      lines: [
        '    static IntUnaryOperator makeAdder(int n) {',
        '        return x -> {{x + n|n|x}};',
        '    }',
        '    public static void main(String[] args) {',
        '        IntUnaryOperator add5 = makeAdder(5);',
        '        System.out.println(add5.applyAsInt(10));',
      ],
      after: prog`
    }
}
`,
      out: '15\n',
    },
    pipe: {
      before: prog`
import java.util.stream.IntStream;

public class Main {
    public static void main(String[] args) {
`,
      lines: ['        IntStream.of(1, 2, 3, 4)', '            .filter(x -> {{x % 2 != 0|x % 2 == 0|x > 2}})', '            .map(x -> x * 10)', '            .forEach(x -> System.out.println(x));'],
      after: prog`
    }
}
`,
      out: '10\n30\n',
    },
  },
  makes: {
    times: {
      starter: prog`
import java.util.Scanner;
import java.util.function.IntUnaryOperator;

public class Main {
    static int addThree(int n) { return n + 3; }

    static int applyTimes(IntUnaryOperator f, int n, int x) {
        if (n > 0) x = f.applyAsInt(x);
        return x;
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        System.out.println(applyTimes(Main::addThree, in.nextInt(), in.nextInt()));
    }
}
`,
      idiom: 'Method references like `Main::addThree` are common wherever a method already does the job.',
    },
    big: {
      starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        System.out.println(in.tokens()
            .map(word -> Integer.parseInt(word))
            .filter(k -> k > 0)
            .count());
    }
}
`,
      idiom: '`in.tokens().mapToInt(Integer::parseInt)` gives a stream of plain ints.',
    },
    running: {
      starter: prog`
import java.util.Scanner;
import java.util.function.IntUnaryOperator;

public class Main {
    static IntUnaryOperator makeTotal() {
        int[] sum = {0};
        return x -> sum[0] + x;
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        IntUnaryOperator add = makeTotal();
        while (in.hasNextInt()) System.out.println(add.applyAsInt(in.nextInt()));
    }
}
`,
      idiom: 'An array of one works. `AtomicInteger` or a small class says more clearly what you mean.',
    },
    table: {
      starter: prog`
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;
import java.util.function.IntUnaryOperator;

public class Main {
    public static void main(String[] args) {
        int x = new Scanner(System.in).nextInt();
        List<IntUnaryOperator> all = new ArrayList<>();
        int[] shared = {0};
        for (int k = 1; k <= 3; k++) {
            shared[0] = k;
            all.add(n -> n * shared[0]);
        }
        for (IntUnaryOperator times : all) System.out.println(times.applyAsInt(x));
    }
}
`,
      idiom: 'A `for (int k : ks)` or a stream gives a new variable every round, with no copy needed.',
    },
    evens: {
      starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        int total = new Scanner(System.in).tokens()
            .mapToInt(word -> Integer.parseInt(word))
            .map(x -> x * x)
            .sum();
        System.out.println(total);
    }
}
`,
      idiom: '`mapToInt(Integer::parseInt)` gives an `IntStream`, and that one has `sum()`.',
    },
  },
  questions: {
    'cl-val-out': { code: prog`
static int doubled(int n) {
    return n * 2;
}

static int apply(
    IntUnaryOperator f, int x
) {
    return f.applyAsInt(x) + 1;
}

System.out.println(
    apply(Main::doubled, 6));` },
    'cl-cap-out': { code: prog`
static IntUnaryOperator
makeAdder(int n) {
    return x -> x + n;
}

IntUnaryOperator a =
    makeAdder(7);
IntUnaryOperator b =
    makeAdder(1);
System.out.println(
    a.applyAsInt(10)
    + b.applyAsInt(10));` },
    'cl-lam-js': { answer: 0, explain: 'Without braces the value is handed back by itself.' },
    'cl-bind-js': { answer: 0, explain: 'Java copies the value. It would not even let you change a variable the lambda uses.' },
    'cl-hof-lazy': { answer: 0, explain: 'A stream does nothing until a last step, like sum() or toList(), asks for results.' },
    'cl-val-brackets': { prompt: '`square` is a method of Main. What is the difference between handing over `Main::square` and handing over `square(4)`?', explain: 'Main::square stands for the method itself. With brackets it runs at once, and its result is handed over.' },
    'cl-val-type': { options: ['`static int apply(int f, int x)`', '`static int apply(Main::f, int x)`', '`static int apply(IntUnaryOperator f, int x)`'], answer: 2, miss: ['Then f is a number, and a number cannot be called.', ':: hands a method over, in the call. A parameter needs a type.', ''], explain: 'IntUnaryOperator is an interface with one method, which takes an int and gives an int.' },
    'cl-lam-syntax': { options: ['`k => k * 2`', '`k -> { k * 2; }`', '`k -> k * 2`'], answer: 2, miss: ['The arrow in Java is ->.', 'With braces you must write return.', ''], explain: 'What it gets stands before the arrow, what it hands back after it.' },
    'cl-lam-fill': { prompt: '`xs` holds 3, 8, 5 and 10. `countIf` counts the numbers that get a yes from the small function. What comes back?', code: prog`
countIf(xs, k -> k > 4);` },
    'cl-cap-nonlocal': { code: prog`
static IntSupplier
makeCounter() {
    return () -> {
        int count = 0;
        return ++count;
    };
}` },
    'cl-cap-java': { explain: 'The lambda holds on to the array of one, and the count is in that array.' },
    'cl-bind-py': { explain: 'kept is a new variable in every round, and the lambda copies its number.', code: prog`
List<IntSupplier> fs =
    new ArrayList<>();
for (int k = 0; k < 4; k++) {
    int kept = k;
    fs.add(() -> kept);
}
System.out.println(
    fs.get(0).getAsInt()
    + " "
    + fs.get(3).getAsInt());` },
    'cl-bind-cpp': { accept: ['10 20'], explain: 'kept is a copy from before the change. The array is shared, and 20 is in it by then.', code: prog`
int[] n = {10};
int kept = n[0];
IntSupplier a = () -> kept;
IntSupplier b = () -> n[0];
n[0] = 20;
System.out.println(
    a.getAsInt()
    + " "
    + b.getAsInt());` },
  },
}
export default pack
