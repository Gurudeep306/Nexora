import type { LangPack } from '../../pack'
import { arrange, java, mistake } from '../../javaProgram'
import { prog } from '../../prog'

/* Text in Java. Outputs and messages are recorded from real runs. */

const pack: LangPack = {
  lang: 'java',
  animations: {
    'pl-java-tx-pool': prog`
String a = "{=s}";          // @a
String b = "{=k}";          // @b
String c = new String(a);   // @c
System.out.println(a == b); // @same
System.out.println(a == c); // @same
System.out.println(
    a.equals(c));           // @equals
`,
    'pl-java-tx-builder': prog`
var sb = new StringBuilder(
    "{=s}");                // @start
sb.append('s');             // @append
sb.insert(0, 1);            // @insert
sb.setCharAt(1, up);        // @set
sb.reverse();               // @reverse
String s = sb.toString();   // @after
`,
    'pl-java-tx-fields': prog`
int n = {=n};               // @start
System.out.printf("%{=w}d", n);  // @right
System.out.printf("%-{=w}d", n); // @left
System.out.printf("%0{=w}d", n); // @zero
// three fields             @after
`,
    'pl-java-tx-find': prog`
var p = Pattern.compile("\\d+");
Matcher m =
  p.matcher("{=s}");        // @start
while (m.find())            // @find
  System.out.println(m.group());
// no match left            @after
`,
  },
  syntax: {
    compare: [
      ['a.equals(b)', 'the same text?'],
      ';\n',
      ['a.equalsIgnoreCase(b)', 'the same, but for capitals'],
      ';\n',
      ['a == b', 'the same object? Not for text'],
      ';\n\n',
      ['s = s.strip();', 'spaces off both ends; keep the new one'],
      '\n',
      ['s.isBlank()', 'empty, or only spaces'],
      ';\n',
      ['"ab".repeat(3)', 'ababab'],
      ';',
    ],
    sb: [
      'var sb = ',
      ['new StringBuilder()', 'empty, with room for 16 letters'],
      ';\nfor (String w : words) ',
      ['sb.append(w).append(\' \')', 'append gives sb back, so go on'],
      ';\n',
      ['sb.setLength(sb.length() - 1);', 'cuts off the last one'],
      '\nString line = ',
      ['sb.toString()', 'the finished text'],
      ';\n\n',
      ['String.join(", ", words)', 'often all you need'],
      ';',
    ],
    percent: [
      'System.out.printf("',
      ['%-10s', 'a text, on the left, 10 wide'],
      ' ',
      ['%6.2f', 'a decimal number: 6 wide, 2 places'],
      ['%n', 'ends the line'],
      '", name, price);\n\nString s = "',
      ['%03d', 'a whole number, filled up with zeros'],
      '"',
      ['.formatted(7)', 'gives the text, prints nothing'],
      ';\n"',
      ['%,d', 'with commas: 1,000,000'],
      '".formatted(1_000_000);',
    ],
    regex: [
      ['text.matches("[A-Z]{2}\\\\d{4}")', 'does the whole text fit?'],
      ';\ntext.split("',
      ['\\\\s+', 'one or more spaces'],
      '");\ntext.replaceAll("',
      ['[aeiou]', 'one of these'],
      '", "*");\n\nvar m = ',
      ['Pattern.compile("\\\\d+").matcher(text)', 'ready to search'],
      ';\nwhile (',
      ['m.find()', 'on to the next match'],
      ')\n    System.out.println(',
      ['m.group()', 'the text it found'],
      ');',
    ],
  },
  bridge: {},
  labs: {
    unchanged: { code: java('String s = "tea";\ns.toUpperCase();\nSystem.out.println(s);\ns = s.toUpperCase();\nSystem.out.println(s);'), out: 'tea\nTEA\n' },
    chain: { code: java('var sb = new StringBuilder().append(1 + 2).append(1).append(2);\nSystem.out.println(sb);'), out: '312\n' },
    rounding: { code: java('System.out.println("%.1f".formatted(2.25));\nSystem.out.println("%.1f".formatted(2.35));'), out: '2.3\n2.4\n' },
    matches: { code: java('String text = "room 12";\nSystem.out.println(text.matches("\\\\d+"));\nSystem.out.println(Pattern.compile("\\\\d+").matcher(text).find());', { uses: 'util.regex.Pattern' }), out: 'false\ntrue\n' },
  },
  breaks: {
    twin: mistake(java('String answer = "yes no".substring(0, 3);\nif (answer == "yes") System.out.println("Welcome");\nelse System.out.println("Goodbye");'), 'answer == "yes"', [['answer == "yes"', 'answer.equals("yes")']], {
      kind: 'wrong',
      shows: 'Goodbye\n',
      why: 'substring made a new object. == sees two objects and says no, though the letters are the same. equals reads the letters.',
      out: 'Welcome\n',
    }),
    'char-sum': mistake(java('String s = "java";\nvar sb = new StringBuilder();\nsb.append(s.charAt(0) + s.charAt(s.length() - 1));\nSystem.out.println(sb);'), 'sb.append(', [['s.charAt(0) + s.charAt(', 's.charAt(0)).append(s.charAt(']], {
      kind: 'wrong',
      shows: '203\n',
      why: 'Two chars with + between them are added as numbers: 106 + 97. Append them one after the other.',
      out: 'ja\n',
    }),
    'wrong-letter': mistake(java('double average = 7 / 2.0;\nSystem.out.printf("Average: %d%n", average);'), '%d%n', [['%d', '%.1f']], {
      kind: 'runtime',
      shows: 'Average: Exception in thread "main" java.util.IllegalFormatConversionException: d != java.lang.Double',
      match: 'java.util.IllegalFormatConversionException: d != java.lang.Double',
      why: '%d is for whole numbers only. A double needs %f. The compiler does not read the format, so you find out while it runs.',
      out: 'Average: 3.5\n',
    }),
    dot: mistake(java('String[] parts = "192.168.0.1".split(".");\nSystem.out.println(parts.length);'), 'split(".")', [['split(".")', 'split("\\\\.")']], {
      kind: 'wrong',
      shows: '0\n',
      why: 'split takes a pattern, and in a pattern the point fits any character. So every character is a border, and nothing is left. \\\\. means a real point.',
      out: '4\n',
    }),
  },
  arrange: {
    spaced: arrange(['var sb = new StringBuilder();', 'for (char c : word.toCharArray()) {', "    if ({{!sb.isEmpty()|sb.isEmpty()}}) sb.append('-');", '    sb.{{append(c)|insert(0, c)}};', '}', 'System.out.println(sb);'], 't-e-a\n', { first: 'String word = "tea";' }),
    pin: arrange(['String shape = "{{[A-Z][A-Z]|[a-z][a-z]}}\\\\d{4}";', 'boolean fits = {{code.matches(shape)|code.equals(shape)}};', 'System.out.println(fits ? "ok" : "no");'], 'ok\n', { first: 'String code = "KA1234";' }),
  },
  makes: {
    quit: {
      starter: java('Scanner in = new Scanner(System.in);\nint count = 0;\nwhile (in.hasNextLine()) {\n    String line = in.nextLine();\n    // your code here\n}\nSystem.out.println(count);', { uses: 'util.Scanner' }),
      idiom: '`strip()` knows all kinds of spaces. The older `trim()` only knows the simple ones.',
    },
    pack: {
      starter: java('String s = new Scanner(System.in).next();\nvar sb = new StringBuilder();\n// your code here\nSystem.out.println(sb);', { uses: 'util.Scanner' }),
      idiom: 'println(sb) calls toString by itself. And append can be chained.',
    },
    bill: {
      starter: java('Scanner in = new Scanner(System.in);\nwhile (in.hasNext()) {\n    String name = in.next();\n    double price = in.nextDouble();\n    // your code here\n}', { uses: 'util.Scanner' }),
      idiom: 'Write the format once, as a constant, if the head of the table uses it too.',
    },
    'sum-text': {
      starter: java('String line = new Scanner(System.in).nextLine();\nint sum = 0;\n// your code here\nSystem.out.println(sum);', { uses: 'util.Scanner util.regex.Matcher util.regex.Pattern' }),
      idiom: 'As a stream: `matcher.results().mapToInt(r -> Integer.parseInt(r.group())).sum()`.',
    },
  },
}
export default pack
