import type { Page } from '@/learn/types'

/* io, time and JSON: the shared words. The Go is in in/go.ts. */

const readerPage: Page = {
  id: 'reader',
  title: 'Read a stream',
  summary: 'Data comes in pieces, not all at once.',
  blocks: [
    {
      t: 'start',
      title: 'Why data comes in pieces',
      scene: 'You look for one name in a very thick visitors’ book. You turn page after page and note where it stands. Nobody learns the whole book first.',
      before: 'Without this idea, you load the whole file into memory and only then begin.',
      trouble: 'A file of 50 GB does not fit. And someone who is still typing has no end yet.',
      idea: 'Take **one piece**, work on it, forget it, take the next. The memory stays small, however long the data is.',
      like: [
        ['book', 'The thick book', 'a **reader**'],
        ['page', 'One page at a time', '`in.Scan()`'],
        ['pencil', 'What you note down', 'your **variables**'],
      ],
      terms: [
        ['Reader', 'Anything you can read bytes from, piece by piece: a file, the keyboard, a network.'],
        ['Scanner', 'A helper that cuts what it reads into lines.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-da-story-book', caption: 'Only one page is ever open. Look for ali, who comes once.' },
    {
      t: 'reason',
      steps: [
        ['What do I need from each page?', 'Whether the name stands on it, and the number of the page.'],
        ['Must I keep a page that I have read?', 'No. Once I have my answer, I can forget it.'],
        ['So how much must fit into my head?', 'One page and my note. It does not matter how thick the book is.'],
        ['Who turns the pages?', 'Somebody who gives me the next piece when I ask, and says so when there is none.'],
        ['What is a good piece of text?', 'A line. You can see where it ends, so nobody has to know its length beforehand.'],
        ['What is that in Go?', 'A **reader** with a scanner on it. `for in.Scan()` goes from line to line, and `in.Text()` is the line.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-da-reader', caption: 'Then type gopher, which has six letters.' },
    { t: 'syntax', id: 'scanner', title: 'Line by line, or all of it' },
    {
      t: 'recipe',
      title: 'How to read line by line',
      steps: [
        ['Make a scanner: `bufio.NewScanner(os.Stdin)`.', 'It reads in large pieces, and gives you single lines.'],
        ['Loop with `for in.Scan() {`.', 'Scan reads the next line, and says false at the end.'],
        ['Take the line with `in.Text()`.', 'Its line break is gone already.'],
        ['After the loop, look at `in.Err()`.', 'false can mean the end, or trouble. This tells you which.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'An empty line in the middle, step by step',
      goal: 'See that an empty line does not stop the loop.',
      lab: 'empty-line',
      rows: [
        { do: 'The first Scan finds a and says true.', now: { line: '"a"' }, out: '"a"' },
        { do: 'The next line is empty. It is still a line, so Scan says true.', now: { line: '""' }, out: '""' },
        { do: 'The last line has no line break behind it. It counts as well.', now: { line: '"b"' }, out: '"b"' },
        { do: 'Now nothing is left. Scan says false, and the loop ends.', now: { line: '"b"' } },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'The longest line',
          ask: 'The lines are tea, coffee and milk. What must you keep in memory to find the longest?',
          work: ['Keep the longest so far. At the start that is nothing.', 'tea has 3 letters: keep it. coffee has 6: keep that instead.', 'milk has 4: nothing changes.'],
          answer: 'One line at a time, and the best so far: coffee.',
        },
        {
          title: 'A meter without an end',
          ask: 'A meter sends the temperature every second, for years. You want the highest so far. Do you read everything first?',
          work: ['There is no end, so “first read everything” never finishes.', 'Read one value, compare it, and forget it.'],
          answer: 'No. This way you have an answer after every second.',
        },
        {
          title: 'It fits exactly',
          ask: 'The animation reads tea, and buf has 3 places. How many times does it read?',
          algo: 'pl-go-da-reader',
          input: { s: 'tea' },
          answer: 'Twice. The second time gives 0 and `io.EOF`. Only then is it sure that nothing follows.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Searching in log files', 'Only one line is in memory at a time.'],
        ['Answers from the network', 'You can begin before everything has arrived.'],
      ],
      avoid: ['A small file that you need as a whole. `os.ReadFile` is one line.'],
    },
    { t: 'breakit', id: 'whole-buffer', title: 'Copy in pieces', say: 'It should print good tea.' },
    {
      t: 'recap',
      mistakes: [
        ['Using the whole slice after Read.', 'Old bytes from the piece before.', 'Use only `buf[:n]`.'],
        ['A line longer than 64 KB.', 'The loop ends early, without a message.', 'Look at `in.Err()`, or give it more room with `in.Buffer`.'],
      ],
      points: [
        'Data comes in pieces. Read says how many bytes it brought.',
        'Scan: next line, or false. Text: the line.',
        'An empty line is a line.',
        'At the end, ask for the error.',
      ],
    },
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
    {
      t: 'start',
      title: 'Why writing waits',
      scene: 'A postman does not drive off for each letter. He fills his bag first. A letter that is still in the bag has not arrived.',
      before: 'Without a buffer, every small print goes out on its own.',
      trouble: 'Each time, your program must ask the operating system. A million small lines then take many times as long.',
      idea: 'Collect in a **buffer**, and send it when it is full. At the end, send what is left: **Flush**.',
      like: [
        ['mail', 'One letter', '`Fprintln(w, …)`'],
        ['bag', 'The bag', 'the **buffer**'],
        ['truck', 'Driving off', '`w.Flush()`'],
      ],
      terms: [
        ['Buffer', 'Memory that keeps data for a short time, until enough has come together.'],
        ['Flush', 'To empty the buffer and really write what is in it.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-da-story-post', caption: 'What happens to the letters that don’t fill the bag?' },
    {
      t: 'reason',
      steps: [
        ['What costs the time, the letter or the drive?', 'The drive. One more letter in the bag costs almost nothing.'],
        ['How do I drive less often?', 'I collect letters, and take many of them at once.'],
        ['When do I drive off?', 'When the bag is full. That happens by itself.'],
        ['What if the last letters don’t fill it?', 'Then nobody drives. They would stay in the bag for good.'],
        ['Who has to think of them?', 'I do. At the end there is one more drive, whether the bag is full or not.'],
        ['What are the two in Go?', 'The bag is a `bufio.Writer`, and the last drive is `w.Flush()`.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-da-writer', caption: 'Type three words of one letter. When does the screen change?' },
    { t: 'syntax', id: 'fprint', title: 'Print to anything' },
    {
      t: 'recipe',
      title: 'How to write a lot',
      steps: [
        ['Make the writer: `w := bufio.NewWriter(os.Stdout)`.', 'It stands between you and the slow way out.'],
        ['Write `defer w.Flush()` on the next line.', 'defer runs it at the end, on every way out. A later chapter shows more.'],
        ['Print with `fmt.Fprintln(w, …)`.', 'F means: into this writer, not straight to the screen.'],
        ['Messages go to `os.Stderr`.', 'They must be seen at once, and must not mix with the result.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'A text built in memory, step by step',
      goal: 'Print into a Builder first.',
      lab: 'builder',
      rows: [
        { do: 'b is empty.', now: { b: '' } },
        { do: 'Round 1 writes 1 and a semicolon into b. The screen stays empty.', now: { b: '1;' } },
        { do: 'Rounds 2 and 3 go on at the end.', now: { b: '1;2;3;' } },
        { do: 'Only now a line is printed, with all of it.', now: { b: '1;2;3;' }, out: 'in the builder: 1;2;3;' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'How many drives?',
          ask: 'There are 10 letters, and the bag holds 4. How often does the postman drive?',
          work: ['After 4 and after 8 letters the bag is full: two drives.', '2 letters are left over.', 'They need a drive of their own.'],
          answer: 'Three times. Without the last one, two people wait for their letters.',
        },
        {
          title: 'A text that grows',
          ask: 'You add one letter to a text 1000 times, with `+=`. How many letters are copied?',
          work: ['Each `+=` makes a new text and copies the old one into it.', 'That is 0 letters, then 1, then 2, and at the end 999.', 'The sum is 999 times 1000, halved.'],
          answer: '499,500. A `strings.Builder` keeps spare room, and copies only a few thousand.',
        },
        {
          title: 'Three short words',
          ask: 'The animation writes only a, b and c. When do they reach the screen?',
          algo: 'pl-go-da-writer',
          input: { w: 'a b c' },
          answer: 'Only with Flush. The buffer was never full, so they would have stayed there.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Large outputs', 'A program that prints a million lines uses a buffered writer.'],
        ['Building a long text', 'A `strings.Builder` grows, while += copies everything each time.'],
      ],
      avoid: ['You print a few lines, or someone waits for each one. Println is simpler, and shows them at once.'],
    },
    { t: 'breakit', id: 'quiet', title: 'Three lines', say: 'It should print 1, 2 and 3.' },
    {
      t: 'recap',
      mistakes: [
        ['Forgetting Flush.', 'The last lines are missing, or all of them.', '`defer w.Flush()`'],
        ['Ending with `os.Exit`.', 'Deferred calls don’t run, so the buffer is lost.', 'Flush before it, or return from main.'],
      ],
      points: [
        'Write into a buffer, send it in large pieces.',
        'Nothing is safe before Flush.',
        'Fprint and its family write to any writer.',
        'A Builder is a writer that keeps the text.',
      ],
    },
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
    {
      t: 'start',
      title: 'Why a date needs an example',
      scene: 'On a ticket stands 03/04. Is that the 3rd of April or the 4th of March? You need one date you know, written in the same way.',
      before: 'Without it, you cut the text into pieces and count the days of each month yourself.',
      trouble: 'Months have 28 to 31 days, and clocks change in summer in some countries. Your own sums go wrong there.',
      idea: 'Show Go how **one known moment** would look: 2 January 2006, 15:04:05. It reads and writes all others in the same way.',
      like: [
        ['calendar', 'One day in the calendar', 'a **time.Time**'],
        ['timer', 'How long something takes', 'a **time.Duration**'],
        ['stamp', 'The example on the form', 'the **layout**'],
      ],
      terms: [
        ['Layout', 'The pattern for a date, written as the example moment.'],
        ['Duration', 'A length of time. Inside, it is a number of nanoseconds.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-da-story-ticket', caption: 'Type 0, and the same ticket means another day.' },
    {
      t: 'reason',
      steps: [
        ['What is unclear about 03/04?', 'Which of the two is the day. The numbers don’t say it.'],
        ['What would make it clear?', 'One day that I know, written in the same way. If 2 January is written 02/01, then the day comes first.'],
        ['Could Go take such an example?', 'Yes, if everybody always uses the same moment. Then each number in it means one thing.'],
        ['Which moment is good for that?', 'One where no number comes twice: month 1, day 2, hour 3 in the afternoon, minute 4, second 5, year 6.'],
        ['And when Go has read two dates?', 'Then I can subtract them. Go knows the months and the leap years.'],
        ['What do I write?', 'The example is the layout: `time.Parse("2006-01-02", s)`. The time between two dates is `b.Sub(a)`.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-da-layout', caption: 'Now try DD.MM, as other languages have it.' },
    { t: 'syntax', id: 'time', title: 'Moments, and the time between' },
    {
      t: 'recipe',
      title: 'How to count the days between two dates',
      steps: [
        ['Choose the layout: `"2006-01-02"`.', '01 is the month and 02 the day, so there is no doubt.'],
        ['Read both with `time.Parse(layout, s)`.', 'It also refuses days that do not exist.'],
        ['Subtract: `d := b.Sub(a)`.', 'Two moments give a duration.'],
        ['Divide: `d.Hours() / 24`.', 'Parse uses UTC here, where every day has 24 hours.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Ninety minutes, step by step',
      goal: 'See one duration in three forms.',
      lab: 'ninety',
      rows: [
        { do: '90 times a minute gives a duration.', now: { d: '90 min' } },
        { do: 'Println writes it with hours, minutes and seconds.', now: { d: '90 min' }, out: '1h30m0s' },
        { do: 'Hours gives a decimal number.', now: { d: '90 min' }, out: '1.5' },
        { do: 'Inside is only a number: the nanoseconds.', now: { d: '90 min' }, out: '5400000000000' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Another way to write it',
          ask: 'A letter is dated 24.12.2026. Which layout reads that?',
          work: ['The day comes first: 02.', 'Then come the month, 01, and the year, 2006.', 'The dots stay as they are.'],
          answer: '`02.01.2006`.',
        },
        {
          title: 'The night train',
          ask: 'It leaves at 22:30 and takes 9 hours and 45 minutes. When does it arrive?',
          work: ['`start.Add(9*time.Hour + 45*time.Minute)`', 'Nine hours later it is 7:30, on the next day.', '45 minutes more make 8:15.'],
          answer: 'At 8:15 on the next day. Go changes the date by itself.',
        },
        {
          title: 'Only the clock',
          ask: 'The layout of the animation is now `15:04`. What comes out?',
          algo: 'pl-go-da-layout',
          input: { l: '15:04' },
          answer: '09:05. 15 stands for the hour, from 0 to 23, and 04 for the minute.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Deadlines and tickets', 'Read a date, add a duration, compare with now.'],
        ['Measuring a program', '`time.Since(start)` says how long it took.'],
      ],
      avoid: ['Birthdays and other days without a clock time. Watch out for time zones there: keep them as a date.'],
    },
    { t: 'breakit', id: 'two', title: 'Two seconds', say: 'It should print 2s.' },
    {
      t: 'recap',
      mistakes: [
        ['Writing the layout as `YYYY-MM-DD`.', 'Those very letters come out.', '`2006-01-02`'],
        ['Mixing up 01 and 02.', 'Day and month change places.', '01 is January, the month.'],
      ],
      points: [
        'The example moment: 01/02 03:04:05 PM, year 2006.',
        'Moment minus moment is a duration.',
        'Moment plus duration is a moment.',
        'Always write the unit: `2 * time.Second`.',
      ],
    },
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
    {
      t: 'start',
      title: 'Why programs need a common form',
      scene: 'You send a parcel to another country. The office there can’t read your notes. Both sides know one form, so you fill in that.',
      before: 'Without a common form, each program writes its records in its own way.',
      trouble: 'Then everyone who reads them must know your rules, and one comma inside a name breaks them.',
      idea: '**JSON** is a form that almost every language can read. json.Marshal fills it in from your record.',
      like: [
        ['box', 'What you send', 'a **record** in Go'],
        ['form', 'The form everyone knows', '**JSON**'],
        ['tag', 'The name of a line on it', 'the **tag**'],
      ],
      terms: [
        ['JSON', 'A way to write data as text: `{"name":"asha"}`.'],
        ['Tag', 'A note behind a field, for packages such as json.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-da-story-form', caption: 'One line of your notes never leaves the house.' },
    {
      t: 'reason',
      steps: [
        ['Who reads what I send?', 'A program that I don’t know. Perhaps it is written in another language.'],
        ['Does it know my record?', 'No. It knows neither my types nor my memory. All it can read is text.'],
        ['What must the text say?', 'The name of each value. Otherwise nobody knows whether 11 is an age or a price.'],
        ['What about a comma inside a name?', 'Texts stand in quotes. A comma between the quotes separates nothing.'],
        ['Should everything go out?', 'No, some things are only for me. Go sends just the fields that begin with a capital letter.'],
        ['Who writes all that for me?', '`json.Marshal(v)`. The form is called **JSON**, and the names in it come from the tags.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-da-marshal', caption: 'Change the age from 0 to 11.' },
    { t: 'syntax', id: 'tags', title: 'A record with tags' },
    {
      t: 'recipe',
      title: 'How to send a record',
      steps: [
        ['Begin the fields with a capital letter.', 'Only those can be seen by other packages, json too.'],
        ['Add the name for outside: a tag such as `json:"name"`.', 'Most JSON uses small letters.'],
        ['Call `data, err := json.Marshal(v)`.', 'It walks through all fields, and through slices and maps.'],
        ['Print it with `string(data)`.', 'Marshal returns bytes.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'A map as JSON, step by step',
      goal: 'See the order of the keys.',
      lab: 'map-order',
      rows: [
        { do: 'Three prices, put in as tea, egg, milk.', now: { price: 'tea, egg, milk' } },
        { do: 'Marshal sorts the keys of a map, so the output is always the same.', now: { price: 'tea, egg, milk' } },
        { do: 'Print the bytes as a text.', now: { price: 'tea, egg, milk' }, out: '{"egg":7,"milk":3,"tea":4}' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A list inside',
          ask: 'A trip has the Name goa and the Days 3 and 5, with the tags name and days. What does the JSON look like?',
          work: ['A record becomes braces, with a name before each value.', 'A slice becomes square brackets.', 'Texts get quotes, numbers do not.'],
          answer: '`{"name":"goa","days":[3,5]}`',
        },
        {
          title: 'The password',
          ask: 'A user has the fields Name and password. What goes out?',
          work: ['Name begins with a capital letter: it goes out.', 'password begins with a small one: json can’t see it.'],
          answer: 'Only the name. Nothing warns you, and here that is just right.',
        },
        {
          title: 'Om is 7',
          ask: 'The animation gets om and 7. Which fields are in the text now?',
          algo: 'pl-go-da-marshal',
          input: { n: 'om', a: '7' },
          answer: 'name and age. 7 is not empty, so omitempty lets it through. pin stays at home.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Web services', 'Most answers of servers are JSON.'],
        ['Settings and saved games', 'People can read the file, too.'],
      ],
      avoid: ['Millions of numbers. JSON writes every digit as a letter, so other forms are smaller and faster.'],
    },
    { t: 'breakit', id: 'nothing-out', title: 'Send the city', say: 'It should print {"name":"Pune"}.' },
    {
      t: 'recap',
      mistakes: [
        ['A field with a small letter.', 'It is missing in the JSON, without an error.', 'A capital letter, and a tag.'],
        ['Sending a nil slice.', '`null` instead of `[]`.', 'Start with `[]item{}`.'],
      ],
      points: [
        'Capital letter: goes out. Small letter: stays.',
        'The tag gives the name outside.',
        '`omitempty` leaves out 0, "" and empty lists.',
        'Marshal returns bytes and an error.',
      ],
    },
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
    {
      t: 'start',
      title: 'Why reading may leave gaps',
      scene: 'An order arrives from another shop. Some lines on the form are empty. You keep what you had planned for those: one piece.',
      before: 'Without a package, you search the text for quotes and colons yourself.',
      trouble: 'A space more, or another order of the lines, and your program finds nothing.',
      idea: 'Give json an empty record. It fills in **what fits by name** and leaves the rest as it was.',
      like: [
        ['form', 'The form that came', 'the **JSON**'],
        ['person', 'Who fills in your list', '`json.Unmarshal`'],
        ['house', 'Where your list lies', 'the **address** `&p`'],
      ],
    },
    { t: 'viz', algo: 'pl-go-da-story-order', caption: 'Then leave the count empty: type 0.' },
    {
      t: 'reason',
      steps: [
        ['What do I know before the order comes?', 'Which lines I need: the item and the count. And that one piece is meant if nobody writes a count.'],
        ['So what do I prepare?', 'A list of my own, with the 1 in it already.'],
        ['How do I read the form?', 'Line by line. Does my list have a line with this name? Then I copy the value.'],
        ['And a line that my list does not have?', 'I skip it. It was not meant for me.'],
        ['And a line of mine that the form leaves out?', 'Nobody touches it. So the 1 that I had planned stays.'],
        ['Who does the copying, and what does it need?', '`json.Unmarshal(data, &p)`. It needs the place where my list lies, not a copy of the list.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-da-unmarshal', caption: 'Put the 12 in quotes. What do you get now?' },
    { t: 'syntax', id: 'unmarshal', title: 'Into a record' },
    {
      t: 'recipe',
      title: 'How to read a record',
      steps: [
        ['Make the record, with default values if you like.', 'What is not in the JSON keeps them.'],
        ['Call `err := json.Unmarshal(data, &p)`.', 'It needs the address, or it could only fill a copy.'],
        ['Look at err first.', 'A text instead of a number gives an error, and p may be half filled.'],
        ['Then use p.', 'Names it does not know are skipped quietly.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'A missing field, step by step',
      goal: 'See what happens to the 5.',
      lab: 'keeps',
      rows: [
        { do: 'p begins with 5 points.', now: { Name: '', Points: '5' } },
        { do: 'The JSON has a name. It goes into the field with this tag.', now: { Name: 'asha', Points: '5' } },
        { do: 'There are no points in the JSON, so the 5 stays.', now: { Name: 'asha', Points: '5' } },
        { do: 'Print both, and err: nothing went wrong.', now: { Name: 'asha', Points: '5' }, out: 'asha 5 <nil>' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Settings with a zero',
          ask: 'Your record starts with volume 5 and dark true. The file says `{"volume":0}`. What do you get?',
          work: ['volume is in the file, so its 0 replaces the 5.', 'dark is not in the file, so it stays true.'],
          answer: 'volume 0 and dark true. A 0 that is written there counts.',
        },
        {
          title: 'Without the &',
          ask: 'Someone writes `json.Unmarshal(data, p)`. What happens?',
          work: ['It would get a copy of p, and could never reach the real one.', 'So it does nothing and returns an error.'],
          answer: 'p stays as it was, and err speaks of a non-pointer. Look at err, or you will wonder why p is empty.',
        },
        {
          title: 'A text in place of a number',
          ask: 'In the animation, 12 now stands in quotes. What are Points and err?',
          algo: 'pl-go-da-unmarshal',
          input: { p: '"12"' },
          answer: 'Points stays 0, and err says that a string does not fit an int.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Orders, messages, settings', 'Default values first, then what the file says.'],
        ['Answers with more than you need', 'Write only the fields you want. The others are skipped.'],
      ],
      avoid: ['You don’t know the form at all. Then read it into an `any`, as a later chapter shows.'],
    },
    { t: 'breakit', id: 'copy', title: 'Read a player', say: 'It should print asha.' },
    {
      t: 'recap',
      mistakes: [
        ['Handing over p without &.', 'An error, and p stays empty.', '`json.Unmarshal(data, &p)`'],
        ['Using the same record for the next line.', 'Old values show up again.', 'Make a new one in each round.'],
      ],
      points: [
        'Fields are found by name.',
        'What is missing keeps its old value.',
        'Hand over the address.',
        'Look at err before you use the record.',
      ],
    },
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
