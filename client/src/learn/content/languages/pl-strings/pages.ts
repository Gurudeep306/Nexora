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
      title: 'Finding a word without reading it all yourself',
      scene: 'Where does “at” first stand in “the cat sat”? With a finger you go along the letters, and at each one you ask: does it begin here?',
      before: 'By hand, you write a loop over every letter, and in it another loop that compares the word.',
      trouble: 'The end of the text is easy to get wrong. And what should come back when the word isn’t there?',
      idea: {
        any: 'Ask the text for the **position**. If the word isn’t there, you get a special answer that can’t be a position: −1.',
        c: 'Ask for the **place**. `strstr` gives a pointer to it, or `NULL` if the word isn’t there.',
        cpp: 'Ask the text for the **position**. If the word isn’t there, you get a special answer: `npos`.',
        rust: 'Ask the text for the **position**. You get `Some(position)`, or `None` if the word isn’t there.',
      },
      like: [
        ['search', 'Does it begin here?', { any: '`find`', js: '`indexOf`', java: '`indexOf`', go: '`strings.Index`', c: '`strstr`' }],
        ['number', '“At letter 5”', 'the **position**, counted from 0'],
        ['question', '“It isn’t there”', { any: '`-1`', c: '`NULL`', cpp: '`std::string::npos`', rust: '`None`' }],
      ],
    },
    { t: 'viz', algo: 'pl-str-story-finger', caption: 'Then look for “dog”. When does the finger give up?' },
    {
      t: 'reason',
      steps: [
        ['Where could the word begin?', 'At any letter. So I try them all, from the left.'],
        ['What do I ask at each letter?', 'Does the whole word stand here? One letter that fits isn’t enough.'],
        ['When may I stop early?', 'At the first place where it fits. I asked for the first one, and nothing before it did.'],
        ['When must I give up?', 'When fewer letters are left than the word has. It can’t begin there any more.'],
        ['What do I say if I found nothing?', 'Not 0: that would mean “at the very beginning”. It must be an answer that no place can have.'],
        ['Do I have to write all that?', { any: 'No. Every language has it ready, under a name like **find** or **index of**. I only have to understand its answer.', c: 'No. C has it ready as **`strstr`**. I only have to understand its answer.' }],
      ],
    },
    { t: 'viz', algo: 'pl-str-find', caption: 'Then look for something that isn’t there.' },
    { t: 'syntax', id: 'search', title: 'Asking where, asking whether' },
    {
      t: 'recipe',
      title: 'How to look for a word, and why like this',
      steps: [
        ['Decide what you need: whether it is there, or where.', 'For a yes or no, there is a shorter way, and no position to go wrong.'],
        ['Need the place? Ask for it, and keep the answer in a variable.', 'You use it twice: in the test, and afterwards.'],
        ['Test for “not there” first.', 'That answer isn’t a place. Reading there gives rubbish or an error.'],
        ['Want the next one too? Search again, beginning one letter further on.', 'From the same place, you would find the same one for ever.'],
      ],
    },
    {
      t: 'worked',
      title: 'Almost, and then really',
      goal: 'Look for “at” in “a cat sat”. The first letter fits, but is that enough?',
      algo: 'pl-str-find',
      input: { text: 'a cat sat', pat: 'at' },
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
      t: 'tries',
      items: [
        {
          title: 'Everything after the colon',
          ask: 'A line says `Name: Asha`. At which place is the colon, and where does the name begin?',
          work: ['N, a, m, e have the numbers 0 to 3. The colon is at 4.', 'After it comes a space, at 5.', 'The name begins at 6.'],
          answer: 'The colon is at 4, the name begins two further: at 6.',
        },
        {
          title: 'The second one',
          ask: 'Where is the **second** “an” in “banana”?',
          work: ['The first one is at 1.', 'Search again, but only from 2 on.', '“na” at 2 doesn’t fit. “an” at 3 does.'],
          answer: 'At 3. Searching again from 1 would find the first one once more.',
        },
        {
          title: 'It isn’t there',
          ask: 'You look for “dog” in “cat”. What comes back?',
          algo: 'pl-str-find',
          input: { text: 'cat', pat: 'dog' },
          answer: { any: '−1, the answer that can’t be a place.', c: '`NULL`: no place at all.', cpp: '`npos`, the answer that can’t be a place.', rust: '`None`: no place at all.' },
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Searching through files', 'The program `grep` prints every line in which your word stands.'],
        ['An address with an @', 'Find the @, and you know where the name ends and where the rest begins.'],
      ],
      avoid: ['You look for a shape, not a word: “four digits, then a dash”. That is a job for a regular expression.', 'You want whole words only. “at” is also inside “cat”: split the text into words first.'],
    },
    { t: 'breakit', id: 'at-zero', title: 'Is “the” in there?', say: 'The text is “the cat sat”. It should say that “the” is found.' },
    {
      t: 'recap',
      mistakes: [
        [
          'Cutting the text at the position without asking whether there was one.',
          {
            any: 'With −1, the program stops with an error.',
            python: 'With −1, `s[:i]` quietly drops the last letter.',
            js: 'With −1, `s.slice(0, i)` quietly drops the last letter.',
            c: 'You work with `NULL`, and the program can crash.',
            cpp: '`s.substr(0, i)` quietly gives you the whole text.',
            rust: 'An `unwrap` on `None` stops the program.',
          },
          'First the test, then the cut.',
        ],
        ['Looking for “the” in “The cat”.', 'It isn’t found: T and t are different characters.', 'Turn both texts into small letters first.'],
      ],
      points: [
        'A search gives the **first** place, counted from 0.',
        'Position 0 is a find: the text begins with the word.',
        { any: '“Not there” is −1. Test for it.', c: '“Not there” is `NULL`. Test for it.', cpp: '“Not there” is `npos`. Test for it.', rust: '“Not there” is `None`. The compiler makes you think of it.' },
        'Only whether? Ask for a yes or no.',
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
      title: 'Cutting out just the part you need',
      scene: 'A form says 2026-12-11. The printer needs only the month: the 12 in the middle.',
      before: 'Letter by letter, you copy position 5 and then position 6 into a new text.',
      trouble: 'That is one line for each letter. For a longer piece it is a loop, with a start and an end to get right.',
      idea: { any: 'Say **where to begin** and **where to stop**. You get the piece in between, and the text stays as it was.', c: 'Say **where to begin** and **how many** letters you want. Copy them, and close the copy with `\\0`.', cpp: 'Say **where to begin** and **how many** letters you want. You get the piece, and the text stays as it was.' },
      like: [
        ['ruler', 'Letters 0 to 9 of the date', 'the **positions**'],
        ['scissors', 'The first cut, before letter 5', 'the **start**: 5'],
        ['scissors', { any: 'The second cut, before letter 7', c: 'Two letters wide', cpp: 'Two letters wide' }, { any: 'the **end**: 7', c: 'the **length**: 2', cpp: 'the **length**: 2' }],
      ],
      but: 'Scissors destroy the sheet. Here the whole date is still there afterwards.',
      terms: [['Slice', 'A piece of a text or a list, from one position to another.']],
    },
    { t: 'viz', algo: 'pl-str-story-date', caption: 'Then cut out the year, and then the day.' },
    {
      t: 'reason',
      steps: [
        ['What do I know about this text?', 'Its shape. Four digits, a dash, two digits, a dash, two digits. The month is always at the same place.'],
        ['How do I describe a piece in the middle?', 'By its two edges. Everything between them is mine.'],
        ['Where exactly is an edge?', 'Between two letters, not on one. So I name the letter that comes right after the cut.'],
        ['Then what is the second number?', 'The first letter I **don’t** want: the dash at 7. That feels odd at first.'],
        ['Is there something good about it?', 'Yes: 7 − 5 is the length. And the next piece can begin exactly where this one ended.'],
        ['What is such a piece called?', { any: 'From a start up to an end, which is left out: a **slice**.', c: 'From a start up to an end, which is left out: a **slice**. In C, you copy it: from a start, so many letters.', cpp: 'From a start up to an end, which is left out: a **slice**. C++ asks for the start and the length: `substr`.' }],
      ],
    },
    { t: 'viz', algo: 'pl-str-slice', caption: 'Try 0 and 6. Then put the start after the end.' },
    { t: 'syntax', id: 'slice', title: 'From here to there' },
    {
      t: 'recipe',
      title: 'How to cut, and why the end is one further',
      steps: [
        ['Number the letters from 0 and mark your piece.', 'In 2026-12-11, the month is at 5 and 6.'],
        ['Take the position of the first letter as the start.', 'The cut is made just before it.'],
        [
          { any: 'As the end, take the position **after** the last letter.', c: 'As the length, take the end minus the start.', cpp: 'As the length, take the end minus the start.' },
          { any: 'Then end minus start is the length: 7 − 5 is 2.', c: 'The end is the place after the piece: 7 − 5 is 2.', cpp: 'The end is the place after the piece: 7 − 5 is 2.' },
        ],
        [{ any: 'Keep the piece in a new variable.', c: 'Copy the piece into an array of its own, with one place extra.' }, { any: 'Cutting doesn’t change the old text.', c: 'The extra place holds the `\\0` that ends a text.' }],
      ],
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
      t: 'worked',
      title: 'Year, month and day out of one text',
      goal: 'Cut 2026-12-11 into its three parts.',
      lab: 'date',
      rows: [
        { do: 'Ten characters, at positions 0 to 9. The dashes are at 4 and 7.', now: { date: '2026-12-11' } },
        { do: 'The year is the first four: from 0, stop before 4.', out: 'year 2026' },
        { do: 'Skip the dash at 4. The month is from 5, stop before 7.', out: 'month 12' },
        { do: 'Skip the dash at 7. The day is from 8 to the very end.', out: 'day 11' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A car’s number plate',
          ask: 'In `TS09AB1234`, the first two letters are the state. Where do you cut for the state, and where for the last four digits?',
          work: ['Ten characters, at 0 to 9.', 'The state: from 0, stop before 2.', 'The last four: 10 − 4 = 6, so from 6 to the end.'],
          answer: '0 to 2 gives TS, and 6 to 10 gives 1234.',
        },
        {
          title: 'Hiding a card number',
          ask: 'Only the last four digits of `5500123498765432` may be shown. How do you build `****5432`?',
          work: ['16 digits, so the last four begin at 16 − 4 = 12.', 'Cut from 12 to the end: 5432.', 'Put four stars in front.'],
          answer: '`****` and the piece from 12 on.',
        },
        {
          title: 'Two cuts at the same place',
          ask: 'Start is 3 and end is 3. What do you get?',
          algo: 'pl-str-slice',
          input: { a: '3', b: '3' },
          answer: 'An empty text: 3 − 3 is 0 letters. That isn’t an error.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Dates and codes', 'In 2026-12-11, the month is always at the same place.'],
        ['File endings', 'What comes after the last dot of `photo.jpg` says what kind of file it is.'],
        ['Previews', 'The first few words of a message, followed by three dots.'],
      ],
      avoid: ['The places move: in “7 May” and “17 May” the month begins somewhere else. Split at the space instead.', 'You need one single letter. Read `s[i]`, or what your language has for it.'],
    },
    { t: 'breakit', id: 'month', title: 'The month', say: 'The date is 2026-12-11. It should print 12.' },
    {
      t: 'recap',
      mistakes: [
        ['Counting the letters from 1.', 'Your piece begins one letter too late.', 'The first letter is number 0.'],
        ['Cutting, and expecting the old text to be shorter now.', 'It is unchanged.', { any: 'Store the piece: `t = …`, and go on with `t`.', c: 'Go on with your copy.' }],
      ],
      points: [
        { any: 'The start is in the piece. The end is not.', c: 'You need the start, and the length of the piece.', cpp: 'You give the start, and the length of the piece.' },
        'End minus start is the length.',
        'The old text stays whole.',
        'Fixed places: slice. Places that move: search or split first.',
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
      title: 'One line, many values',
      scene: 'A list of members has the line `ravi,19,,Pune`: name, age, phone and town. Ravi gave no phone number.',
      before: 'You find the first comma and cut. Then you find the next one, and cut again.',
      trouble: 'Every line has its commas elsewhere. And the last field has no comma after it, so it needs a special case.',
      idea: 'Cut at **every separator** in one go. Out comes a list of fields. **Join** is the way back.',
      like: [
        ['scissors', 'Cut at every comma', { any: '**split**', c: 'the loop with `strchr`', cpp: 'the loop with `std::getline`' }],
        ['card', 'The pieces, in their order', 'the **fields**'],
        ['link', 'Put them together again', { any: '**join**', c: 'print them with commas between', cpp: 'add them up with commas between' }],
      ],
      terms: [
        ['Separator', 'The character between two values: a comma, a space or a colon.'],
        ['Field', 'One value of a line. It can be empty.'],
      ],
    },
    { t: 'viz', algo: 'pl-str-story-form', caption: 'Then leave the empty place out. What does the form say now?' },
    {
      t: 'reason',
      steps: [
        ['How do I know where one value ends?', 'At the comma. That is its only job: it is not part of any value.'],
        ['Can I use fixed places, as for a date?', 'No. Names are short or long, so the commas stand somewhere else in every line.'],
        ['So what do I do at a comma?', 'I put away what I have collected, and begin a new piece.'],
        ['And at the end of the line?', 'There is no comma, but a piece is waiting. It must be put away too. That is easy to forget.'],
        ['What if two commas stand side by side?', 'Then the piece between them is empty. It still counts, because its place says what is missing.'],
        ['What is all of this called?', { any: 'Cutting a text at every separator: **splitting**. The way back is **joining**.', c: 'Cutting a text at every separator: **splitting**. The way back is **joining**. In C, you write both as loops.' }],
      ],
    },
    { t: 'viz', algo: 'pl-str-split', caption: 'Two commas side by side: is there anything between them?' },
    { t: 'syntax', id: 'split', title: 'Apart and together' },
    {
      t: 'recipe',
      title: 'How to take a line apart, and why',
      steps: [
        ['Find out what separates the values.', 'It must be a character that is never inside a value.'],
        ['Cut at every one of them.', 'The separators are gone. Three commas leave four fields.'],
        ['Keep the empty fields.', 'Drop the empty phone number, and Pune is suddenly the phone number.'],
        ['Turn a field into a number before you calculate with it.', 'After cutting, each field is still a text, also the 19.'],
      ],
    },
    {
      t: 'worked',
      title: 'Commas at both ends',
      goal: 'Only one letter, and a comma on each side: `,x,`. How many fields is that?',
      algo: 'pl-str-split',
      input: { s: ',x,' },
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
      t: 'tries',
      items: [
        {
          title: 'What time is it?',
          ask: 'A clock says `14:05:30`. How many seconds after midnight is that?',
          work: ['Split at the colons: 14, 05 and 30. They are still texts.', 'Turn each one into a number: 14, 5, 30.', '14 × 3600 + 5 × 60 + 30.'],
          answer: '50,730 seconds.',
        },
        {
          title: 'Where is that file?',
          ask: 'A path is `home/asha/photos/cat.jpg`. What is the name of the file, and in which folder is it?',
          work: ['Split at each `/`: home, asha, photos, cat.jpg.', 'The last piece is the file.', 'The one before it is the folder.'],
          answer: 'cat.jpg, in photos.',
        },
        {
          title: 'No separator at all',
          ask: 'You split “Goa” at the commas. How many fields?',
          algo: 'pl-str-split',
          input: { s: 'Goa' },
          answer: 'One: the whole text. No comma means nothing to cut.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['The users of a Linux computer', 'The file `/etc/passwd` has one line for each user: seven fields with colons between, and some may be empty.'],
        ['Numbers typed on one line', '`4 7 1` becomes three texts, and then three numbers.'],
        ['Words of a sentence', 'Split at the spaces, and count the pieces.'],
      ],
      avoid: ['A value may hold the separator itself, as in `"Rao, Asha",19`. Use a ready CSV reader, which knows the quotes.', 'Every field has a fixed place. A slice is simpler.'],
    },
    { t: 'breakit', id: 'two-spaces', title: 'How many words?', say: '“red  blue” is two words, with two spaces between them. It should print 2.' },
    {
      t: 'recap',
      mistakes: [
        ['Joining by putting a comma after every piece.', 'One comma too many stands at the end.', { any: 'Use join, which puts it only between.', c: 'Put the comma before every piece except the first.', cpp: 'Put the comma before every piece except the first.' }],
        [
          { any: 'Expecting no fields from an empty text.', cpp: 'Expecting one empty field from an empty text.' },
          { any: 'You get one field, and it is empty.', cpp: 'The loop with `std::getline` gives none at all.' },
          'Check for an empty line before you split.',
        ],
      ],
      points: [
        { any: 'n separators make n + 1 fields.', cpp: 'n separators make n + 1 fields. The loop with `std::getline` leaves out an empty last one.' },
        'Two separators side by side have an empty field between them.',
        'The order of the fields says what each one means.',
        'Every field is a text, even if it looks like a number.',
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
      t: 'only',
      langs: ['cpp', 'java', 'python', 'js', 'go', 'rust'],
      blocks: [{
        t: 'start',
        title: 'Why a long text should not start over',
        scene: 'You write a letter, but for every new word you take a fresh sheet and copy everything you have so far.',
        before: { any: 'A program does just that with `s = s + "x"`: a new text each time, with all the old letters in it.', rust: 'A program does just that with `s = format!("{s}x")`: a new text each time, with all the old letters in it.' },
        trouble: 'For 1000 letters, that is almost 500,000 letters copied. Twice as long costs four times as much.',
        idea: {
          any: 'Keep **one place that has room to grow**, and add each piece at its end.',
          python: 'Collect the pieces **in a list**. Join them once, at the very end.',
          js: 'Collect the pieces **in an array**. Join them once, at the very end.',
        },
        like: [
          ['copy', 'Copy it all onto a fresh sheet', { any: '`s = s + piece`', rust: '`s = format!("{s}{piece}")`' }],
          ['pencil', 'Write on, on the same sheet', { python: '`parts.append(piece)`', js: '`parts.push(piece)`', java: '`sb.append(piece)`', go: '`b.WriteString(piece)`', cpp: '`s += piece`', rust: '`s.push_str(piece)`' }],
          ['mail', 'The finished letter', { python: '`"".join(parts)`', js: '`parts.join("")`', java: '`sb.toString()`', go: '`b.String()`', cpp: '`s` itself', rust: '`s` itself' }],
        ],
      }],
    },
    {
      t: 'only',
      langs: ['c'],
      blocks: [{
        t: 'start',
        title: 'Why you should remember where the end is',
        scene: 'A man paints the line on a road, but his paint can stays at the start. For every stroke he walks all the way back to it.',
        before: 'A program does just that with `strcat`: it looks for the end of the text from the first letter, each time.',
        trouble: 'For 1000 letters, that is almost 500,000 letters walked past. Twice as long costs four times as much.',
        idea: '**Remember where the end is**, and write the next piece right there.',
        like: [
          ['route', 'Walk back to the can each time', '`strcat(s, piece)`'],
          ['pin', 'Carry the can along', 'the length `len`'],
          ['pencil', 'Paint the next stroke', '`s[len++] = c`'],
        ],
      }],
    },
    { t: 'only', langs: ['cpp', 'java', 'python', 'js', 'go', 'rust'], blocks: [{ t: 'viz', algo: 'pl-str-story-letter', caption: 'Look at “again”. How fast does it grow?' }] },
    { t: 'only', langs: ['c'], blocks: [{ t: 'viz', algo: 'pl-str-story-road', caption: 'Look at “again”. How fast does it grow?' }] },
    {
      t: 'reason',
      steps: [
        ['What do I want?', 'One long text, out of many small pieces that come one after the other.'],
        [{ any: 'What happens to the old text when I add a piece?', c: 'How does `strcat` know where to add?' }, { any: 'It can’t grow, because its place is full. So a new one is made, and everything old is copied into it.', c: 'It doesn’t. A text in C has no length written down, so it walks from the first letter to the `\\0`.' }],
        ['Is that bad?', 'Once, no. But it happens for every piece, and the text gets longer each time: 1, 2, 3, 4 letters, and so on.'],
        ['How much is that all together?', 'For 1000 letters, 0 + 1 + 2 + … + 999. That is almost half a million, for a text of 1000.'],
        ['Which part of the work is useless?', { any: 'Copying what was right already. If there were room behind it, the new piece could simply go there.', c: 'Looking for the end. I was there a moment ago.' }],
        ['So what do I use?', { any: 'Something with room to grow, just like a list: a **builder**.', python: 'Something with room to grow: a **list of pieces**. At the end, one `join` copies each letter once.', js: 'Something with room to grow: an **array of pieces**. At the end, one `join` copies each letter once.', cpp: 'Something with room to grow. In C++, `std::string` is that already, as long as I **add in place** with `+=`.', rust: 'Something with room to grow. In Rust, `String` is that already, as long as I **add in place** with `push_str`.', c: 'One variable that remembers the place: the **length so far**. Each piece is written there.' }],
      ],
    },
    { t: 'viz', algo: 'pl-str-build', caption: 'Look at the triangle. Those are the letters handled again.' },
    { t: 'syntax', id: 'build', title: 'Room to grow' },
    {
      t: 'recipe',
      title: 'How to build a text, and why this way',
      steps: [
        [
          { python: 'Before the loop, make an empty list.', js: 'Before the loop, make an empty array.', java: 'Before the loop, make one `StringBuilder`.', go: 'Before the loop, make one `strings.Builder`.', cpp: 'Before the loop, make one empty `std::string`.', rust: 'Before the loop, make one `String` with `mut`.', c: 'Before the loop, make a large enough array and `len = 0`.' },
          { any: 'It has to stay there through all the passes.', c: 'Nobody makes the array larger for you later on.' },
        ],
        [{ any: 'In the loop, add each piece at the end.', c: 'In the loop, write at `len`, and move `len` along.' }, { any: 'The old letters stay where they are.', c: 'You never have to look for the end.' }],
        [
          { any: 'After the loop, take the finished text once.', c: 'After the loop, write `\\0` at `len`.', cpp: 'After the loop, use `s`: it is finished.', rust: 'After the loop, use `s`: it is finished.' },
          { any: 'Inside the loop, you would copy it all again each time.', c: 'It tells everyone where the text ends.', cpp: 'It was a real text all the time.', rust: 'It was a real text all the time.' },
        ],
      ],
    },
    {
      t: 'worked',
      title: 'Three letters, and the work behind them',
      goal: 'Build “cat” letter by letter. How often is the c handled?',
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
      t: 'tries',
      items: [
        {
          title: 'A line of stars',
          ask: 'A program draws a bar for 6 votes: `******`. What does it do in each pass?',
          work: ['Before the loop: something empty that can grow.', 'Six passes, and each adds one star at the end.', 'After the loop, print the text once.'],
          answer: 'One star is added. No old star is touched again.',
        },
        {
          title: 'Leaving letters out',
          ask: 'Take the vowels out of “banana”. What do you build, step by step?',
          work: ['Texts are not cut in place. Build a new one beside it.', 'b: keep it. a: leave it out. n: keep it.', 'a: out. n: keep it. a: out.'],
          answer: '“bnn”. Three pieces were added, six letters were looked at.',
        },
        {
          title: 'A very short word',
          ask: 'Build “hi” both ways. How much is saved?',
          algo: 'pl-str-build',
          input: { word: 'hi' },
          answer: 'One letter. For short texts it doesn’t matter: write what is easiest to read.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['A page or a report', 'It is put together from hundreds of small pieces, one after the other.'],
        ['Changing letters', 'Go through a text and add each letter to a new one, as it is or changed.'],
        [{ any: 'Java’s own advice', c: 'A well-known story' }, { any: 'For joining very many texts, Oracle’s Java tutorial recommends a `StringBuilder`.', c: 'The painter on the road comes from Joel Spolsky, who wrote in 2001 about programs that use `strcat` like this.' }],
      ],
      avoid: [{ any: 'Two or three pieces: `first + " " + last` is clear, and fast enough.', c: 'Two or three short pieces: one `snprintf` is clear, and fast enough.', rust: 'Two or three pieces: `format!("{first} {last}")` is clear, and fast enough.' }],
    },
    { t: 'breakit', id: 'capital', title: 'A capital J', say: 'The name is jo. It should print Jo.' },
    {
      t: 'recap',
      mistakes: [
        [
          { python: 'Joining inside the loop.', js: 'Joining inside the loop.', java: 'Calling `sb.toString()` in every pass.', go: 'Writing `s += piece` in a long loop.', cpp: 'Writing `s = s + piece` in a long loop.', rust: 'Writing `s = format!("{s}{piece}")` in a long loop.', c: 'Forgetting the `\\0` at the end.' },
          { any: 'The text is right, but all of it is copied in every pass.', c: 'Printing runs on into whatever comes after your text.' },
          { python: 'Join once, after the loop.', js: 'Join once, after the loop.', java: 'Call it once, after the loop.', go: 'Take a `strings.Builder`.', cpp: 'Write `s += piece`.', rust: 'Write `s.push_str(piece)`.', c: 'Write it after the loop, and leave one place for it.' },
        ],
        ['Adding each letter at the front.', 'The text comes out backwards, and every letter has to move each time.', 'Add at the end. Turn it round afterwards if you must.'],
      ],
      points: [
        { any: 'A new text for every piece copies all the old letters again.', c: 'Looking for the end walks past all the old letters again.' },
        { any: 'Use one thing that grows, and add at its end.', c: 'Remember the end, and write there.' },
        'For a few pieces, it makes no difference.',
        'Double the length costs double the work now, not four times as much.',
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
      title: 'What you type is always text',
      scene: 'A friend reads a price to you, digit by digit: 4, then 0, then 7. In your head it is 4, then 40, then 407.',
      before: 'Your program only got the characters “4”, “0” and “7”, side by side.',
      trouble: 'Characters are not an amount. You can’t add tax to them. And someone may have typed “12x”.',
      idea: '**Clean** the text first. Then let the language **read it as a number**, and be ready for a “that is no number”.',
      like: [
        ['recycle', 'Wipe the dirt off the price tag', '**trim** the spaces'],
        ['calculator', 'Times ten, plus the next digit', '**parse**: text into number'],
        ['cone', '“12x” is no price', { python: 'a **ValueError**', java: 'a **NumberFormatException**', js: '**NaN**', go: 'an `err` that isn’t nil', rust: 'an **Err**', c: '`strtol` stops at the x', cpp: '`std::stoi` stops at the x' }],
      ],
      terms: [
        ['Trim', 'Take the spaces off both ends.'],
        ['Parse', 'Read a text and make a value out of it, such as a number.'],
      ],
    },
    { t: 'viz', algo: 'pl-str-story-price', caption: 'At every step, is the number right so far? Then try 1300.' },
    {
      t: 'reason',
      steps: [
        ['What did the program really get?', 'Characters. The sign “7” is a drawing of a digit, not an amount.'],
        ['What is the 4 in 407 worth?', 'Four hundred. But when I hear “four”, I can’t know that yet.'],
        ['So how can I begin?', 'I take it as 4. If another digit comes, the 4 was worth ten times as much, so I multiply.'],
        ['What is the step, then?', 'What I have, times ten, plus the new digit. The same for every digit, so it fits into a loop.'],
        ['And if an x comes?', 'Then no amount is meant. Stop and say so. Making up a number would be worse than none.'],
        ['Does this have a name?', { any: 'Reading a text and making a value out of it is called **parsing**. Your language has it ready, with a clear answer for “12x”.', c: 'Reading a text and making a value out of it is called **parsing**. `strtol` has it ready, and shows you where it stopped.', cpp: 'Reading a text and making a value out of it is called **parsing**. `std::stoi` has it ready, and can tell how much it used.' }],
      ],
    },
    { t: 'viz', algo: 'pl-str-parse', caption: 'Then type 12x.' },
    { t: 'syntax', id: 'parse', title: 'Clean, then turn into a number' },
    {
      t: 'recipe',
      title: 'From a typed text to a safe number',
      steps: [
        ['Trim the spaces off both ends.', 'People type them without noticing, and files are full of them.'],
        [
          { python: 'Read it with `int(s)`.', js: 'Read it with `Number(s)`.', java: 'Read it with `Integer.parseInt(s)`.', go: 'Read it with `strconv.Atoi(s)`.', rust: 'Read it with `s.parse::<i32>()`.', c: 'Read it with `strtol`, which also says where it stopped.', cpp: 'Read it with `std::stoi`, and let it say how much it used.' },
          'It does the times ten for you, and the minus sign too.',
        ],
        [
          { python: 'Put it in a `try`, and say in `except` what happens.', js: 'Test for `NaN`, and for an empty text.', java: 'Put it in a `try`, and say in `catch` what happens.', go: 'Look at `err` before you use the number.', rust: 'Say in a `match` what happens for `Ok` and for `Err`.', c: 'Check that it read something, and that nothing is left over.', cpp: 'Check that nothing is left over, and catch the exception.' },
          { any: 'A wrong entry is normal. It should not end your program.', js: 'An empty text gives 0, and 0 looks like a real answer.', c: 'For “12x”, it gives you 12 and stops at the x.', cpp: 'For “12x”, it gives you 12 and stops at the x.' },
        ],
        ['Only now calculate.', 'From here on, you have a real number.'],
      ],
    },
    {
      t: 'worked',
      title: 'Where 12x goes wrong',
      goal: 'Read “12x” digit by digit, until something isn’t a digit.',
      algo: 'pl-str-parse',
      input: { s: '12x' },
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
      t: 'tries',
      items: [
        {
          title: 'How old in five years?',
          ask: 'Someone types 19. The program should print 24, but it prints 195. What happened?',
          work: ['What was typed is a text: “19”.', 'Text plus text puts them side by side: “19” and “5” make “195”.', 'Parse first: 19 as a number. Then 19 + 5.'],
          answer: 'It joined two texts. As numbers, it is 24.',
        },
        {
          title: 'A minus sign',
          ask: 'How would you read “-42”, digit by digit?',
          work: ['The first character is no digit. Remember “minus”, and go on.', '4, then 4 × 10 + 2 = 42.', 'At the end, turn it round: −42.'],
          answer: '−42. The sign is allowed only at the front.',
        },
        {
          title: 'Zeros in front',
          ask: 'What number comes out of “007”?',
          algo: 'pl-str-parse',
          input: { s: '007' },
          answer: '7. The zeros are lost, so never do this with a phone number.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Words after a command', 'In `ping -c 5`, the 5 reaches the program as a text. It has to make a number out of it.'],
        ['Forms and files', 'An age, a price, a mark: all of them arrive as characters.'],
      ],
      avoid: [
        'Phone numbers and postcodes. You never calculate with them, and a number loses the zero in front.',
        'Guessing. Spreadsheets turned the gene name SEPT2 into a date so often that scientists gave some genes new names.',
      ],
    },
    { t: 'breakit', id: 'text-sum', title: '5 and 3', say: 'It reads two numbers, 5 and 3, and should print their sum: 8.' },
    {
      t: 'recap',
      mistakes: [
        [
          { any: 'Trusting that every line is a number.', js: 'Taking `parseInt("12x")` for a check.', c: 'Using `atoi`, because it is shorter.', cpp: 'Using `std::stoi("12x")` without asking how much it used.', go: 'Leaving out the error: `n, _ := strconv.Atoi("12x")`.' },
          { any: 'One bad line stops the whole program.', js: 'It says 12, as if nothing were wrong.', c: '“12x” gives 12, and “abc” gives 0. You can’t tell.', cpp: 'It says 12, as if nothing were wrong.', go: 'n is 0, as if someone had typed a 0.' },
          { any: 'Say what should happen with a bad line.', js: 'Use `Number`, and test for `NaN`.', c: 'Use `strtol`, and look at where it stopped.', cpp: 'Compare the used length with `s.size()`.', go: 'Look at `err` first.' },
        ],
        ['Turning spaces into dashes before trimming.', '“  Asha Rao ” becomes `--asha-rao-`.', 'Trim first. The order of the steps matters.'],
      ],
      points: [
        'Whatever comes from outside is a text.',
        'Trim first, then parse, then calculate.',
        'Each digit means: times ten, plus this digit.',
        'Decide what happens when it isn’t a number.',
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
