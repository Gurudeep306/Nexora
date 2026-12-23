import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Numbers and arithmetic in Java. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'java',
  animations: {
    'pl-num-limit': prog`
int n = 2147483646;   // @start
n = n + 1;   // @one
n = n + 1;   // @two
System.out.println(n);   // @print
`,
    'pl-num-share': prog`
int sweets = {=sweets};   // @start
int bags = sweets / {=bag};   // @group,bags
int left = sweets % {=bag};   // @left
System.out.println(   // @print
  bags + " " + left);   // @print
`,
    'pl-num-stored': prog`
double a = 0.1;   // @a
double b = 0.2;   // @b
double total = a + b;   // @sum
System.out.println(   // @want,compare
  total == 0.3);   // @want,compare
`,
    'pl-num-order': prog`
System.out.println(2 + 3 * 4);   // @plain,times,plus
System.out.println((2 + 3) * 4);   // @brackets,inside,then
`,
    'pl-num-convert': prog`
double x = 3.99;   // @start
(int) x   // @cut
Math.round(x)   // @round
Integer.parseInt("42")   // @text
`,
  },
  syntax: {
    big: [
      ['long', 'a wider whole number, 64 bits'],
      ' ',
      ['views', 'the name'],
      ' = ',
      ['3000000000', 'too big for int, fine here'],
      ['L', 'needed: without it Java reads an int'],
      ';',
    ],
    divide: [
      ['17', 'a whole number'],
      ' ',
      ['/', 'two whole numbers: keeps only the whole part'],
      ' ',
      ['5', 'into groups of this size'],
      '\n',
      ['17 % 5', 'what is left over: 2'],
    ],
    'round-print': [
      'System.out.printf("%',
      ['.2', 'two digits after the point'],
      ['f', 'a decimal number'],
      ['%n', 'a new line'],
      '", ',
      ['x', 'the value; it does not change itself'],
      ');',
    ],
    order: [
      ['(', 'brackets first, always'],
      ['40 * 3', 'then * and /'],
      ' + ',
      ['25', 'then + and -'],
      ')',
      ' * ',
      ['2', 'last here, because of the brackets'],
    ],
    cut: [
      ['(int)', 'turn what follows into a whole number'],
      ' ',
      ['x', 'a decimal: 3.99 becomes 3'],
    ],
  },
  bridge: {
    limits: {
      code: 'int seats = 72;\nlong views = 3000000000L;',
      rows: {
        usual: { code: 'int', look: 'int', means: '32', note: 'Up to about 2.1 billion.' },
        big: { code: 'long', look: 'long' },
        past: { code: 'rolls over', look: 'rolls over', note: 'No message.' },
      },
    },
    division: {
      code: '7 / 2\n7.0 / 2\n-7 % 2',
      rows: {
        whole: { code: '7 / 2', look: '7 / 2', means: '3' },
        slash: { code: '7 / 2', look: '7 / 2', means: '3', note: 'Gives 3. Write 7.0 to get 3.5.' },
        minus: { code: '-7 % 2', look: '-7 % 2', means: 'trunc', note: 'Gives -1: the answer takes the sign of the 7.' },
      },
    },
    decimals: {
      code: 'System.out.printf("%.2f%n", x);',
      rows: {
        type: { code: 'double', look: 'double' },
        two: { code: 'System.out.printf("%.2f%n", x);', look: 'printf' },
        near: { code: 'Math.abs(a - b) < 1e-9', look: 'Math.abs' },
      },
    },
    operators: {
      code: 'Math.pow(5, 2)\nMath.sqrt(25)',
      rows: {
        power: { code: 'Math.pow(5, 2)', look: 'Math.pow', note: 'Gives a double.' },
        root: { code: 'Math.sqrt(25)', look: 'Math.sqrt' },
        caret: { code: '5 ^ 2', look: '5 ^ 2', note: 'Not a power: it gives 7. It works on bits, the next stop.' },
      },
    },
    conversions: {
      code: '(int) x\nMath.round(x)\n(double) n\nInteger.parseInt("42")',
      rows: {
        cut: { code: '(int) x', look: '(int) x' },
        round: { code: 'Math.round(x)', look: 'Math.round(x)', note: 'Math.round(-2.5) gives -2: halves go up.' },
        back: { code: '(double) n', look: '(double) n' },
        text: { code: 'Integer.parseInt("42")', look: 'Integer.parseInt("42")' },
      },
    },
  },
  labs: {
    limit: {
      code: prog`
public class Main {
    public static void main(String[] args) {
        int n = 2147483647;
        n = n + 1;
        System.out.println(n);
    }
}
`,
      out: '-2147483648\n',
    },
    share: {
      code: prog`
public class Main {
    public static void main(String[] args) {
        System.out.println(23 / 4);
        System.out.println(23 % 4);
    }
}
`,
      out: '5\n3\n',
    },
    equal: {
      code: prog`
public class Main {
    public static void main(String[] args) {
        double a = 0.1;
        double b = 0.2;
        System.out.println(a + b == 0.3);
    }
}
`,
      out: 'false\n',
    },
    'left-to-right': {
      code: prog`
public class Main {
    public static void main(String[] args) {
        System.out.println(10 - 4 - 3);
        System.out.println(2 + 6 * 5);
    }
}
`,
      out: '3\n32\n',
    },
    cut: {
      code: prog`
public class Main {
    public static void main(String[] args) {
        double x = 3.99;
        double y = -3.99;
        System.out.println((int) x + " " + (int) y);
    }
}
`,
      out: '3 -3\n',
    },
  },
  breaks: {
    'too-big': {
      code: prog`
public class Main {
    public static void main(String[] args) {
        int a = 50000;
        System.out.println(a * a);
    }
}
`,
      line: [3, 4],
      kind: 'wrong',
      shows: '-1794967296\n',
      why: 'The answer, 2500000000, doesn\'t fit in an int, so it rolled over. Use long.',
      fix: prog`
public class Main {
    public static void main(String[] args) {
        long a = 50000;
        System.out.println(a * a);
    }
}
`,
      out: '2500000000\n',
    },
    half: {
      code: prog`
public class Main {
    public static void main(String[] args) {
        System.out.println(7 / 2);
    }
}
`,
      line: 3,
      kind: 'wrong',
      shows: '3\n',
      why: 'Both numbers are whole, so the answer is whole too, and .5 is thrown away. Give the numbers a decimal point.',
      fix: prog`
public class Main {
    public static void main(String[] args) {
        System.out.println(7.0 / 2.0);
    }
}
`,
      out: '3.5\n',
    },
    money: {
      code: prog`
public class Main {
    public static void main(String[] args) {
        double price = 1.1;
        System.out.println(price * 3);
    }
}
`,
      line: [3, 4],
      kind: 'wrong',
      shows: '3.3000000000000003\n',
      why: '1.1 can\'t be stored exactly, and multiplying makes the tiny error visible. Count money in paise, as whole numbers.',
      fix: prog`
public class Main {
    public static void main(String[] args) {
        int paise = 110;
        System.out.println(paise * 3);
    }
}
`,
      out: '330\n',
    },
    caret: {
      code: prog`
public class Main {
    public static void main(String[] args) {
        System.out.println(5 ^ 2);
    }
}
`,
      line: 3,
      kind: 'wrong',
      shows: '7\n',
      why: '^ looks like a power sign, but it combines bits. To square a number, multiply it by itself.',
      fix: prog`
public class Main {
    public static void main(String[] args) {
        System.out.println(5 * 5);
    }
}
`,
      out: '25\n',
    },
    late: {
      code: prog`
public class Main {
    public static void main(String[] args) {
        int total = 145;
        System.out.println((double) (total / 2));
    }
}
`,
      line: 4,
      kind: 'wrong',
      shows: '72.0\n',
      why: 'The whole division ran first and had already lost the .5. Convert first, then divide.',
      fix: prog`
public class Main {
    public static void main(String[] args) {
        int total = 145;
        System.out.println((double) total / 2);
    }
}
`,
      out: '72.5\n',
    },
  },
  arrange: {
    average: {
      before: 'public class Main {\n    public static void main(String[] args) {\n        int a = 70;\n        int b = 85;',
      lines: [
        '        int total = a + b;',
        '        double average = total / {{2.0|2|20}};',
        '        System.out.println(average);',
      ],
      after: '    }\n}',
      out: '77.5\n',
    },
    digits: {
      before: 'public class Main {\n    public static void main(String[] args) {\n        int n = 472;',
      lines: [
        '        int last = n % {{10|100|2}};',
        '        int rest = n / 10;',
        '        System.out.println(rest + " " + last);',
      ],
      after: '    }\n}',
      out: '47 2\n',
      free: [[0, 1]],
    },
  },
  makes: {
    century: {
      starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads days.
        Scanner in = new Scanner(System.in);
        int days = in.nextInt();

        int seconds = days * 24 * 60 * 60;
        System.out.println(seconds);
    }
}
`,
      idiom: 'Times are kept in a `long` everywhere in Java: `System.currentTimeMillis()` returns one.',
    },
    hours: {
      starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads minutes.
        Scanner in = new Scanner(System.in);
        int minutes = in.nextInt();

        System.out.println(minutes);
    }
}
`,
      idiom: '`/` and `%` for a sum like this; `Duration.ofMinutes(500)` when a program is full of times.',
    },
    average: {
      starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads a, b and c.
        Scanner in = new Scanner(System.in);
        double a = in.nextDouble();
        double b = in.nextDouble();
        double c = in.nextDouble();

        System.out.println(a + b + c);
    }
}
`,
      idiom: 'Round only when you print. Keep the full value for every sum that follows.',
    },
    'two-orders': {
      starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads price and delivery.
        Scanner in = new Scanner(System.in);
        int price = in.nextInt();
        int delivery = in.nextInt();

        System.out.println(price * 3 + delivery * 2);
    }
}
`,
      idiom: 'Give the order a name first, `order = price * 3 + delivery`, then print `order * 2`. No brackets needed.',
    },
    percent: {
      starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads right and total.
        Scanner in = new Scanner(System.in);
        int right = in.nextInt();
        int total = in.nextInt();

        System.out.println(right / total);
    }
}
`,
      idiom: 'To print the sign too, type it twice: `printf("%d%%%n", p)`.',
    },
  },
  questions: {
    'pn-div-clock': { code: 'System.out.println((9 + 5) % 12);' },
    'pn-op-trace': { code: 'System.out.println(20 - 2 * (3 + 4));' },
  },
}
export default pack
