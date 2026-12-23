import type { Page } from '@/learn/types'

/* Text, patterns and dates: the shared words. The Python is in in/python.ts. */

const format: Page = {
  id: 'format',
  title: 'Numbers in neat columns',
  summary: 'What stands behind the colon in an f-string.',
  blocks: [
    { t: 'viz', algo: 'pl-py-txt-format', caption: '␣ stands for a space. x itself never changes.' },
    { t: 'syntax', id: 'spec', title: 'The wishes, one by one' },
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
    { t: 'breakit', id: 'no-f', title: 'The price of a phone', say: 'It should print Rs 12500.00.' },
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
    { t: 'viz', algo: 'pl-py-txt-search', caption: 'Try a text without any digit.' },
    { t: 'syntax', id: 'pattern', title: 'The words of a pattern' },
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
    { t: 'breakit', id: 'at-start', title: 'The room number', say: 'It should print 42.' },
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
    { t: 'viz', algo: 'pl-py-txt-groups', caption: 'From the way computers write a date to the way we do.' },
    { t: 'syntax', id: 'sub', title: 'Groups with names' },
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
    { t: 'breakit', id: 'greedy', title: 'Take the marks away', say: 'It should print: so good.' },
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
    { t: 'viz', algo: 'pl-py-txt-days', caption: '2028 is a leap year. Try 2027, too.' },
    { t: 'syntax', id: 'datetime', title: 'In, count, out' },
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
    { t: 'breakit', id: 'swapped', title: 'The fifth of December', say: 'It should print 05 December.' },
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
