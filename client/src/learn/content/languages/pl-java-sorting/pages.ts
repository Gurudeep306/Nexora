import type { Page } from '@/learn/types'

/* Comparable and Comparator: the shared words. The Java is in in/java.ts. */

const natural: Page = {
  id: 'comparable',
  title: 'A natural order',
  summary: 'Comparable: minus, zero or plus.',
  blocks: [
    {
      t: 'start',
      title: 'Back to back',
      scene: 'To line up a class by height, nobody measures anyone. Two children stand back to back: shorter, taller or the same. That is all.',
      before: 'Without a rule of its own, each class came with its own sorting, and the comparing was written into it.',
      trouble: 'A new class meant one more sort to write, and one more to get wrong.',
      idea: 'Java brings the sorting. Your class only answers one small question: **do I come before you?**',
      like: [
        ['people', 'Two children back to back', '`a.compareTo(b)`'],
        ['minus', 'I am shorter', 'below 0: a goes first'],
        ['plus', 'I am taller', 'above 0: b goes first'],
      ],
      terms: [
        ['Natural order', 'The one obvious order of a class: numbers by size, text by letters.'],
        ['Sign', 'Minus, zero or plus. How large the number is doesn’t matter.'],
      ],
    },
    { t: 'viz', algo: 'pl-java-so-story-back', caption: 'No one is ever measured. Count how often two children stand back to back.' },
    {
      t: 'reason',
      steps: [
        ['What does it take to line up a class?', 'Many small steps, each between two children: who is shorter? Then they change places, or they don’t.'],
        ['Which part is the same for everything?', 'The walking about and changing places. It works for children, for prices and for dates.'],
        ['And which part is different?', 'The small question. For children it is the height, for times it is the hour, then the minute.'],
        ['How many answers does it have?', 'Three: I go first, you go first, or it makes no difference. A minus, a plus or a zero can say that.'],
        ['So what do I write?', 'Only the answer to that question. My class says it can answer, with **Comparable**, and Java does the rest.'],
      ],
    },
    { t: 'viz', algo: 'pl-java-so-sign', caption: 'The answer is only a sign. How large it is does not matter.' },
    { t: 'syntax', id: 'comparable', title: 'Teach your class its order' },
    {
      t: 'recipe',
      title: 'How to give a class its order',
      steps: [
        ['Write `implements Comparable<Time>`.', 'It tells sort, TreeSet and max that your objects can be compared.'],
        ['In `compareTo`, compare the most important part first.', 'For times: the hour.'],
        ['Only if that is 0, compare the next part.', 'The minutes matter only within the same hour.'],
        ['Use `Integer.compare(mine, other)`.', 'Mine first means from small to large.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'What the numbers say',
      goal: 'Compare letters and numbers, and read only the sign.',
      lab: 'strings',
      rows: [
        { do: 'a against d: a stands three letters earlier, so the answer is minus.', now: { a: '97', d: '100' }, out: '-3' },
        { do: 'd against a: the other way round, so plus.', now: { a: '97', d: '100' }, out: '3' },
        { do: '5 against 500: far apart, but the answer is just −1. Only the sign counts.', out: '-1' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Two dates',
          ask: 'You compare 5 March with 20 January. Which part do you look at first?',
          work: ['The day alone would say: 5 comes before 20.', 'But the month weighs more: January is before March.', 'Only in the same month does the day decide.'],
          answer: 'The month. 20 January goes first, so `compareTo` gives a plus.',
        },
        {
          title: 'Read the sign',
          ask: '`Integer.compare(9, 4)`: is it minus, zero or plus? And with 4 and 4?',
          work: ['The first number is larger, so the other one goes first: plus.', '4 and 4 are a tie.'],
          answer: 'Plus, then zero. How large the plus is doesn’t matter.',
        },
        {
          title: 'All the same',
          ask: 'In the animation, take 5 5 5. Who moves?',
          algo: 'pl-java-so-sign',
          input: { a: '5 5 5' },
          answer: 'Nobody. Each answer is 0, and a tie is no reason to change places.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Text, dates and amounts', '`String`, `LocalDate` and `BigDecimal` all bring their own order.'],
        ['Sorted sets and maps', 'TreeSet and TreeMap ask `compareTo` for every place.'],
      ],
      avoid: [
        'Several orders are equally good: a student by name, or by marks? Then leave it out, and hand over a Comparator.',
      ],
    },
    { t: 'breakit', id: 'dearest', title: 'The cheapest first', say: 'It should print pen, book, bag.' },
    {
      t: 'recap',
      mistakes: [
        ['You test `compareTo(b) == 1`.', '“d” against “a” gives 3, and your test says no.', 'Test the sign: `> 0`.'],
        ['You return only 1 or −1, never 0.', 'A TreeSet never notices that two are the same.', 'Equal ones must give 0.'],
      ],
      points: [
        'Minus: I go first. Zero: a tie. Plus: you go first.',
        'Only the sign counts.',
        'One class, one natural order.',
      ],
    },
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
    {
      t: 'start',
      title: 'The merit list',
      scene: 'On a merit list, the best marks stand on top. Asha and Zoya both have 7. Who comes first? Then the name decides.',
      before: 'A class has only one natural order. For a second one, you wrote a whole class that compares.',
      trouble: 'Six lines around one comparison, again for each order.',
      idea: 'An order is **an object**. You build it from a property, turn it round, and add a second rule for ties.',
      like: [
        ['star', 'First by marks', '`comparingInt(Student::marks)`'],
        ['undo', 'Best on top', '`.reversed()`'],
        ['letters', 'The same marks? By name', '`.thenComparing(Student::name)`'],
      ],
      terms: [
        ['Comparator', 'An object that says which of two others comes first.'],
        ['Tie', 'Two items that are equal for the first rule.'],
        ['Student::marks', 'Short for `s -> s.marks()`: how to get at the property.'],
      ],
    },
    {
      t: 'reason',
      steps: [
        ['Is there one right order for students?', 'No. The teacher wants names, the prize list wants marks. Both are right, at different times.'],
        ['Where should such an order live, then?', 'Not in the student. It belongs to the question I am asking now.'],
        ['What does a rule for an order consist of?', 'Which property counts, whether small or large comes first, and what happens if two are equal.'],
        ['Can I put it together from these three?', 'Yes, just as I say it: by marks, turned round, then by name.'],
        ['And who uses it?', 'I hand it to `sort`, like a slip of paper with the rule on it. Such an order as an object is a **Comparator**.'],
      ],
    },
    { t: 'viz', algo: 'pl-java-so-then', caption: 'Give all three the same marks. Now only names decide.' },
    { t: 'syntax', id: 'comparing', title: 'An order in one line' },
    {
      t: 'recipe',
      title: 'How to build an order',
      steps: [
        ['Name the main property: `comparingInt(Student::marks)`.', 'It sorts from small to large.'],
        ['Turn it round if needed: `.reversed()`.', 'It turns all that stands before it, so put it right here.'],
        ['Add the rule for ties: `.thenComparing(Student::name)`.', 'It is asked only when the first rule says 0.'],
        ['Hand it to `sort`.', 'The list has one order now, the class needs none.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'reversed at the very end',
      goal: 'See what happens to the names when reversed comes last.',
      lab: 'reversed',
      rows: [
        { do: 'Three students: Asha 7, Zoya 7, Ravi 4.' },
        { do: 'By marks, from small to large: Ravi first. Asha and Zoya are tied.', now: { order: 'Ravi, then a tie' } },
        { do: 'By name within the tie: Asha before Zoya.', now: { order: 'Ravi, Asha, Zoya' } },
        { do: '`reversed()` turns all of it round, the names too. Zoya is on top.', now: { order: 'Zoya, Asha, Ravi' }, out: 'Zoya' },
        { do: 'Then Asha.', out: 'Asha' },
        { do: 'Ravi has the fewest marks, and comes last.', out: 'Ravi' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Flights',
          ask: 'You want the cheapest flight first. With the same price, the shorter one. How do you say that?',
          work: ['Main property: the price, small to large.', 'Nothing has to be turned round.', 'For ties: the duration.'],
          answer: '`comparingInt(Flight::price).thenComparing(Flight::minutes)`.',
        },
        {
          title: 'Oldest first',
          ask: 'People have an `age()`. The oldest should come first, and ties go by name from A to Z.',
          work: ['By age, turned round: `comparingInt(Person::age).reversed()`.', 'Then the name. It comes after `reversed`, so it is not turned round.'],
          answer: '`comparingInt(Person::age).reversed().thenComparing(Person::name)`.',
        },
        {
          title: 'Nobody ties',
          ask: 'In the animation, give 4 7 9. Is the name ever asked?',
          algo: 'pl-java-so-then',
          input: { a: '4 7 9' },
          answer: 'No. The marks decide each time, so the second rule stays unused.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Tables', 'A click on “price” or “date” sorts the same rows by another Comparator.'],
        ['Text without capitals', '`String.CASE_INSENSITIVE_ORDER` is a ready-made one.'],
      ],
      avoid: [
        'One order is the obvious one everywhere. Then put it into the class, with Comparable.',
      ],
    },
    { t: 'breakit', id: 'object', title: 'Names from Z to A', say: 'It should print [Zoya, Ravi, Asha].' },
    {
      t: 'recap',
      mistakes: [
        ['You write `reversed()` last, and mean only the marks.', 'The names come out from Z to A.', 'Put it right after the marks.'],
        ['A name is null.', 'A NullPointerException in the middle of sorting.', 'Hand `comparing` a second rule, `nullsLast(naturalOrder())`: they go to the end.'],
      ],
      points: [
        'Property, direction, rule for ties.',
        '`reversed` turns everything before it.',
        'As many orders as you like, for any class.',
      ],
    },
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
    {
      t: 'start',
      title: 'Sorted twice',
      scene: 'You sort a pile of cards by name. Then you sort it by class. Inside each class, are the names still in order?',
      before: 'Not every way of sorting keeps equal ones in their old order.',
      trouble: 'Then the first sort was for nothing: inside a class, the names are jumbled.',
      idea: 'A **stable** sort never lets equal items pass each other. So the last sort counts most, and earlier ones decide the ties.',
      like: [
        ['id', 'Two cards of the same class', 'a tie: compare gives 0'],
        ['ordered', 'They stay as they were', 'stable'],
      ],
      terms: [
        ['Stable', 'Equal items keep the order they had before.'],
        ['Tie', 'The comparator says 0.'],
      ],
    },
    { t: 'viz', algo: 'pl-java-so-story-deal', caption: 'Put all five in one class. Does anything change its place?' },
    {
      t: 'reason',
      steps: [
        ['What do I have after the first sort?', 'Cards in order of names. That order is worth something, and I would like to keep it.'],
        ['What does the second sort ask?', 'Only for the class. Asha and Ela are both in class 2, so for this question they are equal.'],
        ['Where do equal cards go?', 'The question doesn’t say. The sort could leave them, or swap them without breaking any rule.'],
        ['Which would I like?', 'That it leaves them. Then the names are still in order inside each class, and my first sort was not in vain.'],
        ['Does Java promise that?', 'For lists, yes. A sort that never lets equal ones pass each other is called **stable**.'],
      ],
    },
    { t: 'viz', algo: 'pl-java-so-stable', caption: 'Give all the same number. What does sorting change?' },
    { t: 'syntax', id: 'which-sort', title: 'Three ways to sort' },
    {
      t: 'recipe',
      title: 'How to sort by two things',
      steps: [
        ['First sort by the less important one.', 'It prepares the order within the ties.'],
        ['Then sort by the more important one.', 'Stable means that ties keep the first order.'],
        ['Or say both at once with `thenComparing`.', 'The same result in one sort, and easier to read.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'By name, then by grade',
      goal: 'Sort four students twice, and look at the ties.',
      lab: 'twice',
      rows: [
        { do: 'They stand as they came.', now: { xs: 'Zoya 2, Ravi 1, Asha 2, Dev 1' } },
        { do: 'Sort by name.', now: { xs: 'Asha 2, Dev 1, Ravi 1, Zoya 2' } },
        { do: 'Sort by grade. Dev stood before Ravi, and still does.', now: { xs: 'Dev 1, Ravi 1, Asha 2, Zoya 2' }, out: '1 Dev\n1 Ravi' },
        { do: 'Asha stood before Zoya, and still does.', now: { xs: 'Dev 1, Ravi 1, Asha 2, Zoya 2' }, out: '2 Asha\n2 Zoya' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A list of songs',
          ask: 'Songs are sorted by title. You click on “artist”. In which order are the songs of one artist?',
          work: ['For the second sort, two songs of one artist are equal.', 'A stable sort leaves them as they were.', 'They were in order of titles.'],
          answer: 'By title. That is why clicking two columns works.',
        },
        {
          title: 'The wrong way round',
          ask: 'You want: by class, and by name inside. You sort by class first, then by name. What do you get?',
          work: ['The last sort counts most: all are now in order of names.', 'The class only decides between two people of the same name.'],
          answer: 'A list by name. Sort by the most important thing **last**.',
        },
        {
          title: 'No ties at all',
          ask: 'In the animation, take 3 1 2. Does it matter here that the sort is stable?',
          algo: 'pl-java-so-stable',
          input: { a: '3 1 2' },
          answer: 'No. Without equal items, there is only one right order.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Mails', 'Sort by date, then by sender: each sender’s mails stay in order of date.'],
        ['The API promises it', '`List.sort` and `Collections.sort` are stable, in every Java.'],
      ],
      avoid: [
        'A PriorityQueue: equal items come out in any order.',
        '`Arrays.sort(int[])` needs no such promise: equal ints can’t be told apart.',
      ],
    },
    { t: 'breakit', id: 'int-array', title: 'The largest first', say: 'It should print [9, 5, 1].' },
    {
      t: 'recap',
      mistakes: [
        ['You sort by grade first, then by name.', 'The names win, and the grades are mixed.', 'The most important order comes last.'],
        ['You expect `stream().sorted()` to change the list.', 'The list stays as it was.', 'Keep the result, or call `list.sort`.'],
      ],
      points: [
        'Ties keep their old order.',
        'Sort by the most important thing last.',
        'Or use `thenComparing` once.',
      ],
    },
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
    {
      t: 'start',
      title: 'Past the end of the scale',
      scene: 'An old scale goes up to 5 kg. Put more on it, and the needle runs right round to 1. It looks light, but it is heavy.',
      before: 'To compare two numbers, many people write `a - b`. Minus means that a is smaller.',
      trouble: 'That works for small numbers. With large ones, the result does not fit into an int, and its sign turns round.',
      idea: 'Never calculate to compare. **Ask**: `Integer.compare(a, b)` can’t run past the end.',
      like: [
        ['scale', 'The needle that runs round', '`a - b` that does not fit into an int'],
        ['eye', 'Look at both, side by side', '`Integer.compare(a, b)`'],
      ],
      terms: [
        ['Overflow', 'The result is too large for its type, and comes out wrong.'],
        ['int', 'Holds up to about 2.1 billion, plus or minus.'],
      ],
    },
    { t: 'viz', algo: 'pl-java-so-story-scale', caption: 'Two small parcels are always read right. So who would suspect the scale?' },
    {
      t: 'reason',
      steps: [
        ['How do I find out which is larger?', 'I could subtract. If the result is below zero, the first one is smaller. In maths, that is always true.'],
        ['Is an int a number as in maths?', 'Not quite. It has an end, at about 2.1 billion. After the end, it goes on at the other end.'],
        ['When do I get that far?', 'When a large number and a very negative one are subtracted. The distance between them doesn’t fit.'],
        ['Why does nobody notice?', 'With 1, 2 and 3 it is right. Tests use small numbers, and life brings large ones.'],
        ['What do I do instead?', 'I don’t need the distance, only which one is larger. `Integer.compare` just looks, so there is no **overflow**.'],
      ],
    },
    { t: 'viz', algo: 'pl-java-so-minus', caption: 'Now try 5 and 3. This is why tests don’t find it.' },
    { t: 'syntax', id: 'safe', title: 'The safe ways' },
    {
      t: 'recipe',
      title: 'How to compare safely',
      steps: [
        ['For ints, use `Integer.compare`.', 'It compares, and does not calculate.'],
        ['For decimals, use `Double.compare`.', '`(int) (x - y)` turns 0.5 into 0: a false tie.'],
        ['Or let `comparingInt` do it.', 'It calls the safe one inside.'],
        ['Test with very large and very small numbers.', 'With 1, 2 and 3, the mistake never shows.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Two other large numbers',
      goal: 'Compare 1 500 000 000 and −1 500 000 000 in both ways.',
      algo: 'pl-java-so-minus',
      input: { a: '1500000000', b: '-1500000000' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Prices with a point',
          ask: 'Someone compares prices with `(int) (x - y)`. What about 10.5 and 10.2?',
          work: ['10.5 − 10.2 is about 0.3.', '`(int)` cuts off everything after the point: 0.', '0 means a tie.'],
          answer: 'It says they are equal. `Double.compare(x, y)` says which is larger.',
        },
        {
          title: 'Is minus always wrong?',
          ask: 'All marks lie between 0 and 100. Is `a - b` safe here?',
          work: ['The largest distance is 100, the smallest −100.', 'Both fit into an int easily.'],
          answer: 'Here it is safe. But the next person copies the line for other numbers, so write `compare` anyway.',
        },
        {
          title: 'Two small ones',
          ask: 'In the animation, compare 5 and 3. Do both ways agree?',
          algo: 'pl-java-so-minus',
          input: { a: '5', b: '3' },
          answer: 'Yes. That is what makes the trap so quiet.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Every comparator', 'One more word to type, and no trap left.'],
        ['A true story', 'The sum of two ints broke `binarySearch` inside Java itself. It lay there for about nine years.'],
      ],
      avoid: [
        '`a - b` is fine for the distance itself, if both numbers are small.',
      ],
    },
    { t: 'breakit', id: 'overflow', title: 'From small to large', say: 'It should print [-2000000000, 1, 2000000000].' },
    {
      t: 'recap',
      mistakes: [
        ['You use `compareTo` and `equals` as if they were the same.', '`1.0` and `1.00` as BigDecimal: compare says 0, equals says no.', 'Choose one. TreeSet asks compare, HashSet asks equals.'],
        ['You tested with ages, and it worked.', 'Money or time stamps are larger, and the order breaks.', '`Integer.compare`, always.'],
      ],
      points: [
        '`a - b` can turn its sign round.',
        '`Integer.compare` and `Double.compare` are safe.',
        'Small tests hide the mistake.',
      ],
    },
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
