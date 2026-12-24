import type { Page } from '@/learn/types'

/* io, time and JSON: the shared words. The Go is in in/go.ts. */

const readerPage: Page = {
  id: 'reader',
  title: 'Read a stream',
  summary: 'Data comes in pieces, not all at once.',
  blocks: [
    { t: 'viz', algo: 'pl-go-da-reader', caption: 'Then type gopher, which has six letters.' },
    { t: 'syntax', id: 'scanner', title: 'Line by line, or all of it' },
    {
      t: 'lab',
      id: 'empty-line',
      title: 'How many lines?',
      ask: {
        q: 'The text is "a\\n\\nb". How many times does Scan say true?',
        options: ['2', '4', '3'],
        miss: ['An empty line is a line too. Its Text() is "".', 'The last line needs no line break, and nothing follows it.', ''],
        answer: 2,
        why: 'Three lines: a, an empty one, and b.',
      },
    },
    { t: 'breakit', id: 'whole-buffer', title: 'Copy in pieces', say: 'It should print good tea.' },
    {
      t: 'make',
      id: 'find-lines',
      title: 'Find the lines',
      task: 'Print every line that holds the word `go`, with its **line number** in front: `2: let us go`.',
      tests: [
        { input: 'tea\nlet us go\ngopher\n', output: '2: let us go\n3: gopher\n' },
        { input: 'go go\n', output: '1: go go\n' },
        { input: 'a\n\nI go\n', output: '3: I go\n' },
      ],
      slips: [
        { id: 'count-hits', out: ['1: let us go\n2: gopher\n', '1: go go\n', '1: I go\n'], say: 'You count the lines you found. The number should count every line that was read.' },
        { id: 'from-zero', out: ['1: let us go\n2: gopher\n', '0: go go\n', '2: I go\n'], say: 'The first line should be number 1. Count before you print.' },
      ],
      hints: ['`in := bufio.NewScanner(os.Stdin)` and `for in.Scan() { … }`.', 'Add one to a counter for every line, found or not.', '`strings.Contains(in.Text(), "go")` says whether it is there.'],
    },
    { t: 'check', ids: ['da-re-n', 'da-re-err', 'da-re-all'] },
    {
      t: 'deeper',
      title: 'Why everything is a Reader',
      blocks: [
        {
          t: 'md',
          md: `Files, network connections, zip archives and plain texts all have a method \`Read(buf)\`. So one function can read from all of them. It takes an \`io.Reader\`. The chapter on interfaces shows how that works.

A Scanner refuses lines longer than 64 KB: Scan says false, and \`in.Err()\` tells why. For longer lines call \`in.Buffer(nil, 1<<20)\` first, or use a \`bufio.Reader\`.

\`io.ReadAll(r)\` is short, but it keeps everything in memory. For big files, go line by line.

Read more: the packages [io](https://pkg.go.dev/io) and [bufio](https://pkg.go.dev/bufio#Scanner). Donovan and Kernighan, 1.3 and 7.1. Bodner, *Learning Go*, chapter 13, “io and Friends”.`,
        },
      ],
    },
  ],
}

const writerPage: Page = {
  id: 'writer',
  title: 'Write, and flush',
  summary: 'A buffer makes writing fast. You must empty it.',
  blocks: [
    { t: 'viz', algo: 'pl-go-da-writer', caption: 'Type three words of one letter. When does the screen change?' },
    { t: 'syntax', id: 'fprint', title: 'Print to anything' },
    {
      t: 'lab',
      id: 'builder',
      title: 'Print into a text',
      ask: {
        q: 'Fprintf writes 1; and 2; and 3; into a strings.Builder. What stands on the screen before the last line runs?',
        options: ['nothing', '1;2;3;', 'three lines'],
        miss: ['', 'That is what the builder holds. Nobody printed it yet.', 'Fprintf wrote to the builder, not to the screen.'],
        answer: 0,
        why: 'Fprintf writes to the place you name. Here that is a text in memory.',
      },
    },
    { t: 'breakit', id: 'quiet', title: 'Three lines', say: 'It should print 1, 2 and 3.' },
    { t: 'arrange', id: 'report', title: 'Build a report', goal: 'Collect `tea:4 egg:7 ` in a builder. Then print it with its length.' },
    {
      t: 'make',
      id: 'rows',
      title: 'Five in a row',
      task: 'Read `n`. Write the numbers 1 to n with a buffered writer: **five on a line**, with a space after each number.',
      exact: true,
      tests: [
        { input: '7\n', output: '1 2 3 4 5 \n6 7 \n' },
        { input: '5\n', output: '1 2 3 4 5 \n' },
        { input: '1\n', output: '1 \n' },
      ],
      slips: [
        { id: 'silent', out: ['', '', ''], say: 'Nothing comes out. The numbers are still in the buffer when the program ends.' },
        { id: 'short-row', out: ['1 \n2 3 4 5 6 \n7 \n', '1 \n2 3 4 5 \n', '1 \n'], say: 'The first row holds only one number. The line should break **after** 5, 10 and 15.' },
      ],
      hints: ['`w := bufio.NewWriter(os.Stdout)`, then `fmt.Fprint(w, i, " ")`.', 'Break the line when `i%5 == 0` or when i is the last number.', 'After the loop: `w.Flush()`.'],
    },
    { t: 'check', ids: ['da-wr-flush', 'da-wr-stderr', 'da-wr-why'] },
    {
      t: 'deeper',
      title: 'Is it worth it?',
      blocks: [
        {
          t: 'md',
          md: `\`fmt.Println\` asks the operating system to write each time you call it. For a million lines that is a million requests. With a \`bufio.Writer\` of 4096 bytes there are only a few thousand, and the program is often ten times faster or more.

Programs usually write \`defer w.Flush()\` right after they make the writer, so it cannot be left out. The chapter on defer explains it. Flush also returns an error, for example when the disk is full.

Read more: [bufio.Writer](https://pkg.go.dev/bufio#Writer) and [fmt.Fprintf](https://pkg.go.dev/fmt#Fprintf). Donovan and Kernighan, 7.1. Bodner, *Learning Go*, chapter 13.`,
        },
      ],
    },
  ],
}

const timePage: Page = {
  id: 'time',
  title: 'Dates and durations',
  summary: 'A pattern in Go is an example date.',
  blocks: [
    { t: 'viz', algo: 'pl-go-da-layout', caption: 'Now try DD.MM, as other languages have it.' },
    { t: 'syntax', id: 'time', title: 'Moments, and the time between' },
    {
      t: 'lab',
      id: 'ninety',
      title: 'Ninety minutes',
      ask: {
        q: 'What does fmt.Println(90 * time.Minute) print?',
        options: ['90', '1h30m0s', '5400000000000'],
        miss: ['A Duration knows its unit, and prints it.', '', 'That is the number inside, in nanoseconds. Println shows it in a readable form.'],
        answer: 1,
        why: 'A Duration is a number of nanoseconds that prints itself in hours, minutes and seconds.',
      },
    },
    { t: 'breakit', id: 'two', title: 'Two seconds', say: 'It should print 2s.' },
    { t: 'arrange', id: 'lesson', title: 'When is it over?', goal: 'Three lessons of 45 minutes begin at 09:30. Print the end: 11:45.' },
    {
      t: 'make',
      id: 'days',
      title: 'Days to go',
      task: 'Read two dates such as `2026-02-27`. Print how many **days** lie between them.',
      tests: [
        { input: '2026-02-27 2026-03-02\n', output: '3\n' },
        { input: '2028-02-28 2028-03-01\n', output: '2\n' },
        { input: '2026-12-24 2027-01-01\n', output: '8\n' },
      ],
      slips: [
        { id: 'thirty', out: ['5\n', '3\n', '7\n'], say: 'Not every month has 30 days. Let `b.Sub(a)` do the counting.' },
        { id: 'hours', out: ['72\n', '48\n', '192\n'], say: 'These are hours. How many hours has a day?' },
      ],
      hints: ['The pattern for such a date is `"2006-01-02"`.', '`a, _ := time.Parse(layout, text)` for both texts.', '`b.Sub(a).Hours() / 24` is the number of days.'],
    },
    { t: 'check', ids: ['da-ti-layout', 'da-ti-type', 'da-ti-sub'] },
    {
      t: 'deeper',
      title: 'Zones, and days that are not 24 hours',
      blocks: [
        {
          t: 'md',
          md: `\`time.Parse\` gives a moment in UTC if the text names no zone. There, each day has 24 hours. In places with summer time, two days a year have 23 or 25. So for “the same time tomorrow” use \`t.AddDate(0, 0, 1)\`, not \`t.Add(24 * time.Hour)\`.

Compare moments with \`a.Equal(b)\`, not with \`==\`. Two values can mean the same moment in two zones.

To measure how long something takes: \`start := time.Now()\`, then \`time.Since(start)\`. This uses a clock that never jumps back.

Read more: the package [time](https://pkg.go.dev/time). Bodner, *Learning Go*, chapter 13, “time”. Kennedy, Ketelsen and St. Martin, *Go in Action*, uses timers in chapter 7.`,
        },
      ],
    },
  ],
}

const marshalPage: Page = {
  id: 'marshal',
  title: 'Write JSON',
  summary: 'Capital letters go out. Tags give the names.',
  blocks: [
    { t: 'viz', algo: 'pl-go-da-marshal', caption: 'Change the age from 0 to 11.' },
    { t: 'syntax', id: 'tags', title: 'A record with tags' },
    {
      t: 'lab',
      id: 'map-order',
      title: 'A map as JSON',
      ask: {
        q: 'price is a map with tea 4, egg 7 and milk 3. In which order do they stand in the JSON?',
        options: ['Another order each time', 'By the alphabet', 'tea, egg, milk'],
        miss: ['That is how range walks through a map. Marshal sorts the keys first.', '', 'A map does not know the order in which you filled it.'],
        answer: 1,
        why: 'Marshal sorts the keys, so the same map always gives the same text.',
      },
    },
    { t: 'breakit', id: 'nothing-out', title: 'Send the city', say: 'It should print {"name":"Pune"}.' },
    {
      t: 'make',
      id: 'scores',
      title: 'Send the scores',
      task: 'Each line has a name and points. Print all of them as **one JSON list**, like `[{"name":"asha","points":3}]`. For no input, print `[]`.',
      tests: [
        { input: 'asha 3\nravi 0\n', output: '[{"name":"asha","points":3},{"name":"ravi","points":0}]\n' },
        { input: '', output: '[]\n' },
        { input: 'mina 12\n', output: '[{"name":"mina","points":12}]\n' },
      ],
      slips: [
        { id: 'capitals', out: ['[{"Name":"asha","Points":3},{"Name":"ravi","Points":0}]\n', '[]\n', '[{"Name":"mina","Points":12}]\n'], say: 'The names in the JSON begin with capital letters. Give both fields a tag.' },
        { id: 'null', out: ['[{"name":"asha","points":3},{"name":"ravi","points":0}]\n', 'null\n', '[{"name":"mina","points":12}]\n'], say: 'Without players you print null. A slice from `var` is nil. Start with an empty one: `[]player{}`.' },
      ],
      hints: ['The fields are `Name` and `Points`, each with a tag.', 'Collect all players in a slice first. Then call Marshal once.', 'Marshal gives bytes. Print `string(data)`.'],
    },
    { t: 'check', ids: ['da-ma-small', 'da-ma-omit', 'da-ma-bytes'] },
    {
      t: 'deeper',
      title: 'Indent, stream, and other types',
      blocks: [
        {
          t: 'md',
          md: `\`json.MarshalIndent(v, "", "  ")\` writes JSON for people to read. \`json.NewEncoder(w).Encode(v)\` writes straight to a file or a connection, without a text in between.

A \`time.Time\` becomes a text such as \`"2026-03-07T09:05:08Z"\`. A \`[]byte\` becomes base64. Channels and functions cannot be written, and Marshal gives an error for them.

\`omitempty\` never leaves out a struct. For that, Go 1.24 added \`omitzero\`.

Read more: the package [encoding/json](https://pkg.go.dev/encoding/json) and the Go blog, [JSON and Go](https://go.dev/blog/json). Donovan and Kernighan, 4.5. Bodner, *Learning Go*, chapter 13, “encoding/json”.`,
        },
      ],
    },
  ],
}

const unmarshalPage: Page = {
  id: 'unmarshal',
  title: 'Read JSON',
  summary: 'What fits goes in. The rest stays as it was.',
  blocks: [
    { t: 'viz', algo: 'pl-go-da-unmarshal', caption: 'Put the 12 in quotes. What do you get now?' },
    { t: 'syntax', id: 'unmarshal', title: 'Into a record' },
    {
      t: 'lab',
      id: 'keeps',
      title: 'What was there before',
      ask: {
        q: 'p.Points is 5. Then {"name":"asha"} is read into p. What is p.Points?',
        options: ['5', '0', 'It is an error'],
        miss: ['', 'Unmarshal does not clear the record first.', 'A name that is not there is no error.'],
        answer: 0,
        why: 'Only fields that stand in the JSON are touched. This is handy for default values.',
      },
    },
    { t: 'breakit', id: 'copy', title: 'Read a player', say: 'It should print asha.' },
    { t: 'arrange', id: 'double', title: 'Read, change, write', goal: 'Read a player, double the points, and print it as JSON again.' },
    {
      t: 'make',
      id: 'orders',
      title: 'Read the orders',
      task: 'Each line is an order in JSON. Print the item and **price times count**. If there is no `count`, it is **1**. If the line is no JSON, print `bad line`.',
      tests: [
        { input: '{"item":"tea","price":4,"count":2}\n{"item":"egg","price":7}\n', output: 'tea 8\negg 7\n' },
        { input: '{"item":"milk","price":3}\nhello\n', output: 'milk 3\nbad line\n' },
        { input: '{"item":"oil","price":9,"count":0}\n', output: 'oil 0\n' },
      ],
      slips: [
        { id: 'one-record', out: ['tea 8\negg 14\n', 'milk 3\nbad line\n', 'oil 0\n'], say: 'The egg got the count of the tea. Make a new record for each line.' },
        { id: 'zero-count', out: ['tea 8\negg 0\n', 'milk 0\nbad line\n', 'oil 0\n'], say: 'An order without a count costs 0. Put the 1 into the record before you read.' },
        { id: 'zero-is-one', out: ['tea 8\negg 7\n', 'milk 3\nbad line\n', 'oil 9\n'], say: 'A count of 0 became 1. After reading you cannot tell a real 0 from no count.' },
      ],
      hints: ['`o := order{Count: 1}` inside the loop.', '`err := json.Unmarshal(in.Bytes(), &o)`', 'If err is not nil, print `bad line` and go on.'],
    },
    { t: 'check', ids: ['da-un-pointer', 'da-un-extra', 'da-un-type'] },
    {
      t: 'deeper',
      title: 'Strict reading, and unknown shapes',
      blocks: [
        {
          t: 'md',
          md: `By default, a name that has no field is skipped. A \`json.Decoder\` with \`DisallowUnknownFields()\` makes it an error. That finds typing mistakes in settings files.

To tell “not there” from “0”, use a pointer field: \`Count *int\`. It is nil if the JSON has no count.

If you do not know the shape, read into a \`map[string]any\`. Every number then arrives as a float64, and large whole numbers can lose digits.

Read more: [json.Unmarshal](https://pkg.go.dev/encoding/json#Unmarshal). Donovan and Kernighan, 4.5. Bodner, *Learning Go*, chapter 13.`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [readerPage, writerPage, timePage, marshalPage, unmarshalPage]
