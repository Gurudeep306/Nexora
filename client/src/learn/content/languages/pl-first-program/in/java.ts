import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Your first program in Java. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'java',
  animations: {
    'pl-run-pipeline': prog`
edit Main.java   # @write
javac Main.java   # @compile,emit
java Main   # @load,run,output
`,
    'pl-line-by-line': prog`
public class Main {
    public static void main(String[] args) {   // @start
        System.out.println("NexoraGuru Express");   // @s1
        System.out.println("From: Pune");   // @s2
        System.out.println("To: Mumbai");   // @s3
    }   // @end
}
`,
    'pl-print-cursor': prog`
public class Main {
    public static void main(String[] args) {   // @start
        System.out.print("Go");   // @a
        System.out.println("al");   // @b,nl
        System.out.println("2-1");   // @c,end
    }
}
`,
    'pl-skip-comments': prog`
public class Main {
    public static void main(String[] args) {   // @start
        System.out.println("Pune");   // @s1
        // System.out.println("Lonavala"); @s2
        System.out.println("Mumbai");  // last stop @s3,note
    }
}
`,
    'pl-three-gates': prog`
System.out.println("Hello);   // @quote
System.out.println(6 / n);   // @crash
System.out.println(6 + 7);   // @sum
`,
  },
  syntax: {
    command: [
      ['javac', 'the Java compiler'],
      ' ',
      ['Main.java', 'the file you wrote'],
      ' ',
      ['&&', 'then, only if that worked'],
      ' ',
      ['java', 'start the Java Virtual Machine'],
      ' ',
      ['Main', 'the class to run, without .class'],
    ],
    program: [
      ['public class Main', 'all Java code lives inside a class'],
      ' {\n    ',
      ['public static void main(String[] args)', 'the program starts here'],
      ' {\n        ',
      ['System.out', 'the screen'],
      '.',
      ['println', 'prints text, then moves to a new line'],
      '(',
      ['"Hello, world!"', 'the text to print; the quotes mark its ends'],
      ')',
      [';', 'ends the statement, like a full stop'],
      '\n    }\n}',
    ],
    value: [
      'System.out.',
      ['println', 'prints, then moves to a new line'],
      '(',
      ['"Total: "', 'printed exactly as written'],
      ' ',
      ['+', 'joins the text and the number'],
      ' ',
      ['(92 + 85)', 'brackets make the sum happen first'],
      ');',
    ],
    comment: [
      ['System.out.println("Pune")', 'the statement: the computer runs this'],
      [';', 'ends the statement, like a full stop'],
      '  ',
      ['//', 'a comment starts: the computer skips the rest'],
      ' ',
      ['first stop', 'a note for people'],
    ],
    message: [
      ['Main.java', 'the file'],
      ':',
      ['4', 'the line'],
      ': ',
      ['error', 'it must be fixed before the program runs'],
      ': ',
      ['cannot find symbol', 'what is wrong: an unknown name'],
      '\n  symbol:   ',
      ['variable totl', 'which name'],
    ],
  },
  bridge: {
    command: {
      code: 'javac Main.java\njava Main',
      rows: {
        translate: { code: 'javac Main.java', look: 'javac', note: 'Makes Main.class: bytecode, not machine code.' },
        run: { code: 'java Main', look: 'java Main', note: 'The class name, without .class.' },
      },
    },
    program: {
      code: 'public class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello, world!");\n    }\n}',
      rows: {
        start: { code: 'public static void main(String[] args) {', look: 'static void main', note: 'It must sit inside a class.' },
        tools: { none: true, instead: 'Nothing to bring in: System.out is always there.' },
        print: { code: 'System.out.println("Hello, world!");', look: 'System.out.println' },
      },
    },
    printing: {
      code: 'System.out.print("Hi");\nSystem.out.println("Total: " + (92 + 85));',
      rows: {
        stay: { code: 'System.out.print("Hi");', look: 'print' },
        next: { code: 'println', look: 'println' },
        value: { code: '"Total: " + 177', look: '+', note: '92 + 85 after text needs brackets, or 9285 is printed.' },
      },
    },
    layout: {
      code: 'System.out.println("Pune");  // first stop',
      rows: {
        comment: { code: '// first stop', look: '//' },
        end: { code: ';', look: ';' },
        block: { code: '{ }', look: '{ }' },
      },
    },
    message: {
      code: 'Main.java:4: error: cannot find symbol\n  symbol:   variable totl',
      rows: {
        where: { code: 'Main.java:4', look: 'file:line' },
        what: { code: 'cannot find symbol', look: 'cannot find symbol' },
        when: { code: 'before it runs', look: 'check', note: 'Nothing has run yet.' },
      },
    },
  },
  labs: {
    hello: {
      code: prog`
public class Main {
    public static void main(String[] args) {
        System.out.println("Hello, world!");
    }
}
`,
      out: 'Hello, world!\n',
    },
    swapped: {
      code: prog`
public class Main {
    public static void main(String[] args) {
        System.out.println("To: Mumbai");
        System.out.println("From: Pune");
        System.out.println("NexoraGuru Express");
    }
}
`,
      out: 'To: Mumbai\nFrom: Pune\nNexoraGuru Express\n',
    },
    loading: {
      code: prog`
public class Main {
    public static void main(String[] args) {
        System.out.print("Loading");
        System.out.print("...");
        System.out.println("done");
    }
}
`,
      out: 'Loading...done\n',
    },
    'switched-off': {
      code: prog`
public class Main {
    public static void main(String[] args) {
        System.out.println("Pune");
        // System.out.println("Lonavala");
        System.out.println("Mumbai");  // last stop
    }
}
`,
      out: 'Pune\nMumbai\n',
    },
    change: {
      code: prog`
public class Main {
    public static void main(String[] args) {
        System.out.println("Change: " + (100 - 30 + 20));
    }
}
`,
      out: 'Change: 90\n',
    },
  },
  breaks: {
    typo: {
      code: prog`
public class Main {
    public static void main(String[] args) {
        System.out.println("start");
        System.out.prinltn("end");
    }
}
`,
      line: 4,
      kind: 'compile',
      shows: 'Main.java:4: error: cannot find symbol\n        System.out.prinltn("end");\n                  ^\n  symbol:   method prinltn(String)\n  location: variable out of type PrintStream',
      match: 'cannot find symbol',
      why: 'Every name is checked before the program starts, so even "start" is not printed. Spell it println.',
      fix: prog`
public class Main {
    public static void main(String[] args) {
        System.out.println("start");
        System.out.println("end");
    }
}
`,
      out: 'start\nend\n',
    },
    'open-quote': {
      code: prog`
public class Main {
    public static void main(String[] args) {
        System.out.println("From: Pune);
    }
}
`,
      line: 3,
      kind: 'compile',
      shows: 'Main.java:3: error: unclosed string literal\n        System.out.println("From: Pune);\n                           ^',
      match: 'unclosed string literal',
      why: 'The text never ends, so the rest of the line is swallowed. Nothing runs. Close the text with a second quote.',
      fix: prog`
public class Main {
    public static void main(String[] args) {
        System.out.println("From: Pune");
    }
}
`,
      out: 'From: Pune\n',
    },
    'inner-quotes': {
      code: prog`
public class Main {
    public static void main(String[] args) {
        System.out.println("She said "go"");
    }
}
`,
      line: 3,
      kind: 'compile',
      shows: 'Main.java:3: error: \')\' or \',\' expected\n        System.out.println("She said "go"");\n                                      ^',
      match: 'expected',
      why: 'The second quote ends the text early. What follows makes no sense as code. Write \\" for a quote inside text.',
      fix: prog`
public class Main {
    public static void main(String[] args) {
        System.out.println("She said \"go\"");
    }
}
`,
      out: 'She said "go"\n',
    },
    layout: {
      code: prog`
public class Main {
    public static void main(String[] args) {
        System.out.println("Pune")
        System.out.println("Mumbai");
    }
}
`,
      line: 3,
      kind: 'compile',
      shows: 'Main.java:3: error: \';\' expected\n        System.out.println("Pune")\n                                  ^',
      match: '\';\' expected',
      why: 'Without the semicolon, two statements run together. End the first statement with a semicolon.',
      fix: prog`
public class Main {
    public static void main(String[] args) {
        System.out.println("Pune");
        System.out.println("Mumbai");
    }
}
`,
      out: 'Pune\nMumbai\n',
    },
    'wrong-name': {
      code: prog`
public class Main {
    public static void main(String[] args) {
        int total = 70 + 90;
        System.out.println(totl);
    }
}
`,
      line: 4,
      kind: 'compile',
      shows: 'Main.java:4: error: cannot find symbol\n        System.out.println(totl);\n                           ^\n  symbol:   variable totl\n  location: class Main',
      match: 'totl',
      why: 'No name totl exists. The message gives the line, and often the name you meant. The name is total.',
      fix: prog`
public class Main {
    public static void main(String[] args) {
        int total = 70 + 90;
        System.out.println(total);
    }
}
`,
      out: '160\n',
    },
  },
  arrange: {
    total: {
      before: 'public class Main {\n    public static void main(String[] args) {',
      lines: [
        '        System.out.print("{{Total: |Total:\\n|Total:\\t}}");',
        '        System.out.println(92 + 85);',
        '        System.out.println("\\"pass\\"");',
      ],
      after: '    }\n}',
      out: 'Total: 177\n"pass"\n',
    },
    ticket: {
      before: 'public class Main {',
      lines: [
        '    public static void main(String[] args) {',
        '        System.out.println("NexoraGuru Express");',
        '        System.out.{{println|print|printf}}("From: Pune");',
        '        System.out.println("To: Mumbai");',
        '    }',
      ],
      after: '}',
      out: 'NexoraGuru Express\nFrom: Pune\nTo: Mumbai\n',
    },
  },
  makes: {
    'two-lines': {
      starter: prog`
public class Main {
    public static void main(String[] args) {
        System.out.println("I can code");
        // your code here
    }
}
`,
      idiom: 'One `System.out.println` for each line of output.',
    },
    board: {
      starter: prog`
public class Main {
    public static void main(String[] args) {
        // your code here
    }
}
`,
      idiom: 'For several lines at once, a text block between `"""` keeps them as you typed them.',
    },
    'marks-table': {
      starter: prog`
public class Main {
    public static void main(String[] args) {
        System.out.println("Name Marks");
        // your code here
    }
}
`,
      idiom: 'Programmers write `\\t` and never a real tab in a text: nobody can see a real one.',
    },
    quiet: {
      starter: prog`
public class Main {
    public static void main(String[] args) {
        System.out.println("Marks saved");
        System.out.println("debug: step 2");
        System.out.println("Goodbye");
    }
}
`,
      idiom: 'Switch a line off while you test. Before you share the program, delete it.',
    },
    'fix-change': {
      starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads paid, first and second.
        Scanner in = new Scanner(System.in);
        int paid = in.nextInt();
        int first = in.nextInt();
        int second = in.nextInt();

        System.out.println("Change: " + (paid - first + second));
    }
}
`,
      idiom: '`paid - first - second` is right too. Choose the one that reads like your thought.',
    },
  },
  questions: {
    'pf-runs-when': { answer: 0, explain: 'Every name is checked before the program starts, whether or not its line would run.' },
    'pf-anat-main': { answer: 0, explain: 'The program starts at main, wherever main is in the file.' },
    'pf-print-end': { code: 'System.out.print("A");\nSystem.out.println("B");\nSystem.out.println("C");' },
    'pf-layout-inside': { code: 'System.out.println("5 // 2");', options: ['5 // 2', '5', '2', 'Nothing: it is an error'], explain: 'Inside quotes, // is just text. It starts a comment only outside them.' },
    'pf-err-line': { code: 'Main.java:17: error: \';\' expected' },
  },
}
export default pack
