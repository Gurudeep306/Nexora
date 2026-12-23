import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Characters and strings in Java. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'java',
  animations: {
    'pl-text-codes': prog`
String word = "{=word}";   // @start,read
System.out.println(   // @print
  (int) word.charAt(0));   // @print
`,
    'pl-text-utf8': prog`
String s = "aéन🙂";   // @start,char
System.out.println(s.length());   // @count
`,
    'pl-text-escape': prog`
String s = "a\t\"b";   // @start,plain,pair
System.out.println(s);   // @print
`,
    'pl-text-join': prog`
String name = "Asha";   // @start
int score = 92;   // @number
String line = name + ": " + score;   // @convert,join
System.out.println(line);   // @print
`,
    'pl-text-change': prog`
String s = "cat";   // @start
String t = "b" + s.substring(1);   // @change
System.out.println(s + " " + t);   // @print
`,
  },
  syntax: {
    bytes: [
      ['s', 'the text नमस्ते'],
      '.',
      ['getBytes', 'the text as a row of bytes'],
      '(',
      ['StandardCharsets.UTF_8', 'written in UTF-8'],
      ').',
      ['length', 'how many there are: 18'],
    ],
    code: [
      ['(int)', 'the character as a number: 65'],
      ' ',
      ['\'A\'', 'one character, in single quotes'],
    ],
    length: [
      ['"नमस्ते"', 'a text'],
      '.',
      ['length()', 'counts pieces of 2 bytes: 6'],
    ],
    escape: [
      '"',
      ['C:', 'ordinary characters'],
      ['\\\\', 'two typed, one kept: a backslash'],
      ['docs', 'ordinary again'],
      '"',
    ],
    template: [
      'String.format("',
      ['%s', 'a gap for text'],
      ': ',
      ['%d', 'a gap for a whole number'],
      '", ',
      ['name, score', 'what goes in, in order'],
      ')',
    ],
    equal: [
      ['a', 'one text'],
      '.',
      ['equals', 'same letters?'],
      '(',
      ['b', 'the other text'],
      ')',
    ],
  },
  bridge: {
    characters: {
      code: '(int) \'A\'\n(char) (\'A\' + 1)',
      rows: {
        type: { code: 'char', look: 'char', means: 'unit', note: 'Two bytes. An emoji needs two of them.' },
        quote: { code: '\'A\'', look: '\'A\'', note: 'Double quotes make a text, even with one letter.' },
        code: { code: '(int) \'A\'', look: '(int)' },
        next: { code: '(char) (\'A\' + 1)', look: '(char)' },
      },
    },
    lengths: {
      code: 's.length()',
      rows: {
        length: { code: 's.length()', look: 's.length()', means: 'units', note: 'Counts pieces of 2 bytes.' },
        chars: { code: 's.codePointCount(0, s.length())', look: 'codePointCount' },
        bytes: { code: 's.getBytes(StandardCharsets.UTF_8).length', look: 'getBytes' },
      },
    },
    literals: {
      code: '"say \\"hi\\""\n"C:\\\\docs"',
      rows: {
        quote: { code: '"say \\"hi\\""', look: '\\"' },
        back: { code: '"C:\\\\docs"', look: '\\\\' },
        raw: { none: true, instead: 'No raw text: double every backslash.' },
        many: { code: '"""\none\ntwo\n"""', look: '"""' },
      },
    },
    joining: {
      code: 'a + b\n"" + n',
      rows: {
        join: { code: 'a + b', look: 'a + b' },
        number: { code: '"" + n', look: '"" + n', note: '+ turns the number into text.' },
        template: { code: 'String.format("%s: %d", name, n)', look: '%s' },
      },
    },
    changing: {
      code: 'a.equals(b)\nString t = "b" + s.substring(1);',
      rows: {
        same: { code: 'a.equals(b)', look: 'equals' },
        order: { code: 'a.compareTo(b) < 0', look: 'compareTo' },
        change: { code: 'String t = "b" + s.substring(1);', look: '"b" + …', means: 'new', note: 'Makes a new text.' },
        upper: { code: 's.toUpperCase()', look: 'toUpperCase' },
      },
    },
  },
  labs: {
    'two-on': {
      code: prog`
public class Main {
    public static void main(String[] args) {
        System.out.println((char) ('A' + 2));
    }
}
`,
      out: 'C\n',
    },
    namaste: {
      code: prog`
public class Main {
    public static void main(String[] args) {
        String s = "नमस्ते";
        System.out.println(s.length());
    }
}
`,
      out: '6\n',
      ask: { options: ['18', '4', '1', '6'], answer: 3, miss: ['That is how many bytes it takes. Your language counts characters here.', 'On screen you see fewer shapes. Some are made of two characters.', 'It is one word, but the question is its length.', ''], why: 'There are 6 characters: न, म, स, a joining sign, त and a vowel sign. On screen some of them melt together.' },
    },
    'count-escape': {
      code: prog`
public class Main {
    public static void main(String[] args) {
        String s = "a\tb";
        System.out.println(s.length());
    }
}
`,
      out: '3\n',
    },
    'one-two': {
      code: prog`
public class Main {
    public static void main(String[] args) {
        String a = "1";
        String b = "2";
        System.out.println(a + b);
    }
}
`,
      out: '12\n',
    },
    zebra: {
      code: prog`
public class Main {
    public static void main(String[] args) {
        String a = "Zebra";
        String b = "apple";
        System.out.println(a.compareTo(b) < 0);
    }
}
`,
      out: 'true\n',
    },
  },
  breaks: {
    'next-letter': {
      code: prog`
public class Main {
    public static void main(String[] args) {
        System.out.println('A' + 1);
    }
}
`,
      line: 3,
      kind: 'wrong',
      shows: '66\n',
      why: 'A character plus a number is a number, 66. Turn it back into a char.',
      fix: prog`
public class Main {
    public static void main(String[] args) {
        System.out.println((char) ('A' + 1));
    }
}
`,
      out: 'B\n',
    },
    face: {
      code: prog`
public class Main {
    public static void main(String[] args) {
        String s = "🙂";
        System.out.println(s.length());
    }
}
`,
      line: 4,
      kind: 'wrong',
      shows: '2\n',
      why: 'length() counts pieces of 2 bytes, and an emoji needs two. codePointCount counts characters.',
      fix: prog`
public class Main {
    public static void main(String[] args) {
        String s = "🙂";
        System.out.println(s.codePointCount(0, s.length()));
    }
}
`,
      out: '1\n',
    },
    path: {
      code: prog`
public class Main {
    public static void main(String[] args) {
        System.out.println("D:\notes");
    }
}
`,
      line: 3,
      kind: 'wrong',
      shows: 'D:\notes\n',
      why: '\\n is a new line, even in the middle of a path. Type the backslash twice.',
      fix: prog`
public class Main {
    public static void main(String[] args) {
        System.out.println("D:\\notes");
    }
}
`,
      out: 'D:\\notes\n',
    },
    total: {
      code: prog`
public class Main {
    public static void main(String[] args) {
        System.out.println("Total: " + 3 + 4);
    }
}
`,
      line: 3,
      kind: 'wrong',
      shows: 'Total: 34\n',
      why: 'From left to right: text plus 3 is text, and then 4 is joined on. Put the sum in brackets.',
      fix: prog`
public class Main {
    public static void main(String[] args) {
        System.out.println("Total: " + (3 + 4));
    }
}
`,
      out: 'Total: 7\n',
    },
    classic: {
      code: prog`
public class Main {
    public static void main(String[] args) {
        String a = "yes";
        String b = new String("yes");
        System.out.println(a == b);
    }
}
`,
      line: 5,
      kind: 'wrong',
      shows: 'false\n',
      why: '== asks whether both are the same object. equals compares the letters.',
      fix: prog`
public class Main {
    public static void main(String[] args) {
        String a = "yes";
        String b = new String("yes");
        System.out.println(a.equals(b));
    }
}
`,
      out: 'true\n',
    },
  },
  arrange: {
    'three-on': {
      before: 'public class Main {\n    public static void main(String[] args) {',
      lines: [
        '        int code = \'a\';',
        '        code = code + {{3|2|4}};',
        '        System.out.println((char) code);',
      ],
      after: '    }\n}',
      out: 'd\n',
    },
    build: {
      before: 'public class Main {\n    public static void main(String[] args) {\n        String line = "Asha";',
      lines: [
        '        line += {{": "|" : "|":"}};',
        '        line += "92";',
        '        System.out.println(line);',
      ],
      after: '    }\n}',
      out: 'Asha: 92\n',
    },
  },
  makes: {
    twice: {
      starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads d.
        Scanner in = new Scanner(System.in);
        char d = in.next().charAt(0);

        System.out.println(d * 2);
    }
}
`,
      idiom: '`d - \'0\'` is common; `Character.getNumericValue(d)` says what it means.',
    },
    room: {
      starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads s.
        Scanner in = new Scanner(System.in);
        String s = in.nextLine();

        int left = 20;
        System.out.println(s + " " + left);
    }
}
`,
      idiom: 'Always name the encoding: `getBytes(StandardCharsets.UTF_8)`.',
    },
    quoted: {
      starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads name.
        Scanner in = new Scanner(System.in);
        String name = in.nextLine();

        System.out.println(name);
    }
}
`,
      idiom: '`Path.of("C:", name)` builds a path without a backslash of your own.',
    },
    report: {
      starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads name, right and total.
        Scanner in = new Scanner(System.in);
        String name = in.next();
        int right = in.nextInt();
        int total = in.nextInt();

        System.out.println(name);
    }
}
`,
      idiom: '`"%s scored %d of %d".formatted(name, right, total)` keeps the sentence in one piece.',
    },
    hat: {
      starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads s.
        Scanner in = new Scanner(System.in);
        String s = in.nextLine();

        System.out.println(s);
    }
}
`,
      idiom: 'For many changes, `StringBuilder` has `setCharAt`, and changes in place.',
    },
  },
  questions: {
    'pt-lit-count': { code: '"x\\ny\\\\"' },
  },
}
export default pack
