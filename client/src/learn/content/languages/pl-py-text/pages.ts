import type { Page } from '@/learn/types'

/* Text, patterns and dates: the shared words. The Python is in in/python.ts. */

const format: Page = {
  id: 'format',
  title: 'Numbers in neat columns',
  summary: 'What stands behind the colon in an f-string.',
  blocks: [
    {
      t: 'start',
      title: 'Why a bill needs columns',
      scene: 'A shop prints a bill. The names stand on the left, the prices on the right, and all the points are under each other. Then your eye can add up.',
      before: 'Without a format, you count the spaces yourself and round each number by hand.',
      trouble: '`62.5` and `48210.256` differ in length. Every line needs another number of spaces, and one wrong count breaks the column.',
      idea: 'After a **colon** in an f-string, you write down how the value should look. Python rounds, fills up and lines up.',
      like: [
        ['ruler', 'The width of the column', '`10`'],
        ['route', 'Left or right in the column', '`<` or `>`'],
        ['scissors', 'Two places after the point', '`.2f`'],
      ],
      terms: [
        ['f-string', 'A text with an f in front. What stands in `{ }` is worked out and put in.'],
        ['Width', 'The fewest places a value may take up.'],
        ['Decimals', 'The digits after the point.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-txt-story-bill', caption: 'Which side does the empty space go to?' },
    {
      t: 'reason',
      steps: [
        ['What makes a column easy to read?', 'Ones stand under ones, tens under tens. So the numbers must **end** at the same place.'],
        ['What do I need to know for that?', 'How wide the column is. The longest number decides.'],
        ['Where does the empty space go?', 'In front of a number. Behind a name, because names begin at the same place.'],
        ['And the part after the point?', 'It must have the same length everywhere. Two places, also for 62.5: then it is 62.50.'],
        ['Does the price itself change?', 'No. I only decide how it **looks**. The number behind it stays exact.'],
        ['How do I tell Python?', 'With a short note after a colon: `{price:>10.2f}`. Right side, 10 wide, 2 decimals. That is a **format**.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-txt-format', caption: '␣ stands for a space. x itself never changes.' },
    { t: 'syntax', id: 'spec', title: 'The wishes, one by one' },
    {
      t: 'recipe',
      title: 'How to write the wish, and why in this order',
      steps: [
        ['Write the value, then a colon: `{x:…}`.', 'Before the colon is what to show, after it is how.'],
        ['First the side and the width: `>10`.', 'Text goes left and numbers go right if you say nothing.'],
        ['Then the comma, if you want groups of three digits.', 'Long numbers are easier to read.'],
        ['Last, the decimals: `.2f`.', 'Without the f, `.2` means two digits in all.'],
      ],
    },
    {
      t: 'lab',
      id: 'three',
      title: 'Zeros and percent',
      ask: {
        q: 'What is printed?',
        options: ['007 0.3%', '7 25.6%', '007 25.6%'],
        miss: ['The % sign also multiplies by 100.', '03d fills up with zeros to three places.', ''],
        answer: 2,
        why: '03d is three wide, filled with zeros. .1% multiplies by 100 and keeps one decimal.',
      },
    },
    {
      t: 'worked',
      title: 'Another number, step by step',
      goal: 'Show 98765.432 in the same ways.',
      algo: 'pl-py-txt-format',
      input: { x: '98765.432' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A clock',
          ask: 'It is 9 hours and 5 minutes. The display must show 09:05. How do you write it?',
          work: ['Both parts need two places.', 'The empty place should hold a 0, not a space: `02`.', 'So it is `f"{h:02}:{m:02}"`.'],
          answer: '09:05. Without the format it would be 9:5.',
        },
        {
          title: 'Half price',
          ask: 'A share is 0.125. The poster should say it in percent, with one decimal.',
          work: ['`%` multiplies by 100 and adds the sign.', '0.125 is 12.5 of a hundred.', '`f"{0.125:.1%}"`'],
          answer: '12.5%. The number in the program is still 0.125.',
        },
        {
          title: 'A whole number',
          ask: 'The value is 7. What happens with `.2f` and with the comma?',
          algo: 'pl-py-txt-format',
          input: { x: '7' },
          answer: '7.00. There is no thousand, so the comma changes nothing.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Bills, tables, reports', 'Everything where numbers stand under each other.'],
        ['Numbers with zeros in front', '`001`, `002`, … `010`: file names then sort in the right order.'],
        ['A quick look while you search for a fault', '`{x = }` prints the name and the value.'],
      ],
      avoid: [
        'You want to go on calculating. The result is a text; keep the number too.',
        'The file is read by a program. It wants `1234.5`, not `1,234.50`.',
      ],
    },
    { t: 'breakit', id: 'no-f', title: 'The price of a phone', say: 'It should print Rs 12500.00.' },
    {
      t: 'recap',
      mistakes: [
        ['Writing `{x:.2}` for two decimals.', '1234.5 shows as `1.2e+03`.', 'Add the f: `{x:.2f}`.'],
        ['Asking for `.2f` when x is a text.', '`ValueError: Unknown format code \'f\'`', 'Turn it into a number with `float` first.'],
      ],
      points: [
        'Before the colon the value, after it the look.',
        'The width is a minimum. Longer values are never cut.',
        'x itself doesn’t change.',
      ],
    },
    { t: 'arrange', id: 'column', title: 'A distance table', goal: 'Names on the left, numbers on the right. Both lines end in the same column.' },
    {
      t: 'make',
      id: 'bill',
      title: 'A bill in columns',
      task: 'Each line has an item and a price. Print the item on the left, **10 wide**, then the price on the right, **8 wide**, with two decimals.',
      exact: true,
      tests: [
        { input: 'rice 62.5\noil 145\n', output: 'rice         62.50\noil         145.00\n' },
        { input: 'laptop 48210.256\n', output: 'laptop    48210.26\n' },
      ],
      hints: ['Two pieces in one f-string, with nothing between them.', '`{item:<10}` puts text on the left of ten places.', '`{price:>8.2f}`: price has to be a float.'],
      slips: [
        { id: 'left', out: ['rice      62.50   \noil       145.00  \n', 'laptop    48210.26\n'], say: 'The prices start in the same column, but their points do not line up. Numbers go to the right.' },
        { id: 'short', out: ['rice          62.5\noil            145\n', 'laptop    48210.256\n'], say: 'The columns are there. Now every price needs exactly two decimals.' },
      ],
    },
    { t: 'check', ids: ['tx-fo-parts', 'tx-fo-round', 'tx-fo-debug'] },
    {
      t: 'deeper',
      title: 'More wishes',
      blocks: [
        {
          t: 'md',
          md: `| Write | Get |
|---|---|
| \`f"{x = }"\` | \`x = 5\`: name and value, for a quick look |
| \`f"{name:^10}"\` | in the middle |
| \`f"{255:x}"\`, \`f"{5:08b}"\` | \`ff\`, \`00000101\` |
| \`f"{name!r}"\` | with quotes, as \`repr\` shows it |
| \`f"{x:{w}}"\` | the width comes from a variable |

The width is a **minimum**. Longer text is never cut.

Python groups by three: 12,34,567 needs a small function or the \`babel\` package.

Read more: [format specification](https://docs.python.org/3/library/string.html#format-specification-mini-language). Beazley and Jones, *Python Cookbook*, recipes 2.13 and 3.3. Slatkin, *Effective Python*, on f-strings.`,
        },
      ],
    },
  ],
}

const search: Page = {
  id: 'search',
  title: 'Finding a pattern',
  summary: 'Some digits, then a letter.',
  blocks: [
    {
      t: 'start',
      title: 'Finding something whose shape you know',
      scene: 'You go through a long letter and look for amounts of money. You don’t know which ones. But you know what they look like: some digits next to each other.',
      before: 'You go through the text letter by letter and ask `isdigit` each time.',
      trouble: 'You must remember where a number began, and notice where it ends. Ten lines for one simple question.',
      idea: 'A **pattern** describes the shape. `re` slides it along the text until it fits.',
      like: [
        ['eye', 'The shape you look for', 'the **pattern**'],
        ['letters', 'The letter you read', 'the **text**'],
        ['pencil', 'The place you underline', 'the **match**'],
      ],
      terms: [
        ['Pattern', 'A short text that describes a shape. Also called a regular expression, or regex.'],
        ['Match', 'The piece of text that fits, together with where it stands.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-txt-story-amounts', caption: 'Try a text with no number in it.' },
    {
      t: 'reason',
      steps: [
        ['Do I know what I am looking for?', 'Not the amount itself. But I know its shape: digits, side by side.'],
        ['How would I say the shape to a helper?', '“One digit, or more.” Three words are enough, and they fit 5 as well as 48210.'],
        ['Where could it begin?', 'Anywhere. So the helper tries at the first letter, then at the second, and so on.'],
        ['When does it end?', 'At the first thing that is no digit, or at the end of the text.'],
        ['Could there be nothing?', 'Yes. So the answer may be “none”, and I must ask before I use it.'],
        ['What is such a description called?', 'A **regular expression**. `\\d+` says “one digit or more”, and `re` does the trying.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-txt-search', caption: 'Try a text without any digit.' },
    { t: 'syntax', id: 'pattern', title: 'The words of a pattern' },
    {
      t: 'recipe',
      title: 'How to search, and why',
      steps: [
        ['Describe the shape in small parts: `\\d` is one digit, `+` means one or more.', 'Small parts are easy to check.'],
        ['Write it as a raw text, with r in front.', 'The backslash then reaches `re` unchanged.'],
        ['Choose: `search` for the first, `findall` for all, `fullmatch` for the whole text.', 'They answer different questions.'],
        ['Ask whether there is a match before you use it.', 'If nothing fits, you get `None`.'],
      ],
    },
    {
      t: 'lab',
      id: 'where',
      title: 'match, search, fullmatch',
      ask: {
        q: 'The text is "bus 42". Which ones find \\d+?',
        options: ['no yes no', 'yes yes no', 'no yes yes'],
        miss: ['', 'match looks only at the very beginning.', 'fullmatch wants the whole text to fit.'],
        answer: 0,
        why: 'match: only at the start. search: anywhere. fullmatch: from start to end.',
      },
    },
    {
      t: 'worked',
      title: 'Another text, step by step',
      goal: 'Where are some digits followed by a letter in “no 7, 15c”?',
      algo: 'pl-py-txt-search',
      input: { s: 'no 7, 15c' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'PIN codes',
          ask: 'An address says “Pune 411001, floor 3”. Find the PIN code, not the floor.',
          work: ['`\\d+` would find 411001, and also 3.', 'A PIN code has exactly six digits: `\\d{6}`.', 'The 3 stands alone, so it doesn’t fit.'],
          answer: '411001. Say the shape as exactly as you know it.',
        },
        {
          title: 'Is all of it a number?',
          ask: 'In the field “age” someone types “19 years”. Should the program take it?',
          work: ['`search` finds 19 somewhere in the text and is content.', '`fullmatch` wants the **whole** text to fit.', '“ years” is left over, so there is no match.'],
          answer: 'No. For checking a field, take `fullmatch`.',
        },
        {
          title: 'Nothing to find',
          ask: 'The text is “no bus”. What does m hold in the end?',
          algo: 'pl-py-txt-search',
          input: { s: 'no bus' },
          answer: '`None`. So `m.group()` would be an error, and the `if` is needed.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Reading log files', 'Pick the times or the numbers out of thousands of lines.'],
        ['Inside Python itself', 'The `tokenize` module finds the line that names a file’s encoding with a regex.'],
        ['Searching in an editor', 'Many editors have a regex switch in their search box.'],
      ],
      avoid: [
        'You look for one fixed word. `in`, `find` and `startswith` are simpler.',
        'The text is JSON, CSV or HTML. Use the module made for it.',
      ],
    },
    { t: 'breakit', id: 'at-start', title: 'The room number', say: 'It should print 42.' },
    {
      t: 'recap',
      mistakes: [
        ['Expecting whole numbers from `\\d` alone.', '`findall` gives `[\'4\', \'2\']`, not `[\'42\']`.', 'Add the plus: `\\d+`.'],
        ['Using a point to mean a point.', '`3.5` also fits `3x5`.', 'A point fits any character. Write `\\.`'],
      ],
      points: [
        '`\\d` a digit, `\\w` a letter, digit or `_`, `\\s` a space, `+` one or more.',
        '`search` looks anywhere, `match` only at the start, `fullmatch` at everything.',
        'No match gives `None`, so ask first.',
      ],
    },
    {
      t: 'make',
      id: 'spent',
      title: 'Money in a sentence',
      task: 'Read one line of text. Print the **sum of all whole numbers** in it, or 0 if there are none.',
      tests: [
        { input: 'tea 20, bus 15 and 3 pens for 45\n', output: '83\n' },
        { input: 'nothing today\n', output: '0\n' },
        { input: 'flat12b,floor3\n', output: '15\n' },
      ],
      hints: ['`re.findall(pattern, text)` gives all matches as a list of texts.', 'A number is one digit **or more**.', 'Turn each one into an int, then sum.'],
      slips: [
        { id: 'digits', out: ['20\n', '0\n', '6\n'], say: '20 became 2 + 0. Each digit was a match of its own. What does + do in a pattern?' },
        { id: 'words', out: ['63\n', '0\n', '0\n'], say: '"20," is not a number for split and isdigit. Look for digits, wherever they stand.' },
      ],
    },
    { t: 'check', ids: ['tx-se-match', 'tx-se-raw', 'tx-se-full'] },
    {
      t: 'deeper',
      title: 'When not to use a pattern',
      blocks: [
        {
          t: 'md',
          md: `\`"@" in text\`, \`text.startswith("http")\` and \`text.split(",")\` are faster to read than any pattern. Use \`re\` when the shape matters, not one fixed text.

Write patterns as **raw** texts: \`r"\\d+"\`. In a normal text, the backslash has its own meaning.

\`\\d\` also matches digits of other scripts, such as ४२, and \`int("४२")\` is 42. For 0 to 9 only, write \`[0-9]\`.

Use the same pattern often? \`p = re.compile(r"\\d+")\` gives it a name.

Read more: [re](https://docs.python.org/3/library/re.html) and the [Regular Expression HOWTO](https://docs.python.org/3/howto/regex.html). Beazley and Jones, *Python Cookbook*, recipe 2.4. Friedl, *Mastering Regular Expressions*.`,
        },
      ],
    },
  ],
}

const groups: Page = {
  id: 'groups',
  title: 'Cutting out and replacing',
  summary: 'Groups pick out, sub puts in.',
  blocks: [
    {
      t: 'start',
      title: 'Taking a text apart and putting it back',
      scene: 'A form wants the date as 23/12/2026. The computer has 2026-12-23. You pick out three pieces and write them down in another order.',
      before: 'You cut with `split` and fixed positions such as `text[5:7]`.',
      trouble: 'One space more, or a month with one digit, and you cut out the wrong piece.',
      idea: 'Round brackets in a pattern make a **group**. Each group remembers its piece, and `sub` can put the pieces back in a new order.',
      like: [
        ['scissors', 'Cutting out a piece', '`( )`'],
        ['tag', 'A name on each piece', '`(?P<year>…)`'],
        ['puzzle', 'Laying them down in a new order', '`sub`'],
      ],
      terms: [
        ['Group', 'The part of a match that stands inside round brackets.'],
        ['Greedy', '`+` and `*` take as much as they can. A `?` after them makes them take as little as they can.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-txt-story-form', caption: 'The digits stay the same. What changes?' },
    {
      t: 'reason',
      steps: [
        ['What do I have, and what do I want?', 'The same three numbers, in another order and with other signs between them.'],
        ['How do I know where a piece begins and ends?', 'By its shape: four digits, a line, two digits, a line, two digits.'],
        ['Finding all of it is not enough. Why?', 'Because I need the pieces one by one. I must mark them while I find them.'],
        ['How do I mark a piece?', 'With round brackets around its part of the pattern. That is a **group**.'],
        ['How do I use it afterwards?', 'By its number, `\\1`, or by a name I give it. Then I can lay the pieces down in any order.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-txt-groups', caption: 'From the way computers write a date to the way we do.' },
    { t: 'syntax', id: 'sub', title: 'Groups with names' },
    {
      t: 'recipe',
      title: 'How to cut and replace, and why',
      steps: [
        ['Write the pattern for the whole piece first.', 'The brackets don’t change what fits.'],
        ['Put brackets around the parts you need.', 'They are counted from the left, starting at 1.'],
        ['Read them with `m.group(1)` or `m["year"]`.', 'Names still work when you add a group later.'],
        ['To replace, use `\\1` and `\\2` in the new text.', 'They stand for what the groups found.'],
      ],
    },
    {
      t: 'lab',
      id: 'swap',
      title: 'First and last',
      ask: {
        q: 'What is printed?',
        options: ['Asha Rao', '\\2 \\1', 'Rao Asha'],
        miss: ['', 'With r in front, sub reads them as group numbers.', '\\2 comes first in the new text.'],
        answer: 0,
        why: 'Group 1 is Rao, group 2 is Asha. The new text asks for 2, then 1.',
      },
    },
    {
      t: 'worked',
      title: 'Another date, step by step',
      goal: 'Cut 1999-08-07 into its pieces.',
      algo: 'pl-py-txt-groups',
      input: { s: '1999-08-07' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'First name first',
          ask: 'The list says “Rao, Asha”. The letter should begin with “Asha Rao”.',
          work: ['The shape is: a word, a comma, a space, a word.', 'Two groups: `(\\w+), (\\w+)`.', 'The new text is `\\2 \\1`.'],
          answer: '“Asha Rao”. `sub` does it for every line of the list.',
        },
        {
          title: 'Hide the number',
          ask: 'On a receipt, only the last four digits of 9876543210 may be seen.',
          work: ['The shape: six digits, then four digits.', 'Only the last four are needed again, so only they get brackets: `\\d{6}(\\d{4})`.', 'The new text is `******\\1`.'],
          answer: '******3210',
        },
        {
          title: 'New Year’s Day',
          ask: 'Which text comes out of 2030-01-01?',
          algo: 'pl-py-txt-groups',
          input: { s: '2030-01-01' },
          answer: '01/01/2030. Day and month look the same here, but they come from different groups.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Search and replace in many files', '`sed` uses `\\1` for a group in just this way.'],
        ['Hiding private data', 'Replace most digits of a number, keep the last ones.'],
        ['Tidying up what people typed', 'Several spaces become one.'],
      ],
      avoid: [
        'You replace one fixed text by another. `text.replace` is enough.',
        'You cut at one sign. `split` is enough.',
      ],
    },
    { t: 'breakit', id: 'greedy', title: 'Take the marks away', say: 'It should print: so good.' },
    {
      t: 'recap',
      mistakes: [
        ['Writing the new text without r: `"\\2 \\1"`.', 'Strange invisible characters instead of the pieces.', 'Write `r"\\2 \\1"`.'],
        ['Forgetting that `sub` returns a new text.', 'The old text is printed.', '`text = re.sub(…)`'],
      ],
      points: [
        'Brackets remember, and `group(0)` is the whole match.',
        '`sub` replaces every match, not only the first.',
        'With one group in the pattern, `findall` gives just that group.',
      ],
    },
    { t: 'arrange', id: 'times', title: 'From a time to minutes', goal: 'Take hours and minutes out of the text. It prints 570.' },
    {
      t: 'make',
      id: 'hide',
      title: 'Hide the phone numbers',
      task: 'Read lines. Replace the first 8 digits of each number with **exactly 10 digits** by `XXXXXXXX`. Leave everything else as it is.',
      tests: [
        { input: 'call 9876543210 or 9123456780\n', output: 'call XXXXXXXX10 or XXXXXXXX80\n' },
        { input: 'order 123456789012\npin 411001\n', output: 'order 123456789012\npin 411001\n' },
      ],
      hints: ['Eight digits, then two that you want to keep: put the two in brackets.', '`\\1` in the new text brings them back.', '`\\b` at both ends: no digit may touch the number.'],
      slips: [
        { id: 'too-long', out: ['call XXXXXXXX10 or XXXXXXXX80\n', 'order XXXXXXXX9012\npin 411001\n'], say: 'The order number has 12 digits, and part of it was hidden. Where must the number begin and end?' },
        { id: 'all', out: ['call XXXXXXXX or XXXXXXXX\n', 'order 123456789012\npin 411001\n'], say: 'The last two digits are gone. Remember them in a group, and bring the group back.' },
      ],
    },
    { t: 'check', ids: ['tx-gr-none', 'tx-gr-lazy', 'tx-gr-find'] },
    {
      t: 'deeper',
      title: 'Let a function do the replacing',
      blocks: [
        {
          t: 'md',
          md: `sub also takes a function. It gets each match and gives back the new text:

\`\`\`python
re.sub(r"\\d+", lambda m: str(int(m.group()) * 2), "3 teas, 4 buns")
# '6 teas, 8 buns'
\`\`\`

\`re.VERBOSE\` lets you write a long pattern over several lines, with comments.

Patterns cannot count brackets inside brackets. For HTML and program code, use a real reader such as \`html.parser\` or \`ast\`.

Read more: [re.sub](https://docs.python.org/3/library/re.html#re.sub). Beazley and Jones, *Python Cookbook*, recipes 2.5 to 2.7.`,
        },
      ],
    },
  ],
}

const dates: Page = {
  id: 'dates',
  title: 'Dates and times',
  summary: 'Read them, count on, write them.',
  blocks: [
    {
      t: 'start',
      title: 'Which day is it in five days?',
      scene: 'A library book must come back in 14 days. Today is 20 February. Is that in March, and on which day? You take a calendar and count.',
      before: 'You add 14 to the day, and take care of the end of the month yourself.',
      trouble: '30 or 31 days? And February? Each rule is a line that can be wrong, and it shows only on some days.',
      idea: 'As a text, a date is only characters. As a **date**, it knows the calendar: long months, short months, leap years.',
      like: [
        ['calendar', 'The calendar', '`datetime`'],
        ['ruler', 'A distance, such as 14 days', '`timedelta`'],
        ['stamp', 'Writing the date on paper', '`strftime`'],
      ],
      terms: [
        ['Leap year', 'A year with a 29 February.'],
        ['Format code', 'A sign such as `%d` that stands for one part of the date.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-txt-story-loan', caption: 'Try 10 days from day 5, then from day 25.' },
    {
      t: 'reason',
      steps: [
        ['Is adding to the day enough?', 'Only inside one month. 20 + 14 is 34, and no month has a day 34.'],
        ['What do I need to know then?', 'How long the month is. And for February, also whether it is a leap year.'],
        ['Who knows all of this already?', 'The calendar. It is the same for everyone, so it needs to be written only once.'],
        ['What must the program know, so that it can use a calendar?', 'That “2026-02-20” is a day, and not ten characters. So I turn the text into a **date** first.'],
        ['And 14 days, are they a date?', 'No, a distance: a **`timedelta`**. A date plus a distance is a date. A date minus a date is a distance.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-txt-days', caption: '2028 is a leap year. Try 2027, too.' },
    { t: 'syntax', id: 'datetime', title: 'In, count, out' },
    {
      t: 'recipe',
      title: 'How to work with dates, and why',
      steps: [
        ['Read the text in: `strptime(text, "%d-%m-%Y")`.', 'Only you know whether the day or the month comes first.'],
        ['Count with `timedelta(days=…)`, or subtract two dates.', 'The calendar rules are built in.'],
        ['Write it out with `strftime`.', 'Now it is a text again, in the form people want.'],
      ],
    },
    {
      t: 'lab',
      id: 'between',
      title: 'How far apart?',
      ask: {
        q: 'From 28 February to 1 March 2027. How many days?',
        options: ['1', '2', '3'],
        miss: ['', 'That is right for 2028, a leap year.', 'The first day itself does not count.'],
        answer: 0,
        why: '2027 has no 29 February, so March begins on the next day.',
      },
    },
    {
      t: 'worked',
      title: 'Over the end of the year',
      goal: 'Start on 30 December 2026 and add 3 days.',
      algo: 'pl-py-txt-days',
      input: { s: '2026-12-30', n: '3' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'How long until the holidays?',
          ask: 'Today is 20 December 2026, and the holidays begin on 2 January 2027. How many days?',
          work: ['Two dates, and the question is their distance: subtract.', 'From 20 to 31 December there are 11 days.', 'Two more bring you to 2 January.'],
          answer: '13. `(end - today).days`',
        },
        {
          title: 'Which came first?',
          ask: 'Two texts: “9-10-2026” and “10-2-2026”, day first. Which day is earlier?',
          work: ['Compared as texts, “1” comes before “9”. That is chance.', 'Read as dates, one is in October, the other in February.'],
          answer: '10 February. Turn them into dates before you compare or sort.',
        },
        {
          title: 'The end of February',
          ask: 'Add 2 days to 27 February 2027. Where do you land?',
          algo: 'pl-py-txt-days',
          input: { s: '2027-02-27', n: '2' },
          answer: 'On 1 March. 2027 is no leap year, so February ends on the 28th.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Days that are left', 'Until an exam, a bill or a holiday.'],
        ['Sorting by time', 'Dates can be compared with `<`, and the earlier one is smaller.'],
        ['Names of files', 'Year-month-day sorts correctly even as text.'],
      ],
      avoid: [
        'You measure how long a program takes. `time.perf_counter()` is made for that.',
        'You add “one month”. `timedelta` has no months, because they differ in length.',
      ],
    },
    { t: 'breakit', id: 'swapped', title: 'The fifth of December', say: 'It should print 05 December.' },
    {
      t: 'recap',
      mistakes: [
        ['Mixing up `%m` and `%M`.', 'A wrong month, or a `ValueError`.', 'Small m is the month, large M the minutes.'],
        ['Asking `days` of a time difference and expecting hours in it.', '30 hours give `1`.', '`diff.total_seconds() / 3600` gives all hours.'],
      ],
      points: [
        '`strptime` reads a text in, `strftime` writes one out.',
        'Date minus date is a `timedelta`; date plus `timedelta` is a date.',
        'Never count month lengths yourself.',
      ],
    },
    {
      t: 'make',
      id: 'exam',
      title: 'Days to the exam',
      task: 'The first line is today, the second the exam, both as day-month-year. Print how many days are left, and the **weekday of the exam**.',
      tests: [
        { input: '23-12-2026\n06-02-2027\n', output: '45 Saturday\n' },
        { input: '28-02-2028\n01-03-2028\n', output: '2 Wednesday\n' },
      ],
      hints: ['`datetime.strptime(text, "%d-%m-%Y")` reads one.', 'exam - today is a timedelta. It has `.days`.', '`f"{exam:%A}"` writes the weekday.'],
      slips: [
        { id: 'backwards', out: ['-45 Saturday\n', '-2 Wednesday\n'], say: 'Minus days: you took the later one away from the earlier one.' },
        { id: 'todays-day', out: ['45 Wednesday\n', '2 Monday\n'], say: 'The days are right. The weekday is that of today, not of the exam.' },
        { id: 'month-first', out: [{ stops: 'ValueError' }, { stops: 'ValueError' }], say: 'The date does not fit your pattern. The day comes first here, then the month: compare %d and %m.' },
      ],
    },
    { t: 'check', ids: ['tx-da-codes', 'tx-da-week', 'tx-da-change'] },
    {
      t: 'deeper',
      title: 'What time is it, and where?',
      blocks: [
        {
          t: 'md',
          md: `A plain datetime does not know its place in the world. For anything that people in two places see, add a time zone:

\`\`\`python
from datetime import datetime
from zoneinfo import ZoneInfo

now = datetime.now(ZoneInfo("Asia/Kolkata"))
print(now.isoformat())
\`\`\`

Store times in UTC, and turn them into local time only when you show them. Python refuses to compare a time with a zone and one without.

timedelta knows days and seconds, but no months: how long is a month? For "the same day next month" there is the \`dateutil\` package.

Read more: [datetime](https://docs.python.org/3/library/datetime.html), with all the % codes. Beazley and Jones, *Python Cookbook*, recipes 3.12 to 3.16. Slatkin, *Effective Python*, on datetime and local clocks.`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [format, search, groups, dates]
