import { prog } from '../../prog'
import type { LangPack } from '../../pack'

const pack: LangPack = {
  lang: 'java',
  animations: {
    'pl-scope-blocks': prog`
int total = 0;                   // @start
for (int i = 1; i <= {=n}; i++) { // @loop
    int square = i * i;          // @square
    total += square;             // @add
}                                // @close
System.out.println(total);       // @done`,
    'pl-scope-global': prog`
static int till = 0;             // @start
static void sell(int price) {    // @call
    till += price;               // @add
}
// in main
sell({=a});                      // @sale1
sell({=b});                      // @sale2
System.out.println(till);        // @done`,
    'pl-scope-shadow': prog`
static int x = {=outer};         // @outer
static void show() {
    int x = {=inner};            // @inner
    System.out.println(x);       // @use
}
// in main
show();                          // @leave
System.out.println(x);           // @after`,
    'pl-scope-life': prog`
static int kept = 0;             // @start
static void tick() {
    int fresh = 0;               // @call
    fresh++; kept++;             // @inc
    System.out.println(
        fresh + " " + kept);
}                                // @ret
// in main
for (int c = 0; c < {=calls}; c++)
    tick();                      // @done`,
    'pl-scope-lookup': prog`
static int x = 1, total = 7;     // @room2
static void run() {
    int x = 2, w = 5;            // @room1
    {
        int y = 3;               // @room0
        System.out.print({=name}); // @start,found,error
    }
}
// in main
run();`,
  },
  syntax: {
    blocks: [
      'for (',
      ['int i', 'made for the loop, gone after it'],
      ' = 1; i <= 3; i++) ',
      ['{', 'a new room opens'],
      '\n    ',
      ['int square', 'made again in every round'],
      ' = i * i;\n',
      ['}', 'the room closes: square is gone'],
    ],
    globals: [
      ['static int till = 0;', 'in the class, outside every method: shared'],
      '\n\nstatic void sell(',
      ['int price', 'local: one for each call'],
      ') {\n    ',
      ['till += price;', 'changes the shared one'],
      '\n}',
    ],
    shadowing: [
      'static int best = 0;\n\nstatic void own() {\n    ',
      ['int best', 'with a type: a new variable'],
      ' = 9;\n}\n\nstatic void change() {\n    ',
      ['best', 'without a type: the one that exists'],
      ' = 9;\n}',
    ],
    lifetime: [
      'static int kept = ',
      ['0', 'in the class: set once'],
      ';\n\nstatic void tick() {\n    int fresh = ',
      ['0', 'in the method: set again at every call'],
      ';\n}',
    ],
    lookup: [
      ['total', 'found in the class'],
      ' + ',
      ['w', 'found in the method'],
      ' + ',
      ['y', 'found in this block'],
    ],
  },
  bridge: {
    blocks: {
      code: prog`
int total = 0;
for (int i = 1; i <= 3; i++) {
    int square = i * i;
    total += square;
}`,
      rows: {
        end: { code: 'square', look: 'square', means: 'gone', note: 'Gone after the closing brace.' },
        counter: { code: 'i', look: 'i', means: 'gone', note: 'Gone, when it is made inside the for.' },
        bare: { code: '{ … }', look: '{}' },
      },
    },
    globals: {
      code: prog`
static int till = 0;

static void sell(int price) {
    till += price;
}`,
      rows: {
        make: { code: 'static int till = 0;', look: 'static int name' },
        change: { code: 'till += price;', look: 'name += value' },
        fixed: { code: 'static final int MAX = 9;', look: 'static final' },
      },
    },
    shadowing: {
      code: prog`
static int x = 10;

static void show() {
    int x = 20;
}`,
      rows: {
        inner: { code: 'int x = 20;', look: 'int x', means: 'refused', note: 'Refused inside a method. Only a shared x can be hidden.' },
        same: { code: 'int x … int x', look: 'int x twice', means: 'refused', note: 'Refused: already defined.' },
        fresh: { code: 'int', look: 'the type' },
      },
    },
    lifetime: {
      code: prog`
static int kept = 0;

static void tick() {
    int fresh = 0;
    fresh++;
    kept++;
}`,
      rows: {
        kept: { code: 'static int kept = 0;', look: 'static int', means: 'in the class', note: 'Written in the class. A method cannot hold one.' },
        who: { code: 'whole class', look: 'whole class' },
        freed: { code: 'garbage collector', look: 'garbage collector' },
      },
    },
    lookup: {
      code: prog`
static int n = 1;

static void show() {
    System.out.println(n);
    int n = 2;
}`,
      rows: {
        last: { code: 'the class', look: 'the class' },
        early: { code: 'n', look: 'n', means: 'outer', note: 'Still the shared n.' },
        nobody: { code: 'cannot find symbol', look: 'cannot find symbol', note: 'Refused by the compiler.' },
      },
    },
  },
  labs: {
    blocks: {
      code: prog`
public class Main {
    public static void main(String[] args) {
        int total = 0;
        for (int i = 1; i <= 3; i++) {
            int square = i * i;
            total += square;
        }
        for (int i = 10; i <= 11; i++) {   // another i
            total += i;
        }
        System.out.println(total);
    }
}
`,
      out: '35\n',
    },
    globals: {
      code: prog`
public class Main {
    static int till = 0;

    static void sell(int price) {
        till += price;
    }

    static void refund(int price) {
        till -= price;
    }

    public static void main(String[] args) {
        sell(30);
        sell(50);
        refund(30);
        System.out.println(till);
    }
}
`,
      out: '50\n',
    },
    shadowing: {
      code: prog`
public class Main {
    static int x = 1;

    static void change() {
        x = 5;                    // no type: the shared x
        System.out.println(x);
    }

    static void own() {
        int x = 9;                // a type: a new x
        System.out.println(x);
    }

    public static void main(String[] args) {
        change();
        own();
        System.out.println(x);
    }
}
`,
      out: '5\n9\n5\n',
    },
    lifetime: {
      code: prog`
public class Main {
    static int kept = 0;

    static void tick() {
        int fresh = 0;
        fresh++;
        kept++;
        System.out.println(fresh + " " + kept);
    }

    public static void main(String[] args) {
        tick();
        tick();
        tick();
    }
}
`,
      out: '1 1\n1 2\n1 3\n',
    },
    lookup: {
      code: prog`
public class Main {
    static int x = 1;

    static int f() {
        return x;
    }

    static void g() {
        int x = 2;
        System.out.println(f() + " " + x);
    }

    public static void main(String[] args) {
        g();
    }
}
`,
      out: '1 2\n',
    },
  },
  breaks: {
    blocks: {
      code: prog`
public class Main {
    public static void main(String[] args) {
        for (int i = 1; i <= 3; i++) {
            int square = i * i;
            System.out.println(square);
        }
        System.out.println("last: " + square);
    }
}
`,
      kind: 'compile',
      line: [4, 7],
      shows: 'error: cannot find symbol\n  symbol:   variable square',
      match: 'cannot find symbol',
      why: 'square ended at the closing brace. The last line asks for a name that no longer exists.',
      fix: prog`
public class Main {
    public static void main(String[] args) {
        int square = 0;
        for (int i = 1; i <= 3; i++) {
            square = i * i;
            System.out.println(square);
        }
        System.out.println("last: " + square);
    }
}
`,
      out: '1\n4\n9\nlast: 9\n',
    },
    globals: {
      code: prog`
public class Main {
    static int i;

    static void row() {
        for (i = 0; i < 3; i++) System.out.print("*");
        System.out.println();
    }

    public static void main(String[] args) {
        for (i = 0; i < 3; i++) row();
    }
}
`,
      kind: 'wrong',
      line: [2, 5, 10],
      shows: '***\n',
      why: 'Both loops count with the same shared i, so row leaves it at 3 and main stops.',
      fix: prog`
public class Main {
    static void row() {
        for (int i = 0; i < 3; i++) System.out.print("*");
        System.out.println();
    }

    public static void main(String[] args) {
        for (int i = 0; i < 3; i++) row();
    }
}
`,
      out: '***\n***\n***\n',
    },
    shadowing: {
      code: prog`
public class Main {
    static int best = 0;

    static void report(int score) {
        if (score > best) {
            int best = score;
            System.out.println("new best " + best);
        }
    }

    public static void main(String[] args) {
        report(9);
        System.out.println("best " + best);
    }
}
`,
      kind: 'wrong',
      line: 6,
      shows: 'new best 9\nbest 0\n',
      why: 'The word int makes a second best. It gets the 9 and is gone at the brace.',
      fix: prog`
public class Main {
    static int best = 0;

    static void report(int score) {
        if (score > best) {
            best = score;
            System.out.println("new best " + best);
        }
    }

    public static void main(String[] args) {
        report(9);
        System.out.println("best " + best);
    }
}
`,
      out: 'new best 9\nbest 9\n',
    },
    lifetime: {
      code: prog`
public class Main {
    static int nextTicket() {
        int last = 0;
        last++;
        return last;
    }

    public static void main(String[] args) {
        System.out.println(nextTicket());
        System.out.println(nextTicket());
    }
}
`,
      kind: 'wrong',
      line: 3,
      shows: '1\n1\n',
      why: 'last is a local, so every call starts it at 0 again.',
      fix: prog`
public class Main {
    static int last = 0;

    static int nextTicket() {
        last++;
        return last;
    }

    public static void main(String[] args) {
        System.out.println(nextTicket());
        System.out.println(nextTicket());
    }
}
`,
      out: '1\n2\n',
    },
    lookup: {
      code: prog`
public class Main {
    public static void main(String[] args) {
        System.out.println(price);
        int price = 40;
    }
}
`,
      kind: 'compile',
      line: [3, 4],
      shows: 'error: cannot find symbol\n  symbol:   variable price',
      match: 'cannot find symbol',
      why: 'A name begins at the line that makes it. One line higher it is unknown.',
      fix: prog`
public class Main {
    public static void main(String[] args) {
        int price = 40;
        System.out.println(price);
    }
}
`,
      out: '40\n',
    },
  },
  arrange: {
    rows: {
      before: prog`
public class Main {
    public static void main(String[] args) {`,
      lines: [
        '        int total = 0;',
        '        for (int i = 1; i <= 2; i++) {',
        '            int row = 0;',
        '            for (int j = 1; j <= 3; j++) {',
        '                row += {{i * j|total|i}};',
        '            }',
        '            total += {{row|j|i}};',
        '        }',
        '        System.out.println(total);',
      ],
      after: prog`
    }
}
`,
      out: '18\n',
    },
    tickets: {
      before: prog`
public class Main {
`,
      lines: [
        '    static int last = {{0|1}};',
        '    static int nextTicket() {',
        '        {{last++|last = 1}};',
        '        return last;',
        '    }',
      ],
      after: prog`
    public static void main(String[] args) {
        for (int i = 0; i < 3; i++) System.out.println(nextTicket());
    }
}
`,
      out: '1\n2\n3\n',
    },
  },
  makes: {
    add: {
      starter: prog`
import java.util.Scanner;

public class Main {
    static int total = 0;

    static void add(int n) {
        // make the shared total grow by n
        total = n;
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        while (in.hasNextInt()) add(in.nextInt());
        System.out.println(total);
    }
}
`,
      idiom: 'Outside exercises, the total would belong to an object, not to the class.',
    },
    best: {
      starter: prog`
import java.util.Scanner;

public class Main {
    static int best = 0;

    static void look(int n) {
        int best = 0;
        if (n > best) best = n;
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        while (in.hasNextInt()) look(in.nextInt());
        System.out.println(best);
    }
}
`,
      idiom: '`best = Math.max(best, n);` says it in one line.',
    },
    highest: {
      starter: prog`
import java.util.Scanner;

public class Main {
    static int highest(int n) {
        // hand back the largest n of all calls so far
        return n;
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        while (in.hasNextInt()) System.out.println(highest(in.nextInt()));
    }
}
`,
      idiom: 'A `private static` field keeps the rest of the program out.',
    },
    marks: {
      starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int pupils = in.nextInt();
        int sum = 0;
        for (int p = 0; p < pupils; p++) {
            for (int k = 0; k < 3; k++) {
                int mark = in.nextInt();
                sum += mark;
            }
            System.out.println(sum);
        }
    }
}
`,
      idiom: 'Effective Java, item 57, says the same: declare a local where it is first used.',
    },
    limit: {
      starter: prog`
import java.util.Scanner;

public class Main {
    static int limit = 50;

    static int above(int speed, int allowed) {
        return speed > allowed ? speed - allowed : 0;
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int speed = in.nextInt();
        int school = in.nextInt();
        if (school == 1) {
            // in this room the limit is 30
            System.out.println(above(speed, limit));
        } else {
            System.out.println(above(speed, limit));
        }
        System.out.println(limit);
    }
}
`,
      idiom: 'A local may hide a field. `Main.limit` still reaches the outer one.',
    },
  },
  questions: {
    'sc-sh-out': { explain: 'f has an x of its own, which goes from 2 to 12 and is gone. The shared x is still 1.', code: prog`
static int x = 1;

static void f() {
    int x = 2;
    x += 10;
}

public static void main(String[] args) {
    f();
    System.out.println(x);
}` },
    'sc-sh-java': { answer: 1, explain: 'Java never lets a local hide another local: `variable x is already defined`. It may only hide a name of the class.' },
    'sc-sh-rust': { options: ['`best = 9;`', '`int best = 9;`', '`static int best = 9;`'], answer: 0, miss: ['', 'That would be a second best, and Java refuses it here.', 'static is not allowed on a local in Java.'], explain: 'No type in front, so it is the variable that already exists.' },
    'sc-look-start': { prompt: 'The class has a shared n, which is 1. A method first prints n, and one line later makes its own n = 2. What does the first line do?' },
    'sc-look-lexical': { code: prog`
static int x = 1;

static int f() { return x; }
static int g() {
    int x = 2;
    x++;
    return f();
}

public static void main(String[] args) {
    System.out.println(g());
}` },
  },
}
export default pack
