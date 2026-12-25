import type { Page } from '@/learn/types'

/* Text in Java: the shared words. The Java is in in/java.ts. */

const same: Page = {
  id: 'pool',
  title: 'Same text, same object?',
  summary: '== and equals are two questions.',
  blocks: [
    {
      t: 'start',
      title: 'Two tickets with the same words',
      scene: 'Two people hold a ticket. Both say “Row 3, seat 2”. Is it the same ticket? No, it is two pieces of paper. Do they say the same? Yes.',
      before: '`==` answers only one of these questions: is it the same object?',
      trouble: 'With text it often says yes by luck, and the program breaks later, with text that somebody types.',
      idea: 'Ask what you mean. **The same text?** is `equals`. **The same object?** is `==`.',
      like: [
        ['ticket', 'The piece of paper', 'the String object'],
        ['letters', 'What is written on it', 'its letters'],
        ['archive', 'One shared copy of printed words', 'the pool'],
      ],
      terms: [
        ['Literal', 'A text written in the program, in quotes.'],
        ['Pool', 'The place where Java keeps one object for each literal.'],
        ['Reference', 'What a variable holds: the way to an object.'],
      ],
    },
    {
      t: 'reason',
      steps: [
        ['What can I ask about two tickets?', 'Two things. Do they say the same? And is it the same piece of paper?'],
        ['Which do I nearly always mean?', 'The first. If somebody types “yes”, I want to know what it says, not where it is stored.'],
        ['Which one does == answer?', 'The second: is it the same object? For ints there is no difference. For texts there is.'],
        ['Why does it sometimes work anyway?', 'Java keeps texts written in the program only once, and shares them. Then both answers are yes, by luck.'],
        ['And with text that someone types?', 'That is always a new object. So for texts, ask what you mean: **equals**.'],
      ],
    },
    { t: 'viz', algo: 'pl-java-tx-pool', caption: 'Give b another word. Count the objects.' },
    { t: 'syntax', id: 'compare', title: 'Compare text' },
    {
      t: 'recipe',
      title: 'How to compare text',
      steps: [
        ['Clean it first: `s.strip()`.', 'A space at the end makes two texts different.'],
        ['Compare with `a.equals(b)`.', 'It goes through the letters.'],
        ['Capitals don’t matter? `equalsIgnoreCase`.', 'Yes, YES and yes are then the same.'],
        ['Put the text you know first: `"yes".equals(s)`.', 'It works even if s is null.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'A text never changes',
      goal: 'Follow what s leads to when we ask for capitals.',
      lab: 'unchanged',
      rows: [
        { do: 's leads to the text tea.', now: { s: 'tea' } },
        { do: '`toUpperCase` makes a new text, TEA. Nobody keeps it.', now: { s: 'tea' } },
        { do: 's still leads to the old one.', now: { s: 'tea' }, out: 'tea' },
        { do: 'Now we keep the new one in s.', now: { s: 'TEA' } },
        { do: 'Print it.', now: { s: 'TEA' }, out: 'TEA' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A space too many',
          ask: 'Someone types `"tea "`, with a space. Is it equal to `"tea"`?',
          work: ['`equals` goes letter by letter.', 'After the a, one text ends, and the other has a space.'],
          answer: 'No. `strip()` first, then compare.',
        },
        {
          title: 'Changed, or not?',
          ask: '`String s = "hi"; s.repeat(2);` What does s say now?',
          work: ['`repeat` makes a new text: hihi.', 'Nobody keeps it.', 's still leads to the old one.'],
          answer: '`hi`. Write `s = s.repeat(2)`.',
        },
        {
          title: 'Two words',
          ask: 'In the animation, give b the word `milk`. How many objects are there?',
          algo: 'pl-java-tx-pool',
          input: { k: 'milk' },
          answer: 'One more than before. Only equal literals share one.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Every answer someone types', 'Commands, yes or no, names.'],
        ['Keys of a map', 'A text can’t change, so it is always found in its bucket.'],
      ],
      avoid: [
        '`==` on text, even when a test seems to pass: that was the pool.',
      ],
    },
    { t: 'breakit', id: 'twin', title: 'The answer was yes', say: 'It should print Welcome.' },
    {
      t: 'recap',
      mistakes: [
        ['You write `s.replace("a", "b");` on its own.', 'Nothing seems to happen.', 'Keep the result: `s = s.replace("a", "b");`.'],
        ['You compare “yes ” with “yes”.', 'false, though they look alike on the screen.', '`strip()` first.'],
      ],
      points: [
        '`equals` for the text, `==` for the object.',
        'Text never changes: every method gives a new one.',
        'Literals share an object, other texts need not.',
      ],
    },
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
    {
      t: 'start',
      title: 'Whiteboard first, paper last',
      scene: 'You write a letter word by word. On paper, you copy it all out again for each new word. On a whiteboard you just add, and copy it once.',
      before: 'A String never changes. `s + word` makes a new text and copies all the letters again.',
      trouble: 'For 1000 words the first one is copied almost 1000 times.',
      idea: 'Build on something that **can grow**, and turn it into a String **once**, at the end.',
      like: [
        ['pencil', 'The whiteboard', '`StringBuilder`'],
        ['plus', 'Write one more word', '`append`'],
        ['page', 'The clean copy', '`toString()`'],
      ],
      terms: [
        ['Immutable', 'It can’t be changed after it is made. Every String is.'],
        ['Append', 'To add at the end.'],
      ],
    },
    { t: 'viz', algo: 'pl-java-tx-story-letter', caption: 'Go from 3 words to 6. How does each of the two sums grow?' },
    {
      t: 'reason',
      steps: [
        ['Why must paper be copied out again?', 'Because this kind of paper can’t be changed. A String is like that: each change makes a new one.'],
        ['Is that bad?', 'Not for one change. It keeps everyone safe who holds the same text.'],
        ['When does it hurt?', 'In a loop. The first word is copied for the second, again for the third, and so on.'],
        ['What do I need while I am still writing?', 'Something I can add to without copying: a whiteboard. Nobody else looks at it yet.'],
        ['And when I am done?', 'I make one clean copy that nobody can change. The whiteboard is a **StringBuilder**, the copy is `toString()`.'],
      ],
    },
    { t: 'viz', algo: 'pl-java-tx-builder', caption: 'Four changes, and never a new object.' },
    { t: 'syntax', id: 'sb', title: 'Build, then toString' },
    {
      t: 'recipe',
      title: 'How to build a text in a loop',
      steps: [
        ['Make the builder before the loop.', 'One board for the whole letter.'],
        ['Append each part inside the loop.', 'The letters go to the end, and nothing is copied out again.'],
        ['Take off what is too much at the end.', 'Such as the last comma.'],
        ['Call `toString()` after the loop.', 'Now it is a String that nobody can change.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'A sum, then letters',
      goal: 'See what append gets, and what it writes.',
      lab: 'chain',
      rows: [
        { do: 'An empty builder.', now: { sb: '' } },
        { do: '`append(1 + 2)`: Java works out 3 first, then appends it.', now: { sb: '3' } },
        { do: '`append(1)` writes a 1 behind it. It does not add.', now: { sb: '31' } },
        { do: '`append(2)`.', now: { sb: '312' } },
        { do: 'Print it.', now: { sb: '312' }, out: '312' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Count the letters copied',
          ask: 'You build `abcd` with `s = s + c`, letter by letter. How many letters are written in all?',
          work: ['a: 1 letter. ab: 2 letters.', 'abc: 3 letters. abcd: 4 letters.'],
          answer: '10 for a text of 4. With `append`, it is 4, and 4 more for `toString()`.',
        },
        {
          title: 'Just one line',
          ask: '`String s = name + ", " + city;` Should this be a StringBuilder?',
          work: ['It is one line, and no loop.', 'Java joins all parts in one go.'],
          answer: 'No. Here `+` is clearer, and just as good.',
        },
        {
          title: 'Another start',
          ask: 'In the animation, start with `one`. Is there ever a second builder?',
          algo: 'pl-java-tx-builder',
          input: { s: 'one' },
          answer: 'No. All four changes happen on the same object.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Text that grows in a loop', 'A page, a report, an answer line by line.'],
        ['Turning a word round', '`new StringBuilder(s).reverse()`.'],
      ],
      avoid: [
        'One line with a few parts: `a + ", " + b` is clearer, and just as good.',
        'A list with commas: `String.join`.',
      ],
    },
    { t: 'breakit', id: 'char-sum', title: 'First and last letter', say: 'For java, it should print ja.' },
    {
      t: 'recap',
      mistakes: [
        ['You compare a builder with a text: `sb.equals("tea")`.', 'Always false: a builder is no String.', '`sb.toString().equals("tea")`.'],
        ['You call `toString()` in every round.', 'Every letter is copied again and again.', 'Once, after the loop.'],
      ],
      points: [
        '+ in a loop copies again and again.',
        'append adds at the end.',
        'toString once, at the end.',
      ],
    },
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
    {
      t: 'start',
      title: 'A bill you can read',
      scene: 'Tea 12.5, rice 140, salt 9.25. On a shop bill, all prices end in one line under each other, or nobody can check the sum.',
      before: 'You count the spaces by hand, and put them between the parts.',
      trouble: 'With the next, longer name, the columns are crooked again.',
      idea: 'Give each value a **field with a fixed width**. The value goes in, and spaces fill the rest.',
      like: [
        ['grid', 'The columns of the bill', 'the width: `%8s`'],
        ['coins', 'Always two places after the point', '`%.2f`'],
        ['receipt', 'The line with gaps', 'the format'],
      ],
      terms: [
        ['Format', 'A text with gaps, each starting with %.'],
        ['Width', 'How many places a field has at least.'],
        ['Precision', 'How many digits come after the point.'],
      ],
    },
    { t: 'viz', algo: 'pl-java-tx-story-bill', caption: 'Make the salt cost 260. How many free places are left?' },
    {
      t: 'reason',
      steps: [
        ['Why is a crooked bill hard to check?', 'Because ones don’t stand under ones. The eye adds in columns.'],
        ['What would I do by hand?', 'Count: this price has 4 signs, the longest has 6, so two spaces in front. Then again for each line.'],
        ['Which part of that never changes?', 'The width of the column. The number of spaces follows from it.'],
        ['So what do I have to say?', 'How wide the field is, which side the value goes to, and how many places after the point.'],
        ['How do I write that down?', 'As a line with gaps, such as `%8.2f`. Such a line is called a **format**, and Java fills in values and spaces.'],
      ],
    },
    { t: 'viz', algo: 'pl-java-tx-fields', caption: 'Try a width of 2 for 4210. Is it cut?' },
    { t: 'syntax', id: 'percent', title: 'Read a format' },
    {
      t: 'recipe',
      title: 'How to write one field',
      steps: [
        ['Start with %, end with a letter: d, f or s.', 'It says what goes in: a whole number, a decimal, or a text.'],
        ['Put the width between them: `%8d`.', 'Spaces fill it up on the left, so the numbers end in one line.'],
        ['A minus puts the value on the left: `%-8s`.', 'Names look best that way.'],
        ['For decimals, add the places: `%8.2f`.', 'It rounds to two digits.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'What %.1f does to 2.25',
      goal: 'Show two decimals with one place after the point.',
      lab: 'rounding',
      rows: [
        { do: '`%.1f` means: a decimal, with one digit after the point.', now: { value: '2.25' } },
        { do: 'The next digit of 2.25 is a 5, so the 2 before it goes up.', now: { value: '2.25' }, out: '2.3' },
        { do: '2.35 has a 5 there too: up again.', now: { value: '2.35' }, out: '2.4' },
        { do: 'The values themselves are still 2.25 and 2.35. Only the text is rounded.', now: { value: '2.35' } },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'File names in order',
          ask: 'Photos are called 1, 2, … 10. Sorted as text, 10 comes before 2. How do you fix the names?',
          work: ['Text is sorted sign by sign, and 1 comes before 2.', 'If all have three places, 002 comes before 010.', '`%03d` fills up with zeros.'],
          answer: '`"%03d".formatted(2)` gives 002.',
        },
        {
          title: 'A clock',
          ask: 'It is 9 hours and 5 minutes. How do you print 09:05?',
          work: ['Both numbers need two places, with zeros.', 'The colon just stands between the gaps.'],
          answer: '`"%02d:%02d".formatted(9, 5)`.',
        },
        {
          title: 'Too narrow',
          ask: 'In the animation, give 4210 a width of 2. What is cut off?',
          algo: 'pl-java-tx-fields',
          input: { n: '4210', w: '2' },
          answer: 'Nothing. A width is the least there is, never the most.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Bills, tables, logs', 'All that people read in columns.'],
        ['Numbers with leading zeros', '`%03d` turns 7 into 007.'],
      ],
      avoid: [
        'Calculating with money. Rounding for the eye changes nothing in the number, so the sum may differ from what you see.',
      ],
    },
    { t: 'breakit', id: 'wrong-letter', title: 'The average', say: 'It should print Average: 3.5.' },
    {
      t: 'recap',
      mistakes: [
        ['You write `%d` and hand over 3.5.', 'An IllegalFormatException while the program runs.', '`%.1f`, or another letter that fits.'],
        ['The value is longer than its field.', 'It is not cut off. The line gets crooked.', 'Choose the width for the longest value.'],
      ],
      points: [
        '%, width, precision, letter.',
        'Numbers on the right, names on the left with a minus.',
        'It shows a number. It does not change it.',
      ],
    },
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
    {
      t: 'start',
      title: 'Every number on the page',
      scene: 'On a page of notes you look for all room numbers. You don’t know them. You only know what a number looks like: digits in a row.',
      before: 'By hand: walk letter by letter, remember where the digits began, and see where they end.',
      trouble: 'Ten lines with three marks to keep, and the end of the text is easy to forget.',
      idea: 'Don’t say which text. **Describe its shape**, and let Java find what fits.',
      like: [
        ['search', 'What a number looks like', 'the pattern `\\d+`'],
        ['form', 'The page', 'the text'],
        ['target', 'One that you found', '`m.group()`'],
      ],
      terms: [
        ['Pattern', 'The shape, written in signs. `\\d` is one digit, `+` means one or more.'],
        ['Match', 'A place in the text that fits.'],
      ],
    },
    { t: 'viz', algo: 'pl-java-tx-story-notes', caption: 'Try a line with no number, or one that ends with a number.' },
    {
      t: 'reason',
      steps: [
        ['What do I look for?', 'Room numbers. I can’t list them, because I don’t know which ones are there.'],
        ['How do I know one when I see it?', 'By its shape: digits, one right after the other. As soon as something else comes, it is over.'],
        ['What would a loop have to remember?', 'Whether I am inside a number, where it began, and what to do if the line ends there. All that is easy to get wrong.'],
        ['Is there a shorter way to say the shape?', 'Yes. One sign for “a digit”, and one for “one or more of these”: `\\d+`.'],
        ['And who does the walking?', 'Java. I hand over the shape, called a **pattern** or a regular expression, and ask for the next place that fits.'],
      ],
    },
    { t: 'viz', algo: 'pl-java-tx-find', caption: 'Where does the second find begin to look?' },
    { t: 'syntax', id: 'regex', title: 'Small signs, big jobs' },
    {
      t: 'recipe',
      title: 'How to search with a pattern',
      steps: [
        ['Write the shape: `\\d+`, digits in a row.', 'In a Java text each backslash is doubled: `"\\\\d+"`.'],
        ['Make a matcher: `Pattern.compile(p).matcher(text)`.', 'It remembers how far it has come.'],
        ['Loop on `find()`.', 'Each call goes on to the next match, and says false after the last.'],
        ['Take the text with `group()`.', 'It is the part that fitted this time.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Two calls, two answers',
      goal: 'Ask the same pattern about “room 12” in two ways.',
      lab: 'matches',
      rows: [
        { do: 'The text has letters, a space and two digits.', now: { text: 'room 12' } },
        { do: '`matches`: does all of it fit? It starts with r, which is no digit.', now: { text: 'room 12' }, out: 'false' },
        { do: '`find` looks for a place that fits. It passes “room ”, and stops at 12.', now: { text: 'room 12' }, out: 'true' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A number plate',
          ask: 'A plate looks like `KA05`: two capital letters, then two digits. How do you say that shape?',
          work: ['A capital letter: `[A-Z]`. Two of them: `[A-Z]{2}`.', 'Two digits: `\\d{2}`.'],
          answer: '`[A-Z]{2}\\d{2}`. In Java text, write `"[A-Z]{2}\\\\d{2}"`.',
        },
        {
          title: 'Too many spaces',
          ask: 'The text is `a   b c`, with three spaces after a. What does `split("\\\\s+")` give?',
          work: ['`\\s` is a space, `+` takes as many as there are.', 'So three spaces are one border.'],
          answer: 'a, b and c. With `split(" ")` you would get two empty texts as well.',
        },
        {
          title: 'One digit at the end',
          ask: 'In the animation, take `x7`. How often does `find` say yes?',
          algo: 'pl-java-tx-find',
          input: { s: 'x7' },
          answer: 'Once, for 7. The next call finds nothing more, and says no.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Checking the shape', 'A PIN code: `"\\\\d{6}"`.'],
        ['Cutting a line', '`split("\\\\s+")` cuts at any number of spaces.'],
      ],
      avoid: [
        'Text with parts inside parts, such as HTML. Use a parser.',
        'Patterns like `.*.*=.*` on long text: one of that kind took Cloudflare down for 27 minutes in 2019.',
      ],
    },
    { t: 'breakit', id: 'dot', title: 'Four numbers', say: 'It should print 4.' },
    {
      t: 'recap',
      mistakes: [
        ['You write `"\\d"` in Java.', 'It does not compile: Java reads the backslash first.', '`"\\\\d"`.'],
        ['You use `matches` to look for something.', 'It says false as soon as there is any other text.', '`find()`.'],
      ],
      points: [
        'Describe the shape, not the text.',
        '`matches`: all of it. `find`: somewhere in it.',
        'Two backslashes in Java for one in the pattern.',
      ],
    },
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
