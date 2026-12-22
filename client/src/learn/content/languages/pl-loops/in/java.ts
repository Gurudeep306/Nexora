import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Loops in Java. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'java',
  animations: {
    'pl-loop-ring': {
      code: prog`
int n = {=n};                   // @start
while (n > 0) {              // @test,stop
    System.out.println(n);   // @body
    n--;                     // @step
}
System.out.println("go!");   // @after
`,
      words: { before: 'int n = {n};', test: 'n > 0', body: 'println(n)', step: 'n--;', after: 'println("go!")' },
    },
    'pl-loop-do': {
      code: prog`
int count = 0;               // @start
do {
    count++;                 // @body
    n /= 10;              // @step
} while (n > 0);             // @test
System.out.println(count);   // @after
`,
      words: { before: 'int count = 0;', body: 'count++;', step: 'n /= 10;', test: 'n > 0', after: 'println(count)' },
    },
    'pl-loop-for': {
      code: prog`
for (int i = 0;              // @start
     i < n;                  // @test,exit
     i++) {                  // @step
    System.out.println(i);   // @body
}
// the next line   @after
`,
      words: { before: 'int i = 0', test: 'i < {n}', body: 'println(i)', step: 'i++', after: 'the next line' },
    },
    'pl-loop-each': prog`
int total = 0;               // @start
for (int m : marks) {        // @next
    total += m;              // @add
}
System.out.println(total);   // @after
`,
    'pl-loop-jump': {
      code: prog`
int total = 0;               // @start
for (int v : values) {       // @next
    if (v == 0) continue;    // @look,skip
    if (v < 0) break;        // @stop
    total += v;              // @add
}
System.out.println(total);   // @after
`,
      words: { before: 'int total = 0;', next: 'int v : values', look: 'if (v …)', add: 'total += v;', after: 'println(total)' },
    },
    'pl-loop-grid': prog`
for (int r = 0; r < 3; r++) {     // @start,row
  for (int c = 0; c < 3; c++) {   // @look
    if (grid[r][c] == x) {
      System.out.println(r);      // @hit
      break;
    }
  }
}                                 // @after
`,
    'pl-loop-max': prog`
int best = a[0];            // @start
for (int x : a) {
    if (x > best) {         // @cmp,hold
        best = x;           // @new
    }
}
System.out.println(best);   // @done
`,
  },
  syntax: {
    while: [
      ['while', 'go round again as long as the test is true'],
      ' (',
      ['n > 0', 'the test: asked before every pass'],
      ') ',
      ['{', 'the body starts'],
      '\n    ',
      ['System.out.println(n);', 'the body: what repeats'],
      '\n    ',
      ['n--;', 'the update: one less'],
      '\n',
      ['}', 'the body ends: back to the test'],
    ],
    for: [
      ['for', 'three parts, with a semicolon between them'],
      ' (',
      ['int i = 0', 'the start: runs once, before everything'],
      '; ',
      ['i < 5', 'the test: asked before every pass'],
      '; ',
      ['i++', 'the step: runs after every pass'],
      ') {\n    ',
      ['System.out.println(i);', 'the body: runs five times, for 0 to 4'],
      '\n}',
    ],
    list: [
      ['int[] marks = {72, 35, 90};', 'three numbers in a row, under one name'],
      '\n',
      ['marks[0]', 'the first one, 72: places count from 0'],
      '\n',
      ['marks[1]', 'the second one, 35'],
      '\n',
      ['marks.length', 'how many there are: 3'],
    ],
    each: [
      ['for', 'once for every item'],
      ' (',
      ['int m', 'the item of this pass: a copy'],
      ' ',
      [':', 'take them from here'],
      ' ',
      ['marks', 'the array to walk'],
      ') {\n    ',
      ['total += m;', 'the body uses the item, no position needed'],
      '\n}',
    ],
    jumps: [
      'for (int v : values) {\n    if (v == 0) ',
      ['continue;', 'skip the rest of this pass; take the next item'],
      '\n    if (v < 0) ',
      ['break;', 'leave the loop now'],
      '\n    ',
      ['total += v;', 'reached only when neither happened'],
      '\n}',
    ],
    largest: [
      ['int best = a[0];', 'true at the start: one item, and it is the largest'],
      '\n',
      ['for (int x : a) {', 'look at one more item each pass'],
      '\n    ',
      ['if (x > best) {', 'would the sentence be false now?'],
      '\n        ',
      ['best = x;', 'make it true again'],
      '\n    }\n',
      ['}', 'every item was looked at, so it is the answer'],
    ],
  },
  bridge: {
    while: {
      code: 'while (n > 0) {\n    System.out.println(n);\n    n--;\n}',
      rows: {
        test: { code: 'while (n > 0)', look: 'while()' },
        block: { code: '{ … }', look: 'braces' },
        step: { code: 'n--', look: '--' },
        tenth: { code: 'n / 10', look: '/', means: 'whole' },
        forever: { code: 'while (true)', look: 'while(true)' },
      },
    },
    for: {
      code: 'for (int i = 0; i < 5; i++) {\n    System.out.println(i);\n}',
      rows: {
        up: { code: 'int i = 0; i < 5; i++', look: ';int' },
        both: { code: 'int i = 1; i <= 5; i++', look: ';int' },
        down: { code: 'int i = 5; i > 0; i--', look: ';int' },
        twos: { code: 'int i = 0; i < 10; i += 2', look: ';int' },
        inside: { code: 'i += 2', look: '+=', means: 'jumps', note: 'It works, and it jumps ahead. It also hides how the loop counts.' },
      },
    },
    each: {
      code: 'for (int m : marks) {\n    total += m;\n}',
      rows: {
        item: { code: 'for (int m : marks)', look: 'for:' },
        index: { code: 'for (int i = 0; i < marks.length; i++)', look: 'count', note: 'Count the positions. The item is `marks[i]`.' },
        letters: { code: 'for (char ch : word.toCharArray())', look: 'toCharArray' },
        change: { code: 'm = 0', look: 'assign', means: 'copy', note: 'm is a copy, so the array stays as it was. Write `marks[i] = 0`.' },
      },
    },
    jumps: {
      code: 'for (int v : values) {\n    if (v == 0) continue;\n    if (v < 0) break;\n    total += v;\n}',
      rows: {
        break: { code: 'break;', look: 'break' },
        continue: { code: 'continue;', look: 'continue' },
        label: { code: 'break rows;', look: 'label', note: 'Name the outer loop first: `rows: for (…)`.' },
        else: { none: true, instead: 'Set a flag before `break` and test it after the loop.' },
        value: { none: true, instead: 'Keep the value in a variable, then `break`.' },
      },
    },
    largest: {
      code: 'int best = a[0];\nfor (int x : a) {\n    if (x > best) best = x;\n}',
      rows: {
        built: { code: 'Arrays.stream(a).max().getAsInt()', look: 'stream' },
        lowest: { code: 'Integer.MIN_VALUE', look: 'MIN_VALUE' },
      },
    },
  },
  labs: {
    digits: {
      code: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        int n = new Scanner(System.in).nextInt();
        int digits = 0;
        while (n > 0) {
            digits++;
            n /= 10;
        }
        System.out.println("digits: " + digits);
    }
}
`,
      out: 'digits: 4\n',
    },
    'digits-zero': {
      code: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        int n = new Scanner(System.in).nextInt();
        int digits = 0;
        do {
            digits++;
            n /= 10;
        } while (n > 0);
        System.out.println("digits: " + digits);
    }
}
`,
      out: 'digits: 1\n',
    },
    evens: {
      code: prog`
public class Main {
    public static void main(String[] args) {
        for (int i = 0; i < 10; i += 2) {
            System.out.println(i);
        }
    }
}
`,
      out: '0\n2\n4\n6\n8\n',
    },
    passed: {
      code: prog`
public class Main {
    public static void main(String[] args) {
        int[] marks = {72, 35, 90, 58};
        int passed = 0;
        for (int m : marks) {
            if (m >= 40) passed++;
        }
        System.out.println("passed " + passed + " of " + marks.length);
    }
}
`,
      out: 'passed 3 of 4\n',
    },
    'skip-stop': {
      code: prog`
public class Main {
    public static void main(String[] args) {
        int[] values = {4, 0, 7, -2, 5};
        int sum = 0;
        for (int v : values) {
            if (v == 0) continue;
            if (v < 0) break;
            sum += v;
        }
        System.out.println("sum " + sum);
    }
}
`,
      out: 'sum 11\n',
    },
    grid: {
      code: prog`
public class Main {
    public static void main(String[] args) {
        int[][] grid = {{1, 2, 3}, {4, 8, 6}, {7, 8, 9}};
        rows:                            // a name for the outer loop
        for (int r = 0; r < 3; r++) {
            for (int c = 0; c < 3; c++) {
                if (grid[r][c] == 8) {
                    System.out.println("row " + r + ", column " + c);
                    break rows;          // leaves both loops
                }
            }
        }
    }
}
`,
      out: 'row 1, column 1\n',
    },
    tie: {
      code: prog`
public class Main {
    public static void main(String[] args) {
        int[] a = {5, 9, 2, 9};
        int first = 0, last = 0;
        for (int i = 1; i < a.length; i++) {
            if (a[i] > a[first]) first = i;
            if (a[i] >= a[last]) last = i;
        }
        System.out.println("first " + first);
        System.out.println("last " + last);
    }
}
`,
      out: 'first 1\nlast 3\n',
    },
    collatz: {
      code: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        int n = new Scanner(System.in).nextInt();
        int passes = 0;
        while (n != 1) {
            if (n % 2 == 0) n = n / 2;
            else n = 3 * n + 1;
            passes++;
        }
        System.out.println("passes: " + passes);
    }
}
`,
      out: 'passes: 8\n',
    },
  },
  breaks: {
    'no-update': {
      code: prog`
public class Main {
    public static void main(String[] args) {
        int n = 3;
        while (n > 0) {
            System.out.println(n);
        }
        System.out.println("go!");
    }
}
`,
      line: 5,
      missing: true,
      kind: 'forever',
      shows: '3\n3\n3\n3\n3\n3\n3\n3\n',
      why: 'n is 3 for ever, so the test is always true. Something in the body has to change n.',
      fix: prog`
public class Main {
    public static void main(String[] args) {
        int n = 3;
        while (n > 0) {
            System.out.println(n);
            n--;
        }
        System.out.println("go!");
    }
}
`,
      out: '3\n2\n1\ngo!\n',
    },
    'off-by-one': {
      code: prog`
public class Main {
    public static void main(String[] args) {
        int total = 0;
        for (int i = 1; i < 5; i++) {
            total += i;
        }
        System.out.println(total);
    }
}
`,
      line: 4,
      kind: 'wrong',
      shows: '10\n',
      why: 'i < 5 is false when i is 5, so the 5 was never added.',
      fix: prog`
public class Main {
    public static void main(String[] args) {
        int total = 0;
        for (int i = 1; i <= 5; i++) {
            total += i;
        }
        System.out.println(total);
    }
}
`,
      out: '15\n',
    },
    position: {
      code: prog`
public class Main {
    public static void main(String[] args) {
        int[] marks = {72, 35, 90};
        for (int m : marks) {
            System.out.println(marks[m]);
        }
    }
}
`,
      line: 5,
      kind: 'runtime',
      shows: 'Exception in thread "main" java.lang.ArrayIndexOutOfBoundsException: Index 72 out of bounds for length 3\n\tat Main.main(Main.java:5)\n',
      match: 'Index 72 out of bounds for length 3',
      why: 'm is already the item, 72. `marks[72]` asks for a place that does not exist.',
      fix: prog`
public class Main {
    public static void main(String[] args) {
        int[] marks = {72, 35, 90};
        for (int m : marks) {
            System.out.println(m);
        }
    }
}
`,
      out: '72\n35\n90\n',
    },
    'skipped-update': {
      code: prog`
public class Main {
    public static void main(String[] args) {
        int i = 0;
        while (i < 5) {
            if (i == 2) continue;
            System.out.println(i);
            i++;
        }
    }
}
`,
      line: [5, 7],
      kind: 'forever',
      shows: '0\n1\n',
      why: 'At 2, `continue` jumps over `i++` too. i stays 2, and the loop goes round in silence.',
      fix: prog`
public class Main {
    public static void main(String[] args) {
        for (int i = 0; i < 5; i++) {
            if (i == 2) continue;
            System.out.println(i);
        }
    }
}
`,
      out: '0\n1\n3\n4\n',
    },
    'from-zero': {
      code: prog`
public class Main {
    public static void main(String[] args) {
        int[] a = {-8, -3, -5};
        int best = 0;
        for (int x : a) {
            if (x > best) best = x;
        }
        System.out.println(best);
    }
}
`,
      line: 4,
      kind: 'wrong',
      shows: '0\n',
      why: '0 is not in the list. "best is the largest so far" was false from the start, and nothing ever beat it.',
      fix: prog`
public class Main {
    public static void main(String[] args) {
        int[] a = {-8, -3, -5};
        int best = a[0];
        for (int x : a) {
            if (x > best) best = x;
        }
        System.out.println(best);
    }
}
`,
      out: '-3\n',
    },
  },
  arrange: {
    halves: {
      before: 'public class Main {\n    public static void main(String[] args) {',
      lines: ['        int n = 100;', '        while ({{n > 0|n < 0}}) {', '            System.out.println(n);', '            n = {{n / 2|n - 2}};', '        }'],
      after: '    }\n}',
      out: '100\n50\n25\n12\n6\n3\n1\n',
    },
    countdown: {
      before: 'public class Main {\n    public static void main(String[] args) {',
      lines: ['        for (int i = {{5|1}}; {{i > 0|i > 1}}; i--) {', '            System.out.println(i);', '        }', '        System.out.println("go!");'],
      after: '    }\n}',
      out: '5\n4\n3\n2\n1\ngo!\n',
    },
    total: {
      before: 'public class Main {\n    public static void main(String[] args) {\n        int[] marks = {72, 35, 90, 58};',
      lines: ['        int total = {{0|1}};', '        for (int m : marks) {', '            total {{+=|=}} m;', '        }', '        System.out.println(total);'],
      after: '    }\n}',
      out: '255\n',
    },
    search: {
      before: 'public class Main {\n    public static void main(String[] args) {\n        int[] a = {3, 8, 5, 9};',
      lines: ['        for (int v : a) {', '            if (v {{>|<}} 5) {', '                System.out.println(v);', '                {{break|continue}};', '            }'],
      after: '        }\n    }\n}',
      out: '8\n',
    },
    smallest: {
      before: 'public class Main {\n    public static void main(String[] args) {\n        int[] a = {31, 12, 74, 55};',
      lines: ['        int best = {{a[0]|0}};', '        for (int x : a) {', '            if (x {{<|>}} best) best = x;', '        }', '        System.out.println(best);'],
      after: '    }\n}',
      out: '12\n',
    },
  },
  makes: {
    doubling: { starter: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        int goal = new Scanner(System.in).nextInt();\n\n        // your code here\n    }\n}\n', idiom: '`money *= 2` and `days++`: the short forms are what everyone writes.' },
    table: { starter: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        int n = new Scanner(System.in).nextInt();\n\n        // your code here\n    }\n}\n', idiom: '`i <= 5` when the end counts, `i < n` when you count from 0.' },
    above: { starter: 'import java.util.ArrayList;\nimport java.util.List;\nimport java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner in = new Scanner(System.in);\n        List<Integer> temps = new ArrayList<>();\n        while (in.hasNextInt()) temps.add(in.nextInt());\n\n        // your code here\n    }\n}\n', idiom: '`for (int t : temps)`: no positions when you only need the items.' },
    'first-negative': { starter: 'import java.util.ArrayList;\nimport java.util.List;\nimport java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner in = new Scanner(System.in);\n        List<Integer> xs = new ArrayList<>();\n        while (in.hasNextInt()) xs.add(in.nextInt());\n\n        // your code here\n    }\n}\n', idiom: '`int at = -1` is the usual “not found”; Java’s own `indexOf` answers −1 too.' },
    streak: { starter: 'import java.util.ArrayList;\nimport java.util.List;\nimport java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner in = new Scanner(System.in);\n        List<Integer> days = new ArrayList<>();\n        while (in.hasNextInt()) days.add(in.nextInt());\n\n        // your code here\n    }\n}\n', idiom: '`best = Math.max(best, now);` says it in one line.' },
  },
  questions: {
    'lp-while-count': { code: 'int n = 50;\nwhile (n > 1) {\n    n = n / 2;\n}' },
    'lp-while-forever': { code: 'int i = 1;\nwhile (i != 10) {\n    i += 2;\n}' },
    'lp-for-range': { code: 'for (int i = 2; i < 10; i += 3) {\n    System.out.println(i);\n}' },
    'lp-each-index': { options: ['for (int i = 0; i < marks.length; i++)', 'for (int m : marks)', 'for (int i : marks)'], miss: ['', 'This gives the items and never says where they are.', 'Naming it i does not help: it still gets the item.'], explain: 'Count the positions; the item is marks[i]. The second form gives the items and never says where they are.' },
    'lp-each-js': { code: 'for (int x : new int[]{10, 20}) {\n    System.out.println(x);\n}' },
    'lp-brk-trace': { code: 'int s = 0;\nfor (int v : new int[]{3, -1, 4, 0, 6, 2}) {\n    if (v < 0) continue;\n    if (v == 0) break;\n    s += v;\n}\nSystem.out.println(s);' },
    'lp-brk-inner': { code: 'for (int r = 0; r < 3; r++) {\n    for (int c = 0; c < 3; c++) {\n        if (c == 1) break;\n        System.out.println(r + " " + c);\n    }\n}' },
  },
}
export default pack
