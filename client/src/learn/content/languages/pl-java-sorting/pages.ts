import type { Page } from '@/learn/types'

/* Comparable and Comparator: the shared words. The Java is in in/java.ts. */

const natural: Page = {
  id: 'comparable',
  title: 'A natural order',
  summary: 'Comparable: minus, zero or plus.',
  blocks: [
    { t: 'viz', algo: 'pl-java-so-sign', caption: 'The answer is only a sign. How large it is does not matter.' },
    { t: 'syntax', id: 'comparable', title: 'Teach your class its order' },
    {
      t: 'lab',
      id: 'strings',
      title: 'What compareTo gives',
      ask: {
        q: 'What does "a".compareTo("d") print?',
        options: ['-1', '-3', 'true'],
        miss: ['Only the sign is promised. For strings, the number is the distance.', '', 'compareTo gives an int, as there are three answers.'],
        answer: 1,
        why: 'a stands 3 places before d. So always ask `< 0`, never `== -1`.',
      },
    },
    { t: 'breakit', id: 'dearest', title: 'The cheapest first', say: 'It should print pen, book, bag.' },
    {
      t: 'make',
      id: 'times',
      title: 'Sort the times',
      task: 'Read pairs: hour and minute. Print them from early to late, one `hour:minute` per line. Finish `compareTo`; leave main as it is.',
      tests: [
        { input: '10 30 9 45 10 5\n', output: '9:45\n10:5\n10:30\n' },
        { input: '1 2 1 1\n', output: '1:1\n1:2\n' },
        { input: '23 0 0 59\n', output: '0:59\n23:0\n' },
      ],
      hints: ['Compare the hours first.', 'Only if they are the same, the minutes decide.', '`if (hour != o.hour) return Integer.compare(hour, o.hour);` then the same for the minutes.'],
      slips: [
        { id: 'hour-only', out: ['9:45\n10:30\n10:5\n', '1:2\n1:1\n', '0:59\n23:0\n'], say: 'Within the same hour, the order is still the old one. What decides if the hours are equal?' },
        { id: 'minute-first', out: ['10:5\n10:30\n9:45\n', '1:1\n1:2\n', '23:0\n0:59\n'], say: 'The minutes decide here, whatever the hour. Look at the hour first.' },
      ],
    },
    { t: 'check', ids: ['so-na-sign', 'so-na-who', 'so-na-tree'] },
    {
      t: 'deeper',
      title: 'Three promises',
      blocks: [
        {
          t: 'md',
          md: `sort trusts your compareTo. It has to keep three promises: swapping the two swaps the sign; if a is before b and b before c, then a is before c; and equal ones behave the same against all others.

If you break them, a long list may stop with *Comparison method violates its general contract!* A short one is just sorted wrongly.

And try to give 0 only if \`equals\` says true. A TreeSet treats 0 as "the same".

Read more: Bloch, *Effective Java*, Item 14. The [Comparable API](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Comparable.html).`,
        },
      ],
    },
  ],
}

const comparator: Page = {
  id: 'comparator',
  title: 'Any other order',
  summary: 'Comparator: first this, then that.',
  blocks: [
    { t: 'viz', algo: 'pl-java-so-then', caption: 'Give all three the same marks. Now only names decide.' },
    { t: 'syntax', id: 'comparing', title: 'An order in one line' },
    {
      t: 'lab',
      id: 'reversed',
      title: 'What reversed turns round',
      ask: {
        q: 'Asha 7, Zoya 7, Ravi 4. By marks, then name, then `.reversed()`. Who is first?',
        options: ['Asha', 'Zoya', 'Ravi'],
        miss: ['reversed stands at the end, so it turns the names round too.', '', 'He has the fewest marks. Reversed, he is last.'],
        answer: 1,
        why: 'reversed turns round everything before it: marks and names.',
      },
    },
    { t: 'breakit', id: 'object', title: 'Names from Z to A', say: 'It should print [Zoya, Ravi, Asha].' },
    { t: 'arrange', id: 'short-first', title: 'Short words first', goal: 'Sort by length, and words of the same length by the alphabet: [egg, fig, apple].' },
    {
      t: 'make',
      id: 'merit',
      title: 'The merit list',
      task: 'Read pairs: a name and marks. Print the names with the **most marks first**. With the same marks, go by the **alphabet**.',
      tests: [
        { input: 'zoya 7 asha 7 ravi 9 dev 4\n', output: 'ravi\nasha\nzoya\ndev\n' },
        { input: 'b 1 c 1 a 1\n', output: 'a\nb\nc\n' },
        { input: 'x 1 y 2\n', output: 'y\nx\n' },
      ],
      hints: ['Two questions: the marks, turned round, then the name.', 'Turn round only the first one: put `.reversed()` right behind it.', '`Comparator.comparingInt(Student::marks).reversed().thenComparing(Student::name)`'],
      slips: [
        { id: 'all-reversed', out: ['ravi\nzoya\nasha\ndev\n', 'c\nb\na\n', 'y\nx\n'], say: 'The names go backwards too. reversed turns round all that stands before it.' },
        { id: 'no-names', out: ['ravi\nzoya\nasha\ndev\n', 'b\nc\na\n', 'y\nx\n'], say: 'With the same marks, they stay as they came. Add a second question.' },
      ],
    },
    { t: 'check', ids: ['so-co-match', 'so-co-null', 'so-co-two'] },
  ],
}

const stable: Page = {
  id: 'stable',
  title: 'Ties keep their order',
  summary: 'Stable: a promise you can build on.',
  blocks: [
    { t: 'viz', algo: 'pl-java-so-stable', caption: 'Give all the same number. What does sorting change?' },
    { t: 'syntax', id: 'which-sort', title: 'Three ways to sort' },
    {
      t: 'lab',
      id: 'twice',
      title: 'Sort twice',
      ask: {
        q: 'Sorted by name, then again by class. What is the order inside each class?',
        options: ['By name', 'Any order', 'As at the very start'],
        miss: ['', 'It would be, if the sort were not stable. Lists are sorted stably.', 'The first sort has changed that.'],
        answer: 0,
        why: 'The second sort leaves ties alone. So the order by name is still there.',
      },
    },
    { t: 'breakit', id: 'int-array', title: 'The largest first', say: 'It should print [9, 5, 1].' },
    { t: 'arrange', id: 'two-sorts', title: 'Two sorts in a row', goal: 'Short words first, and the alphabet for ties, with two simple sorts: [egg, fig, apple].' },
    {
      t: 'make',
      id: 'zeros',
      title: 'All zeros to the end',
      task: 'Read numbers. Print them on one line with every 0 moved to the end. The **others keep their order**. Print the list as Java shows it: `[3, 1, 0]`.',
      tests: [
        { input: '0 3 0 1 2\n', output: '[3, 1, 2, 0, 0]\n' },
        { input: '5 -4\n', output: '[5, -4]\n' },
        { input: '0 7\n', output: '[7, 0]\n' },
      ],
      hints: ['Stable sort does the work, if everything but 0 is a tie.', 'Sort by a yes/no question: is x zero? false comes before true.', '`xs.sort(Comparator.comparing(x -> x == 0));`'],
      slips: [
        { id: 'sorted', out: ['[1, 2, 3, 0, 0]\n', '[-4, 5]\n', '[7, 0]\n'], say: 'The other numbers got sorted as well. They should stay in the order they came.' },
        { id: 'zeros-first', out: ['[0, 0, 3, 1, 2]\n', '[5, -4]\n', '[0, 7]\n'], say: 'The zeros are at the front: false comes before true. Turn the question round.' },
      ],
    },
    { t: 'check', ids: ['so-st-gives', 'so-st-prim', 'so-st-cost'] },
    {
      t: 'deeper',
      title: 'What runs inside',
      blocks: [
        {
          t: 'complexity',
          title: 'For n items',
          rows: [
            { op: 'List.sort, Arrays.sort of objects', time: 'about n · log₂ n steps', note: 'stable; almost n if nearly sorted' },
            { op: 'Arrays.sort of int[], double[] …', time: 'about n · log₂ n steps', note: 'not stable, but equal ints look the same' },
            { op: 'Collections.binarySearch', time: 'about log₂ n steps', note: 'only on a sorted list' },
          ],
        },
        {
          t: 'md',
          md: `Objects are sorted by **TimSort**, first written by Tim Peters for Python. It looks for parts that are already in order and merges them. ints go through a **dual-pivot quicksort**.

Read more: the [List.sort API](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html#sort(java.util.Comparator)), which promises stability. Horstmann, *Core Java*, Volume I, on algorithms.`,
        },
      ],
    },
  ],
}

const traps: Page = {
  id: 'traps',
  title: 'When comparing lies',
  summary: 'Two quiet traps in one page.',
  blocks: [
    { t: 'viz', algo: 'pl-java-so-minus', caption: 'Now try 5 and 3. This is why tests don’t find it.' },
    { t: 'syntax', id: 'safe', title: 'The safe ways' },
    {
      t: 'lab',
      id: 'decimals',
      title: 'Equal, or not?',
      ask: {
        q: '1.0 and 1.00 as BigDecimal go into a HashSet and a TreeSet. What are the sizes?',
        options: ['2 1', '1 1', '2 2'],
        miss: ['', 'equals looks at the digits as well, so for a HashSet they differ.', 'compareTo looks only at the value, and a TreeSet goes by that.'],
        answer: 0,
        why: 'equals says no, compareTo says 0. The two sets listen to different ones.',
      },
    },
    { t: 'breakit', id: 'overflow', title: 'From small to large', say: 'It should print [-2000000000, 1, 2000000000].' },
    {
      t: 'make',
      id: 'nearest',
      title: 'The nearest first',
      task: 'Read `x`, then numbers. All are between −2 and 2 billion. Print the numbers one per line, the ones **nearest to x first**. With the same distance, the **smaller** first.',
      tests: [
        { input: '10\n1 12 8 30\n', output: '8\n12\n1\n30\n' },
        { input: '2000000000\n-2000000000 0 1999999999\n', output: '1999999999\n0\n-2000000000\n' },
        { input: '0\n3 -3\n', output: '-3\n3\n' },
      ],
      hints: ['The distance is `Math.abs(n - x)`. It can be 4 billion.', 'Work with long: `Math.abs((long) n - x)`.', '`xs.sort(Comparator.comparingLong((Integer n) -> Math.abs((long) n - x)).thenComparing(n -> n));`'],
      slips: [
        { id: 'as-int', out: ['8\n12\n1\n30\n', '1999999999\n-2000000000\n0\n', '-3\n3\n'], say: 'Good, until the numbers get large: the distance runs over an int. Make it a long before subtracting.' },
        { id: 'ties', out: ['12\n8\n1\n30\n', '1999999999\n0\n-2000000000\n', '3\n-3\n'], say: 'With the same distance they stay as they came. Compare the numbers themselves then.' },
      ],
    },
    { t: 'check', ids: ['so-tr-why', 'so-tr-double', 'so-tr-case'] },
  ],
}

export const pages: Page[] = [natural, comparator, stable, traps]
