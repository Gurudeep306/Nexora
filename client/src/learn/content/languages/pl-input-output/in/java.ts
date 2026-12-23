import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Reading input and printing output in Java. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'java',
  animations: {
    'pl-io-streams': prog`
Scanner in =   // @start
  new Scanner(System.in);   // @start
String name = in.nextLine();   // @read
System.out.println(   // @write
  "Hello, " + name + "!");   // @write
`,
    'pl-io-lines': prog`
Scanner in =   // @start
  new Scanner(System.in);   // @start
String a = in.nextLine();   // @first
String b = in.nextLine();   // @second
System.out.println(b + " " + a);   // @print
`,
    'pl-io-numbers': prog`
Scanner in =   // @start
  new Scanner(System.in);   // @start
int a = in.nextInt();   // @a
int b = in.nextInt();   // @b
System.out.println(a + b);   // @print
`,
    'pl-io-width': prog`
System.out.printf("%4d%n", 7);   // @start,one
System.out.printf("%4d%n", 42);   // @two
System.out.printf("%4d%n", 365);   // @three,done
`,
    'pl-io-buffer': prog`
System.out.println(1);   // @slow1
System.out.println(2);   // @slow2
System.out.println(3);   // @slow3
out.println(1);   // @fill1
out.println(2);   // @fill2
out.println(3);   // @fill3
out.flush();   // @flush
`,
  },
  syntax: {
    'read-two': [
      'int a = ',
      ['in.nextInt()', 'the first number'],
      ';\nint b = ',
      ['in.nextInt()', 'the next one, after the space'],
      ';',
    ],
    'read-line': [
      ['new Scanner', 'a helper that reads'],
      '(',
      ['System.in', 'from the input'],
      ')\n',
      ['in.nextLine()', 'gives the next line'],
    ],
    trim: [
      's.',
      ['strip()', 'spaces and line ends at both ends go away'],
    ],
    'read-int': [
      'in.',
      ['nextInt()', 'skips spaces, then reads a whole number'],
    ],
    width: [
      'System.out.printf("',
      ['%', 'a gap'],
      ['4', 'at least 4 places wide'],
      ['d', 'for a whole number'],
      '%n", ',
      ['n', 'pushed to the right end'],
      ');',
    ],
    fast: [
      'var out = new ',
      ['PrintWriter', 'collects what you print'],
      '(System.out);\nout.println(n);\n',
      ['out.flush();', 'hands it all over at the end'],
    ],
  },
  bridge: {
    streams: {
      code: 'in.nextLine()\nSystem.out.println("hi")\nSystem.err.println("note")',
      rows: {
        line: { code: 'in.nextLine()', look: 'nextLine', note: 'in is a Scanner.' },
        out: { code: 'System.out.println("hi")', look: 'System.out' },
        err: { code: 'System.err.println("note")', look: 'System.err' },
      },
    },
    lines: {
      code: 'in.nextLine()',
      rows: {
        kept: { code: 'nextLine', look: 'nextLine', means: 'gone', note: 'The line end is gone.' },
        trim: { code: 's.strip()', look: 'strip' },
        end: { code: 'in.hasNextLine()', look: 'hasNextLine', note: 'Ask before you read.' },
      },
    },
    numbers: {
      code: 'int a = in.nextInt();\nint b = in.nextInt();',
      rows: {
        one: { code: 'in.nextInt()', look: 'nextInt' },
        two: { code: 'in.nextInt()', look: 'nextInt', note: 'Call it twice.' },
        bad: { code: 'InputMismatchException', look: 'InputMismatchException' },
        then: { code: 'in.nextLine()', look: 'nextLine', note: 'Call it once more first: the line end is still there.' },
      },
    },
    printing: {
      code: 'System.out.print(n)\na + " " + b\nSystem.out.printf("%4d%n", n);',
      rows: {
        stay: { code: 'System.out.print(n)', look: 'print', note: 'Without ln.' },
        between: { code: 'a + " " + b', look: 'a + " " + b', means: 'you', note: 'You write the space.' },
        width: { code: 'System.out.printf("%4d%n", n);', look: '%4d' },
      },
    },
    fast: {
      code: 'out.println(1);\nout.flush();',
      rows: {
        read: { code: 'BufferedReader', look: 'BufferedReader', note: 'Scanner is slow for large inputs.' },
        write: { code: 'PrintWriter', look: 'PrintWriter' },
        now: { code: 'out.flush()', look: 'flush' },
      },
    },
  },
  labs: {
    greet: {
      code: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        String name = in.nextLine();
        System.out.println("Hello, " + name + "!");
    }
}
`,
      out: 'Hello, Asha!\n',
    },
    swap: {
      code: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        String a = in.nextLine();
        String b = in.nextLine();
        System.out.println(b + " " + a);
    }
}
`,
      out: 'Goa Pune\n',
    },
    add: {
      code: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int a = in.nextInt();
        int b = in.nextInt();
        System.out.println(a + b);
    }
}
`,
      out: '42\n',
    },
    brackets: {
      code: prog`
public class Main {
    public static void main(String[] args) {
        System.out.printf("[%4d]%n", 42);
    }
}
`,
      out: '[  42]\n',
    },
    template: {
      code: prog`
import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.io.PrintWriter;
import java.util.StringTokenizer;

public class Main {
    public static void main(String[] args) throws java.io.IOException {
        BufferedReader in = new BufferedReader(new InputStreamReader(System.in));
        PrintWriter out = new PrintWriter(System.out);
        StringTokenizer st = new StringTokenizer(in.readLine());
        long a = Long.parseLong(st.nextToken());
        long b = Long.parseLong(st.nextToken());
        out.println(a * b);
        out.flush();
    }
}
`,
      out: '35\n',
    },
  },
  breaks: {
    judge: {
      code: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        System.out.println("Your name?");
        String name = in.nextLine();
        System.out.println("Hello, " + name + "!");
    }
}
`,
      line: 6,
      kind: 'wrong',
      shows: 'Your name?\nHello, Asha!\n',
      why: 'A judge gives the input and compares everything you print. "Your name?" was not asked for, so the answer counts as wrong.',
      fix: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        String name = in.nextLine();
        System.out.println("Hello, " + name + "!");
    }
}
`,
      out: 'Hello, Asha!\n',
    },
    greeting: {
      code: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        String name = in.next();
        System.out.println("Hello, " + name + "!");
    }
}
`,
      line: 6,
      kind: 'wrong',
      shows: 'Hello, Asha!\n',
      why: 'next() reads one word and stops at the space. nextLine() reads the whole line.',
      fix: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        String name = in.nextLine();
        System.out.println("Hello, " + name + "!");
    }
}
`,
      out: 'Hello, Asha Rao!\n',
    },
    'text-sum': {
      code: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        String a = in.next();
        String b = in.next();
        System.out.println(a + b);
    }
}
`,
      line: [6, 7],
      kind: 'wrong',
      shows: '45\n',
      why: 'a and b are texts, so + puts them side by side. Read them with nextInt.',
      fix: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int a = in.nextInt();
        int b = in.nextInt();
        System.out.println(a + b);
    }
}
`,
      out: '9\n',
    },
    'one-space': {
      code: prog`
public class Main {
    public static void main(String[] args) {
        int a = 3;
        int b = 4;
        System.out.println(a + ' ' + b);
    }
}
`,
      line: 5,
      kind: 'wrong',
      shows: '39\n',
      why: '\' \' in single quotes is a character with the code 32, and it was added. Use double quotes.',
      fix: prog`
public class Main {
    public static void main(String[] args) {
        int a = 3;
        int b = 4;
        System.out.println(a + " " + b);
    }
}
`,
      out: '3 4\n',
    },
    flush: {
      code: prog`
import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.io.PrintWriter;
import java.util.StringTokenizer;

public class Main {
    public static void main(String[] args) throws java.io.IOException {
        BufferedReader in = new BufferedReader(new InputStreamReader(System.in));
        PrintWriter out = new PrintWriter(System.out);
        StringTokenizer st = new StringTokenizer(in.readLine());
        long a = Long.parseLong(st.nextToken());
        long b = Long.parseLong(st.nextToken());
        out.println(a * b);
    }
}
`,
      line: 13,
      missing: true,
      kind: 'wrong',
      shows: '',
      why: 'The answer was collected and never handed over. Flush once, at the very end.',
      fix: prog`
import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.io.PrintWriter;
import java.util.StringTokenizer;

public class Main {
    public static void main(String[] args) throws java.io.IOException {
        BufferedReader in = new BufferedReader(new InputStreamReader(System.in));
        PrintWriter out = new PrintWriter(System.out);
        StringTokenizer st = new StringTokenizer(in.readLine());
        long a = Long.parseLong(st.nextToken());
        long b = Long.parseLong(st.nextToken());
        out.println(a * b);
        out.flush();
    }
}
`,
      out: '35\n',
    },
  },
  arrange: {
    multiply: {
      before: 'import java.io.BufferedReader;\nimport java.io.InputStreamReader;\nimport java.io.PrintWriter;\nimport java.util.StringTokenizer;\n\npublic class Main {\n    public static void main(String[] args) throws java.io.IOException {\n        BufferedReader in = new BufferedReader(new InputStreamReader(System.in));\n        PrintWriter out = new PrintWriter(System.out);\n        StringTokenizer st = new StringTokenizer(in.readLine());\n        long a = Long.parseLong(st.nextToken());',
      lines: [
        '        long b = Long.parseLong(st.nextToken());',
        '        out.println(a {{*|+|-}} b);',
        '        out.flush();',
      ],
      after: '    }\n}',
      out: '42\n',
    },
    double: {
      before: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner in = new Scanner(System.in);',
      lines: [
        '        int n = in.nextInt();',
        '        n = n * {{2|1|3}};',
        '        System.out.println(n);',
      ],
      after: '    }\n}',
      out: '42\n',
    },
  },
  makes: {
    welcome: {
      starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        String city = in.nextLine();
        System.out.println(city);
    }
}
`,
      idiom: '`Scanner` for small inputs; the last page of this stop has the fast way.',
    },
    surname: {
      starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        String first = in.nextLine();
        String last = in.nextLine();
        System.out.println(first + " " + last);
    }
}
`,
      idiom: 'Names such as `first` and `last` make the print line easy to check.',
    },
    area: {
      starter: prog`
public class Main {
    public static void main(String[] args) {
        int width = 3;
        int height = 4;
        System.out.println(width * height);
    }
}
`,
      idiom: '`nextInt` skips spaces and line ends by itself.',
    },
    column: {
      starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads a, b and c.
        Scanner in = new Scanner(System.in);
        int a = in.nextInt();
        int b = in.nextInt();
        int c = in.nextInt();

        System.out.println(a);
        System.out.println(b);
        System.out.println(c);
    }
}
`,
      idiom: '`%5d` for numbers, `%-10s` for names: most tables need no more.',
    },
    three: {
      starter: prog`
import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.io.PrintWriter;
import java.util.StringTokenizer;

public class Main {
    public static void main(String[] args) throws java.io.IOException {
        BufferedReader in = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(in.readLine());
        long a = Long.parseLong(st.nextToken());
        long b = Long.parseLong(st.nextToken());
        long c = Long.parseLong(st.nextToken());
        // print the sum through a PrintWriter, and hand it over
    }
}
`,
      idiom: '`try (PrintWriter out = …) { … }` hands over by itself, even after an error.',
    },
  },
  questions: {
  },
}
export default pack
