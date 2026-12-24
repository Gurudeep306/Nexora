import type { Page } from '@/learn/types'

/*
 * Working with strings, in the seven-beat format (../AUTHORING.md): the
 * shared words. Everything written in a language is in in/<language>.ts.
 */

const search: Page = {
  id: 'search',
  title: 'Where is it?',
  summary: 'Find a piece of text, or learn it isn’t there.',
  blocks: [
    {
      t: 'start',
      title: 'Is it in there, and where?',
      scene: 'Which mails are about the trip? Nobody reads them all. You type “trip”, and the machine shows where the word stands in each of them.',
      before: 'You could compare letter by letter with loops of your own.',
      trouble: 'It is a loop in a loop with many edges: at the end of the text, or after half a match.',
      idea: 'Slide the word along the text and compare at **each place**. The answer is the first place that fits, or “not there”.',
      like: [
        ['ruler', 'Sliding a paper strip along a line', '**trying** each position'],
        ['pin', '“Here it is”', 'the **position** of the first letter'],
        ['cross', 'Nothing found', { any: '**−1**, a position that can’t exist', rust: '`None`', c: '`NULL`', cpp: '`npos`, a position that can’t exist' }],
      ],
    },
    { t: 'viz', algo: 'pl-str-find', caption: 'Then look for something that isn’t there.' },
    { t: 'syntax', id: 'search', title: 'Asking where, asking whether' },
    {
      t: 'recipe',
      title: 'How to search',
      steps: [
        ['Do you need the place, or only yes or no?', 'There is a tool for each, and yes-or-no is easier to read.'],
        ['Search, and store the answer.', 'You need it twice: for the test and for the work.'],
        ['First test whether anything was found.', { any: '“Not there” is an answer too, and using it as a place goes wrong.', rust: '`None` holds no place, and Rust makes you deal with it.' }],
        ['For the next match, go on behind this one.', 'Otherwise you find the same one again, for ever.'],
      ],
    },
    {
      t: 'worked',
      title: 'One that comes late',
      goal: 'Slide “sat” along the text.',
      algo: 'pl-str-find',
      input: { text: 'a sat', pat: 'sat' },
    },
    {
      t: 'lab',
      id: 'where',
      title: 'Where is “at”?',
      ask: {
        q: 'In “the cat sat”, at which position does the first “at” start?',
        options: ['4', '5', '6', '9'],
        answer: 1, miss: ['That is the c. “at” starts right after it.', '', 'Count from 0, not from 1.', 'That is the second “at”, in sat.'],
        why: 'Count from 0, and count the space: t 0, h 1, e 2, space 3, c 4, a 5.',
      },
    },
    {
      t: 'use',
      good: [
        ['Find in a page', 'Every browser does it: all places, one after the other.'],
        ['Looking for a sign', 'Where is the `@` in the address, where is the last dot?'],
      ],
      avoid: [
        'You look for a kind of text, such as “any date”. That needs a pattern, a so-called regular expression.',
      ],
    },
    { t: 'breakit', id: 'at-zero', title: 'Is “the” in there?', say: 'The text is “the cat sat”. It should say that “the” is found.' },
    {
      t: 'recap',
      mistakes: [
        ['Searching for `Trip` when the text says `trip`.', 'Nothing is found.', 'Make both small first.'],
        ['Finding “art” in “party”.', 'The search looks for letters, not for words.', 'Look at what stands before and behind it.'],
      ],
      points: [
        'The answer is the position of the first match.',
        'Position 0 is a match, too.',
        { any: '−1 means: not there.', rust: '`None` means: not there.', c: '`NULL` means: not there.', cpp: '`npos` means: not there.' },
        'Test first, then use the position.',
      ],
    },
    { t: 'arrange', id: 'count-all', title: 'Count them all', goal: 'Count “aa” in “aaaa”, using each letter only once: 2.' },
    {
      t: 'make',
      id: 'every-start',
      title: 'Every place it starts',
      task: 'The program has read a line `text` and a word `w`. Print every position where `w` starts, one on each line. Matches may overlap. If there is none, print `none`.',
      tests: [
        { input: 'banana\nana\n', output: '1\n3\n' },
        { input: 'the cat sat\nat\n', output: '5\n9\n' },
        { input: 'hello\nxyz\n', output: 'none\n' },
        { input: 'hi\nhello\n', output: 'none\n' },
        { input: 'aaa\na\n', output: '0\n1\n2\n' },
      ],
      hints: ['Search once, print the place, then search again from further on.', 'Matches may overlap, so go on **one** place after the start of the last match, not after its end.', 'Remember whether you printed anything. If not, print `none` at the end.'],
      slips: [
        { id: 'jumps-over', out: ['1\n', '5\n9\n', 'none\n', 'none\n', '0\n1\n2\n'], say: 'In banana, the second “ana” begins inside the first. How far may you jump after a match?' },
        { id: 'first-only', out: ['1\n', '5\n', 'none\n', 'none\n', '0\n'], say: 'You print only the first place. The search has to go on behind it.' },
        { id: 'none-each', out: ['none\n1\nnone\n3\nnone\nnone\n', 'none\nnone\nnone\nnone\nnone\n5\nnone\nnone\nnone\n9\nnone\n', 'none\nnone\nnone\nnone\nnone\n', 'none\nnone\n', '0\n1\n2\n'], say: 'You say none at every position that does not fit. Say it once, at the end, if there was no match at all.' },
        { id: 'no-none', out: ['1\n3\n', '5\n9\n', '', '', '0\n1\n2\n'], say: 'For hello and xyz you print nothing at all. What should come out when there is no match?' },
        { id: 'from-one', out: ['2\n4\n', '6\n10\n', 'none\n', 'none\n', '1\n2\n3\n'], say: 'Every position is one too large. The first letter is at 0.' },
      ],
    },
    {
      t: 'bridge',
      id: 'search',
      title: 'Searching in another language',
      rows: [
        { id: 'first', name: 'The first place' },
        { id: 'missing', name: 'Not there' },
        { id: 'whether', name: 'Yes or no' },
        { id: 'begins', name: 'Begins with' },
        { id: 'last', name: 'The last place' },
      ],
    },
    { t: 'check', ids: ['st-sea-first', 'st-sea-none', 'st-sea-zero', 'st-sea-next'] },
    {
      t: 'deeper',
      title: 'What is one position?',
      blocks: [
        {
          t: 'only',
          langs: ['c', 'cpp', 'go', 'rust'],
          blocks: [
            {
              t: 'callout',
              kind: 'note',
              title: 'Positions count bytes',
              md: 'For plain English a letter is one byte, and nothing changes. In “नमस्ते” each sign takes 3 bytes, so the second one starts at position 3.',
            },
          ],
        },
        {
          t: 'only',
          langs: ['java', 'js'],
          blocks: [
            {
              t: 'callout',
              kind: 'note',
              title: 'Positions count 16-bit pieces',
              md: 'Almost every letter is one piece, “न” too. An emoji such as 🚀 is two, so everything after it is one position further than it looks.',
            },
          ],
        },
        {
          t: 'only',
          langs: ['python'],
          blocks: [
            {
              t: 'callout',
              kind: 'note',
              title: 'Positions count code points',
              md: '“न” is one and 🚀 is one. But “नि” is two: the letter, and the vowel sign written on it.',
            },
          ],
        },
        {
          t: 'md',
          md: `The search in the drawing can compare n × m letters at worst. Real libraries are smarter: they use what they saw in one try to skip several starts. *Introduction to Algorithms* has a chapter on how (Knuth, Morris and Pratt, 1977).`,
        },
      ],
    },
  ],
}

const slice: Page = {
  id: 'slice',
  title: 'Cutting out a piece',
  summary: 'Two cuts: before the start, before the end.',
  blocks: [
    {
      t: 'start',
      title: 'A piece out of the middle',
      scene: '“2026-12-11” stands on a form, and you need only the month. You take the scissors: one cut before the 12, one after it.',
      before: 'You could copy the letters you need, one by one, in a loop.',
      trouble: 'Four lines for one piece, and each time the question: up to which place, exactly?',
      idea: { any: 'Name **two cuts**. The piece begins at the first number and ends just **before** the second.', c: 'Name the **start** and the **length**: where to begin, and how many characters to take.', cpp: 'Name the **start** and the **length**: where to begin, and how many characters to take.' },
      like: [
        ['scissors', 'The first cut, before the 12', 'the **start**: 5'],
        ['ruler', { any: 'The second cut, after the 12', c: 'Two characters wide', cpp: 'Two characters wide' }, { any: 'the **end**: 7, not included', c: 'the **length**: 2', cpp: 'the **length**: 2' }],
        ['note', 'The strip you hold', { any: 'a new, shorter **text**', c: 'a **part** of the old text, printed or copied', rust: 'a **view** into the old text', go: 'a **view** into the old text' }],
      ],
    },
    { t: 'viz', algo: 'pl-str-slice', caption: 'Try 0 and 6. Then put the start after the end.' },
    { t: 'syntax', id: 'slice', title: 'From here to there' },
    {
      t: 'recipe',
      title: 'How to cut the right piece',
      steps: [
        ['Count from 0 to the first character you want.', 'That is the start.'],
        [{ any: 'Count on to the first one you don’t want.', c: 'Count how many you want.', cpp: 'Count how many you want.' }, { any: 'That is the end. It stays outside.', c: 'That is the length, not the end.', cpp: 'That is the length, not the end.' }],
        [{ any: 'Check: end minus start is the length.', c: 'Check: start plus length is the first one you leave.', cpp: 'Check: start plus length is the first one you leave.' }, 'For the month, 7 − 5 is 2 characters.'],
        ['Is the place not fixed? Search for a sign first.', 'The cut then moves with the text.'],
      ],
    },
    {
      t: 'worked',
      title: 'The month',
      goal: 'Cut at 5 and at 7.',
      algo: 'pl-str-slice',
      input: { a: '5', b: '7' },
    },
    {
      t: 'lab',
      id: 'date',
      title: 'Take a date apart',
      ask: {
        q: 'The date is 2026-12-11. What is at positions 5 and 6?',
        options: ['-1', '12', '2-', '11'],
        answer: 1, miss: ['The dash is at 4, just before.', '', 'That starts one place too far right, at 6.', 'That is the day, at 8 and 9.'],
        why: 'Positions 0 to 3 are the year and 4 is the dash. So 5 and 6 are the month.',
      },
    },
    {
      t: 'use',
      good: [
        ['File names', 'What stands after the last dot tells the kind of file.'],
        ['Codes with fixed places', 'In a date, a PIN code or a number plate, every place has a meaning.'],
      ],
      avoid: [
        'The pieces have different lengths, with a sign between them. Splitting at the sign is safer.',
      ],
    },
    { t: 'breakit', id: 'month', title: 'The month', say: 'The date is 2026-12-11. It should print 12.' },
    {
      t: 'recap',
      mistakes: [
        [{ any: 'Giving the length as the second number.', c: 'Giving the end as the second number.', cpp: 'Giving the end as the second number.' }, { any: 'An error.', python: 'The piece comes out empty or wrong.', js: 'The piece comes out empty or wrong.', c: 'The piece comes out too long.', cpp: 'The piece comes out too long.' }, { any: 'It is the place where you stop.', c: 'It says how many to take.', cpp: 'It says how many to take.' }],
        ['Cutting a text that is shorter than you think.', { any: 'The program stops.', python: 'You get less, or nothing, and no error.', js: 'You get less, or nothing, and no error.', c: 'You read behind the end of the text.', cpp: 'You get less. If even the start lies behind the end, the program stops.' }, 'Look at the length first.'],
      ],
      points: [
        { any: 'The start is in, the end is out.', c: 'A start, and how many.', cpp: 'A start, and how many.' },
        { any: 'Length = end minus start.', c: 'End = start plus length.', cpp: 'End = start plus length.' },
        'Counting begins at 0.',
        'The old text stays as it is.',
      ],
    },
    { t: 'arrange', id: 'last-dot', title: 'Name and ending', goal: 'Cut “report.final.pdf” at its last dot. Print the name, then the ending.' },
    {
      t: 'make',
      id: 'after-at',
      title: 'After the @',
      task: 'The program has read an address `s`. Print the part after the first `@`. If there is no `@`, print `none`.',
      tests: [
        { input: 'asha@example.com\n', output: 'example.com\n' },
        { input: 'hello\n', output: 'none\n' },
        { input: '@x\n', output: 'x\n' },
        { input: 'a@b\n', output: 'b\n' },
        { input: 'a@b@c\n', output: 'b@c\n' },
      ],
      hints: ['First find out where the `@` is.', 'Ask whether it was found before you cut. It may be at position 0.', 'The part you want starts one place **after** the `@` and goes to the end.'],
      slips: [
        { id: 'keeps-at', out: ['@example.com\n', 'none\n', '@x\n', '@b\n', '@b@c\n'], say: 'The @ is still there. Your cut begins one place too early.' },
        { id: 'other-side', out: ['asha\n', 'none\n', '\n', 'a\n', 'a\n'], say: 'That is the part before the @. The other side was asked for.' },
        { id: 'whole-line', out: ['example.com\n', 'hello\n', 'x\n', 'b\n', 'b@c\n'], say: 'Without an @, the whole line came out. What does your search say when it finds nothing?', langs: ['cpp', 'java', 'python', 'js', 'go'] },
        { id: 'at-zero', out: ['example.com\n', 'none\n', 'none\n', 'b\n', 'b@c\n'], say: 'In @x the @ is there, at position 0. Does your test take 0 for “not found”?' },
        { id: 'last-at', out: ['example.com\n', 'none\n', 'x\n', 'b\n', 'c\n'], say: 'With two @, you cut at the last one. From which end does your search start?' },
        { id: 'between', out: ['example.com\n', 'none\n', 'x\n', 'b\n', 'b\n'], say: 'A second @ belongs to the part you want. Splitting at every @ cuts there too.', langs: ['java', 'python', 'js', 'go', 'rust'] },
      ],
    },
    {
      t: 'bridge',
      id: 'slice',
      title: 'Cutting in another language',
      rows: [
        { id: 'middle', name: 'Positions 5 and 6' },
        { id: 'tail', name: 'From 8 to the end' },
        { id: 'three', name: 'The last 3' },
        { id: 'copy', name: 'Is it a copy?' },
      ],
    },
    { t: 'check', ids: ['st-slc-len', 'st-slc-take', 'st-slc-join', 'st-slc-neg'] },
    {
      t: 'deeper',
      title: 'Cuts that go wrong',
      blocks: [
        {
          t: 'only',
          langs: ['python', 'js'],
          blocks: [
            {
              t: 'callout',
              kind: 'note',
              title: 'Too far is fine',
              md: 'A slice past the end is quietly made shorter: positions 5 to 100 of “report.pdf” give “t.pdf”. Handy, but a wrong number goes unnoticed.',
            },
          ],
        },
        {
          t: 'only',
          langs: ['js'],
          blocks: [
            {
              t: 'callout',
              kind: 'pitfall',
              title: 'slice, substring, substr',
              md: 'Use `slice`. `substring` turns negative numbers into 0 and swaps the two ends if they are the wrong way round. `substr` takes a length and is out of date.',
            },
          ],
        },
        {
          t: 'only',
          langs: ['cpp'],
          blocks: [
            {
              t: 'callout',
              kind: 'tip',
              title: 'Looking without copying',
              md: '`std::string_view` is a start and a length, and copies nothing. Don’t keep one longer than the string it looks at.',
            },
          ],
        },
        {
          t: 'only',
          langs: ['c'],
          blocks: [
            {
              t: 'callout',
              kind: 'note',
              title: 'A real copy',
              md: 'To keep a piece, make an array with one place more than the piece, `memcpy` the letters, and put `\'\\0\'` after them. Forget the last step and printing runs on into whatever comes next.',
            },
          ],
        },
        {
          t: 'only',
          langs: ['rust', 'go'],
          blocks: [
            {
              t: 'callout',
              kind: 'pitfall',
              title: 'Through the middle of a letter',
              md: 'Cuts count bytes, and “न” is 3 of them. Cut after the first byte and Go gives you a broken letter; Rust stops with a panic instead.',
            },
          ],
        },
        {
          t: 'only',
          langs: ['java'],
          blocks: [
            {
              t: 'callout',
              kind: 'note',
              title: 'Too far is an error',
              md: '`substring` never makes the piece shorter for you. A position past the end stops the program with a `StringIndexOutOfBoundsException`, so check `length()` first.',
            },
          ],
        },
      ],
    },
  ],
}

const split: Page = {
  id: 'split',
  title: 'Splitting and joining',
  summary: 'One line becomes many fields, and back.',
  blocks: [
    {
      t: 'start',
      title: 'One line, many fields',
      scene: '`ravi,19,,Pune`: that is how a table arrives when it is sent as text. You want the name, the age and the town, each on its own.',
      before: 'You could look for each comma and cut out the piece between two of them.',
      trouble: 'The first piece has no comma in front, and the last has none behind. Two extra cases, and two chances to slip.',
      idea: 'Name the **sign between the pieces**. The text is cut at each one, and you get the pieces as a list.',
      like: [
        ['scissors', 'Cutting at every comma', '**split**'],
        ['boxes', 'The strips on the table', 'a **list** of texts'],
        ['link', 'Gluing them together again', '**join**'],
      ],
      but: 'Between two commas lies a strip with nothing on it. It is there, and it counts.',
      terms: [
        ['Field', 'One piece between two of the signs.'],
      ],
    },
    { t: 'viz', algo: 'pl-str-split', caption: 'Two commas side by side: is there anything between them?' },
    { t: 'syntax', id: 'split', title: 'Apart and together' },
    {
      t: 'recipe',
      title: 'How to take a line apart',
      steps: [
        ['Find the sign that stands between the pieces.', 'A comma, a tab, or spaces.'],
        ['Split there.', 'The signs are gone, the pieces are in a list, in order.'],
        ['Check how many pieces came.', 'A line with a mistake has too few or too many.'],
        ['Turn numbers into numbers.', '`19` is a text until you convert it.'],
      ],
    },
    {
      t: 'worked',
      title: 'An empty field in the middle',
      goal: 'Two commas, so how many fields?',
      algo: 'pl-str-split',
      input: { s: 'red,,blue' },
    },
    {
      t: 'lab',
      id: 'fields',
      title: 'Fields of a line',
      ask: {
        q: 'How many fields are in ravi,19,,Pune?',
        options: ['3', '4', '5'],
        answer: 1, miss: ['The empty one counts too.', '', 'Three commas cut the text into four pieces, not five.'],
        why: 'Three commas, four fields. The third is empty, and Pune keeps its place as the fourth.',
      },
    },
    {
      t: 'use',
      good: [
        ['Tables as text', 'CSV files keep one row on a line, with commas between the fields.'],
        ['Words of a sentence', 'Cut at spaces, however many stand there.'],
      ],
      avoid: [
        'A field may have a comma of its own, as in "Rao, Asha". Use a CSV tool, which knows about quotes.',
      ],
    },
    { t: 'breakit', id: 'two-spaces', title: 'How many words?', say: '“red  blue” is two words, with two spaces between them. It should print 2.' },
    {
      t: 'recap',
      mistakes: [
        ['Expecting one field less for an empty one.', { any: 'The town is suddenly the fourth and not the third.', c: '`strtok` skips the empty field, and the town moves up.' }, { any: 'An empty field counts.', c: 'Look for the commas yourself when fields may be empty.' }],
        ['Printing a comma after every piece.', 'One too many stands at the end.', 'Put it between the pieces: join does that.'],
      ],
      points: [
        'One sign more, one field more.',
        'Empty fields count.',
        'The pieces are texts, also when they look like numbers.',
        'Join puts the sign only between them.',
      ],
    },
    { t: 'arrange', id: 'join', title: 'Commas only between', goal: 'Join red, green and blue, with a comma and a space between them: red, green, blue.' },
    {
      t: 'make',
      id: 'sum-fields',
      title: 'A sum with gaps',
      task: 'The program has read a line `s` of whole numbers with commas between them. Some fields are empty: they count as 0. Print the sum.',
      tests: [
        { input: '4,,6\n', output: '10\n' },
        { input: '7\n', output: '7\n' },
        { input: '1,2,3,\n', output: '6\n' },
        { input: ',\n', output: '0\n' },
        { input: '-5,20\n', output: '15\n' },
      ],
      hints: ['Cut the line at the commas and go over the fields.', 'An empty field can’t be turned into a number. Test for it first and skip it.', 'Turn each other field into a number before you add, or you will join text.'],
      slips: [
        { id: 'stops-at-gap', out: ['4\n', '7\n', '6\n', '0\n', '15\n'], say: 'After an empty field you stop. It counts as 0, and the walk goes on.' },
        { id: 'first-field', out: ['4\n', '7\n', '1\n', '0\n', '-5\n'], say: 'Only the first field was counted. What about the ones after the commas?' },
        { id: 'minus-lost', out: ['10\n', '7\n', '6\n', '0\n', '20\n'], say: '−5 was left out. Which of your fields count as a number?' },
        { id: 'joins', out: ['46\n', '7\n', '123\n', '\n', '-520\n'], say: 'The numbers stand side by side: they were joined as text. Turn each field into a number first.', langs: ['cpp', 'java', 'python', 'js', 'go', 'rust'] },
      ],
    },
    {
      t: 'bridge',
      id: 'split',
      title: 'Splitting in another language',
      rows: [
        { id: 'comma', name: 'At every comma' },
        { id: 'end', name: 'A comma at the end' },
        { id: 'words', name: 'Into words' },
        { id: 'join', name: 'Join with commas' },
      ],
    },
    { t: 'check', ids: ['st-spl-count', 'st-spl-back', 'st-spl-words', 'st-spl-end'] },
    {
      t: 'deeper',
      title: 'When a plain cut is not enough',
      blocks: [
        {
          t: 'only',
          langs: ['java'],
          blocks: [
            {
              t: 'callout',
              kind: 'pitfall',
              title: 'split takes a pattern',
              md: 'In a pattern a dot means **any character**, so `"a.b.c".split(".")` gives no fields at all. Write `split("\\\\.")`. The same goes for `|`, `+`, `*`, `?`, `$`, `(` and `[`.',
            },
          ],
        },
        {
          t: 'only',
          langs: ['c'],
          blocks: [
            {
              t: 'callout',
              kind: 'pitfall',
              title: 'strtok and columns',
              md: '`strtok` treats several commas as one, so an empty field disappears and the next ones move up. It also writes into your text. Use it for words, not for columns.',
            },
          ],
        },
        {
          t: 'md',
          md: `In a real CSV file a field can hold a comma of its own, inside quotes: \`"Rao, Asha",19\`. A plain cut makes three fields of that instead of two. Use a CSV reader for such files. The rules are in a short standard, RFC 4180.`,
        },
      ],
    },
  ],
}

const build: Page = {
  id: 'build',
  title: 'Building a long text',
  summary: 'Adding letters can copy the text every time.',
  blocks: [
    {
      t: 'start',
      title: 'Why adding letters can be slow',
      scene: 'You copy a long letter by hand. For each new word you take a fresh sheet and copy everything again. How long does page three take?',
      before: { any: 'You could begin with an empty text and add one piece after another with `+`.', c: 'You could begin with an empty text and add one piece after another with `strcat`.' },
      trouble: { any: 'A text never changes, so each `+` may copy all the letters so far. 1,000 letters can mean about 500,000 copies.', c: '`strcat` walks from the start to the end every time. For 1,000 letters that is about 500,000 steps.', cpp: 'Written as `s = s + "x"` it may copy all the letters so far, each time.', rust: 'Written as `s = s + "x"` it may copy all the letters so far, each time.' },
      idea: { any: 'Collect the pieces first, in something that **can grow**. Make the text once, at the end.', c: '**Remember where the end is**, and write the next piece right there.', cpp: 'Add **in place**: the text has room to grow, just as a list has.', rust: 'Add **in place**: the text has room to grow, just as a list has.' },
      like: [
        ['pages', 'A fresh sheet for each word', 'a **new text** each time'],
        ['clipboard', 'Notes on one pad', { any: 'a **list** of pieces', java: 'a **builder**', go: 'a **builder**', c: 'an array, and the place of its **end**', cpp: 'a text that **grows**', rust: 'a text that **grows**' }],
        ['printer', 'The clean copy, once', 'the finished **text**'],
      ],
    },
    { t: 'viz', algo: 'pl-str-build', caption: 'Look at the triangle. Those are the letters handled again.' },
    { t: 'syntax', id: 'build', title: 'Room to grow' },
    {
      t: 'recipe',
      title: 'How to build a long text',
      steps: [
        [{ any: 'Begin with an empty list.', java: 'Begin with an empty builder.', go: 'Begin with an empty builder.', c: 'Take an array that is large enough, and set the end to 0.', cpp: 'Begin with an empty text.', rust: 'Begin with an empty text.' }, 'Adding there is cheap.'],
        ['Add each piece at the end.', 'Nothing that is there already gets copied.'],
        [{ any: 'Join them all in one go.', java: 'Ask for the text once.', go: 'Ask for the text once.', c: 'Move the end after each piece.', cpp: 'Do you know the length? Reserve the room.', rust: 'Do you know the length? Reserve the room.' }, { any: 'One copy, not hundreds.', c: 'So nobody has to look for it again.', cpp: 'Then it needn’t move while it grows.', rust: 'Then it needn’t move while it grows.' }],
        ['For three or four pieces, take the simple way.', 'The difference shows only with hundreds.'],
      ],
    },
    {
      t: 'worked',
      title: 'Three letters',
      goal: 'Count the letters that are handled again.',
      algo: 'pl-str-build',
      input: { word: 'cat' },
    },
    {
      t: 'lab',
      id: 'cost',
      title: 'Count the copies',
      ask: {
        q: 'A text grows from 0 to 1000 letters, and every step goes over the old letters again. How many is that in all?',
        options: ['1000', 'about 10,000', 'about 500,000', 'about a million'],
        answer: 2, miss: ['That counts only the new letters.', 'Each step copies up to 999 letters, not about 10.', '', 'That would be 1000 letters in every step. The early steps copy few.'],
        why: '0 + 1 + 2 + … + 999 is 499,500. Double the length, and it is four times as much.',
      },
    },
    {
      t: 'use',
      good: [
        ['Long reports', 'Thousands of lines become one text, and it is written once.'],
        ['Turning a text round', 'Take the letters from the end, and collect them.'],
      ],
      avoid: [
        'You only print the pieces. Print them one after another, and never build the text.',
      ],
    },
    { t: 'breakit', id: 'capital', title: 'A capital J', say: 'The name is jo. It should print Jo.' },
    {
      t: 'recap',
      mistakes: [
        ['Calling it slow with ten pieces.', 'You can’t measure any difference.', 'Think of it when a loop adds many.'],
        ['Adding in front each time.', 'The order is right, and every letter moves again.', 'Add at the end, and turn it round once.'],
      ],
      points: [
        { any: 'Each `+` may copy the whole text.', c: '`strcat` looks for the end every time.', cpp: '`s = s + x` may copy the whole text. Adding in place doesn’t.', rust: '`s = s + x` may copy the whole text. Adding in place doesn’t.' },
        'Twice the length, four times the copying.',
        { any: 'Collect first, join once.', java: 'Collect in a builder, take the text once.', go: 'Collect in a builder, take the text once.', c: 'Keep the place of the end.', cpp: 'Add at the end, in place.', rust: 'Add at the end, in place.' },
        { any: 'For a few pieces, `+` is fine.', c: 'For a few pieces, `strcat` is fine.' },
      ],
    },
    { t: 'arrange', id: 'backwards', title: 'Backwards', goal: 'Build “stressed” backwards, letter by letter: desserts.' },
    {
      t: 'make',
      id: 'squeeze',
      title: 'No letter twice in a row',
      task: 'The program has read a word `s`. Where the same letter comes several times in a row, keep it once. Print the new word.',
      tests: [
        { input: 'aaabbc\n', output: 'abc\n' },
        { input: 'hello\n', output: 'helo\n' },
        { input: 'aabaa\n', output: 'aba\n' },
        { input: 'x\n', output: 'x\n' },
      ],
      hints: ['Go over the letters by position and build a new text.', 'Add a letter only if it differs from the one before it.', 'The first letter has none before it: always add it.'],
      slips: [
        { id: 'once-ever', out: ['abc\n', 'helo\n', 'ab\n', 'x\n'], say: 'In aabaa the last a is gone too. Compare only with the letter just before.' },
        { id: 'starts-late', out: ['bc\n', 'elo\n', 'ba\n', '\n'], say: 'The first letter is always missing. It has nothing before it to compare with.' },
        { id: 'looks-back', out: ['abc\n', 'helo\n', 'ba\n', '\n'], say: 'At i = 0, s[i - 1] is s[-1]: the last letter. In aabaa it is an a too, so the first one went.', langs: ['python'] },
      ],
    },
    {
      t: 'bridge',
      id: 'build',
      title: 'Building in another language',
      rows: [
        { id: 'change', name: 'Change one letter' },
        { id: 'add', name: 'Add a piece' },
        { id: 'finish', name: 'The finished text' },
        { id: 'reverse', name: 'Backwards' },
      ],
    },
    { t: 'check', ids: ['st-bld-why', 'st-bld-cost', 'st-bld-place', 'st-bld-order'] },
    {
      t: 'deeper',
      title: 'How bad is it really?',
      blocks: [
        {
          t: 'only',
          langs: ['python'],
          blocks: [
            {
              t: 'callout',
              kind: 'note',
              title: 'Python has a trick, sometimes',
              md: 'When no one else uses the text, CPython may grow it in place, and `s = s + c` is quick. Its own documentation says not to count on that, and to use `join`.',
            },
          ],
        },
        {
          t: 'only',
          langs: ['js'],
          blocks: [
            {
              t: 'callout',
              kind: 'note',
              title: 'JavaScript puts it off',
              md: 'Engines such as V8 only remember that two texts belong together, and copy once when you read the result. So `+=` in a loop is fine in practice. `join` says what you mean.',
            },
          ],
        },
        {
          t: 'only',
          langs: ['java', 'go'],
          blocks: [
            {
              t: 'callout',
              kind: 'note',
              title: 'One line is fine',
              md: '`a + b + c` on a single line makes one new text, not two. The cost comes only from a loop. *Effective Java* gives the same rule: item 63.',
            },
          ],
        },
        {
          t: 'only',
          langs: ['c', 'cpp', 'rust'],
          blocks: [
            {
              t: 'callout',
              kind: 'note',
              title: 'It is about how you add',
              md: 'In C++ and Rust `+=` adds in place; only making a new text each time is slow. In C, `strcat` is slow because it looks for the end from the start. Remember the length yourself.',
            },
          ],
        },
        {
          t: 'md',
          md: `The room can run out here too. Then the text moves house and gets about double the space, exactly like a list. A few moves, instead of one for every letter.`,
        },
      ],
    },
  ],
}

const parse: Page = {
  id: 'parse',
  title: 'From text to number',
  summary: 'Clean it, check it, then count with it.',
  blocks: [
    {
      t: 'start',
      title: 'Don’t trust what is typed',
      scene: 'A form asks for the age. People write “19”, “ 19 ”, “nineteen” and nothing at all. Which of these can you count with?',
      before: 'You could turn the text into a number at once.',
      trouble: { any: 'The first “nineteen” stops the program.', js: '“nineteen” becomes `NaN`, and nothing at all becomes 0.', c: 'With `atoi`, “nineteen” becomes 0, and nobody notices.' },
      idea: 'Three steps, always in this order: **clean** it, **check** it, then **calculate**.',
      like: [
        ['scissors', 'Cutting off the empty edges', '**trimming** the spaces'],
        ['shield', '“Is this a number at all?”', 'the **check** on converting'],
        ['calculator', 'Now you may count', 'the **number**'],
      ],
      terms: [
        ['Parse', 'Read a text and turn it into a value.'],
      ],
    },
    { t: 'viz', algo: 'pl-str-parse', caption: 'Then type 12x.' },
    { t: 'syntax', id: 'parse', title: 'Clean, then turn into a number' },
    {
      t: 'recipe',
      title: 'From text to number',
      steps: [
        ['Take the spaces off both ends.', 'Nobody sees them, yet some tools stumble over them.'],
        ['Convert, and look at whether it worked.', { any: 'The tool tells you: with an error or a special answer.', c: '`strtol` tells where it stopped. Was anything left over?' }],
        ['Say clearly what was wrong.', '“Please type a number” helps. A crash doesn’t.'],
        ['Check the range, too.', '407 is a number, but it isn’t an age.'],
      ],
    },
    {
      t: 'worked',
      title: 'How 85 is made',
      goal: 'Each digit pushes the number one place to the left.',
      algo: 'pl-str-parse',
      input: { s: '85' },
    },
    {
      t: 'lab',
      id: 'clean',
      title: 'A name for a web address',
      ask: {
        q: 'The text is “  Asha Rao ”. Spaces off the ends, small letters, then every space becomes a dash. What is printed?',
        options: ['--asha-rao-', 'Asha-Rao', 'asha-rao', 'asharao'],
        answer: 2, miss: ['The spaces at the ends come off first, so they never become dashes.', 'Small letters are one of the steps.', '', 'The space in the middle becomes a dash. It does not vanish.'],
        why: 'Trimming goes first, so only the space in the middle is left to become a dash.',
      },
    },
    {
      t: 'use',
      good: [
        ['Every form and every file', 'Data from outside is text, and some of it is wrong.'],
        ['Names in web addresses', 'Trim, make small, put dashes for the spaces: `asha-rao`.'],
      ],
      avoid: [
        'The value never was a number, like a phone number. Clean it, check its length, and keep it as text.',
      ],
    },
    { t: 'breakit', id: 'text-sum', title: '5 and 3', say: 'It reads two numbers, 5 and 3, and should print their sum: 8.' },
    {
      t: 'recap',
      mistakes: [
        ['Checking only the first character.', '“12x” begins with a digit, and gets through.', 'The whole text has to be a number.'],
        ['Turning a mistake into 0.', 'Nobody can tell “0” from “nothing typed”.', 'Keep “no number” apart from 0.'],
      ],
      points: [
        'Clean, check, then calculate.',
        'Digits: the old number × 10, plus the new digit.',
        'Wrong input is normal. Plan for it.',
        'The whole text must be a number.',
      ],
    },
    { t: 'arrange', id: 'digits', title: 'One digit at a time', goal: 'Turn “407” into a number without any help, then add 1: 408.' },
    {
      t: 'make',
      id: 'double',
      title: 'Only real numbers',
      task: 'The program has read a line `s`. If the whole line is a whole number, print its double. If not, print `bad`.',
      tests: [
        { input: '21\n', output: '42\n' },
        { input: '12x\n', output: 'bad\n' },
        { input: '-4\n', output: '-8\n' },
        { input: 'abc\n', output: 'bad\n' },
        { input: '2.5\n', output: 'bad\n' },
      ],
      hints: ['Use your language’s way to turn text into a number, and find out how it says “no”.', 'Test `12x` with care: some tools read the 12 and stay silent about the x.', 'Only double it after you know that the whole line was used.'],
      slips: [
        { id: 'takes-the-start', out: ['42\n', '24\n', '-8\n', 'bad\n', '4\n'], say: '12x is not a whole number, but you took the 12. Is anything left after the digits?', langs: ['c', 'cpp', 'js'] },
        { id: 'text-twice', out: ['2121\n', 'bad\n', '-4-4\n', 'bad\n', 'bad\n'], say: 'That is the text, two times. Turn it into a number before you count with it.', langs: ['cpp', 'java', 'python', 'js', 'go', 'rust'] },
        { id: 'no-minus', out: ['42\n', 'bad\n', 'bad\n', 'bad\n', 'bad\n'], say: '−4 is a whole number too. What does your check do with the minus?' },
        { id: 'as-it-was', out: ['21\n', 'bad\n', '-4\n', 'bad\n', 'bad\n'], say: 'The check is right. But the number comes out unchanged: the double was asked for.' },
        { id: 'only-digits', out: ['42\n', '24\n', '8\n', 'bad\n', '50\n'], say: 'You picked the digits out and dropped the rest. The **whole** line must be a number, and a minus belongs to it.' },
        { id: 'drops-half', out: ['42\n', 'bad\n', '-8\n', 'bad\n', '4\n'], say: '2.5 is a number, but not a whole one. You read it with its fraction, and then dropped the .5.', langs: ['c', 'cpp', 'java', 'python', 'go', 'rust'] },
        { id: 'keeps-half', out: ['42\n', 'bad\n', '-8\n', 'bad\n', '5\n'], say: '2.5 is a number, but not a whole one. `Number` takes both kinds.', langs: ['js'] },
      ],
    },
    {
      t: 'bridge',
      id: 'parse',
      title: 'The same tools in another language',
      rows: [
        { id: 'trim', name: 'Spaces off both ends' },
        { id: 'lower', name: 'Small letters' },
        { id: 'replace', name: 'Replace them all' },
        { id: 'number', name: 'To a number' },
        { id: 'bad', name: 'Given “12x”' },
      ],
    },
    { t: 'check', ids: ['st-prs-step', 'st-prs-join', 'st-prs-abc', 'st-prs-order'] },
    {
      t: 'deeper',
      title: 'A number that does not fit',
      blocks: [
        {
          t: 'only',
          langs: ['c'],
          blocks: [
            {
              t: 'callout',
              kind: 'pitfall',
              title: 'atoi can’t say no',
              md: '`atoi("abc")` is 0, and so is `atoi("0")`. `strtol` tells you where it stopped, and sets `errno` to `ERANGE` if the number is too big.',
            },
          ],
        },
        {
          t: 'only',
          langs: ['js'],
          blocks: [
            {
              t: 'callout',
              kind: 'pitfall',
              title: 'Two ways, two answers',
              md: '`parseInt("12x")` is 12. `Number("12x")` is `NaN`, but `Number("")` is 0. Check for an empty text first.',
            },
          ],
        },
        {
          t: 'only',
          langs: ['python'],
          blocks: [
            {
              t: 'callout',
              kind: 'note',
              title: 'int is generous',
              md: '`int(" 42 ")` is 42: spaces at the ends are allowed. So is `int("1_000")`, which is 1000.',
            },
          ],
        },
        {
          t: 'md',
          md: `Three billion is a fine number, but it is too big for 32 bits. Java, Rust and C++ then say no, just as they do for \`12x\`. Use a wider type if your numbers can be that large. Python’s whole numbers have no limit.`,
        },
      ],
    },
    {
      t: 'deeper',
      title: 'Our sources for text',
      blocks: [
        {
          t: 'md',
          md: `Explained in our own words, from:

- Brian Kernighan and Dennis Ritchie, *The C Programming Language*, 2nd edition, section 5.5: text as characters that end in a zero.
- Joshua Bloch, *Effective Java*, 3rd edition, item 63: what joining text costs.
- Robert Sedgewick and Kevin Wayne, *Algorithms*, 4th edition, section 5.3: searching in a text.
- The official pages: [Python](https://docs.python.org/3/builtins/stdtypes.html), [Java](https://docs.oracle.com/javase/tutorial/java/data/manipstrings.html), [JavaScript](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String), [C](https://en.cppreference.com/c/string/byte), [C++](https://en.cppreference.com/cpp/string/basic_string/substr), [Go](https://pkg.go.dev/strings), [Rust](https://doc.rust-lang.org/book/ch08-02-strings.html).`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [search, slice, split, build, parse]
