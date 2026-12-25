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
    {
      t: 'start',
      title: 'One program for everybody',
      scene: 'A ticket machine asks: where to? You press Pune and get a ticket to Pune. The next traveller presses Goa. Nobody rebuilt the machine in between.',
      before: 'You could write the name Asha into the program and print a greeting.',
      trouble: 'Then it greets only Asha. For Ravi you change the program and run it again.',
      idea: 'Let the program **read** the value while it runs. The same program then works for everybody.',
      like: [
        ['keyboard', 'Pressing “Pune”', 'the **input**'],
        ['clock', 'The machine waits for you', 'a **read** waits for Enter'],
        ['ticket', 'The printed ticket', 'the **output**'],
      ],
      terms: [
        ['Input', 'What a program is given while it runs.'],
        ['Output', 'What it gives back.'],
      ],
    },
    { t: 'viz', algo: 'pl-io-story-machine', caption: 'Send other people to other cities. Nobody opens the machine.' },
    {
      t: 'reason',
      steps: [
        ['What is the same for every traveller?', 'The machine, the question, and how a ticket looks.'],
        ['What is different?', 'One thing: the city. And the builder could not know it when the machine was made.'],
        ['So where can the city come from?', 'From the traveller, at the moment they stand there. The machine has to ask and wait.'],
        ['What does it do with the answer?', 'It remembers it under a name, “where to”, and puts that into the ticket. It never needs to know the name of the traveller.'],
        ['What are these two ways called?', 'What goes into a running program is its **input**. What it gives back is its **output**.'],
      ],
    },
    { t: 'viz', algo: 'pl-io-streams', caption: 'Type another name and run it again.' },
    { t: 'syntax', id: 'read-line', title: 'Read one line' },
    {
      t: 'recipe',
      title: 'Read, work, answer',
      steps: [
        ['Read the input into a variable.', 'Without a name, what was typed is lost.'],
        ['Work with the name.', 'You don’t know the value while you write the program.'],
        ['Print the answer and nothing else.', 'Another program may read it, and it takes every word as part of the answer.'],
      ],
    },
    { t: 'only', langs: ['c'], blocks: [{ t: 'md', md: '`if (…) return 1;` stops the program when there is nothing to read. You meet `if` soon.' }] },
    {
      t: 'lab',
      id: 'greet',
      title: 'Hello, you',
      stdin: 'Asha\n',
      ask: { q: 'The input is Asha. What is printed?', options: ['Hello, name!', 'Hello, Asha!', 'Asha', 'Hello, !'], answer: 1, miss: ['name is not in the text. Its value is.', '', 'The rest of the sentence is printed too.', 'The value goes in where the name stands.'], why: 'The variable name holds what was typed, and its value goes into the sentence.' },
    },
    {
      t: 'worked',
      title: 'From the key to the greeting',
      goal: 'Somebody types Asha and presses Enter.',
      lab: 'greet',
      rows: [
        { do: 'The program starts, reaches the read, and waits.' },
        { do: '`Asha` comes in and gets a name.', now: { name: 'Asha' } },
        { do: 'The value goes into the gap in the sentence.', now: { name: 'Asha' }, out: 'Hello, Asha!' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'What is input, what is output?',
          ask: 'A calculator: you press 6 × 7 and see 42. A lift: you press 4 and it goes up. Name both parts.',
          work: ['Calculator: the keys go in, 42 comes out.', 'Lift: the button goes in, the ride comes out.'],
          answer: 'Whatever you give is input, whatever you get is output. It doesn’t have to be text.',
        },
        {
          title: 'The same program, another name',
          ask: 'Follow the greeting once more, now with Om. Which steps are different?',
          algo: 'pl-io-streams',
          input: { name: 'Om' },
          answer: 'None. The steps are the same, only the value is another one. That is the whole point.',
        },
        {
          title: 'Fixed or read?',
          ask: 'A ticket program knows the price, 20, and needs the number of people. Which of them should be read?',
          work: ['The price is the same for everybody today: store it once.', 'The number of people changes with every group: read it.'],
          answer: 'Only the number of people. Read what you can’t know beforehand.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Tools that work together', 'On Linux, `ls | sort` hands the output of `ls` to `sort` as its input.'],
        ['Programming contests', 'A judge gives your program many inputs and compares every output.'],
      ],
      avoid: [
        'Values that stay the same, such as the 7 days of a week. Give them a name in the program.',
      ],
    },
    { t: 'breakit', id: 'judge', title: 'Hello, judge', say: 'A judge gives the input "Asha" and expects "Hello, Asha!" and nothing else.', stdin: 'Asha\n' },
    {
      t: 'recap',
      mistakes: [
        ['Thinking the program hangs.', 'Nothing moves on the screen.', 'It waits for you. Type the value and press Enter.'],
        ['Trying only one input.', 'It works for Asha and fails for the next one.', 'Try a short value, a long one and an odd one.'],
      ],
      points: [
        'Input goes in while the program runs.',
        'A read waits until something comes.',
        'Output is the answer, and only the answer.',
        'One program, many inputs.',
      ],
    },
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
    {
      t: 'start',
      title: 'One line, then the next',
      scene: 'A paper form has two lines: the first name on top, the surname below. The clerk copies the top line, then the one under it.',
      before: 'You could take in everything that was typed as one long text.',
      trouble: 'Then both names stick together, with an Enter between them, and you have to cut them apart yourself.',
      idea: 'Read **one line at a time**. Each read takes the next one. Then see whether the line end came along.',
      like: [
        ['note', 'The top line of the form', 'the **first read**'],
        ['page', 'The line below it', 'the **second read**'],
        ['keyboard', 'Enter, pressed after each line', 'the **line end**, `\\n`'],
      ],
    },
    { t: 'viz', algo: 'pl-io-story-clerk', caption: 'The clerk doesn’t count letters. The mark says where to stop.' },
    {
      t: 'reason',
      steps: [
        ['What arrives when someone fills in the form?', 'One row of keys, in the order they were pressed. Enter is one of them.'],
        ['How do I know where the first name ends?', 'Not by its length, because that is different each time. By the Enter that follows it.'],
        ['Is the Enter part of the name?', 'No. It is a sign between two lines. If I keep it, the name is one character too long.'],
        ['Where does the second look begin?', 'Behind the mark. What I have taken is gone, so the next look finds the next line.'],
        ['What is this way of reading called?', { any: 'Reading **line by line**. Each read takes everything up to the next `\\n`.', js: 'Reading **line by line**. In JavaScript you often take in everything and cut it at each `\\n`.' }],
      ],
    },
    { t: 'viz', algo: 'pl-io-lines', caption: 'Enter is a character too. Some languages hand it to you, others drop it.' },
    { t: 'syntax', id: 'trim', title: 'Clean ends' },
    {
      t: 'recipe',
      title: 'How to read line by line',
      steps: [
        [{ any: 'Read one line into one variable.', js: 'Cut the input at the line ends, and take the first line.' }, { any: 'The next read goes on where this one stopped.', js: 'You get a list of lines, and the first has number 0.' }],
        [{ any: 'Know what happens to the line end.', c: 'Cut off the line end.', rust: 'Cut off the line end.' }, { any: 'Your read has already taken it away.', js: 'The cut has already taken it away.', c: 'This read leaves it on the text, and it would start a new line in your output.', rust: 'This read leaves it on the text, and it would start a new line in your output.' }],
        ['Name the variable after what the line holds.', '`city` tells you which line it was. `s2` does not.'],
        ['Read in the order of the input.', 'The first line comes first, whatever you need it for.'],
      ],
    },
    {
      t: 'lab',
      id: 'swap',
      title: 'Two cities',
      stdin: 'Pune\nGoa\n',
      ask: { q: 'The input is Pune, then Goa. What is printed?', options: ['Pune Goa', 'Pune, then Goa on a new line', 'Goa Pune', 'Goa Goa'], answer: 2, miss: ['That is the order of the input. Look at the order in the print.', 'Both go into one line, and b comes first.', '', 'a still holds Pune.'], why: 'The first line goes into a and the second into b. The program prints b first.' },
    },
    {
      t: 'worked',
      title: 'Two reads, one after the other',
      goal: 'Two cities come in. The second is printed first.',
      lab: 'swap',
      rows: [
        { do: 'The first line goes into a.', now: { a: 'Pune' } },
        { do: 'The next line goes into b.', now: { a: 'Pune', b: 'Goa' } },
        { do: 'Print b, a space, then a.', now: { a: 'Pune', b: 'Goa' }, out: 'Goa Pune' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A shopping list',
          ask: 'The input has three lines: `milk`, `rice`, `tea`. You read twice. What have you got, and what is still waiting?',
          work: ['The first read takes `milk`.', 'The second takes `rice`.', 'Nobody asked for the third line.'],
          answer: '`milk` and `rice`. `tea` waits for a third read, and no one complains.',
        },
        {
          title: 'A name with a space',
          ask: 'The line is `Asha Rao`. You read one line. Do you get `Asha` or the whole name?',
          work: ['A line ends at Enter.', 'The space in the middle is a character like any other.'],
          answer: 'The whole name. A space ends a word, not a line.',
        },
        {
          title: 'Only Enter was pressed',
          ask: 'Someone leaves the line empty and presses Enter. What does your variable hold?',
          work: ['Everything up to the mark is taken.', 'There was nothing in front of the mark.'],
          answer: 'An empty text, once the line end is off. That is an answer too, so think about what your program does with it.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Names and addresses', 'They have spaces in them, so you want the whole line.'],
        ['Sorting a list', 'The tool `sort` treats each line of a file as one item.'],
      ],
      avoid: [
        'Several numbers on one line. Cut that line at the spaces, as the next page shows.',
      ],
    },
    { t: 'breakit', id: 'greeting', title: 'A longer name', say: 'The input is "Asha Rao". It should print "Hello, Asha Rao!".', stdin: 'Asha Rao\n' },
    {
      t: 'recap',
      mistakes: [
        ['Comparing a line that still has its line end.', 'The right answer is refused: `yes\\n` is not `yes`.', 'Cut off the ends first, then compare.'],
        ['Reading in the order you print.', 'The surname stands where the first name should be.', 'Read in the order of the input, print in any order.'],
      ],
      points: [
        'Every read takes the next line.',
        'Enter is a character: `\\n`.',
        'Take the line end off before you print or compare.',
        'Read in the order of the input.',
      ],
    },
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
    {
      t: 'start',
      title: 'Digits are not yet a number',
      scene: 'Two parcels weigh 12 and 30 kilos. You read the weights out over the phone, and your friend writes them down. Can the paper add them?',
      before: 'You could use what was typed just as it is.',
      trouble: { any: '12 and 30 are only characters then. Put together they read `1230`.', c: '12 and 30 are only characters then, and the compiler won’t add two texts.', rust: '12 and 30 are only characters then, and the compiler won’t add those.' },
      idea: 'What is typed is **text**. Cut it at the spaces, and turn each piece into a number before you calculate.',
      like: [
        ['phone', '“One, two. Three, zero.”', 'the **text** `12 30`'],
        ['scissors', 'The pause between them', 'the **space**, where you cut'],
        ['scale', 'Two weights you can add', 'the **numbers** 12 and 30'],
      ],
    },
    { t: 'viz', algo: 'pl-io-story-phone', caption: 'Watch the 1 become a 12 when the 2 is heard.' },
    {
      t: 'reason',
      steps: [
        ['What does my friend hear?', 'Single sounds: one, two, a pause, three, zero. Not twelve and thirty.'],
        ['How do they know that “one, two” is one number?', 'There was no pause between them. The pause says: this number is finished.'],
        ['How do “one, two” become twelve?', 'The 1 moves up to the tens when another digit follows. Ten times the old, plus the new.'],
        ['When can they add?', 'Only when both numbers are ready. Adding the sounds makes no sense.'],
        ['Is it the same for a program?', 'Yes. The keyboard sends characters, and a space is the pause. First cut, then convert.'],
        ['What is that work called?', 'Cutting a text into pieces is **splitting**. Making a number from its digits is **parsing**.'],
      ],
    },
    { t: 'viz', algo: 'pl-io-numbers', caption: 'Spaces and line ends stand between the numbers. They are not part of them.' },
    { t: 'syntax', id: 'read-int', title: 'Read one number' },
    { t: 'syntax', id: 'read-two', title: 'Two numbers on one line' },
    {
      t: 'recipe',
      title: 'How to read numbers',
      steps: [
        ['Look at the input first. How many numbers, and on which lines?', 'Your reads have to match it.'],
        ['Cut it at the spaces.', { any: 'A piece with a space in it is no number.', c: '`scanf` does this for you.', cpp: '`std::cin >>` does this for you.', java: '`nextInt` does this for you.', go: '`fmt.Scan` does this for you.' }],
        ['Turn each piece into a number.', { any: 'Only then does + add.', c: '`%d` does it.', cpp: 'The type of the variable says how: `int` or `double`.', java: '`nextInt` gives an `int`, not a text.', go: 'The type of the variable says how: `int` or `float64`.' }],
        ['Choose whole or decimal.', '“72.5” is not a whole number.'],
      ],
    },
    {
      t: 'lab',
      id: 'add',
      title: 'Add them',
      stdin: '12 30\n',
      ask: { q: 'The input is 12 30. What is printed?', options: ['1230', '12 30', '12', '42'], answer: 3, miss: ['That joins two texts. These are numbers.', 'That is the input. The program prints a sum.', 'The second number is read as well.', ''], why: 'Both were turned into numbers, so + adds them.' },
    },
    {
      t: 'worked',
      title: 'From five characters to 42',
      goal: 'The input is one line: `12 30`.',
      lab: 'add',
      rows: [
        { do: 'The line comes in as text, five characters long.' },
        { do: 'The first piece becomes a number.', now: { a: '12' } },
        { do: 'So does the second.', now: { a: '12', b: '30' } },
        { do: 'Now + adds.', now: { a: '12', b: '30' }, out: '42' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Three on one line',
          ask: 'The line is `5 12 100`. How many characters are there, and how many numbers?',
          work: ['1 digit, a space, 2 digits, a space, 3 digits: 8 characters.', 'Two spaces cut the line into three pieces.'],
          answer: '8 characters, 3 numbers.',
        },
        {
          title: 'A number you don’t convert',
          ask: 'The input is a PIN code, `0420`. Should it become a number?',
          work: ['As a number it would be 420, and the 0 is gone.', 'Nobody adds PIN codes.'],
          answer: 'No, leave it as text. Convert only what you calculate with.',
        },
        {
          title: 'It looks like a number',
          ask: 'Which of these can become a whole number: `42`, `-7`, `4 2`, `12a`?',
          work: ['`42` and `-7`: yes, a minus in front is allowed.', '`4 2` has a space: these are two numbers.', '`12a` has a letter in it: as a whole it is no number.'],
          answer: 'The first two. Look at the whole piece, not only at its beginning.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Forms and calculators', 'Every amount is typed as characters first.'],
        ['Tables of measurements', 'One line for each day, one number for each hour: read, cut, convert.'],
      ],
      avoid: [
        'Phone numbers and PIN codes. You never add them, and as a number 0471 loses its 0.',
      ],
    },
    { t: 'breakit', id: 'text-sum', title: 'Four plus five', say: 'The input is "4 5". It should print 9.', stdin: '4 5\n' },
    {
      t: 'recap',
      mistakes: [
        ['Expecting “12 kg” to be a number.', { any: 'An error, or no number at all.', c: 'You get 12, and “kg” waits for the next read.', cpp: 'You get 12, and “kg” waits for the next read.', go: 'You get 12, and “kg” waits for the next read.', java: 'You get 12, and “kg” waits for the next read.' }, 'Cut off everything that isn’t part of the number.'],
        ['Reading 72.5 as a whole number.', { any: 'An error, or 72 with the rest left over.', js: 'Nothing in JavaScript: `Number` reads both kinds.' }, { any: 'Use the decimal type.', js: 'In other languages, use the decimal type.' }],
      ],
      points: [
        'What is typed is text.',
        'Cut at the spaces, then convert.',
        'Whole or decimal: decide before you read.',
        'A “number” you never calculate with stays a text.',
      ],
    },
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
    {
      t: 'start',
      title: 'Digits under digits',
      scene: 'A bill lists 7, 42 and 365 under each other, all starting at the left. The 7 stands above the 3. Who can add that up?',
      before: 'You could type spaces in front of each number until it looks right.',
      trouble: 'It looks right for 7 and 42. Then 1200 comes, and the column is crooked again.',
      idea: 'Give every value the **same width**. The computer fills up with spaces, and the last digits stand under each other.',
      like: [
        ['grid', 'Squared paper, a square for each digit', 'the **width**'],
        ['square', 'Empty squares in front', '**spaces** that fill up'],
        ['receipt', 'The neat column on the bill', 'the printed **lines**'],
      ],
    },
    { t: 'viz', algo: 'pl-io-story-bill', caption: 'Add a price with four digits, and every line gets wider.' },
    {
      t: 'reason',
      steps: [
        ['Why can’t I add these numbers up quickly?', 'The 7 stands above the 3 of 365. But it is a 7 of the ones, and the 3 is a 3 of the hundreds.'],
        ['What should stand under what?', 'Ones under ones. So the last digits have to be in one column.'],
        ['How far does each number move, then?', 'As far as it is shorter than the longest. 7 has one digit, 365 has three: two empty squares.'],
        ['Must I count that for each line?', 'No. If I say “every line is three squares wide”, the empty squares follow by themselves.'],
        ['What is that called?', 'Printing with a fixed **width**. The computer fills up with spaces, on the left for numbers.'],
      ],
    },
    { t: 'viz', algo: 'pl-io-width', caption: 'Tables, bills and scoreboards line up because every value gets the same width.' },
    { t: 'syntax', id: 'width', title: 'Give it a width' },
    {
      t: 'recipe',
      title: 'How to print a neat column',
      steps: [
        ['Find the longest value that can come.', 'It decides the width.'],
        ['Print every value with this width.', 'One rule for all lines, so nothing has to be counted by hand.'],
        ['Numbers to the right, names to the left.', 'Ones stand under ones, so the larger number shows at once. Names are read from the first letter.'],
        ['Look at the spaces, too.', 'You can’t see one at the end of a line, but another program can.'],
      ],
    },
    {
      t: 'lab',
      id: 'brackets',
      title: '42 in four places',
      ask: { q: 'What is printed between the brackets?', options: ['[  42]', '[42  ]', '[0042]', '[42]'], answer: 0, miss: ['', 'A number goes to the right end, so the spaces come first.', 'The empty places are filled with spaces, not with zeros.', 'The width is 4, and 42 takes only 2 of them.'], why: 'Numbers are pushed to the right end. Two spaces fill the other two places.' },
    },
    {
      t: 'worked',
      title: 'Where the two spaces come from',
      goal: 'Print 42 in a field of four places.',
      lab: 'brackets',
      rows: [
        { do: '42 has two digits. The field has four places.' },
        { do: 'Two are left over, so two spaces go in front.' },
        { do: 'The brackets show where the field begins and ends.', out: '[  42]' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'How many spaces?',
          ask: 'You print 8, 64 and 1200 with a width of 6. How many spaces stand in front of each?',
          work: ['8 has 1 digit: 6 − 1 is 5.', '64 has 2: 4 spaces.', '1200 has 4: 2 spaces.'],
          answer: '5, 4 and 2. Each line is 6 places long.',
        },
        {
          title: 'Names and marks',
          ask: 'A list has `Om` and `Ravindra`, each with marks. Which width for the names, and on which side do they stand?',
          work: ['The longest name has 8 letters.', 'Names are read from the front, so they start at the left.', 'The spaces come behind them, and then the marks.'],
          answer: 'At least 8, at the left. Behind `Om` come six spaces, so the marks begin in the same column.',
        },
        {
          title: 'Too long for its place',
          ask: 'What happens when 12345 is printed with a width of 3?',
          work: ['It needs five places.', 'Cutting it would print a wrong number.'],
          answer: 'All five digits appear, and the column is crooked in that line. A width is the least room, not the most.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Lists of files', '`ls -l` puts the sizes of all files in one column.'],
        ['Money', 'A width and two decimals: 7.50 stands right under 120.00.'],
      ],
      avoid: [
        'Output for another program. It wants the values with a space or a comma between them, not a picture.',
      ],
    },
    { t: 'breakit', id: 'one-space', title: 'Three and four', say: 'It should print "3 4".' },
    {
      t: 'recap',
      mistakes: [
        ['Choosing a field that is too narrow.', 'The number is printed in full, and pushes the rest to the right.', 'Take the width of the longest value.'],
        ['Lining up with tabs.', 'One long name jumps a stop further, and the column breaks.', 'Use a width.'],
      ],
      points: [
        'The same width for every line.',
        'Spaces fill up the places in front.',
        'Numbers right, names left.',
        'A value that is too long is never cut.',
      ],
    },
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
    {
      t: 'start',
      title: 'One brick at a time?',
      scene: 'A hundred bricks lie across the road. Carry one at a time, and you walk a hundred times. With a cart you go twice.',
      before: 'You could print every line on its own, as on the pages before.',
      trouble: 'With a million lines the time goes into the trips, not into your work.',
      idea: 'Collect the text in a **buffer** and hand it over in large pieces. Take the input in large pieces too.',
      like: [
        ['truck', 'The cart', 'the **buffer**'],
        ['route', 'One trip across the road', 'one call to the **operating system**'],
        ['opened', 'Emptying the cart at the end', 'the **flush**'],
      ],
      terms: [
        ['Buffer', 'A piece of memory where text waits until there is more of it.'],
        ['Flush', 'Handing over what is still waiting.'],
        ['Operating system', 'The program that runs all the others, such as Linux or Windows.'],
      ],
    },
    { t: 'viz', algo: 'pl-io-story-bricks', caption: 'Give the cart room for 1 brick, with 5 bricks. Now it helps nobody.' },
    {
      t: 'reason',
      steps: [
        ['What costs time here?', 'Not the bricks. Lifting ten or one on to the cart hardly matters. The way across does.'],
        ['How often do I walk?', 'Once for every load. With one brick at a time, as often as there are bricks.'],
        ['How can I walk less and carry the same?', 'Wait on this side until the cart is full. Then one walk moves many.'],
        ['What do I have to remember at the end?', 'The last load. It may be half empty, and it still has to go, or those bricks never arrive.'],
        ['What are the bricks and the road in a program?', 'The bricks are pieces of text, the road is the way to the operating system. The cart is a **buffer**, and the last trip is the **flush**.'],
      ],
    },
    { t: 'viz', algo: 'pl-io-buffer', caption: 'The trip is what costs time, not the text. So send one full box.' },
    { t: 'syntax', id: 'fast', title: 'The fast way' },
    {
      t: 'recipe',
      title: 'How to handle a lot of data',
      steps: [
        ['Read in large pieces.', 'A few trips instead of one for every number.'],
        ['Work as always.', 'Only the way in and the way out change.'],
        ['Collect the output.', 'Text in memory costs almost nothing.'],
        [{ any: 'Let it go at the end.', java: 'Flush at the end.', go: 'Flush at the end.' }, { any: 'When the program ends normally, what is still waiting is handed over by itself.', java: 'What still waits in the buffer is lost when the program ends.', go: 'What still waits in the buffer is lost when the program ends.' }],
      ],
    },
    {
      t: 'lab',
      id: 'template',
      title: 'A start for every contest',
      stdin: '5 7\n',
      ask: { q: 'The input is 5 7. What is printed?', options: ['12', '35', '57', 'Nothing'], answer: 1, miss: ['That is 5 + 7. Look at the sign in the middle.', '', 'Both are numbers here, so they are not joined.', 'What was collected is sent at the end.'], why: 'Only the way in and out is new. In the middle it still multiplies: 5 * 7.' },
    },
    {
      t: 'worked',
      title: 'In at once, out at once',
      goal: 'The input is `5 7`. Only the way in and out is new.',
      lab: 'template',
      rows: [
        { do: 'The input is taken in as one piece, and cut at the space.', now: { a: '5', b: '7' } },
        { do: 'Work as always: 5 × 7 is 35.', now: { a: '5', b: '7' } },
        { do: 'The answer goes into the buffer, and the buffer goes out.', now: { a: '5', b: '7' }, out: '35' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Post for one street',
          ask: 'A postman has 60 letters for one street, two hours away. He takes one letter at a time. How long does he travel?',
          work: ['Each letter: two hours there and two back.', '60 × 4 is 240 hours.', 'With one bag it would be 4 hours.'],
          answer: '240 hours or 4. Putting a letter into the box took seconds either way.',
        },
        {
          title: 'How many trips?',
          ask: 'A program prints 1000 lines of 40 bytes. The buffer holds 8000 bytes. How many trips are that?',
          work: ['1000 × 40 is 40000 bytes.', '8000 fits into 40000 five times.'],
          answer: '5 trips and not 1000.',
        },
        {
          title: 'When waiting is wrong',
          ask: 'A program prints “Are you sure?” and waits for an answer. Should that text stay in the buffer?',
          work: ['The buffer is not full, so nothing would be sent.', 'The person sees nothing, and the program waits for them.'],
          answer: 'No. Before a program waits for a person, everything must be on the screen: flush first.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Printing into a file', 'C’s `printf` collects by itself when the output goes into a file and not to a screen.'],
        ['Contests with long inputs', 'Hundreds of thousands of numbers, and only a second or two.'],
      ],
      avoid: [
        'A program that talks with a person. The question must appear at once, not at the end.',
      ],
    },
    { t: 'breakit', id: 'flush', title: 'Five times seven', say: 'The input is "5 7", and it should print 35.', stdin: '5 7\n' },
    {
      t: 'recap',
      mistakes: [
        ['Making a short program fast.', 'Ten lines take no time either way.', 'Keep the simple way until there is a lot to print.'],
        ['Flushing after every line.', 'As slow as before: one trip for each line.', 'Flush once, at the end.'],
      ],
      points: [
        'The trip costs time, not the text.',
        'Collect, then hand over once.',
        'Read in large pieces too.',
        'For a few lines the simple way is best.',
      ],
    },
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
