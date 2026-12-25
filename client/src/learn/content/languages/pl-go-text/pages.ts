import type { Page } from '@/learn/types'

/* strings, strconv and fmt: the shared words. The Go is in in/go.ts. */

const runesPage: Page = {
  id: 'runes',
  title: 'Bytes and runes',
  summary: 'len counts bytes. range gives letters.',
  blocks: [
    {
      t: 'start',
      title: 'Why a letter is not a byte',
      scene: 'A printer hides a name on a parcel and shows only the last two letters. With José, it cuts the last letter in half.',
      before: 'Without this idea, you count the bytes of a text and take them for letters.',
      trouble: 'That works for tea and fails for é, अ or an emoji. Half a letter comes out as �.',
      idea: 'A text is stored as **bytes**. To work with letters, let Go put the bytes together into **runes** first.',
      like: [
        ['letters', 'A letter on paper', 'a **rune**'],
        ['boxes', 'The boxes it needs in memory', 'one to four **bytes**'],
        ['scissors', 'Cutting between letters', 'cutting a `[]rune`'],
      ],
      terms: [
        ['Byte', 'A number from 0 to 255, the smallest piece of memory.'],
        ['Rune', 'The number of one character, such as 233 for é.'],
        ['UTF-8', 'The rule that says how a character becomes one to four bytes.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-tx-story-printer', caption: 'Then try Asha: with plain letters, both ways agree.' },
    {
      t: 'reason',
      steps: [
        ['What do I want to show?', 'The last two letters, as a person counts them.'],
        ['What does the memory hold?', 'Not letters. It holds small numbers from 0 to 255, one behind the other.'],
        ['Is one letter one such number?', 'For a to z, yes. But é needs two, न needs three and an emoji four. So a cut can go through the middle of a letter.'],
        ['Can anyone see where a letter begins?', 'Yes. The first number of each letter says how many belong together.'],
        ['Who puts them together for me?', '`range` does. It hands me one whole letter at a time, and the place where it begins.'],
        ['And if I want the last two?', 'Then I make a row of whole letters first, the **runes** of the text, and cut there: `[]rune(s)`.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-tx-runes', caption: 'Try tea, then नम. How far apart are the places?' },
    { t: 'syntax', id: 'runes', title: 'By byte, or by letter' },
    {
      t: 'recipe',
      title: 'How to work with letters',
      steps: [
        ['Ask what you need: bytes or letters.', 'For a file size it is bytes, for a name it is letters.'],
        ['Walk with `for i, c := range s`.', 'range reads whole letters, and i is the byte where each begins.'],
        ['For places, make `r := []rune(s)`.', 'Now r[0] is the first letter and len(r) counts letters.'],
        ['Turn it back with `string(r)`.', 'The rest of the program works with texts.'],
      ],
    },
    {
      t: 'lab',
      id: 'one-byte',
      title: 'What is s[0]?',
      ask: {
        q: 's is "Go". What does fmt.Println(s[0]) print?',
        options: ['G', '"G"', '71'],
        miss: ['s[0] is a byte, and a byte is a number.', 'Println never adds quotes, and s[0] is no text at all.', ''],
        answer: 2,
        why: 'A byte prints as a number. string(s[0]) or %c makes the letter.',
      },
    },
    {
      t: 'worked',
      title: 'One byte, two looks, step by step',
      goal: 'See why s[0] prints a number.',
      lab: 'one-byte',
      rows: [
        { do: 's is the text Go: two bytes.', now: { s: 'Go' } },
        { do: 's[0] is the first byte. Println shows a byte as a number.', now: { s: 'Go' }, out: '71' },
        { do: 'string(…) asks for the character with this number.', now: { s: 'Go' }, out: 'G' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Five bytes left',
          ask: 'A message has room for 5 more bytes. Does नम fit?',
          work: ['न takes three bytes, and म takes three.', 'Together that is 6 bytes, though they are only 2 letters.', '`len("नम")` says 6.'],
          answer: 'No, it is one byte too long.',
        },
        {
          title: 'The first letter',
          ask: 'You want the first letter of Élan. Is `s[0]` right?',
          work: ['É takes two bytes.', '`s[0]` is only the first of them, the number 195.', '`[]rune(s)[0]` is the whole É.'],
          answer: 'No. It works for Asha, and breaks a name like this one.',
        },
        {
          title: 'A shorter word',
          ask: 'The animation gets né. How many rounds does range make, and what is len?',
          algo: 'pl-go-tx-runes',
          input: { s: 'né' },
          answer: 'Two rounds, one for each letter. But len is 3.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Names in every script', 'Limits, stars and first letters are counted in runes.'],
        ['Files and networks', 'There the bytes count: `len(s)` is what is stored or sent.'],
      ],
      avoid: ['Searching for a word or a comma. `strings` does that on the text itself, and safely.'],
    },
    { t: 'breakit', id: 'first-letter', title: 'The first letter', say: 'The word is élan. It should print "é".' },
    {
      t: 'recap',
      mistakes: [
        ['Using `len(s)` for the number of letters.', 'café has 5.', '`utf8.RuneCountInString(s)`'],
        ['Taking the i of range for the number of the letter.', 'Numbers are left out after an é.', 'Count for yourself, or use a `[]rune`.'],
      ],
      points: [
        'len counts bytes.',
        'range gives whole letters.',
        '`[]rune(s)` lets you count and cut letters.',
        'Single quotes mean one rune, double quotes a text.',
      ],
    },
    {
      t: 'make',
      id: 'mask',
      title: 'Hide the name',
      task: 'Read a word with three letters or more. Print a `*` for each letter, but show the **last two**.',
      tests: [
        { input: 'cafe\n', output: '**fe\n' },
        { input: 'café\n', output: '**fé\n' },
        { input: 'été\n', output: '*té\n' },
      ],
      slips: [
        { id: 'bytes', out: ['**fe\n', '***é\n', '***é\n'], say: 'It works for cafe but not for café. An é is two bytes long. Count runes, not bytes.' },
        { id: 'first-two', out: ['ca**\n', 'ca**\n', 'ét*\n'], say: 'You show the beginning. The last two should stay, the rest is hidden.' },
      ],
      hints: ['`r := []rune(s)` has one item for each letter.', 'There are `len(r)-2` letters to hide.', '`strings.Repeat("*", len(r)-2) + string(r[len(r)-2:])`'],
    },
    { t: 'check', ids: ['tx-ru-count', 'tx-ru-index', 'tx-ru-change'] },
    {
      t: 'deeper',
      title: 'rune, byte and UTF-8',
      blocks: [
        {
          t: 'md',
          md: `\`byte\` is another name for uint8, \`rune\` another name for int32. A rune holds one code point of Unicode. Go source files are UTF-8, and so are the texts in them.

A letter on the screen can be more than one rune: é can also be written as e with a separate accent. For names in any script, use the package \`golang.org/x/text\`.

\`utf8.RuneCountInString(s)\` counts runes without building a slice.

Read more: Donovan and Kernighan, *The Go Programming Language*, 3.5. Bodner, *Learning Go*, chapter 3, “Strings and Runes and Bytes”. The Go blog, [Strings, bytes, runes and characters in Go](https://go.dev/blog/strings).`,
        },
      ],
    },
  ],
}

const cutPage: Page = {
  id: 'cut',
  title: 'Find it, cut it, trim it',
  summary: 'The strings package does the searching for you.',
  blocks: [
    {
      t: 'start',
      title: 'Why nobody searches by hand',
      scene: 'On a label stands “colour = red”. You want what is left and what is right of the sign, without the spaces.',
      before: 'Without the package, you walk letter by letter, note the place of the sign, and cut twice.',
      trouble: 'One place wrong, and a letter is missing. If there is no sign at all, the program stops.',
      idea: 'Say **what** you are looking for, and let the package find it. It also tells you if it was not there.',
      like: [
        ['search', 'Looking for the sign', 'the separator, `"="`'],
        ['scissors', 'One cut there', '`strings.Cut`'],
        ['bin', 'Brushing off the spaces', '`strings.TrimSpace`'],
      ],
      terms: [
        ['Separator', 'The piece of text between two parts, such as a comma.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-tx-story-train', caption: 'Then type 0: a train without a marker.' },
    {
      t: 'reason',
      steps: [
        ['What do I look for on the label?', 'Not a letter with a number. I look for one sign, the =.'],
        ['What does that sign tell me?', 'Where the name ends, and where the value begins.'],
        ['What if it comes twice, as in pin=2=0?', 'The first one separates. Any other belongs to the value.'],
        ['And if it is not there at all?', 'Then there is nothing to separate. I want to be told, and not get a wrong piece.'],
        ['So how many answers do I need?', 'Three: what stands before it, what stands after it, and whether it was there.'],
        ['Who gives me all three?', 'The function `strings.Cut`: `k, v, ok := strings.Cut(line, "=")`.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-tx-cut', caption: 'Try a text without =, and one that begins with it.' },
    { t: 'syntax', id: 'strings', title: 'Four you will use every day' },
    {
      t: 'recipe',
      title: 'How to take a line apart',
      steps: [
        ['Two parts? `k, v, ok := strings.Cut(line, "=")`.', 'It cuts at the first sign only, so a second one stays in v.'],
        ['Look at ok.', 'Without a sign, the whole line is in k, and that is not a setting.'],
        ['Many parts? `strings.Split`, or `Fields` for words.', 'Fields takes any number of spaces as one gap.'],
        ['Clean the ends with `strings.TrimSpace`.', 'People type spaces that nobody sees.'],
      ],
    },
    {
      t: 'lab',
      id: 'empty-split',
      title: 'Nothing, cut at commas',
      ask: {
        q: 'How many items does strings.Split("", ",") give? And strings.Fields("")?',
        options: ['0 and 0', '1 and 0', '1 and 1'],
        miss: ['Split always gives what stands before the first comma, even if that is empty.', '', 'Fields gives only words, and there is none.'],
        answer: 1,
        why: 'Split gives one empty text. Fields skips all spaces and gives nothing.',
      },
    },
    {
      t: 'worked',
      title: 'An empty text, step by step',
      goal: 'See why Split and Fields do not agree.',
      lab: 'empty-split',
      rows: [
        { do: 'Split cuts at every comma. There is none, so the whole text is one piece.', now: { 'len(a)': '1' } },
        { do: 'Fields collects words. There is none, so it has nothing.', now: { 'len(a)': '1', 'len(b)': '0' } },
        { do: 'Print both numbers.', now: { 'len(a)': '1', 'len(b)': '0' }, out: '1 0' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A mail address',
          ask: 'Take `asha@mail.in` apart: who, and where?',
          work: ['The sign is the @.', 'asha stands before it, mail.in after it.', 'The sign was there, so ok is true.'],
          answer: '`strings.Cut(s, "@")` gives asha, mail.in and true.',
        },
        {
          title: 'Too many spaces',
          ask: 'Between tea and milk stand three spaces. Do you take `strings.Split` or `strings.Fields`?',
          work: ['Split cuts at every single space. There are empty pieces between two spaces.', 'Fields takes a run of spaces as one gap.'],
          answer: '`strings.Fields(s)`. It gives just tea and milk.',
        },
        {
          title: 'No sign at all',
          ask: 'The text of the animation is now only pin. What are k, v and ok?',
          algo: 'pl-go-tx-cut',
          input: { s: 'pin' },
          answer: 'k is the whole text, v is empty, and ok is false. The program goes on.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Settings files', 'A name, a sign and a value on each line.'],
        ['Lines of a log', 'The first word is the date, the second the time.'],
      ],
      avoid: ['CSV with quotes, JSON or HTML. A comma may stand inside quotes there, so use a package that knows the rules.'],
    },
    { t: 'breakit', id: 'logo', title: 'Without the ending', say: 'The file is logo.go. It should print logo.' },
    {
      t: 'recap',
      mistakes: [
        ['Using `Split(s, " ")` for words.', 'Empty words, where two spaces stood.', '`strings.Fields(s)`'],
        ['Not looking at ok after Cut.', 'The whole line becomes a key.', '`if !ok { continue }`'],
      ],
      points: [
        'Cut: two parts, at the first separator.',
        'Split: all parts. Fields: words.',
        'TrimSpace for the ends, TrimSuffix for one ending.',
        'They return a new text. The old one never changes.',
      ],
    },
    { t: 'arrange', id: 'setting', title: 'One setting', goal: 'Take the line “ port = 80 ” apart. Print `"port" "80"`.' },
    {
      t: 'make',
      id: 'settings',
      title: 'Read the settings',
      task: 'Each line is `key = value`. Print `key:value`, **without the spaces** around them. Leave out lines that have no `=`.',
      tests: [
        { input: 'port = 80\nhello\nname=nexora\n', output: 'port:80\nname:nexora\n' },
        { input: 'sum = 1=1\n', output: 'sum:1=1\n' },
        { input: 'nothing\nx =\n', output: 'x:\n' },
      ],
      slips: [
        { id: 'spaces', out: ['port : 80\nname:nexora\n', 'sum : 1=1\n', 'x :\n'], say: 'There are spaces around the colon. Trim both parts with `strings.TrimSpace`.' },
        { id: 'every-line', out: ['port:80\nhello:\nname:nexora\n', 'sum:1=1\n', 'nothing:\nx:\n'], say: 'Lines without = are printed as well. The third result of Cut knows which ones they are.' },
      ],
      hints: ['`k, v, ok := strings.Cut(line, "=")` gives all you need.', 'If ok is false, go on with the next line: `continue`.', 'Print `strings.TrimSpace(k) + ":" + strings.TrimSpace(v)`.'],
    },
    { t: 'check', ids: ['tx-cu-fields', 'tx-cu-trim', 'tx-cu-same'] },
    {
      t: 'deeper',
      title: 'More from the package',
      blocks: [
        {
          t: 'md',
          md: `| You want | Call |
|---|---|
| is it in there? | \`strings.Contains(s, "x")\` |
| does it begin or end so? | \`strings.HasPrefix\`, \`strings.HasSuffix\` |
| every x becomes y | \`strings.ReplaceAll(s, "x", "y")\` |
| equal, whatever the case | \`strings.EqualFold(a, b)\` |
| build a long text | \`strings.Builder\` |

None of them changes s. A Go text never changes. Each call gives you a new one.

Read more: the package [strings](https://pkg.go.dev/strings). Donovan and Kernighan, 3.5.4. Bodner, *Learning Go*, chapter 3.`,
        },
      ],
    },
  ],
}

const convertPage: Page = {
  id: 'convert',
  title: 'Text and numbers',
  summary: 'strconv says when a text is no number.',
  blocks: [
    {
      t: 'start',
      title: 'Why a text is not a number',
      scene: 'A form has a box for your age. Someone writes 12, someone else twelve, and a third one leaves it empty.',
      before: 'Without a check, you take whatever stands there for a number and calculate with it.',
      trouble: 'The wrong ones become 0, and nobody notices. A child of 0 years gets a letter from the school.',
      idea: 'Turning a text into a number **can fail**. So it gives back two things: the number, and an error.',
      like: [
        ['keyboard', 'What was typed', 'a **string**'],
        ['calculator', 'What you can calculate with', 'an **int**'],
        ['cone', '“That is no number”', '**err**'],
      ],
      terms: [
        ['Base', 'How many digits a way of writing numbers has: 10 for us, 2 for binary, 16 for hexadecimal.'],
        ['Bit', 'One place in a binary number, 0 or 1.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-tx-story-forms', caption: 'A number, or a note. Never a guess.' },
    {
      t: 'reason',
      steps: [
        ['What did people write into the box?', 'Signs, not a number. 12 on paper is the sign 1 and the sign 2.'],
        ['How do signs become a number?', 'From left to right: ten times what I have, plus the new digit. First 1, then 12.'],
        ['What can go wrong on the way?', 'A sign that is no digit, or no sign at all. Or so many digits that the number does not fit.'],
        ['Which number do I give then?', 'None is honest. A 0 would look like a real answer.'],
        ['So what do I give back?', 'Two things: the number, and a note that says whether it worked.'],
        ['How does that look in Go?', '`n, err := strconv.Atoi(s)`. The note is err. I look at it first, and only then at n.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-tx-parse', caption: 'Then try 127, 128 and 1x.' },
    { t: 'syntax', id: 'strconv', title: 'There and back' },
    {
      t: 'recipe',
      title: 'How to read a number safely',
      steps: [
        ['Trim the text first.', 'A space at the end already makes it no number.'],
        ['Call `n, err := strconv.Atoi(s)`.', 'It tries, and says how it went.'],
        ['Ask `if err != nil` before you use n.', 'After an error, n is no answer.'],
        ['Need another base or size? `ParseInt(s, base, bits)`.', 'It also refuses numbers that are too large.'],
      ],
    },
    {
      t: 'lab',
      id: 'sixty-five',
      title: 'Two ways to make text of 65',
      ask: {
        q: 'It prints string(rune(65)), then strconv.Itoa(65). What comes out?',
        options: ['A 65', '65 65', 'A A'],
        miss: ['', '`string` does not write the number. It takes the letter with that number.', 'Itoa writes the digits of the number.'],
        answer: 0,
        why: 'Letter number 65 is A. Only Itoa writes a number as digits.',
      },
    },
    {
      t: 'worked',
      title: 'The number 65, step by step',
      goal: 'See two ways from 65 to a text.',
      lab: 'sixty-five',
      rows: [
        { do: 'rune(65) is the character with the number 65. As a text, that is A.', now: { a: 'A' } },
        { do: 'Itoa writes the number down with its digits.', now: { a: 'A', b: '65' } },
        { do: 'Print both.', now: { a: 'A', b: '65' }, out: 'A 65' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A space in front',
          ask: 'Someone types a space and then 42. What does Atoi say?',
          work: ['The first sign is a space, and that is no digit.', 'So err is set, and n is 0.', '`strings.TrimSpace` takes the space away first.'],
          answer: 'An error. Once it is trimmed, you get 42.',
        },
        {
          title: 'A shade of red',
          ask: 'In the colour `ff8000`, the red part is ff, in base 16. Which number is that?',
          work: ['In base 16, f stands for 15.', 'The first sign gives 15.', 'The second one: 16 times 15, plus 15.'],
          answer: '255. `strconv.ParseInt("ff", 16, 64)` does the same.',
        },
        {
          title: 'A letter in between',
          ask: 'The animation reads 1x. What are n and err?',
          algo: 'pl-go-tx-parse',
          input: { s: '1x' },
          answer: 'n is 0, though a 1 was read. err names the reason, so ask err.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Everything that people type', 'Ages, prices, amounts. Look at err each time.'],
        ['Colours and addresses in memory', 'They are written in base 16, as ff for 255.'],
      ],
      avoid: ['You only want to print a number. Println and Printf turn it into text themselves.'],
    },
    { t: 'breakit', id: 'space', title: 'One more than 12', say: 'It should print 13.' },
    {
      t: 'recap',
      mistakes: [
        ['Writing `string(65)` for "65".', 'You get the letter A.', '`strconv.Itoa(65)`'],
        ['Throwing err away with `_`.', 'A wrong text counts as 0.', 'Keep err and ask.'],
      ],
      points: [
        'Atoi: text to int. Itoa: int to text.',
        'Look at err before you use the number.',
        'ParseInt also takes the base and the size.',
        '`string(n)` gives a character, not digits.',
      ],
    },
    {
      t: 'make',
      id: 'bases',
      title: 'Ones and zeros',
      task: 'Read words. If a word is a **binary** number, print it as a decimal and as a hexadecimal number. If not, print `no`.',
      tests: [
        { input: '1010 2 11111111\n', output: '10 a\nno\n255 ff\n' },
        { input: '0 x1\n', output: '0 0\nno\n' },
        { input: '100000\n', output: '32 20\n' },
      ],
      slips: [
        { id: 'base-ten', out: ['1010 3f2\n2 2\n11111111 a98ac7\n', '0 0\nno\n', '100000 186a0\n'], say: '1010 was read as one thousand and ten. The second argument of ParseInt is the base.' },
        { id: 'eight-bits', out: ['10 a\nno\nno\n', '0 0\nno\n', '32 20\n'], say: '11111111 is called no number. In 8 bits the largest is 127. Give it more room.' },
      ],
      hints: ['`strconv.ParseInt(w, 2, 64)`: base 2, room of 64 bits.', 'If err is not nil, print `no`.', 'Back to text in base 16: `strconv.FormatInt(n, 16)`.'],
    },
    { t: 'check', ids: ['tx-co-err', 'tx-co-itoa', 'tx-co-bits'] },
    {
      t: 'deeper',
      title: 'Which error was it?',
      blocks: [
        {
          t: 'md',
          md: `The error of strconv keeps the text it was given and the reason: \`strconv.Atoi: parsing "1x": invalid syntax\`. To ask for the reason in code, use \`errors.Is(err, strconv.ErrSyntax)\` or \`strconv.ErrRange\`.

\`strconv.Quote(s)\` writes a text the way you would type it in Go, with quotes, and with \`\\n\` for a new line. That helps to see spaces that hide.

Read more: the package [strconv](https://pkg.go.dev/strconv). Donovan and Kernighan, 3.5.5. Bodner, *Learning Go*, chapter 9, on errors that say what went wrong.`,
        },
      ],
    },
  ],
}

const verbsPage: Page = {
  id: 'verbs',
  title: 'Printing with a format',
  summary: 'A verb decides what a value looks like.',
  blocks: [
    {
      t: 'start',
      title: 'Why a print line needs a pattern',
      scene: 'A bill has names on the left and prices on the right. If each line is as long as it likes, nobody can add up the column.',
      before: 'Without a pattern, you count the letters of each name and add spaces by hand.',
      trouble: 'One longer name, and all columns are crooked. And 4.5 stands below 12.25.',
      idea: 'Write **one pattern** for the line, with gaps. Each gap says how its value should look.',
      like: [
        ['form', 'A form with gaps', 'the **format**'],
        ['ruler', 'How wide a gap is', '`8` in `%-8s`'],
        ['pencil', 'What goes in', 'the **values** behind it'],
      ],
      terms: [
        ['Verb', 'The letter after %: it says how the value is shown.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-tx-story-bill', caption: 'First without gaps, then with them. Where do the prices end?' },
    {
      t: 'reason',
      steps: [
        ['What should all lines have in common?', 'The price ends at the same place, however long the name is.'],
        ['What changes from line to line?', 'Only the name and the price. All the rest stays.'],
        ['So what can I write down once?', 'One line with two gaps. Everything that stays is in it already.'],
        ['What must a gap know?', 'How wide it is, and on which side its value stands. For a price, also how many digits come after the point.'],
        ['And if the value is shorter than the gap?', 'Then spaces fill it up. I never count them myself.'],
        ['How do I write such a gap?', 'As a verb: `%-8s` for the name on the left, `%7.2f` for the price on the right.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-tx-verbs', caption: 'Type a name that is longer than 6 letters.' },
    { t: 'syntax', id: 'verbs', title: 'The verbs worth knowing' },
    {
      t: 'recipe',
      title: 'How to build a format',
      steps: [
        ['Write the line as it should look, and `\\n` at its end.', 'Printf adds no new line by itself.'],
        ['Put a verb where a value goes: s text, d whole number, f decimal.', 'The verb must fit the type.'],
        ['Give a width: `%8s`, or `%-8s` for the left.', 'Short values are filled up with spaces.'],
        ['For prices, set the digits: `%7.2f`.', 'Then all points stand below each other.'],
      ],
    },
    {
      t: 'lab',
      id: 'percent-v',
      title: 'Printing a record',
      ask: {
        q: 's is student{"asha", 11}. What do %v and %+v print?',
        options: ['asha 11 and asha 11', '{asha 11} and {name:asha age:11}', '{name:asha age:11} twice'],
        miss: ['A record always comes with its braces.', '', 'Plain %v leaves the names of the fields out.'],
        answer: 1,
        why: 'The plus adds the names of the fields. That is the one to use while you look for a mistake.',
      },
    },
    {
      t: 'worked',
      title: 'Three looks at one record, step by step',
      goal: 'Print the same value with three verbs.',
      lab: 'percent-v',
      rows: [
        { do: 'Make a record with a name and an age.', now: { s: '{asha 11}' } },
        { do: '%v shows the values alone.', now: { s: '{asha 11}' }, out: '{asha 11}' },
        { do: '%+v adds the names of the fields.', now: { s: '{asha 11}' }, out: '{name:asha age:11}' },
        { do: '%T shows the type instead of the value.', now: { s: '{asha 11}' }, out: 'main.student' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Ticket numbers',
          ask: 'Tickets should show 007, 042 and 120. Which gap do you write?',
          work: ['The number is three wide.', 'What is missing is filled up with zeros, not with spaces.', 'So a 0 stands before the width.'],
          answer: '`%03d`.',
        },
        {
          title: 'The name is too long',
          ask: 'The gap is `%-5s|` and the name is Ravindra. What is printed?',
          work: ['The gap is 5 wide, and the name has 8 letters.', 'A width says how much at least, not at most.', 'Nothing is cut off.'],
          answer: '`Ravindra|`. For at most 5 letters, write `%-5.5s`.',
        },
        {
          title: 'Eight letters, three digits',
          ask: 'The animation gets biscuits and 120.0. What happens to the first gap?',
          algo: 'pl-go-tx-verbs',
          input: { w: 'biscuits', p: '120.0' },
          answer: 'It grows from 6 to 8, because no letter may be lost. The price still has its two digits.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Bills and tables', 'Widths keep the columns straight.'],
        ['Looking for a mistake', '`%+v` shows a whole record, `%q` shows spaces that nobody sees.'],
      ],
      avoid: ['Data that another program will read. Use JSON or CSV, not a pattern of your own.'],
    },
    { t: 'breakit', id: 'wrong-verb', title: 'Seven items', say: 'It should print 7 items.' },
    {
      t: 'recap',
      mistakes: [
        ['Forgetting `\\n`.', 'All output stands on one line.', 'Printf needs it, Println does not.'],
        ['Fewer values than verbs.', '`%!d(MISSING)` in the output.', 'One value for each verb. `go vet` finds it.'],
      ],
      points: [
        '% and a letter: here goes the next value.',
        '`%v` fits every type.',
        'Width before the point, digits behind it.',
        'A minus sign puts it on the left.',
      ],
    },
    { t: 'arrange', id: 'clock', title: 'A clock', goal: 'Show 3725 seconds as hours, minutes and seconds: 01:02:05.' },
    {
      t: 'make',
      id: 'table',
      title: 'A tidy bill',
      task: 'Read names with prices. Print a line for each: the name on the **left, 8 wide**, then the price on the **right, 7 wide**, with 2 digits after the point.',
      exact: true,
      tests: [
        { input: 'tea 4.5\nrice 120\n', output: 'tea        4.50\nrice     120.00\n' },
        { input: 'biscuits 9.999\n', output: 'biscuits  10.00\n' },
        { input: 'a 0\n', output: 'a          0.00\n' },
      ],
      slips: [
        { id: 'names-right', out: ['     tea   4.50\n    rice 120.00\n', 'biscuits  10.00\n', '       a   0.00\n'], say: 'The names stand on the right. A minus after the % moves them to the left.' },
        { id: 'one-digit', out: ['tea         4.5\nrice      120.0\n', 'biscuits   10.0\n', 'a           0.0\n'], say: 'One digit after the point is not enough for money. The number behind the dot decides.' },
      ],
      hints: ['One Printf for each line, with two verbs.', '`%-8s` for the name. The minus means left.', '`fmt.Printf("%-8s%7.2f\\n", name, price)`'],
    },
    { t: 'check', ids: ['tx-ve-q', 'tx-ve-width', 'tx-ve-fill'] },
    {
      t: 'deeper',
      title: 'The same verbs in many places',
      blocks: [
        {
          t: 'md',
          md: `\`fmt.Sprintf\` gives the text back instead of printing it. \`fmt.Fprintf(w, …)\` writes it to a file or to the net. \`fmt.Errorf("open %s: %w", name, err)\` makes an error, and \`%w\` keeps the old error inside.

A wrong verb is no error for the compiler. \`go vet\`, and every \`go test\`, reads your formats and complains.

A price is better kept as a whole number of paise. Floating-point numbers are fine for showing, not for adding money.

Read more: the package [fmt](https://pkg.go.dev/fmt). Donovan and Kernighan, 1.3. Bodner, *Learning Go*, chapter 9, on wrapping errors.`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [runesPage, cutPage, convertPage, verbsPage]
