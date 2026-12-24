import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Text in Java. Outputs and messages are recorded from real runs. */

/** A whole program around the lines of main. */
export const main = (body: string, use = '') =>
  `${use && `import ${use};\n\n`}public class Main {\n    public static void main(String[] args) {\n${body}    }\n}\n`

/** Reads one line. */
export const read = '        Scanner in = new Scanner(System.in);\n        String s = in.nextLine();\n'
export const readTwo = '        Scanner in = new Scanner(System.in);\n        String text = in.nextLine();\n        String w = in.nextLine();\n'
export const SCAN = 'java.util.Scanner'
const starter = main(`${read}\n        // your code here\n`, SCAN)

const pack: LangPack = {
  lang: 'java',
  animations: {
    'pl-str-find': prog`
int at = text.indexOf(word);   // @start,miss
System.out.println(at);        // @found,none
`,
    'pl-str-slice': prog`
String s = "report.pdf";       // @start
System.out.println(
    s.substring(start, end));  // @ends,take
`,
    'pl-str-split': prog`
String[] fields =
    text.split(",", -1);            // @start,cut,last
System.out.println(fields.length);  // @after
`,
    'pl-str-build': prog`
String s = "";
for (var c : word.toCharArray()) {  // @start
    s = s + c;                       // @add
}
var sb = new StringBuilder();        // @room
for (var c : word.toCharArray()) {
    sb.append(c);                    // @push
}
System.out.println(sb);              // @after
`,
    'pl-str-parse': prog`
int n = 0;                            // @start
for (var c : text.toCharArray()) {
    if (c < '0' || c > '9') {         // @bad
        return; // no number
    }
    n = n * 10 + (c - '0');           // @digit
}
System.out.println(n);                // @after
`,
  },
  syntax: {
    search: [
      'int ',
      ['at', 'a position, or -1'],
      ' = ',
      ['s.indexOf("at")', 'where it starts for the first time'],
      ';\nif (',
      ['at != -1', '-1 means: it is not there'],
      ') {\n    System.out.println(at);\n}\nif (',
      ['s.contains("dog")', 'only yes or no: true or false'],
      ') {\n    System.out.println("a dog!");\n}',
    ],
    slice: [
      'String s = "2026-12-11";\nString m = s.substring(',
      ['5', 'start here'],
      ', ',
      ['7', 'stop before this one'],
      ');\nString d = s.substring(',
      ['8', 'no end: up to the last one'],
      ');\nString e = s.substring(',
      ['s.length() - 2', 'the last two: Java has no negative positions'],
      ');',
    ],
    split: [
      ['String[] fields', 'an array of pieces'],
      ' = "ravi,19,Pune".split(',
      ['","', 'cut at every comma'],
      ', ',
      ['-1', 'keep empty fields at the end too'],
      ');\nString[] words = "to  be or".split(',
      ['"\\\\s+"', 'a pattern: one or more spaces'],
      ');\nSystem.out.println(',
      ['String.join(" - ", fields)', 'all pieces as one text, with this between'],
      ');',
    ],
    build: [
      ['StringBuilder sb', 'a text with room to grow'],
      ' = new StringBuilder();\nfor (int i = 1; i < 4; i++) {\n    ',
      ['sb.append(i);', 'add a piece at the end'],
      '\n}\nString s = ',
      ['sb.toString();', 'one text, made once'],
    ],
    parse: [
      'String s = "  42 "',
      ['.strip()', 'spaces off both ends'],
      ';\n',
      ['try {', 'this may go wrong'],
      '\n    int n = ',
      ['Integer.parseInt(s)', 'the whole text must be a number'],
      ';\n    System.out.println(n + 1);\n} ',
      ['catch (NumberFormatException e)', 'it was not a number'],
      ' {\n    System.out.println("not a number");\n}',
    ],
  },
  bridge: {
    search: {
      code: 'int at = s.indexOf("at");\nif (at != -1) {\n    System.out.println(at);\n}',
      rows: {
        first: { code: 's.indexOf("at")', look: 'indexOf' },
        missing: { code: '-1', look: '-1' },
        whether: { code: 's.contains("at")', look: 'contains' },
        begins: { code: 's.startsWith("the")', look: 'startsWith' },
        last: { code: 's.lastIndexOf("at")', look: 'lastIndexOf' },
      },
    },
    slice: {
      code: 'System.out.println(s.substring(5, 7));\nSystem.out.println(s.substring(8));',
      rows: {
        middle: { code: 's.substring(5, 7)', look: 'substring(5, 7)' },
        tail: { code: 's.substring(8)', look: 'substring(8)' },
        three: { code: 's.substring(s.length() - 3)', look: 'length - 3' },
        copy: { code: 's.substring(5, 7)', look: 'substring(5, 7)', means: 'copy', note: 'Yes, a new text.' },
      },
    },
    split: {
      code: 'String[] fields = s.split(",", -1);\nSystem.out.println(fields.length);\nSystem.out.println(String.join(", ", fields));',
      rows: {
        comma: { code: 's.split(",")', look: 'split' },
        end: { code: '"a,b,".split(",")', look: 'split', means: 'dropped', note: 'Only 2 fields! With `split(",", -1)` it is 3.' },
        words: { code: 's.strip().split("\\\\s+")', look: 'trim split', note: 'Without `strip` you can get an empty word in front.' },
        join: { code: 'String.join(", ", fields)', look: 'join(,)' },
      },
    },
    build: {
      code: 'StringBuilder sb = new StringBuilder();\nfor (char c : word.toCharArray()) {\n    sb.append(c);\n}\nSystem.out.println(sb);',
      rows: {
        change: { none: true, instead: 'A `String` never changes. A `StringBuilder` does: `sb.setCharAt(0, \'J\')`.' },
        add: { code: 'sb.append(piece)', look: 'append' },
        finish: { code: 'sb.toString()', look: 'toString' },
        reverse: { code: 'new StringBuilder(s).reverse()', look: 'reverse' },
      },
    },
    parse: {
      code: 's = s.strip();\nint n = Integer.parseInt(s);\nSystem.out.println(n + 1);',
      rows: {
        trim: { code: 's.strip()', look: 'strip' },
        lower: { code: 's.toLowerCase()', look: 'toLowerCase' },
        replace: { code: 's.replace(" ", "-")', look: 'replace', means: 'all', note: '`replaceAll` takes a pattern.' },
        number: { code: 'Integer.parseInt(s)', look: 'parseInt' },
        bad: { code: 'Integer.parseInt("12x")', look: 'parseInt', means: 'exception', note: 'NumberFormatException. A space is enough: `"42 "`.' },
      },
    },
  },
  labs: {
    where: {
      code: main(prog`
        String s = "the cat sat";
        System.out.println("first " + s.indexOf("at"));
        System.out.println("last " + s.lastIndexOf("at"));
        System.out.println("dog " + (s.contains("dog") ? "yes" : "no"));
`),
      out: 'first 5\nlast 9\ndog no\n',
    },
    date: {
      code: main(prog`
        String date = "2026-12-11";
        System.out.println("year " + date.substring(0, 4));
        System.out.println("month " + date.substring(5, 7));
        System.out.println("day " + date.substring(8));
`),
      out: 'year 2026\nmonth 12\nday 11\n',
    },
    fields: {
      code: main(prog`
        String line = "ravi,19,,Pune";
        String[] fields = line.split(",", -1);
        System.out.println(fields.length + " fields");
        for (String f : fields) {
            System.out.println("[" + f + "]");
        }
`),
      out: '4 fields\n[ravi]\n[19]\n[]\n[Pune]\n',
    },
    cost: {
      code: main(prog`
        String s = "";
        int again = 0;
        for (int i = 0; i < 1000; i++) {
            again += s.length();      // the old letters, copied
            s = s + "x";
        }
        System.out.println("letters " + s.length());
        System.out.println("copied again " + again);
`),
      out: 'letters 1000\ncopied again 499500\n',
    },
    clean: {
      code: main(prog`
        String s = "  Asha Rao ";
        s = s.strip();
        s = s.toLowerCase();
        s = s.replace(" ", "-");
        System.out.println(s);
`),
      out: 'asha-rao\n',
    },
  },
  breaks: {
    'at-zero': {
      code: main(prog`
        String s = "the cat sat";
        if (s.indexOf("the") > 0) {
            System.out.println("found");
        } else {
            System.out.println("not found");
        }
`),
      line: 4,
      kind: 'wrong',
      shows: 'not found\n',
      why: '`indexOf` gives 0, the very first position, and 0 is not more than 0. Missing is -1.',
      fix: main(prog`
        String s = "the cat sat";
        if (s.contains("the")) {
            System.out.println("found");
        } else {
            System.out.println("not found");
        }
`),
      out: 'found\n',
    },
    month: {
      code: main(prog`
        String date = "2026-12-11";
        System.out.println(date.substring(5, 6));
`),
      line: 4,
      kind: 'wrong',
      shows: '1\n',
      why: 'The month is at 5 **and** 6. The end is left out, so it must be 7.',
      fix: main(prog`
        String date = "2026-12-11";
        System.out.println(date.substring(5, 7));
`),
      out: '12\n',
    },
    'two-spaces': {
      code: main(prog`
        String[] words = "red  blue".split(" ");
        System.out.println(words.length);
`),
      line: 3,
      kind: 'wrong',
      shows: '3\n',
      why: '`split(" ")` cuts at every single space. Between the two spaces lies an empty word.',
      fix: main(prog`
        String[] words = "red  blue".split("\\s+");
        System.out.println(words.length);
`),
      out: '2\n',
    },
    capital: {
      code: main(prog`
        String name = "jo";
        name.charAt(0) = 'J';
        System.out.println(name);
`),
      line: 4,
      kind: 'compile',
      shows: "Main.java:4: error: unexpected type\n        name.charAt(0) = 'J';\n                   ^\n  required: variable\n  found:    value\n1 error\n",
      match: 'unexpected type',
      why: '`charAt` hands you a letter, not a place to write to. A String never changes, so make a new one.',
      fix: main(prog`
        String name = "jo";
        name = "J" + name.substring(1);
        System.out.println(name);
`),
      out: 'Jo\n',
    },
    'text-sum': {
      code: main(prog`
        String[] w = "5 3".split(" ");
        System.out.println(w[0] + w[1]);
`),
      line: 4,
      kind: 'wrong',
      shows: '53\n',
      why: 'Both pieces are texts, so `+` joins them.',
      fix: main(prog`
        String[] w = "5 3".split(" ");
        System.out.println(Integer.parseInt(w[0]) + Integer.parseInt(w[1]));
`),
      out: '8\n',
    },
  },
  arrange: {
    'count-all': {
      before: 'public class Main {\n    public static void main(String[] args) {\n        String s = "aaaa";\n        int count = 0;\n        int at = s.indexOf("aa");',
      lines: ['        while (at {{!=|==}} -1) {', '            count++;', '            at = s.indexOf("aa", at + {{2|1}});'],
      after: '        }\n        System.out.println(count);\n    }\n}',
      free: [[1, 2]],
      out: '2\n',
    },
    'last-dot': {
      before: 'public class Main {\n    public static void main(String[] args) {\n        String s = "report.final.pdf";',
      lines: ['        int dot = s.{{lastIndexOf|indexOf}}(".");', '        String name = s.substring({{0, dot|dot}});', '        String ending = s.substring({{dot + 1|dot}});'],
      after: '        System.out.println(name);\n        System.out.println(ending);\n    }\n}',
      free: [[1, 2]],
      out: 'report.final\npdf\n',
    },
    join: {
      before: 'public class Main {\n    public static void main(String[] args) {\n        String[] words = {"red", "green", "blue"};',
      lines: ['        StringBuilder out = new StringBuilder();', '        for (int i = 0; i < words.length; i++) {', '            if (i {{> 0|>= 0}}) {', '                out.append(", ");', '            }', '            out.append(words[i]);'],
      after: '        }\n        System.out.println(out);\n    }\n}',
      out: 'red, green, blue\n',
    },
    backwards: {
      before: 'public class Main {\n    public static void main(String[] args) {\n        String s = "stressed";',
      lines: ['        StringBuilder sb = new StringBuilder();', '        for (int i = {{s.length() - 1|s.length() - 2}}; i {{>= 0|> 0}}; i--) {', '            sb.append(s.charAt(i));', '        }', '        System.out.println(sb);'],
      after: '    }\n}',
      out: 'desserts\n',
    },
    digits: {
      before: 'public class Main {\n    public static void main(String[] args) {\n        String s = "407";',
      lines: ['        int n = 0;', '        for (char c : s.toCharArray()) {', "            int d = c - {{'0'|0}};", '            n = n {{* 10|* 1}} + d;', '        }', '        System.out.println(n + 1);'],
      after: '    }\n}',
      out: '408\n',
    },
  },
  makes: {
    'every-start': { idiom: '`while ((at = text.indexOf(w, at + 1)) != -1)` is common, and harder to read.', starter: main(`${readTwo}\n        // your code here\n`, SCAN) },
    'after-at': { idiom: '`s.split("@", 2)` cuts once and gives both parts.', starter },
    'sum-fields': { idiom: '`split(",", -1)` keeps the empty fields at the end. Plain `split` drops them.', starter },
    squeeze: { idiom: 'Build with `StringBuilder`. In a loop, `+=` makes a new text each time.', starter },
    double: { idiom: '`parseInt` and the exception it throws are the normal way in Java.', starter },
  },
  questions: {
    'st-sea-none': { code: 's.indexOf("dog")', options: ['-1', '0', 'null'], answer: 0, miss: ['', '0 is a real position: the text would begin with dog.', 'indexOf gives a number, and a number can’t be null here.'], explain: '−1 is no position, so it can say “not there”. If you only want yes or no, write `s.contains("dog")`.' },
    'st-spl-end': { code: '"a,b,".split(",").length', answer: 2, explain: 'Java drops empty fields at the end, without a word. With `split(",", -1)` you get all 3.' },
    'st-bld-place': { code: 'String s = "jo";\ns.charAt(0) = \'J\';', explain: 'It does not compile: a String never changes. Make a new one: `"J" + s.substring(1)`.' },
    'st-prs-abc': { code: 'Integer.parseInt("abc")', options: ['It gives 0', 'It throws a NumberFormatException', 'It gives null'], answer: 1, miss: ['Then you could not tell it from the text “0”.', '', 'parseInt gives an int, and an int is never null.'], explain: 'Catch it when a person typed the text.' },
  },
}
export default pack
