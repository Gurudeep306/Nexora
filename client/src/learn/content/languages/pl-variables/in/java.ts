import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Variables, values and types in Java. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'java',
  animations: {
    'pl-var-copy': prog`
int age = 19;   // @make
int copy = age;   // @copy
age = 30;   // @change
System.out.println(   // @print
  age + " " + copy);   // @print
`,
    'pl-var-swap': prog`
int a = {=a};   // @start
int b = {=b};
int temp = a;   // @save
a = b;   // @move
b = temp;   // @back
System.out.println(a + " " + b);   // @print
`,
    'pl-var-types': prog`
int age = 19;   // @age
double price = 99.5;   // @price
String name = "Asha";   // @name
boolean passed = true;   // @passed
`,
    'pl-var-locked': prog`
final int SEATS = 72;   // @make
System.out.println(SEATS);   // @read
SEATS = 80;   // @change
System.out.println(SEATS);   // @end
`,
    'pl-var-names': prog`
int bestScore = 92;   // @good
int 2nd_score = 85;   // @digit
int best score = 92;   // @space
int return = 90;   // @kept
`,
  },
  syntax: {
    make: [
      ['int', 'the type: a whole number'],
      ' ',
      ['age', 'the name you choose'],
      ' ',
      ['=', 'store: puts the value on the right in the name'],
      ' ',
      ['19', 'the value, worked out first'],
      [';', 'ends the statement'],
    ],
    update: [
      ['total', 'the same name again: its value is replaced'],
      ' ',
      ['=', 'store; it does not ask "are they equal?"'],
      ' ',
      ['total + 5', 'worked out first, with the old value'],
      [';', 'ends the statement'],
    ],
    typed: [
      ['double', 'the type: a number with a decimal point'],
      ' ',
      ['price', 'the name'],
      ' = ',
      ['99.5', 'the point makes it a decimal number'],
      ';',
    ],
    constant: [
      ['final', 'may be given a value only once'],
      ' int ',
      ['SEATS', 'the name in capitals: it never changes'],
      ' = ',
      ['72', 'the value it keeps'],
      ';',
    ],
    name: [
      'int ',
      ['bestScore', 'says what it holds; capitals join the words'],
      ' = ',
      ['92', 'the value'],
      ';',
    ],
  },
  bridge: {
    idea: {
      code: 'int age = 19;\nage = 20;\nSystem.out.println(age);',
      rows: {
        make: { code: 'int age = 19;', look: 'int x = 1' },
        change: { code: 'age = 20;', look: 'x = 2' },
        show: { code: 'System.out.println(age);', look: 'System.out.println' },
      },
    },
    declare: {
      code: 'total = total + 5;\ntotal += 5;\ntotal++;',
      rows: {
        add: { code: 'total += 5;', look: 'x += 5' },
        one: { code: 'total++;', look: 'x++' },
        empty: { code: 'int total;', look: 'int x', means: 'refused', note: 'Reading it before you store something is an error.' },
      },
    },
    types: {
      code: 'int age = 19;\ndouble price = 99.5;\nString name = "Asha";\nboolean passed = true;',
      rows: {
        whole: { code: 'int', look: 'int' },
        decimal: { code: 'double', look: 'double' },
        text: { code: 'String', look: 'String', note: 'Capital S: String is a class.' },
        truth: { code: 'true, false', look: 'true' },
        infer: { code: 'var age = 19;', look: 'var x = 1', means: 'fixed', note: 'Its type is fixed from then on.' },
      },
    },
    constants: {
      code: 'final int SEATS = 72;\nSystem.out.println(SEATS);',
      rows: {
        make: { code: 'final int SEATS = 72;', look: 'final int' },
        change: { code: 'error: cannot assign a value to final variable', look: 'error: cannot assign a value to final variable', note: 'Refused before anything runs.' },
      },
    },
    names: {
      code: 'int bestScore = 92;\nfinal int MAX_SCORE = 100;',
      rows: {
        var: { code: 'bestScore', look: 'bestScore' },
        const: { code: 'MAX_SCORE', look: 'MAX_SCORE' },
        case: { code: 'score, Score', look: 'score, Score', note: 'Two different names, in every language.' },
      },
    },
  },
  labs: {
    copy: {
      code: prog`
public class Main {
    public static void main(String[] args) {
        int a = 5;
        int b = a;
        a = 9;
        System.out.println(a + " " + b);
    }
}
`,
      out: '9 5\n',
    },
    trace: {
      code: prog`
public class Main {
    public static void main(String[] args) {
        int x = 3;
        x = x + 4;
        x = x * 2;
        System.out.println(x);
    }
}
`,
      out: '14\n',
    },
    'number-or-text': {
      code: prog`
public class Main {
    public static void main(String[] args) {
        System.out.println(1 + 1);
        System.out.println("1 + 1");
    }
}
`,
      out: '2\n1 + 1\n',
    },
    'one-place': {
      code: prog`
public class Main {
    public static void main(String[] args) {
        final int PRICE = 50;
        System.out.println(PRICE * 2);
        System.out.println(PRICE * 5);
    }
}
`,
      out: '100\n250\n',
    },
    capitals: {
      code: prog`
public class Main {
    public static void main(String[] args) {
        final int SCORE = 100;
        int score = 64;
        System.out.println(score);
        System.out.println(SCORE);
    }
}
`,
      out: '64\n100\n',
    },
  },
  breaks: {
    quoted: {
      code: prog`
public class Main {
    public static void main(String[] args) {
        int age = 19;
        System.out.println("age");
    }
}
`,
      line: 4,
      kind: 'wrong',
      shows: 'age\n',
      why: 'In quotes, age is just three letters. Without quotes it means the value.',
      fix: prog`
public class Main {
    public static void main(String[] args) {
        int age = 19;
        System.out.println(age);
    }
}
`,
      out: '19\n',
    },
    lost: {
      code: prog`
public class Main {
    public static void main(String[] args) {
        int a = 5;
        int b = 9;
        a = b;
        b = a;
        System.out.println(a + " " + b);
    }
}
`,
      line: [5, 6],
      kind: 'wrong',
      shows: '9 9\n',
      why: 'The first line overwrites a, so its 5 is gone. The second line copies 9 back into b. Save one value first.',
      fix: prog`
public class Main {
    public static void main(String[] args) {
        int a = 5;
        int b = 9;
        int temp = a;
        a = b;
        b = temp;
        System.out.println(a + " " + b);
    }
}
`,
      out: '9 5\n',
    },
    'wrong-type': {
      code: prog`
public class Main {
    public static void main(String[] args) {
        int age = "19";
        System.out.println(age + 1);
    }
}
`,
      line: 3,
      kind: 'compile',
      shows: 'Main.java:3: error: incompatible types: String cannot be converted to int\n        int age = "19";\n                  ^',
      match: 'incompatible types',
      why: '"19" is text, and age holds only whole numbers. Leave the quotes off.',
      fix: prog`
public class Main {
    public static void main(String[] args) {
        int age = 19;
        System.out.println(age + 1);
    }
}
`,
      out: '20\n',
    },
    change: {
      code: prog`
public class Main {
    public static void main(String[] args) {
        final int SEATS = 72;
        SEATS = 80;
        System.out.println(SEATS);
    }
}
`,
      line: 4,
      kind: 'compile',
      shows: 'Main.java:4: error: cannot assign a value to final variable SEATS\n        SEATS = 80;\n        ^',
      match: 'final variable',
      why: 'A constant keeps its first value. The language protects it from you. Remove the line, or make it an ordinary variable.',
      fix: prog`
public class Main {
    public static void main(String[] args) {
        final int SEATS = 72;
        System.out.println(SEATS);
    }
}
`,
      out: '72\n',
    },
    kept: {
      code: prog`
public class Main {
    public static void main(String[] args) {
        int return = 90;
        System.out.println(return * 2);
    }
}
`,
      line: [3, 4],
      kind: 'compile',
      shows: 'Main.java:3: error: not a statement\n        int return = 90;\n        ^\nMain.java:3: error: \';\' expected\n        int return = 90;\n           ^',
      match: 'not a statement',
      why: 'return is one of the language\'s own words, so it can\'t be a name. That confuses the compiler. Write returnFare.',
      fix: prog`
public class Main {
    public static void main(String[] args) {
        int returnFare = 90;
        System.out.println(returnFare * 2);
    }
}
`,
      out: '180\n',
    },
  },
  arrange: {
    buses: {
      before: 'public class Main {\n    public static void main(String[] args) {\n        final int SEATS = 40;',
      lines: [
        '        int buses = 3;',
        '        buses = buses + {{1|3|4}};',
        '        System.out.println(SEATS * buses);',
      ],
      after: '    }\n}',
      out: '160\n',
    },
    swap: {
      before: 'public class Main {\n    public static void main(String[] args) {\n        int a = 5;\n        int b = 9;',
      lines: [
        '        int temp = a;',
        '        a = b;',
        '        b = {{temp|a|b}};',
        '        System.out.println(a + " " + b);',
      ],
      after: '    }\n}',
      out: '9 5\n',
    },
  },
  makes: {
    apples: {
      starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads apples.
        Scanner in = new Scanner(System.in);
        int apples = in.nextInt();

        System.out.println(apples);
        // add 5 to apples, then print it again
    }
}
`,
      idiom: '`apples += 5` says the same, shorter. Most programmers write it that way.',
    },
    rotate: {
      starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads a, b and c.
        Scanner in = new Scanner(System.in);
        int a = in.nextInt();
        int b = in.nextInt();
        int c = in.nextInt();

        // your code here
        System.out.println(a + " " + b + " " + c);
    }
}
`,
      idiom: 'Exactly this: Java has no shorter way. The name `temp` tells everyone what it is for.',
    },
    'half-rupee': {
      starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads price.
        Scanner in = new Scanner(System.in);
        double price = in.nextDouble();

        // your code here
        System.out.println(price);
    }
}
`,
      idiom: '`double` is the usual decimal type; `var higher = price + 0.5;` lets the compiler choose it.',
    },
    'bigger-bus': {
      starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        final int SEATS = 40;
        // This part reads buses.
        Scanner in = new Scanner(System.in);
        int buses = in.nextInt();

        System.out.println(SEATS);
        System.out.println(SEATS * 2);
        System.out.println(SEATS * buses);
    }
}
`,
      idiom: 'A constant shared by a class is written `static final int SEATS = 50;`, above the methods.',
    },
    room: {
      starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads length and width.
        Scanner in = new Scanner(System.in);
        int length = in.nextInt();
        int width = in.nextInt();

        System.out.println(length * width);
        // your code here
    }
}
`,
      idiom: 'In a longer program, give the result a name too: `perimeter` says more than the sum does.',
    },
  },
  questions: {
    'pv-idea-copy': { code: 'int x = 1;\nint y = x;\nx = 5;\nSystem.out.println(y);' },
    'pv-idea-order': { code: 'age = age + 1;' },
    'pv-dec-trace': { code: 'int n = 10;\nn = n - 3;\nn = n * n;\nSystem.out.println(n);' },
    'pv-types-static': { answer: 1, explain: 'The variable got its type when it was made, and the compiler holds you to it.' },
  },
}
export default pack
