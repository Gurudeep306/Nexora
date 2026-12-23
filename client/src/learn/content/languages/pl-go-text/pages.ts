import type { Page } from '@/learn/types'

/* strings, strconv and fmt: the shared words. The Go is in in/go.ts. */

const runesPage: Page = {
  id: 'runes',
  title: 'Bytes and runes',
  summary: 'len counts bytes. range gives letters.',
  blocks: [
    { t: 'viz', algo: 'pl-go-tx-runes', caption: 'Try tea, then नम. How far apart are the places?' },
    { t: 'syntax', id: 'runes', title: 'By byte, or by letter' },
    {
      t: 'lab',
      id: 'one-byte',
      title: 'What is s[0]?',
      ask: {
        q: 's is "Go". What does fmt.Println(s[0]) print?',
        options: ['G', '71', '"G"'],
        miss: ['s[0] is a byte, and a byte is a number.', '', 'Println never adds quotes, and s[0] is no text at all.'],
        answer: 1,
        why: 'A byte prints as a number. string(s[0]) or %c makes the letter.',
      },
    },
    { t: 'breakit', id: 'first-letter', title: 'The first letter', say: 'The word is élan. It should print "é".' },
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
    { t: 'viz', algo: 'pl-go-tx-cut', caption: 'Try a text without =, and one that begins with it.' },
    { t: 'syntax', id: 'strings', title: 'Four you will use every day' },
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
    { t: 'breakit', id: 'logo', title: 'Without the ending', say: 'The file is logo.go. It should print logo.' },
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
    { t: 'viz', algo: 'pl-go-tx-parse', caption: 'Then try 127, 128 and 1x.' },
    { t: 'syntax', id: 'strconv', title: 'There and back' },
    {
      t: 'lab',
      id: 'sixty-five',
      title: 'Two ways to make text of 65',
      ask: {
        q: 'It prints string(rune(65)), then strconv.Itoa(65). What comes out?',
        options: ['65 65', 'A 65', 'A A'],
        miss: ['`string` does not write the number. It takes the letter with that number.', '', 'Itoa writes the digits of the number.'],
        answer: 1,
        why: 'Letter number 65 is A. Only Itoa writes a number as digits.',
      },
    },
    { t: 'breakit', id: 'space', title: 'One more than 12', say: 'It should print 13.' },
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
    { t: 'viz', algo: 'pl-go-tx-verbs', caption: 'Type a name that is longer than 6 letters.' },
    { t: 'syntax', id: 'verbs', title: 'The verbs worth knowing' },
    {
      t: 'lab',
      id: 'percent-v',
      title: 'Printing a record',
      ask: {
        q: 's is student{"asha", 11}. What do %v and %+v print?',
        options: ['{asha 11} and {name:asha age:11}', 'asha 11 and asha 11', '{name:asha age:11} twice'],
        miss: ['', 'A record always comes with its braces.', 'Plain %v leaves the names of the fields out.'],
        answer: 0,
        why: 'The plus adds the names of the fields. That is the one to use while you look for a mistake.',
      },
    },
    { t: 'breakit', id: 'wrong-verb', title: 'Seven items', say: 'It should print 7 items.' },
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
