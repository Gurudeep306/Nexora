import { prog } from '../../prog'
import type { LangPack } from '../../pack'

const pack: LangPack = {
  lang: 'java',
  animations: {
    'pl-mem-stack': prog`
static int square(int n) {       // @squareIn
    int s = n * n;               // @squareRun
    return s;                    // @squareOut
}
static int cube(int n) {         // @cubeIn
    int c = n * n * n;           // @cubeRun
    return c;                    // @cubeOut
}
// in main
int x = square(a);               // @start
int y = cube(a);
System.out.println(x + y);       // @done`,
    'pl-mem-heap': prog`
static int[] squares(int n) {    // @call
    int[] xs = new int[n];       // @alloc
    for (int i = 0; i < n; i++)
        xs[i] = i * i;           // @fill
    return xs;                   // @ret
}
// in main
int[] s = squares(n);            // @start
System.out.println(s[n - 1]);    // @use
s = null;                        // @free`,
    'pl-mem-copy': prog`
int[] a = {1, 2, 3};             // @start
int[] b = a;                     // @copy
b[0] = x;                        // @change
System.out.println(
    a[0] + " " + b[0]);          // @read`,
    'pl-mem-free': prog`
static void work(int r) {
    int[] xs = {r, r};           // @make
}                                // @end
// in main
for (int r = 1; r <= rounds; r++) // @start
    work(r);
// the program goes on           // @done`,
    'pl-mem-depth': prog`
static int sum(int n) {          // @call,full
    if (n == 0) return 0;        // @base
    return n + sum(n - 1);       // @ret
}
// in main
System.out.println(sum(n));      // @start,done`,
  },
  syntax: {
    stack: [
      'static int square(',
      ['int n', 'one slot in this call’s frame'],
      ') {\n    ',
      ['int s', 'one more slot in the frame'],
      ' = n * n;\n    ',
      ['return s;', 'hands the value back; the frame ends'],
      '\n}',
    ],
    heap: [
      ['int[] xs', 'in the frame: only an arrow'],
      ' = ',
      ['new', 'ask for a block on the heap'],
      ' ',
      ['int[n]', 'room for n whole numbers, all 0'],
      ';',
    ],
    objects: [
      'int[] b = ',
      ['a', 'the arrow is copied: same array'],
      ';\nint[] c = ',
      ['a.clone()', 'a new array with the same numbers'],
      ';',
    ],
    cleanup: [
      ['xs', 'the variable that held the array'],
      ' = ',
      ['null', 'points nowhere now: one arrow fewer'],
      ';',
    ],
    depth: [
      'if (n == 0) ',
      ['return 0;', 'the stop: no further call'],
      '\nreturn ',
      ['n +', 'still to do, so this frame waits'],
      ' ',
      ['sum(n - 1)', 'one more frame'],
      ';',
    ],
  },
  bridge: {
    stack: {
      code: prog`
int total;
total = 0;
System.out.println(total);`,
      rows: {
        make: { code: 'int total;', look: 'int name' },
        read: { code: 'println(total)', look: 'read', means: 'refused', note: 'Refused: it might not have been initialized.' },
      },
    },
    heap: {
      code: prog`
int n = 3;
int[] xs = new int[n];
xs[0] = 5;
System.out.println(xs[0]);`,
      rows: {
        make: { code: 'new int[n]', look: 'new int[n]' },
        fresh: { code: '0', look: 'zeros' },
        back: { code: 'nothing to write', look: 'nothing' },
      },
    },
    objects: {
      code: prog`
int[] a = {1, 2, 3};
int[] b = a;
int[] c = a.clone();
b[0] = 9;`,
      rows: {
        assign: { code: 'b = a', look: 'b = a', means: 'shares', note: 'Two names, one array.' },
        copy: { code: 'a.clone()', look: 'clone()' },
        same: { code: 'a == b', look: '==', means: 'same block', note: 'Arrays.equals compares the numbers.' },
      },
    },
    cleanup: {
      code: prog`
static void work() {
    int[] xs = {1, 2, 3};
    System.out.println(xs[0]);
}`,
      rows: {
        who: { code: 'the collector', look: 'the language', means: 'collector' },
        when: { code: 'some time later', look: 'later' },
        early: { code: 'xs = null', look: 'name = nothing' },
      },
    },
    depth: {
      code: prog`
static int sum(int n) {
    if (n == 0) return 0;
    return n + sum(n - 1);
}`,
      rows: {
        says: { code: 'StackOverflowError', look: 'StackOverflowError' },
        room: { code: '1 MB', look: '1 MB', note: 'On most 64-bit systems, for each thread.' },
        catch: { code: 'catch (StackOverflowError e)', look: 'catch' },
      },
    },
  },
  labs: {
    stack: {
      code: prog`
public class Main {
    static int half(int n) {
        System.out.println("half in");
        int r = n / 2;
        System.out.println("half out");
        return r;
    }

    static int quarter(int n) {
        System.out.println("quarter in");
        int r = half(half(n));
        System.out.println("quarter out");
        return r;
    }

    public static void main(String[] args) {
        System.out.println(quarter(12));
    }
}
`,
      out: 'quarter in\nhalf in\nhalf out\nhalf in\nhalf out\nquarter out\n3\n',
    },
    heap: {
      code: prog`
public class Main {
    static int[] squares(int n) {
        int[] xs = new int[n];
        for (int i = 0; i < n; i++) xs[i] = i * i;
        return xs;
    }

    static void show(int[] xs) {
        StringBuilder line = new StringBuilder();
        for (int x : xs) line.append(x).append(' ');
        System.out.println(line.toString().trim());
    }

    public static void main(String[] args) {
        int[] s = squares(4);
        int[] t = squares(3);
        s[0] = 100;
        show(s);
        show(t);
    }
}
`,
      out: '100 1 4 9\n0 1 4\n',
    },
    objects: {
      code: prog`
public class Main {
    static void show(int[] xs) {
        System.out.println(xs[0] + " " + xs[1] + " " + xs[2]);
    }

    public static void main(String[] args) {
        int[] a = {1, 2, 3};
        int[] b = a;
        int[] c = a.clone();
        b[0] = 9;
        c[1] = 7;
        show(a);
        show(b);
        show(c);
    }
}
`,
      out: '9 2 3\n9 2 3\n1 7 3\n',
    },
    cleanup: {
      code: prog`
import java.util.ArrayList;
import java.util.List;

public class Main {
    public static void main(String[] args) {
        List<int[]> kept = new ArrayList<>();
        for (int round = 1; round <= 4; round++) {
            int[] block = new int[1000];
            if (round % 2 == 0) kept.add(block); // another arrow: this one stays
        }
        System.out.println(kept.size());
    }
}
`,
      out: '2\n',
    },
    depth: {
      code: prog`
public class Main {
    static int steps(int n) {
        if (n == 1) return 1;
        return 1 + steps(n / 2);
    }

    public static void main(String[] args) {
        System.out.println(steps(1_000_000));
    }
}
`,
      out: '20\n',
    },
  },
  breaks: {
    stack: {
      code: prog`
public class Main {
    static int addUp(int[] numbers) {
        int total;
        for (int n : numbers) total += n;
        return total;
    }

    public static void main(String[] args) {
        System.out.println(addUp(new int[] {1, 2, 3}));
    }
}
`,
      kind: 'compile',
      line: [4, 3],
      shows: 'error: variable total might not have been initialized',
      match: 'variable total might not have been initialized',
      why: 'The slot is there, but nothing was put in it. Java refuses to read it.',
      fix: prog`
public class Main {
    static int addUp(int[] numbers) {
        int total = 0;
        for (int n : numbers) total += n;
        return total;
    }

    public static void main(String[] args) {
        System.out.println(addUp(new int[] {1, 2, 3}));
    }
}
`,
      out: '6\n',
    },
    heap: {
      code: prog`
public class Main {
    static int[] xs;

    public static void main(String[] args) {
        xs[0] = 5;
        System.out.println(xs[0]);
    }
}
`,
      kind: 'runtime',
      line: [2, 5],
      shows: 'Exception in thread "main" java.lang.NullPointerException:\n  Cannot store to int array because "Main.xs" is null',
      match: 'Cannot store to int array because "Main.xs" is null',
      why: 'No array was ever made, so xs is null: an arrow to nothing.',
      fix: prog`
public class Main {
    static int[] xs = new int[3];

    public static void main(String[] args) {
        xs[0] = 5;
        System.out.println(xs[0]);
    }
}
`,
      out: '5\n',
    },
    objects: {
      code: prog`
public class Main {
    public static void main(String[] args) {
        int[] empty = {0, 0};
        int[][] grid = {empty, empty};
        grid[0][0] = 1;
        for (int[] row : grid) System.out.println(row[0] + " " + row[1]);
    }
}
`,
      kind: 'wrong',
      line: [4, 3],
      shows: '1 0\n1 0\n',
      why: 'Both rows of grid lead to the one array called empty, so both show the 1.',
      fix: prog`
public class Main {
    public static void main(String[] args) {
        int[][] grid = new int[2][2];   // two arrays of their own
        grid[0][0] = 1;
        for (int[] row : grid) System.out.println(row[0] + " " + row[1]);
    }
}
`,
      out: '1 0\n0 0\n',
    },
    cleanup: {
      code: prog`
import java.util.ArrayList;
import java.util.List;

public class Main {
    static final List<int[]> history = new ArrayList<>();

    static void handle() {
        int[] page = new int[1000]; // we only need the newest
        history.add(page);      
    }

    public static void main(String[] args) {
        for (int request = 0; request < 500; request++) handle();
        System.out.println("pages held: " + history.size());
    }
}
`,
      kind: 'wrong',
      line: 9,
      shows: 'pages held: 500\n',
      why: 'history still leads to every page, so none can be freed. With enough requests the memory runs out.',
      fix: prog`
import java.util.ArrayList;
import java.util.List;

public class Main {
    static final List<int[]> history = new ArrayList<>();

    static void handle() {
        int[] page = new int[1000];
        history.clear();         // the older page has no arrow any more
        history.add(page);
    }

    public static void main(String[] args) {
        for (int request = 0; request < 500; request++) handle();
        System.out.println("pages held: " + history.size());
    }
}
`,
      out: 'pages held: 1\n',
    },
    depth: {
      code: prog`
public class Main {
    static String countdown(int n) {
        if (n == 0) return "go";
        return n + " " + countdown(n - 2);
    }

    public static void main(String[] args) {
        System.out.println(countdown(5));
    }
}
`,
      kind: 'runtime',
      line: [3, 4],
      shows: 'Exception in thread "main" java.lang.StackOverflowError',
      match: 'java.lang.StackOverflowError',
      why: '5, 3, 1, −1, −3: the test for 0 is jumped over, so the calls never stop.',
      fix: prog`
public class Main {
    static String countdown(int n) {
        if (n <= 0) return "go";
        return n + " " + countdown(n - 2);
    }

    public static void main(String[] args) {
        System.out.println(countdown(5));
    }
}
`,
      out: '5 3 1 go\n',
    },
  },
  arrange: {
    own: {
      before: prog`
import java.util.Arrays;

public class Main {
    public static void main(String[] args) {`,
      lines: [
        '        int[] a = {1, 2, 3};',
        '        int[] b = {{a.clone()|a}};',
        '        b[0] = 9;',
        '        System.out.println(Arrays.toString(a));',
        '        System.out.println(Arrays.toString(b));',
      ],
      after: prog`
    }
}
`,
      free: [[2, 3]],
      out: '[1, 2, 3]\n[9, 2, 3]\n',
    },
    doubles: {
      before: prog`
public class Main {`,
      lines: [
        '    static int[] doubles(int n) {',
        '        int[] xs = {{new int[n]|null}};',
        '        for (int i = 0; i < n; i++) {',
        '            xs[i] = {{(i + 1) * 2|i * 2|i}};',
        '        }',
        '        return {{xs|n}};',
        '    }',
      ],
      after: prog`

    public static void main(String[] args) {
        int[] d = doubles(3);
        System.out.println(d[0] + " " + d[1] + " " + d[2]);
    }
}
`,
      out: '2 4 6\n',
    },
  },
  makes: {
    digits: {
      idiom: '`n /= 10` drops the last digit: dividing an int leaves an int.',
      starter: prog`
import java.util.Scanner;

public class Main {
    static int digitSum(int n) {
        // add the digits of n
        return n;
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int count = in.nextInt();
        for (int i = 0; i < count; i++) System.out.println(digitSum(in.nextInt()));
    }
}
`,
    },
    remember: {
      idiom: 'An `ArrayDeque` is quicker at both ends than a list.',
      starter: prog`
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

public class Main {
    static final List<int[]> held = new ArrayList<>();

    static void remember(int number) {
        int[] page = new int[1000];
        page[0] = number;
        held.add(page);
        // more than three? let the oldest go
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int count = in.nextInt();
        for (int i = 0; i < count; i++) remember(in.nextInt());
        for (int[] page : held) System.out.print(page[0] + " ");
        System.out.println();
    }
}
`,
    },
    countdown: {
      idiom: 'Making the array with `new int[n]` and filling it by position is the usual way.',
      starter: prog`
import java.util.Scanner;

public class Main {
    static int[] countdown(int n) {
        int[] xs = new int[n];
        // fill xs with n, n - 1, ..., 1
        return xs;
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        for (int x : countdown(in.nextInt())) System.out.print(x + " ");
        System.out.println();
    }
}
`,
    },
    raised: {
      idiom: '`Arrays.stream(marks).map(m -> m + 10).toArray()` hands back a new array.',
      starter: prog`
import java.util.Scanner;

public class Main {
    static int[] raised(int[] marks) {
        // this changes the old array; make a new one instead
        for (int i = 0; i < marks.length; i++) marks[i] += 10;
        return marks;
    }

    static void show(int[] xs) {
        for (int x : xs) System.out.print(x + " ");
        System.out.println();
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int[] marks = new int[in.nextInt()];
        for (int i = 0; i < marks.length; i++) marks[i] = in.nextInt();
        int[] fresh = raised(marks);
        show(marks);
        show(fresh);
    }
}
`,
    },
    fits: {
      idiom: '`/` between two ints drops the rest, and that is just what you need here.',
      starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int stack = in.nextInt(), frame = in.nextInt(), calls = in.nextInt();
        int fit = 0;  // how many frames fit?
        System.out.println(fit);
        System.out.println("fits");  // or too deep?
    }
}
`,
    },
  },
  questions: {
    'mem-stk-local': { code: prog`
static int tick() {
    int n = 10;
    n++;
    return n;
}

// in main
System.out.println(tick() + " " + tick() + " " + tick());` },
    'mem-obj-out': { code: prog`
int[] a = {1, 2, 3};
int[] b = a;
b[0] = 8;
System.out.println(a[0]);` },
    'mem-obj-copy': { miss: ['', 'A second name, still one list.', 'final only stops b from pointing elsewhere.'], options: ['`int[] b = a.clone();`', '`int[] b = a;`', '`final int[] b = a;`'], answer: 0, explain: 'clone makes a new array. final only stops b from pointing somewhere else.' },
  },
}
export default pack
