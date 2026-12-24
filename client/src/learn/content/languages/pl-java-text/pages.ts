import type { Page } from '@/learn/types'

/* Text in Java: the shared words. The Java is in in/java.ts. */

const same: Page = {
  id: 'pool',
  title: 'Same text, same object?',
  summary: '== and equals are two questions.',
  blocks: [
    { t: 'viz', algo: 'pl-java-tx-pool', caption: 'Give b another word. Count the objects.' },
    { t: 'syntax', id: 'compare', title: 'Compare text' },
    {
      t: 'lab',
      id: 'unchanged',
      title: 'Did it change?',
      ask: {
        q: '`s` is "tea". After `s.toUpperCase();`, what does s print?',
        options: ['TEA', 'tea', 'Nothing'],
        miss: ['The capital letters are in a new String, and nobody kept it.', '', 's still points to its old text.'],
        answer: 1,
        why: 'A String never changes. Every method hands back a new one: `s = s.toUpperCase();`',
      },
    },
    { t: 'breakit', id: 'twin', title: 'The answer was yes', say: 'It should print Welcome.' },
    {
      t: 'make',
      id: 'quit',
      title: 'How often quit?',
      task: 'Read lines. Print how many of them are the word **quit**. Spaces around it and capital letters do not matter.',
      tests: [
        { input: 'quit\nhello\n QUIT \nquit now\n', output: '2\n' },
        { input: 'Quit\n', output: '1\n' },
        { input: 'quit\nquit\n  quit\n', output: '3\n' },
      ],
      hints: ['`strip()` gives the text without spaces around it.', '`equalsIgnoreCase` compares without looking at capitals.', '`if (line.strip().equalsIgnoreCase("quit")) count++;`'],
      slips: [
        { id: 'arrows', out: ['0\n', '0\n', '0\n'], say: 'Not one is found. == compares objects, and a line that was read is always an object of its own.' },
        { id: 'exact', out: ['1\n', '0\n', '2\n'], say: 'Only the exact text counts here. Take off the spaces, and ignore capitals.' },
      ],
    },
    { t: 'check', ids: ['tx-po-null', 'tx-po-why', 'tx-po-count'] },
    {
      t: 'deeper',
      title: 'Why strings never change',
      blocks: [
        {
          t: 'md',
          md: `Because no one can change them, one string can safely be shared: by variables, by threads, as a key in a map. It can even remember its hash.

\`"te" + "a" == "tea"\` is true, as the compiler joins the two parts itself. Join them while the program runs, and it is false. Reason enough to use only equals.

Since Java 9, a text of simple letters takes one byte per letter inside, not two.

Read more: the [Java Language Specification, 3.10.5](https://docs.oracle.com/javase/specs/jls/se21/html/jls-3.html#jls-3.10.5), on string literals. Bloch, *Effective Java*, Items 17 and 63.`,
        },
      ],
    },
  ],
}

const build: Page = {
  id: 'builder',
  title: 'StringBuilder',
  summary: 'A text you can work on.',
  blocks: [
    { t: 'viz', algo: 'pl-java-tx-builder', caption: 'Four changes, and never a new object.' },
    { t: 'syntax', id: 'sb', title: 'Build, then toString' },
    {
      t: 'lab',
      id: 'chain',
      title: 'What does append see?',
      ask: {
        q: 'What does `new StringBuilder().append(1 + 2).append(1).append(2)` hold?',
        options: ['312', '6', '1212'],
        miss: ['', 'append never adds numbers. It writes them down.', '1 + 2 is worked out before append gets it.'],
        answer: 0,
        why: '1 + 2 is 3 before append sees it. Then 1 and 2 are written behind it.',
      },
    },
    { t: 'breakit', id: 'char-sum', title: 'First and last letter', say: 'For java, it should print ja.' },
    { t: 'arrange', id: 'spaced', title: 'Letters with a dash', goal: 'Put a dash between the letters: t-e-a.' },
    {
      t: 'make',
      id: 'pack',
      title: 'Make it shorter',
      task: 'Read a word. Replace each run of the same letter by the letter and **how long the run is**: `aaab` becomes `a3b1`.',
      tests: [
        { input: 'aaabaa\n', output: 'a3b1a2\n' },
        { input: 'xyz\n', output: 'x1y1z1\n' },
        { input: 'zz\n', output: 'z2\n' },
      ],
      hints: ['Walk with `i`. From there, let `j` run on as long as the letter is the same.', 'The run is `j - i` long. Write it down, then go on with `i = j`.', '`sb.append(s.charAt(i)).append(j - i);`'],
      slips: [
        { id: 'last-run', out: ['a3b1\n', 'x1y1\n', '\n'], say: 'The last run never gets written. It ends with the word, not with another letter.' },
        { id: 'all-in-all', out: ['a5b1\n', 'x1y1z1\n', 'z2\n'], say: 'This counts each letter in the whole word. After the b, a new run of a begins.' },
      ],
    },
    { t: 'check', ids: ['tx-sb-loop', 'tx-sb-equals', 'tx-sb-match'] },
    {
      t: 'deeper',
      title: 'When + is fine',
      blocks: [
        {
          t: 'md',
          md: `\`"Hi " + name + "!"\` in one line is fine: the compiler builds that well. The trouble starts in a loop. Each \`+=\` copies all the text so far, so n pieces cost about n² steps. A StringBuilder takes about n.

To join a list, neither is needed: \`String.join(", ", names)\`.

*StringBuffer* is the old version with a lock in each call. You can leave it alone.

Read more: Bloch, *Effective Java*, Item 63. The [StringBuilder API](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/StringBuilder.html).`,
        },
      ],
    },
  ],
}

const format: Page = {
  id: 'format',
  title: 'Columns that line up',
  summary: 'printf and formatted.',
  blocks: [
    { t: 'viz', algo: 'pl-java-tx-fields', caption: 'Try a width of 2 for 4210. Is it cut?' },
    { t: 'syntax', id: 'percent', title: 'Read a format' },
    {
      t: 'lab',
      id: 'rounding',
      title: 'One place after the point',
      ask: {
        q: '`"%.1f".formatted(2.25)` and `"%.1f".formatted(2.35)`: what are they?',
        options: ['2.2 2.3', '2.3 2.4', '2.25 2.35'],
        miss: ['It rounds. It does not cut.', '', '.1 asks for one place only.'],
        answer: 1,
        why: 'Java rounds a 5 up here. The number itself is not changed, only its text.',
      },
    },
    { t: 'breakit', id: 'wrong-letter', title: 'The average', say: 'It should print Average: 3.5.' },
    {
      t: 'make',
      id: 'bill',
      title: 'Print the bill',
      task: 'Read pairs: an item and a price. Print one line each: the name in a field of **8, on the left**, then the price in a field of **7, on the right**, with 2 places.',
      tests: [
        { input: 'tea 12.5 rice 140\n', output: 'tea       12.50\nrice     140.00\n' },
        { input: 'milk 9.999\n', output: 'milk      10.00\n' },
        { input: 'x 1\n', output: 'x          1.00\n' },
      ],
      hints: ['A text is `%s`, a number with places is `%f`.', 'On the left: `%-8s`. Two places in a field of 7: `%7.2f`.', '`System.out.printf("%-8s%7.2f%n", name, price);`'],
      slips: [
        { id: 'name-right', out: ['     tea  12.50\n    rice 140.00\n', '    milk  10.00\n', '       x   1.00\n'], say: 'The names stand on the right of their field. A minus moves them to the left.' },
        { id: 'no-width', out: ['tea     12.50\nrice    140.00\n', 'milk    10.00\n', 'x       1.00\n'], say: 'The prices don’t line up on the right. Give them a width too: 7.2, not just .2.' },
      ],
    },
    { t: 'check', ids: ['tx-fo-match', 'tx-fo-n', 'tx-fo-money'] },
  ],
}

const patterns: Page = {
  id: 'regex',
  title: 'Find by pattern',
  summary: 'Regular expressions in Java.',
  blocks: [
    { t: 'viz', algo: 'pl-java-tx-find', caption: 'Where does the second find begin to look?' },
    { t: 'syntax', id: 'regex', title: 'Small signs, big jobs' },
    {
      t: 'lab',
      id: 'matches',
      title: 'matches or find?',
      ask: {
        q: 'The text is "room 12", the pattern `\\d+`. What do matches and find say?',
        options: ['true true', 'false true', 'false false'],
        miss: ['matches wants the whole text to fit, and "room " does not.', '', 'There are digits in it, so find finds them.'],
        answer: 1,
        why: 'matches looks at the text as a whole. find is happy with a part.',
      },
    },
    { t: 'breakit', id: 'dot', title: 'Four numbers', say: 'It should print 4.' },
    { t: 'arrange', id: 'pin', title: 'Is the code fine?', goal: 'A code has two capitals, then four digits. Print ok for KA1234.' },
    {
      t: 'make',
      id: 'sum-text',
      title: 'Add up what you find',
      task: 'Read one line of text. Print the **sum of all the whole numbers** in it.',
      tests: [
        { input: '3 pens for 45 and 1 bag for 300\n', output: '349\n' },
        { input: 'a12b34\n', output: '46\n' },
        { input: 'nothing here\n', output: '0\n' },
      ],
      hints: ['`Pattern.compile("\\\\d+").matcher(line)` gives you a matcher.', '`while (m.find())` visits each match. `m.group()` is its text.', '`sum += Integer.parseInt(m.group());`'],
      slips: [
        { id: 'digits', out: ['16\n', '10\n', '0\n'], say: '45 is counted as 4 and 5. The pattern takes one digit at a time: what makes it take more?' },
        { id: 'only-first', out: ['3\n', '12\n', '0\n'], say: 'Only the first number is counted. Each find gives one match, so ask again and again.' },
      ],
    },
    { t: 'check', ids: ['tx-re-signs', 'tx-re-slash', 'tx-re-replace'] },
    {
      t: 'deeper',
      title: 'Compile once, and don’t overdo it',
      blocks: [
        {
          t: 'md',
          md: `\`text.matches(…)\` builds the pattern anew at every call. In a loop, make it once: \`static final Pattern CODE = Pattern.compile("…");\`.

Round brackets make **groups**: with \`(\\w+)@(\\w+)\`, \`m.group(1)\` is what stands before the @.

Nested structures, such as HTML or brackets in brackets, are beyond a regular expression. Use a parser for those.

Read more: Friedl, *Mastering Regular Expressions*. The [Pattern API](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/regex/Pattern.html) has a table of all signs.`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [same, build, format, patterns]
