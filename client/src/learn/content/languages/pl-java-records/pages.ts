import type { Page } from '@/learn/types'

/* Records, enums and sealed types: the shared words. The Java is in in/java.ts. */

const records: Page = {
  id: 'record',
  title: 'A record is its values',
  summary: 'A whole class in one line.',
  blocks: [
    { t: 'viz', algo: 'pl-java-re-value', caption: 'Change one part of q. Are they still equal?' },
    { t: 'syntax', id: 'record', title: 'Write one line, get five things' },
    {
      t: 'lab',
      id: 'as-key',
      title: 'Straight into a set',
      ask: {
        q: 'Three points go into a HashSet: (1, 2), (1, 2) and (2, 1). What size has it?',
        options: ['3', '2', '1'],
        miss: ['That would be a plain class without equals.', '', '(1, 2) and (2, 1) have different parts.'],
        answer: 1,
        why: 'equals and hashCode come with the record, so equal points are found.',
      },
    },
    { t: 'breakit', id: 'assign', title: 'Move the point', say: 'It should print Point[x=5, y=4].' },
    {
      t: 'make',
      id: 'money',
      title: 'Add up money',
      task: 'A `Money` has rupees and paise (0 to 99). Write `plus(other)`: it returns a **new** Money. 100 paise make a rupee. main adds all the pairs it reads.',
      tests: [
        { input: '1 50 2 75\n', output: '4.25\n' },
        { input: '0 99 0 1\n', output: '1.00\n' },
        { input: '3 10\n', output: '3.10\n' },
      ],
      hints: ['A record can have methods like any class.', 'Add up all in paise first: `100 * rupees + paise`.', 'Then `new Money(all / 100, all % 100)`.'],
      slips: [
        { id: 'no-carry', out: ['3.125\n', '0.100\n', '3.10\n'], say: 'There are more than 99 paise. Turn every 100 of them into a rupee.' },
        { id: 'lost-rupee', out: ['3.25\n', '0.00\n', '3.10\n'], say: 'The paise are right, but the rupee they made got lost.' },
      ],
    },
    { t: 'check', ids: ['re-va-get', 're-va-more', 're-va-when'] },
  ],
}

const compact: Page = {
  id: 'compact',
  title: 'Check it at the door',
  summary: 'The compact constructor.',
  blocks: [
    { t: 'viz', algo: 'pl-java-re-leak', caption: 'Now with List.copyOf. Where does the arrow lead?' },
    { t: 'syntax', id: 'compact', title: 'A constructor without a list' },
    {
      t: 'lab',
      id: 'range',
      title: 'Put it right on the way in',
      ask: {
        q: 'Range swaps its two numbers if they are the wrong way round. What does `new Range(9, 2)` print?',
        options: ['Range[from=9, to=2]', 'Range[from=2, to=9]', 'An exception'],
        miss: ['The constructor changes from and to before they are stored.', '', 'It could throw, but this one repairs.'],
        answer: 1,
        why: 'In a compact constructor you change the parameters. The fields are set from them at the end.',
      },
    },
    { t: 'breakit', id: 'shared-list', title: 'Two marks', say: 'The record was made with two marks. It should still print [4, 7].' },
    {
      t: 'make',
      id: 'fractions',
      title: 'Equal fractions',
      task: '1/2 and 2/4 are the same. Make `Fraction` store the **shortest form**, so that equals works by itself. main prints how many different fractions it read. `gcd` is there.',
      tests: [
        { input: '1 2 2 4 3 9\n', output: '2\n' },
        { input: '3 6 6 9 2 3 5 10\n', output: '2\n' },
        { input: '7 7 1 1\n', output: '1\n' },
      ],
      hints: ['A compact constructor has no brackets behind the name: `Fraction { … }`.', 'Work out `int g = gcd(top, bottom);` first.', 'Then `top /= g; bottom /= g;`. The fields are set after that.'],
      slips: [
        { id: 'as-read', out: ['3\n', '4\n', '2\n'], say: '1/2 and 2/4 count as two. Divide both by their greatest common divisor.' },
        { id: 'only-halves', out: ['2\n', '4\n', '2\n'], say: '6/9 is not made shorter. Dividing by 2 is not enough: use gcd.' },
      ],
    },
    { t: 'check', ids: ['re-co-assign', 're-co-throw', 're-co-deep'] },
    {
      t: 'deeper',
      title: 'What a record can’t do',
      blocks: [
        {
          t: 'md',
          md: `A record can't extend a class, and no class can extend it. It has no other fields than its parts. It may implement interfaces, and have static fields and methods.

Its parts are all public. If you want to hide how something is stored, write a class.

Read more: Bloch, *Effective Java*, Items 17 and 50, on objects that don't change and on defensive copies. The [Java Language Specification, 8.10](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.10).`,
        },
      ],
    },
  ],
}

const enums: Page = {
  id: 'enum',
  title: 'One of a few',
  summary: 'enum: a fixed set of objects.',
  blocks: [
    { t: 'viz', algo: 'pl-java-re-light', caption: 'How often must you call next() to be back where you were?' },
    { t: 'syntax', id: 'enum', title: 'Names, and what they know' },
    {
      t: 'lab',
      id: 'sizes',
      title: 'Which one is larger?',
      ask: {
        q: '`enum Size { S, M, L }`. A list [L, S, M] is sorted. What comes out?',
        options: ['[L, M, S]', '[S, M, L]', 'It does not compile'],
        miss: ['That is the alphabet. Enums don’t go by their names.', '', 'Every enum is Comparable.'],
        answer: 1,
        why: 'Enums compare by their ordinal: the order in which you wrote them.',
      },
    },
    { t: 'breakit', id: 'value-of', title: 'Read a size', say: 'The user typed small. It should print SMALL.' },
    { t: 'arrange', id: 'days', title: 'Only the weekend', goal: 'Print the days that are weekend: SAT, then SUN.' },
    {
      t: 'make',
      id: 'operators',
      title: 'Operators that calculate',
      task: 'Each `Op` has a sign and a method `apply(a, b)`. Finish the enum: **PLUS**, **MINUS** and **TIMES**. main reads lines like `3 * 4`, and prints the results.',
      tests: [
        { input: '3 * 4\n10 - 4\n1 + 2\n', output: '12\n6\n3\n' },
        { input: '2 - 5\n', output: '-3\n' },
        { input: '0 * 9\n7 + 7\n', output: '0\n14\n' },
      ],
      hints: ['apply can look at which one it is: `switch (this)`.', '`case PLUS -> a + b;` and so on. No default is needed.', '`return switch (this) { case PLUS -> a + b; case MINUS -> a - b; case TIMES -> a * b; };`'],
      slips: [
        { id: 'other-way', out: ['12\n-6\n3\n', '3\n', '0\n14\n'], say: '10 − 4 gives −6: a and b are the wrong way round.' },
        { id: 'all-plus', out: ['7\n14\n3\n', '7\n', '9\n14\n'], say: 'Every line is added up. What apply does has to depend on `this`.' },
      ],
    },
    { t: 'check', ids: ['re-en-same', 're-en-ordinal', 're-en-map'] },
    {
      t: 'deeper',
      title: 'Never store the ordinal',
      blocks: [
        {
          t: 'md',
          md: `Write \`name()\` into a file or a database, not \`ordinal()\`. Put a new size between S and M, and every ordinal after it changes.

For keys, \`EnumMap\` and \`EnumSet\` are small and fast: an array inside, with the ordinal as index.

An enum with a single value is the safest way to have exactly one object of a kind.

Read more: Bloch, *Effective Java*, Items 34 to 37. The [Enum API](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Enum.html).`,
        },
      ],
    },
  ],
}

const families: Page = {
  id: 'sealed',
  title: 'A closed family',
  summary: 'sealed, records and switch.',
  blocks: [
    { t: 'viz', algo: 'pl-java-re-sealed', caption: 'Which list of kinds makes the switch complete?' },
    { t: 'syntax', id: 'sealed', title: 'A switch that takes things apart' },
    {
      t: 'lab',
      id: 'guard',
      title: 'With a condition',
      ask: {
        q: 'The cases are `Circle(int r) when r > 10` for "big", then `Circle c` for "small". What is Circle(10)?',
        options: ['big', 'small', 'Both'],
        miss: ['10 is not above 10.', '', 'The first case that fits wins, and only that one.'],
        answer: 1,
        why: 'The first case needs r > 10. So it goes on to the next one.',
      },
    },
    { t: 'breakit', id: 'gap', title: 'The area of a line', say: 'A line has the area 0. It should print 9, then 0.' },
    { t: 'arrange', id: 'payment', title: 'How was it paid?', goal: 'Say how it was paid. Print: card 1234.' },
    {
      t: 'make',
      id: 'evaluate',
      title: 'Work out a formula',
      task: 'A formula is a `Num`, an `Add` or a `Mul`. The last two hold two formulas. Write `eval`. main builds the formula from its input (the sign stands **behind** its two parts) and prints the result.',
      tests: [
        { input: '2 3 + 4 *\n', output: '20\n' },
        { input: '7\n', output: '7\n' },
        { input: '1 2 3 * +\n', output: '7\n' },
      ],
      hints: ['One case for each kind, with its parts: `case Add(Expr l, Expr r)`.', 'The parts are formulas themselves. Who can work those out? eval.', '`case Mul(Expr l, Expr r) -> eval(l) * eval(r);`'],
      slips: [
        { id: 'only-add', out: ['9\n', '7\n', '6\n'], say: 'Mul adds, too. Its two results should be multiplied.' },
        { id: 'left-only', out: ['2\n', '7\n', '1\n'], say: 'Only the left part is worked out. An Add needs both.' },
      ],
    },
    { t: 'check', ids: ['re-se-who', 're-se-default', 're-se-choice'] },
    {
      t: 'deeper',
      title: 'Two ways to add something new',
      blocks: [
        {
          t: 'md',
          md: `With an ordinary interface, a new **kind** is easy: one more class. A new **operation** is hard: every class has to change.

With a sealed family and a switch, it is the other way round. A new operation is one more method. A new kind has to be added to every switch, but the compiler lists them for you.

So ask what will grow. Formulas, messages and results have few kinds and many operations: seal them.

Read more: Horstmann, *Core Java*, Volume I, on sealed classes. The [Java Language Specification, 14.11](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.11).`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [records, compact, enums, families]
