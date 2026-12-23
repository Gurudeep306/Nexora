import type { Page } from '@/learn/types'

/*
 * Reading input and printing output, in the seven-beat format
 * (../AUTHORING.md): the shared words. Everything written in a language is in
 * in/<language>.ts.
 */

const streams: Page = {
  id: 'streams',
  title: 'In, and out again',
  summary: 'A program that asks, and answers with what it was given.',
  blocks: [
    { t: 'viz', algo: 'pl-io-streams', caption: 'Type another name and run it again.' },
    { t: 'syntax', id: 'read-line', title: 'Read one line' },
    { t: 'only', langs: ['c'], blocks: [{ t: 'md', md: '`if (…) return 1;` stops the program when there is nothing to read. You meet `if` soon.' }] },
    {
      t: 'lab',
      id: 'greet',
      title: 'Hello, you',
      stdin: 'Asha\n',
      ask: { q: 'The input is Asha. What is printed?', options: ['Hello, name!', 'Hello, Asha!', 'Asha', 'Hello, !'], answer: 1, miss: ['name is not in the text. Its value is.', '', 'The rest of the sentence is printed too.', 'The value goes in where the name stands.'], why: 'The variable name holds what was typed, and its value goes into the sentence.' },
    },
    { t: 'breakit', id: 'judge', title: 'Hello, judge', say: 'A judge gives the input "Asha" and expects "Hello, Asha!" and nothing else.', stdin: 'Asha\n' },
    {
      t: 'make',
      id: 'welcome',
      title: 'Welcome to your city',
      task: 'Read the name of a city, and print `Welcome to Pune!` with that city in it.',
      tests: [
        { input: 'Pune\n', output: 'Welcome to Pune!\n' },
        { input: 'New Delhi\n', output: 'Welcome to New Delhi!\n' },
      ],
      hints: ['The program already reads the city. Only the print has to change.', 'Put "Welcome to " in front and "!" behind.', 'Mind the space after "to", and don\'t put one before the "!".'],
      slips: [
        { id: 'space', out: ['Welcome toPune!\n', 'Welcome toNew Delhi!\n'], say: 'The space after "to" is missing.' },
        { id: 'word', out: ['Welcome to city!\n', 'Welcome to city!\n'], say: 'city stands inside the text as a word. Put its value there.' },
        { id: 'loose', out: ['Welcome to Pune !\n', 'Welcome to New Delhi !\n'], say: 'There is a space in front of the !. It should follow the name directly.' },
      ],
    },
    {
      t: 'bridge',
      id: 'streams',
      title: 'In and out in another language',
      rows: [
        { id: 'line', name: 'Read a line' },
        { id: 'out', name: 'The answer' },
        { id: 'err', name: 'A note on the side' },
      ],
    },
    { t: 'check', ids: ['pio-st-three', 'pio-st-wait', 'pio-st-debug'] },
    {
      t: 'deeper',
      title: 'Input from a file',
      blocks: [
        { t: 'md', md: 'Every program starts with three open channels: **standard input**, **standard output** and **standard error**, the one for notes. The program doesn\'t know what they are connected to. You decide, when you start it:\n\n- `./hello < name.txt` takes the input from a file.\n- `./hello > out.txt` sends the answers to a file. Notes still go to the screen.\n- `./names | ./hello` feeds one program\'s answers to the next.\n\nA judge does exactly this with your program and its test files.' },
        { t: 'only', langs: ['js'], blocks: [{ t: 'md', md: 'The `0` stands for standard input. In a web page there is none: there, input comes from boxes and buttons.' }] },
        { t: 'only', langs: ['python'], blocks: [{ t: 'md', md: '`input("Your name? ")` prints the question for you. It is nice for people, and wrong for a judge.' }] },
      ],
    },
  ],
}

const lines: Page = {
  id: 'lines',
  title: 'Line by line',
  summary: 'Every read takes the next line. Watch out for what stays at its end.',
  blocks: [
    { t: 'viz', algo: 'pl-io-lines', caption: 'Enter is a character too. Some languages hand it to you, others drop it.' },
    { t: 'syntax', id: 'trim', title: 'Clean ends' },
    {
      t: 'lab',
      id: 'swap',
      title: 'Two cities',
      stdin: 'Pune\nGoa\n',
      ask: { q: 'The input is Pune, then Goa. What is printed?', options: ['Pune Goa', 'Pune, then Goa on a new line', 'Goa Pune', 'Goa Goa'], answer: 2, miss: ['That is the order of the input. Look at the order in the print.', 'Both go into one line, and b comes first.', '', 'a still holds Pune.'], why: 'The first line goes into a and the second into b. The program prints b first.' },
    },
    { t: 'breakit', id: 'greeting', title: 'A longer name', say: 'The input is "Asha Rao". It should print "Hello, Asha Rao!".', stdin: 'Asha Rao\n' },
    {
      t: 'make',
      id: 'surname',
      title: 'Surname first',
      task: 'Two lines come in: a first name and a surname. Print the surname, a comma, a space and the first name: `Rao, Asha`.',
      tests: [
        { input: 'Asha\nRao\n', output: 'Rao, Asha\n' },
        { input: 'Kabir\nMehta\n', output: 'Mehta, Kabir\n' },
      ],
      hints: ['Both lines are read already. Look only at the print.', 'Which variable has to come first now?', 'The comma stands right after the surname, and the space comes after the comma.'],
      slips: [
        { id: 'order', out: ['Asha, Rao\n', 'Kabir, Mehta\n'], say: 'The surname comes first.' },
        { id: 'comma', out: ['Rao , Asha\n', 'Mehta , Kabir\n'], say: 'There is a space in front of the comma. It belongs only after it.' },
        { id: 'tight', out: ['Rao,Asha\n', 'Mehta,Kabir\n'], say: 'The order is right. The space after the comma is missing.' },
      ],
    },
    {
      t: 'bridge',
      id: 'lines',
      title: 'Lines in another language',
      rows: [
        { id: 'kept', name: 'The line end' },
        { id: 'trim', name: 'Clean the ends' },
        { id: 'end', name: 'No line left' },
      ],
    },
    { t: 'check', ids: ['pio-ln-order', 'pio-ln-empty', 'pio-ln-yes'] },
    {
      t: 'deeper',
      title: 'Lines from Windows',
      blocks: [
        { t: 'md', md: 'Files made on Windows end each line with *two* characters, `\\r` and `\\n`. On a Linux judge the `\\r` can stay behind, invisible, and then "yes" is not equal to "yes". When a comparison fails for no reason, print the length of the text.' },
        { t: 'only', langs: ['c'], blocks: [{ t: 'md', md: '`strcspn(s, "\\r\\n")` cuts at either of them. Never use `gets`: it can write past the end of your array, and C11 removed it.' }] },
        { t: 'only', langs: ['go'], blocks: [{ t: 'md', md: 'A `bufio.Scanner` drops both characters. A line longer than 64 KB needs a larger buffer: `in.Buffer(…)`.' }] },
        { t: 'only', langs: ['js'], blocks: [{ t: 'md', md: 'After the last line end, `split` leaves one empty text. Two lines give you three pieces.' }] },
        { t: 'only', langs: ['rust'], blocks: [{ t: 'md', md: '`read_line` *adds* to the text. If you use the same variable twice, call `line.clear()` in between.' }] },
        { t: 'only', langs: ['java', 'python', 'cpp'], blocks: [{ t: 'md', md: 'To read all lines until none is left, you need a loop. It waits for you in "Loops".' }] },
      ],
    },
  ],
}

const numbers: Page = {
  id: 'numbers',
  title: 'Reading numbers',
  summary: 'What is typed is text, not a number.',
  blocks: [
    { t: 'viz', algo: 'pl-io-numbers', caption: 'Spaces and line ends stand between the numbers. They are not part of them.' },
    { t: 'syntax', id: 'read-int', title: 'Read one number' },
    { t: 'syntax', id: 'read-two', title: 'Two numbers on one line' },
    {
      t: 'lab',
      id: 'add',
      title: 'Add them',
      stdin: '12 30\n',
      ask: { q: 'The input is 12 30. What is printed?', options: ['1230', '12 30', '12', '42'], answer: 3, miss: ['That joins two texts. These are numbers.', 'That is the input. The program prints a sum.', 'The second number is read as well.', ''], why: 'Both were turned into numbers, so + adds them.' },
    },
    { t: 'breakit', id: 'text-sum', title: 'Four plus five', say: 'The input is "4 5". It should print 9.', stdin: '4 5\n' },
    { t: 'arrange', id: 'double', title: 'Twice as much', goal: 'Read a number, double it, print it. For 21 it prints 42.', stdin: '21\n' },
    {
      t: 'make',
      id: 'area',
      title: 'Any rectangle',
      task: 'The program knows only one rectangle. Read the width and the height from **one line** instead, and print the area.',
      tests: [
        { input: '3 4\n', output: '12\n' },
        { input: '10 25\n', output: '250\n' },
      ],
      hints: ['The last line can stay. Only the way width and height get their values changes.', 'The syntax card above reads two numbers from one line.', 'The program under "Add them" reads two numbers from one line. Use the same lines, with your names.'],
      slips: [
        { id: 'sum', out: ['7\n', '35\n'], say: 'You added the sides. An area is one times the other.' },
        { id: 'square', out: ['9\n', '100\n'], say: 'You used the width twice. The second one is the height.' },
      ],
    },
    {
      t: 'bridge',
      id: 'numbers',
      title: 'Numbers in another language',
      rows: [
        { id: 'one', name: 'One number' },
        { id: 'two', name: 'Two on a line' },
        { id: 'bad', name: 'If it is no number' },
        { id: 'then', name: 'A line after a number' },
      ],
    },
    { t: 'check', ids: ['pio-num-text', 'pio-num-spaces', 'pio-num-left'] },
    {
      t: 'deeper',
      title: 'A number, then a name',
      blocks: [
        { t: 'only', langs: ['c', 'cpp', 'java'], blocks: [{ t: 'md', md: 'Reading a number stops *before* the line end. If you read a whole line next, it finds only that line end, and gives you an empty text. It is the most common input mistake in your language. The bridge shows the way out: skip the line end first.' }] },
        { t: 'only', langs: ['python', 'js', 'rust'], blocks: [{ t: 'md', md: 'You read whole lines and cut them up yourself, so nothing is ever left behind. In other languages that is the most common input mistake.' }] },
        { t: 'only', langs: ['go'], blocks: [{ t: 'md', md: 'Don\'t mix `fmt.Scan` and a `bufio` reader on the same input: the reader may already have taken more than one line.' }] },
        { t: 'only', langs: ['c', 'go'], blocks: [{ t: 'md', md: 'The `&` means "the place of this variable in memory". The read needs the place, so that it can put the value there. More in "Pointers and references".' }] },
      ],
    },
  ],
}

const printing: Page = {
  id: 'printing',
  title: 'Printing exactly',
  summary: 'Tidy columns, and spaces only where they belong.',
  blocks: [
    { t: 'viz', algo: 'pl-io-width', caption: 'Tables, bills and scoreboards line up because every value gets the same width.' },
    { t: 'syntax', id: 'width', title: 'Give it a width' },
    {
      t: 'lab',
      id: 'brackets',
      title: '42 in four places',
      ask: { q: 'What is printed between the brackets?', options: ['[  42]', '[42  ]', '[0042]', '[42]'], answer: 0, miss: ['', 'A number goes to the right end, so the spaces come first.', 'The empty places are filled with spaces, not with zeros.', 'The width is 4, and 42 takes only 2 of them.'], why: 'Numbers are pushed to the right end. Two spaces fill the other two places.' },
    },
    { t: 'breakit', id: 'one-space', title: 'Three and four', say: 'It should print "3 4".' },
    {
      t: 'make',
      id: 'column',
      title: 'A neat column',
      task: 'Print the three numbers under each other, each **5** places wide, so that the last digits line up.',
      tests: [
        { input: '5 50 500\n', output: '    5\n   50\n  500\n' },
        { input: '1 22 333\n', output: '    1\n   22\n  333\n' },
        { input: '1234 7 99\n', output: ' 1234\n    7\n   99\n' },
      ],
      exact: true,
      hints: ['The syntax card uses 4 places. You need 5.', 'Do it for all three prints.', 'Don\'t type the spaces yourself: the width adds the right number.'],
      slips: [
        { id: 'narrow', out: ['   5\n  50\n 500\n', '   1\n  22\n 333\n', '1234\n   7\n  99\n'], say: 'They line up, but each is one place short. The width is 5.' },
        { id: 'left', out: ['5    \n50   \n500  \n', '1    \n22   \n333  \n', '1234 \n7    \n99   \n'], say: 'They start at the left. Numbers are pushed to the right end.' },
      ],
    },
    {
      t: 'bridge',
      id: 'printing',
      title: 'Printing in another language',
      rows: [
        { id: 'stay', name: 'Stay on the line' },
        { id: 'between', name: 'Two values' },
        { id: 'width', name: '4 places wide' },
      ],
    },
    { t: 'check', ids: ['pio-pr-many', 'pio-pr-wide', 'pio-pr-judge'] },
    {
      t: 'deeper',
      title: 'When the question appears too late',
      blocks: [
        { t: 'md', md: 'A question such as `Your age: ` has no line end, so your program may keep it back for a while and wait for the answer first. Tell it to hand over at once. The next page shows how, and why it waits.' },
        { t: 'only', langs: ['go'], blocks: [{ t: 'md', md: '`fmt.Print` adds a space between two values only if neither is a text. `fmt.Println` always does. When every space counts, use `Printf`.' }] },
        { t: 'only', langs: ['cpp'], blocks: [{ t: 'md', md: '`std::setw` holds for one value only. `std::left`, `std::setfill` and `std::fixed` stay on.' }] },
        { t: 'only', langs: ['python'], blocks: [{ t: 'md', md: '`print(a, b, sep="-")` changes what stands between the values, and `end=""` what comes after them.' }] },
        { t: 'only', langs: ['c', 'java', 'js', 'rust'], blocks: [{ t: 'md', md: 'A value wider than its places is never cut: the column just gets wider on that line.' }] },
      ],
    },
  ],
}

const fast: Page = {
  id: 'fast',
  title: 'When there is a lot of it',
  summary: 'Why printing can be the slowest part of a program, and the fast way.',
  blocks: [
    { t: 'viz', algo: 'pl-io-buffer', caption: 'The trip is what costs time, not the text. So send one full box.' },
    { t: 'syntax', id: 'fast', title: 'The fast way' },
    {
      t: 'lab',
      id: 'template',
      title: 'A start for every contest',
      stdin: '5 7\n',
      ask: { q: 'The input is 5 7. What is printed?', options: ['12', '35', '57', 'Nothing'], answer: 1, miss: ['That is 5 + 7. Look at the sign in the middle.', '', 'Both are numbers here, so they are not joined.', 'What was collected is sent at the end.'], why: 'Only the way in and out is new. In the middle it still multiplies: 5 * 7.' },
    },
    { t: 'breakit', id: 'flush', title: 'Five times seven', say: 'The input is "5 7", and it should print 35.', stdin: '5 7\n' },
    { t: 'arrange', id: 'multiply', title: 'Read, work out, hand over', goal: 'Read two numbers and print them multiplied. For 6 and 7 it prints 42.', stdin: '6 7\n' },
    {
      t: 'make',
      id: 'three',
      title: 'Add and hand over',
      task: 'The three numbers are read the fast way already. Print their **sum** the fast way too. They can be as large as 2 billion each.',
      tests: [
        { input: '1 2 3\n', output: '6\n' },
        { input: '2000000000 2000000000 2000000000\n', output: '6000000000\n' },
      ],
      hints: ['The syntax card has the fast way to print in your language.', 'Look at "A start for every contest": its last lines do what you need.', 'If your language collects in a box of its own, hand the box over at the end.'],
      slips: [
        { id: 'no-flush', out: ['', ''], say: 'Nothing came out. The answer is still waiting in the box: hand it over at the end.', langs: ['java', 'go'] },
        { id: 'two', out: ['3\n', '4000000000\n'], say: 'One of the three numbers is not in the sum.' },
        { id: 'average', out: ['2\n', '2000000000\n'], say: 'That is the average. The task wants the sum.' },
        { id: 'small', out: ['6\n', '1705032704\n'], say: 'Small numbers work. 6 billion does not fit into 32 bits, so the front of it is lost.', langs: ['c', 'cpp', 'java', 'go', 'rust'] },
      ],
    },
    {
      t: 'bridge',
      id: 'fast',
      title: 'Fast in another language',
      rows: [
        { id: 'read', name: 'Fast reading' },
        { id: 'write', name: 'Fast printing' },
        { id: 'now', name: 'Hand it over now' },
      ],
    },
    { t: 'check', ids: ['pio-fast-why', 'pio-fast-flush', 'pio-fast-when'] },
    {
      t: 'deeper',
      title: 'How much faster, and our sources',
      blocks: [
        { t: 'only', langs: ['cpp'], blocks: [{ t: 'md', md: 'On our machine, reading a million numbers took about 0.3 seconds, and 0.06 with the two fast lines. Printing them with `std::endl` took about 0.3, and 0.05 with `"\\n"`. After `sync_with_stdio(false)`, don\'t mix `cout` with `printf`: they no longer keep in step.' }] },
        { t: 'only', langs: ['java'], blocks: [{ t: 'md', md: 'On our machine, reading a million numbers took about 0.55 seconds with `Scanner`, and 0.2 with `BufferedReader` and `StringTokenizer`.' }] },
        { t: 'only', langs: ['python'], blocks: [{ t: 'md', md: 'On our machine, reading a million lines with `input()` took about 0.5 seconds, and 0.15 when everything was read at once.' }] },
        { t: 'only', langs: ['c'], blocks: [{ t: 'md', md: '`printf` already collects. When the output is the screen, it hands over at every line end; when it is a file or a judge, only when the box is full.' }] },
        { t: 'only', langs: ['go', 'rust'], blocks: [{ t: 'md', md: 'Plain printing makes a trip for every line. That is fine for ten lines, and slow for a million.' }] },
        { t: 'only', langs: ['js'], blocks: [{ t: 'md', md: 'Collect the lines in a list, and print them with one `console.log` at the end.' }] },
        {
          t: 'md',
          md: `**Sources** for this topic, explained in our own words:

- Kernighan & Ritchie, *The C Programming Language* (2e), ch. 1.5 and 7. Stroustrup, *A Tour of C++* (3e), ch. 11. Bryant & O'Hallaron, *Computer Systems* (3e), ch. 10. Donovan & Kernighan, *The Go Programming Language*, ch. 1.3. Klabnik & Nichols, *The Rust Programming Language*, ch. 2.
- Official: the C17 standard (7.21), the Java API (Scanner, BufferedReader, PrintWriter), the Python Library Reference (input, print, sys), the Node.js documentation (fs), the Go packages fmt and bufio, and the Rust module std::io.`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [streams, lines, numbers, printing, fast]
