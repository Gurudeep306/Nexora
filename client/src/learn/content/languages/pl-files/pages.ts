import type { Page } from '@/learn/types'

/*
 * Files: the beats and the words every language shares. Every program makes
 * its own small files, so it runs anywhere and leaves nothing to set up.
 */

export const write: Page = {
  id: 'write',
  title: 'Write, close, read',
  summary: 'A file stays when the program ends.',
  blocks: [
    {
      t: 'start',
      title: 'Why a variable is not enough',
      scene: 'You make a shopping list on your phone and switch it off. Tomorrow in the shop, the list has to be there.',
      before: 'Without a file, the list is only in variables, in the memory of the program.',
      trouble: 'The program ends, and all of its memory is gone.',
      idea: 'Write the text into a **file** on the disk, and **close** it. The file stays when the program ends.',
      like: [
        ['book', 'A notebook in the drawer', 'a **file** on the disk'],
        ['opened', 'Taking it out', '**opening** the file'],
        ['pencil', 'Writing a line', '**writing** text and a newline'],
        ['lock', 'Putting it back', '**closing** the file'],
      ],
      but: 'A notebook keeps its old pages. A file opened for writing starts empty.',
      terms: [
        ['File', 'Text or other data on the disk, under a name.'],
        ['Newline', 'The invisible sign that ends a line, written `\\n`.'],
      ],
    },
    { t: 'viz', algo: 'pl-file-story-shopping', caption: 'The same list, in the head and on paper. Then comes the night.' },
    {
      t: 'reason',
      steps: [
        ['Where is my list while the program runs?', 'In variables, and those are in memory.'],
        ['What happens to them when it ends?', 'They are gone. The memory goes to other programs, and switching off empties all of it.'],
        ['What doesn’t go when I switch off?', 'The disk. It keeps what was written there, under a name.'],
        ['So how do I get the list there?', 'As text: one thing after another, with a sign that says where each line ends.'],
        ['Is it there as soon as I write it?', 'Not surely. Writing to a disk is slow, so the words are collected first and brought over in one go.'],
        ['When can I be sure?', { any: 'When I have **closed** the file. Then the last words are on their way too.', js: 'When the write call has come back. `writeFileSync` has closed the file by then.' }],
      ],
    },
    { t: 'viz', algo: 'pl-file-write', caption: 'Opening for writing empties the file. Closing makes sure all of it arrives.' },
    { t: 'syntax', id: 'write', title: 'Putting text into a file' },
    {
      t: 'recipe',
      title: 'How to save something, and why',
      steps: [
        ['Choose: start from empty, or add at the end?', 'Starting from empty throws the old text away.'],
        [{ any: 'Open the file once, before the loop.', js: 'Build the whole text first, and write it once.' }, 'Each opening for writing would empty it again.'],
        ['End every line with a newline.', 'Without it, all words stand on one line.'],
        [{ any: 'Close the file.', js: 'Read it only after the write has finished.' }, { any: 'Only then is all of the text sure to be there for others.', js: '`writeFileSync` opens, writes and closes in one call, and waits.' }],
      ],
    },
    {
      t: 'lab',
      id: 'write',
      title: 'Written twice',
      ask: { q: 'It writes tea and milk, then opens the file again and writes rice. What is in the file?', options: ['tea, milk and rice', 'tea and milk', 'rice', 'nothing'], answer: 2, miss: ['That would need adding, not writing.', 'The second time did write something.', '', 'rice was written and the file was closed.'], why: 'Opening for writing starts from empty. Only the second text is left.' },
    },
    {
      t: 'worked',
      title: 'The same program, step by step',
      goal: 'Follow what is in `list.txt` after each step.',
      lab: 'write',
      rows: [
        { do: 'Open `list.txt` for writing. It is empty now.', now: { 'list.txt': 'empty' } },
        { do: 'Write two lines, and close it.', now: { 'list.txt': 'tea, milk' } },
        { do: 'Open it for writing once more. What was in it is gone.', now: { 'list.txt': 'empty' } },
        { do: 'Write one line, and close it.', now: { 'list.txt': 'rice' } },
        { do: 'Read all of it, and print it.', now: { 'list.txt': 'rice' }, out: 'rice' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A diary',
          ask: 'You write a line every evening. Open the file from empty, or at the end?',
          work: ['Should yesterday’s line still be there? Yes.', 'Opening from empty would throw it away.', 'So open it for adding at the end.'],
          answer: 'At the end. It is called **append**.',
        },
        {
          title: 'The settings of a game',
          ask: 'The file says sound: on. You switch the sound off. Add a line, or write it anew?',
          work: ['Added at the end, the file would say both on and off.', 'Only the newest state matters.', 'So write the whole file from empty.'],
          answer: 'From empty. The old state is not needed any more.',
        },
        {
          title: 'One word only',
          ask: 'Write a single word, rice. What does the file hold in the end?',
          algo: 'pl-file-write',
          input: { words: 'rice' },
          answer: 'One line: rice, and its newline. The file is opened and closed once, as before.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Settings', 'Git keeps your name and email in a small text file, `.gitconfig`, and reads it on every run.'],
        ['A diary of a program', 'The web server NGINX notes every visit in a file, `access.log`. Such a diary is called a log.'],
        ['Data for other programs', 'A table saved as text can be opened in a spreadsheet.'],
      ],
      avoid: ['Values that only this run needs. A variable is quicker.', 'Many people change the data at the same time. A database is made for that.'],
    },
    { t: 'breakit', id: 'write', title: 'Two items on the list', say: 'It should print tea and milk, each on its own line.' },
    {
      t: 'recap',
      mistakes: [
        ['Forgetting the newline.', 'tea and milk become `teamilk`.', 'End every line with `\\n`.'],
        ['Trying out your program on a file you still need.', 'Its old text is gone, and there is no undo.', 'Try it on a file with another name.'],
      ],
      points: [
        'Variables end with the program. A file stays.',
        'Opening for writing starts from empty. Adding keeps the old text.',
        'A newline ends a line.',
        'Close the file before anyone reads it.',
      ],
    },
    { t: 'arrange', id: 'add', title: 'Start again, then add', goal: 'list.txt holds something old. Make it hold just tea and milk: write tea, then add milk.' },
    {
      t: 'make',
      id: 'save',
      title: 'Save the list',
      task: 'Write the words into `list.txt`, **one on each line**. The rest of the program reads the file and prints its lines with numbers.',
      tests: [
        { input: '2\ntea milk\n', output: '1 tea\n2 milk\n' },
        { input: '1\nrice\n', output: '1 rice\n' },
        { input: '3\nsalt eggs tea\n', output: '1 salt\n2 eggs\n3 tea\n' },
      ],
      hints: ['Open the file once, before the loop.', 'In the loop, write one word and then a newline.', 'After the loop, close the file, so that all of it is there when it is read.'],
      slips: [
        { id: 'overwrites', out: ['1 milk\n', '1 rice\n', '1 tea\n'], say: 'Only the last word is left. Every opening for writing empties the file: how often do you open it?' },
        { id: 'one-line', out: ['1 teamilk\n', '1 rice\n', '1 salteggstea\n'], say: 'All words ended up on one line. What ends a line in a file?' },
        { id: 'spaces', out: ['1 tea milk\n', '1 rice\n', '1 salt eggs tea\n'], say: 'There are spaces between the words now, but they still share one line. What ends a line in a file?' },
      ],
    },
    {
      t: 'bridge',
      id: 'write',
      title: 'Files elsewhere',
      rows: [
        { id: 'write', name: 'Write, starting from empty' },
        { id: 'add', name: 'Add at the end' },
        { id: 'all', name: 'Read all of it' },
      ],
    },
    { t: 'check', ids: ['fil-why', 'fil-over', 'fil-mode', 'fil-order'] },
    {
      t: 'deeper',
      title: 'Why writing waits',
      blocks: [
        { t: 'md', md: 'A disk is slow, and each trip costs about the same for one letter as for four thousand. So text is often collected in a small piece of memory, a **buffer**, and sent in one go: when the buffer is full, when you ask for it (**flush**), or when you close the file.\n\nA text file is just bytes. Say which code turns letters into bytes, and nearly always say UTF-8.' },
        { t: 'only', langs: ['python'], blocks: [{ t: 'md', md: 'Write `open("list.txt", "w", encoding="utf-8")` in real programs. Before Python 3.15 the default differs between computers.' }] },
        { t: 'only', langs: ['js'], blocks: [{ t: 'md', md: 'The names that end in `Sync` make the program wait. Servers use `fs.promises` with `await` instead. In a web page there is no `fs` at all.' }] },
        { t: 'only', langs: ['go'], blocks: [{ t: 'md', md: 'An `os.File` has no buffer. For many small writes wrap it in `bufio.NewWriter(f)`, and call `Flush` before you close.' }] },
        { t: 'only', langs: ['rust'], blocks: [{ t: 'md', md: 'A `File` has no buffer. For many small writes wrap it in `BufWriter::new(f)`; it sends the rest when it is dropped, but call `flush()?` to hear of errors.' }] },
        { t: 'only', langs: ['java'], blocks: [{ t: 'md', md: 'For small files, `Files.writeString` and `Files.readString` open, do the work and close in one call. They use UTF-8.' }] },
        { t: 'only', langs: ['c'], blocks: [{ t: 'md', md: '`fclose` can fail too: a full disk often shows only there. Careful programs look at what it hands back.' }] },
        { t: 'only', langs: ['cpp'], blocks: [{ t: 'md', md: '`"\\n"` only ends the line; `std::endl` also flushes. In a loop over many lines that makes a big difference in speed.' }] },
        { t: 'md', md: '**Sources.** Kernighan & Ritchie, *The C Programming Language*, ch. 7 and 8; Bryant & O’Hallaron, *Computer Systems: A Programmer’s Perspective*, ch. 10; Python’s tutorial, ch. 7.2; the Go docs for os and bufio.' },
      ],
    },
  ],
}

export const lines: Page = {
  id: 'lines',
  title: 'Line by line',
  summary: 'A file is read from front to back.',
  blocks: [
    {
      t: 'start',
      title: 'Why you read line by line',
      scene: 'A shop writes down its sales, one on each line, with empty lines in between. How many were there, and how much money came in?',
      before: 'Without a loop over the lines, you put the whole file into memory first.',
      trouble: 'If the file is larger than the memory, the program stops before it begins.',
      idea: 'Take **one line at a time**, use it, and go on until nothing is left.',
      like: [
        ['book', 'The book of sales', 'the **file**'],
        ['hand', 'A finger on the line you read', 'the **place** in the file'],
        ['flag', 'No line under the finger', 'the **end of the file**: the loop stops'],
      ],
      terms: [
        ['Line', 'The text up to the next newline. An empty line is a line too.'],
        ['Split', 'Cut a text into pieces, such as `tea 20` at the space.'],
      ],
    },
    { t: 'viz', algo: 'pl-file-story-book', caption: 'One finger, two numbers in the head, and any number of pages.' },
    {
      t: 'reason',
      steps: [
        ['What do I want to know?', 'Two numbers: how many sales, and how much money.'],
        ['Do I need the whole book in my head for that?', 'No. Once a line is added, I never look at it again.'],
        ['So how much must be in memory?', 'One line, and my two numbers. It doesn’t matter how long the file is.'],
        ['How do I know that it is over?', 'I ask for the next line, and there is none. So this is a loop that runs until nothing comes.'],
        ['Can I add up what I read?', 'Not yet. A line is text: `tea 20`. I cut it at the space and turn the `20` into a number.'],
        ['What could stand there that I don’t expect?', 'An empty line. I look for it first, because there is nothing to cut in it.'],
      ],
    },
    { t: 'viz', algo: 'pl-file-lines', caption: 'One line at a time, until nothing is left.' },
    { t: 'syntax', id: 'lines', title: 'A loop over the lines' },
    {
      t: 'recipe',
      title: 'How to add up a file, and why',
      steps: [
        ['Set the total and the count to 0 before the loop.', 'They have to last over all lines.'],
        ['Take a line, without its newline.', 'The sign at the end is not part of the word.'],
        ['Is it empty? Go on with the next one.', 'Files written by people have empty lines.'],
        ['Split it, and turn the second part into a number.', 'Everything in a text file is text, `20` too.'],
        ['Print the result after the loop.', 'Only then was every line read.'],
      ],
    },
    {
      t: 'lab',
      id: 'lines',
      title: 'With an empty line',
      ask: { q: 'The file holds tea, an empty line and milk. How many lines does the loop count?', options: ['1', '2', '3', '4'], answer: 2, miss: ['An empty line is not the end of the file.', 'The empty line is counted as well.', '', 'Behind milk there is no further line.'], why: 'An empty line is a line without letters. The loop ends only where the file ends.' },
    },
    {
      t: 'worked',
      title: 'The same program, line by line',
      goal: 'The file holds tea, an empty line and milk. Follow `count`.',
      lab: 'lines',
      rows: [
        { do: 'The file is written, and nothing is counted yet.', now: { count: '0' } },
        { do: 'The first line is tea.', now: { count: '1' }, out: '1 tea' },
        { do: 'The second line has no letters, but it is a line, so it counts.', now: { count: '2' }, out: '2' },
        { do: 'The third line is milk.', now: { count: '3' }, out: '3 milk' },
        { do: 'Nothing is left, so the loop ends.', now: { count: '3' }, out: '3 lines' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'The longest line',
          ask: 'A poem has 4000 lines. How long is the longest one, and what do you have to remember?',
          work: ['Remember one number: the longest length so far, at first 0.', 'Take a line and count its letters.', 'Longer than the number? Keep the new length.', 'Then forget the line and take the next.'],
          answer: 'One number and one line at a time, for 4000 lines or 4 million.',
        },
        {
          title: 'A class list',
          ask: 'The first line of a file says `name mark`, then come the students. What about that line?',
          work: ['It is a title, not a student.', '`mark` can’t be turned into a number, so it would fail.', 'Take one line before the loop, and do nothing with it.'],
          answer: 'Read it once before the loop. Files with a title line are very common.',
        },
        {
          title: 'One line',
          ask: 'The file has a single line, 45. How often does the loop go round?',
          algo: 'pl-file-lines',
          input: { prices: '45' },
          answer: 'Once. Then it asks for the next line, gets none, and ends.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Searching logs', '`grep` prints each line of a file that holds a word, such as “error”.'],
        ['Tables as text', 'One record on each line, with commas between the fields. This is called CSV.'],
        ['Lists from others', 'Names or prices, one on each line, typed in any editor.'],
      ],
      avoid: ['A small file that you need all at once, for example to sort its lines. Read it in one go.'],
    },
    { t: 'breakit', id: 'lines', title: 'How often is tea there?', say: 'The file holds tea, milk, tea. It should print `3 lines, 2 tea`.' },
    {
      t: 'recap',
      mistakes: [
        ['Stopping at the first empty line.', 'Everything behind it is missing.', 'Skip it, and go on.'],
        ['Adding up the text instead of the number.', { any: 'An error: text and numbers don’t add up.', js: '`20` and `30` become `2030`.', java: 'The compiler refuses, or `20` and `30` become `2030`.', cpp: 'An error, or `20` and `30` become `2030`.', c: 'You add up addresses, or the compiler complains.' }, 'Turn it into a number first.'],
      ],
      points: [
        'A file is read from front to back.',
        'The loop ends where the file ends.',
        'An empty line is a line.',
        'What you read is text until you turn it into a number.',
      ],
    },
    {
      t: 'make',
      id: 'total',
      title: 'Add up the prices',
      task: '`prices.txt` holds lines such as `tea 20`, and some empty lines. Print **how many items** there are and what they cost together.',
      tests: [
        { input: 'tea 20\nmilk 30\n', output: '2 50\n' },
        { input: 'tea 20\n\nmilk 30\n', output: '2 50\n' },
        { input: '\ncake 5\n', output: '1 5\n' },
        { input: 'rice 90\nrice 10\n\n\ntea 1\n', output: '3 101\n' },
      ],
      hints: ['Every line is either empty or an item.', 'If the line is empty, go on with the next one.', 'Otherwise split it at the space. Turn the second part into a number, add it, and count one more item.'],
      slips: [
        { id: 'stops', out: ['2 50\n', '1 20\n', '0 0\n', '2 100\n'], say: 'It stops at the first empty line, and there may be more behind it. Which word goes on with the loop?' },
        { id: 'counts-blank', out: ['2 50\n', '3 50\n', '2 5\n', '5 101\n'], say: 'The sum is right, but empty lines were counted as items. Where do you count?' },
      ],
    },
    {
      t: 'bridge',
      id: 'lines',
      title: 'Lines elsewhere',
      rows: [
        { id: 'loop', name: 'For every line' },
        { id: 'mark', name: 'The newline at the end' },
        { id: 'stop', name: 'How the loop ends' },
      ],
    },
    { t: 'check', ids: ['fil-count', 'fil-big', 'fil-text', 'fil-place'] },
    {
      t: 'deeper',
      title: 'What ends a line?',
      blocks: [
        { t: 'md', md: 'On Linux and Mac a line ends with one character, `\\n`. Windows files often have two, `\\r\\n`. If a word that looks right is not equal to what you expect, print its length: an invisible `\\r` may be hanging on.' },
        { t: 'only', langs: ['python'], blocks: [{ t: 'md', md: 'Python turns `\\r\\n` into `\\n` as it reads. `line.rstrip("\\n")` takes off only the newline, `strip()` also the spaces at both ends.' }] },
        { t: 'only', langs: ['c'], blocks: [{ t: 'md', md: '`fgets` reads at most as many characters as you allow. A longer line comes in several pieces, and only the last one ends with `\\n`.' }] },
        { t: 'only', langs: ['go'], blocks: [{ t: 'md', md: 'A Scanner gives up on lines longer than 64 KB and stops without a word. Look at `sc.Err()` after the loop, or make room with `sc.Buffer`.' }] },
        { t: 'only', langs: ['js'], blocks: [{ t: 'md', md: '`split` needs the whole file in memory. For large files, `readline.createInterface` with `for await` gives one line at a time.' }] },
        { t: 'only', langs: ['java'], blocks: [{ t: 'md', md: '`Files.readAllLines` gives a list of all lines, good for small files. `Files.lines` gives them one at a time, and has to be closed.' }] },
        { t: 'only', langs: ['rust'], blocks: [{ t: 'md', md: '`text.lines()` borrows from a text that is in memory already. For large files use `BufReader::new(file).lines()`, where every line is a Result.' }] },
        { t: 'only', langs: ['cpp'], blocks: [{ t: 'md', md: '`std::getline` leaves a `\\r` from a Windows file at the end of the line. Mixing it with `>>` is a second trap: `>>` leaves the newline behind.' }] },
        { t: 'md', md: '**Sources.** Kernighan & Ritchie, *The C Programming Language*, ch. 7.7; Kernighan & Pike, *The Practice of Programming*, ch. 4; Donovan & Kernighan, *The Go Programming Language*, §1.3; Python’s docs for io.' },
      ],
    },
  ],
}

export const close: Page = {
  id: 'close',
  title: 'Always close it',
  summary: 'Even when an error cuts the work short.',
  blocks: [
    {
      t: 'start',
      title: 'Why the close must not be skipped',
      scene: 'You add up the numbers in a book from the office. One line can’t be read, so you give up. Even so, the book has to go back.',
      before: {
        any: 'Without a plan, the close is simply the last line of the work.',
        cpp: 'In C or Java, the close is a line of its own at the end of the work.',
        rust: 'In C or Java, the close is a line of its own at the end of the work.',
      },
      trouble: {
        any: 'An error leaves before that line, and the file stays open.',
        c: 'A `return` in the middle leaves before that line, and the file stays open.',
        go: 'A `return` in the middle leaves before that line, and the file stays open.',
        cpp: 'If an error leaves before that line, the file stays open.',
        rust: 'If an error leaves before that line, the file stays open.',
      },
      idea: {
        any: 'Arrange the close **when you open** the file. Then it runs on every way out.',
        c: 'Keep **one way out**. Good or bad, everything goes past the same `fclose`.',
        cpp: 'Here a **variable** holds the file. When the variable ends, the file is closed, on every way out.',
        rust: 'Here a **variable** holds the file. When the variable ends, the file is closed, on every way out.',
      },
      like: [
        ['book', 'The book from the office', 'the **open file**'],
        ['door', 'The only door of the office', 'every **way out**: the end, or an error'],
        ['hand', 'Handing it in at the door', 'the **close**'],
      ],
      terms: [
        [
          { python: '`with`', java: '`try (…)`', js: '`finally`', go: '`defer`', c: 'Way out', cpp: 'Block', rust: 'Block' },
          {
            python: 'Closes the file at the end of its block, also after an error.',
            java: 'Closes what was opened in the brackets, also after an error.',
            js: 'A block that runs after `try`, with an error or without.',
            go: 'Remembers a call, and runs it when the function ends.',
            c: 'Where a function ends: its last line, or a `return`.',
            cpp: 'The lines between two braces. A variable made there ends at the closing one.',
            rust: 'The lines between two braces. A variable made there ends at the closing one.',
          },
        ],
        ['Open file', 'A file your program holds. The system allows only so many at once.'],
      ],
    },
    { t: 'viz', algo: 'pl-file-story-office', caption: 'A line can’t be read. What happens to the book?' },
    {
      t: 'reason',
      steps: [
        ['What do I owe when I open a file?', 'To close it. The system keeps a place for every open file, and it has only so many.'],
        ['Why not simply close it in the last line?', 'Because I may never get to the last line. An error or a `return` leaves earlier.'],
        ['How many ways out are there?', 'More than I think: the good end, and one for everything that can go wrong in between.'],
        ['Should I write the close on each of them?', 'Then I will forget one, and nobody notices until the day it goes wrong.'],
        ['When do I surely think of it?', { any: 'At the moment I open the file. So I arrange the close right there.', c: 'If there is only one way out. So I let every path end at the same `fclose`.', cpp: 'I needn’t. The variable that holds the file closes it when it ends.', rust: 'I needn’t. The variable that holds the file closes it when it ends.' }],
        ['What does the language do for me?', { any: 'It runs that close on every way out, good or bad.', python: '`with` runs the close on every way out, good or bad.', java: '`try (…)` runs the close on every way out, good or bad.', js: '`finally` runs the close on every way out, good or bad.', go: '`defer` runs the close on every way out, good or bad.', c: 'Nothing here. The habit is yours: one way out.', cpp: 'It ends the variable on every way out, good or bad. It is called **RAII**.', rust: 'It ends the variable on every way out, good or bad. It is called **drop**.' }],
      ],
    },
    { t: 'viz', algo: 'pl-file-close', caption: 'However the work ends, the way out leads past the close.' },
    { t: 'syntax', id: 'close', title: 'Closing that can’t be forgotten' },
    {
      t: 'recipe',
      title: 'How to close for certain, and why',
      steps: [
        ['Open the file.', 'From now on, you owe a close.'],
        [
          { python: 'Use `with`, and do the work inside its block.', java: 'Open it in the brackets of `try (…)`.', js: 'Put the work into `try`, and the close into `finally`.', go: 'Write `defer f.Close()` right below.', c: 'Remember in `ok` how it went, and don’t return in the middle.', cpp: 'Make the file variable in the smallest block that needs it.', rust: 'Make the file variable in the smallest block that needs it.' },
          'Then no path goes around the close.',
        ],
        ['Do the work.', { any: 'If it fails, the file is closed on the way out.', c: 'If a line is bad, `ok` becomes false and the loop ends.' }],
        ['Deal with the error outside.', 'By then, the file is closed.'],
      ],
    },
    {
      t: 'lab',
      id: 'close',
      title: 'A bad second line',
      ask: { q: 'The file holds 80 and x. The function fails at x, and its caller prints “bad line”. When is “closed” printed?', options: ['before “bad line”', 'after “bad line”', 'never', 'before 80'], answer: 0, miss: ['', 'The function is left first, and that closes the file.', 'The close was arranged before anything went wrong.', '80 is read from the open file.'], why: 'The file is closed on the way out of the function. Only then does the caller deal with the error.' },
    },
    {
      t: 'worked',
      title: 'The same program, step by step',
      goal: 'The second line is no number. Watch what comes first: the close or the message.',
      lab: 'close',
      rows: [
        { do: 'The file holds 80 and x. Open it and read the first line.', out: '80' },
        { do: { any: 'The second line is x. That is no number, and an error is thrown.', python: 'The second line is x. That is no number, and an error is raised.', c: 'The second line is x. That is no number, so `ok` becomes false.', go: 'The second line is x. That is no number, so the function returns an error.', rust: 'The second line is x. That is no number, so the function returns an error.' } },
        { do: { any: 'The function is left. On its way out, the file is closed.', c: 'The loop ends, and the function goes on to its `fclose`.' }, out: 'closed' },
        { do: 'Only now does the caller hear of it.', out: 'bad line' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A hotel key',
          ask: 'A hotel wants every key back. Guests leave by the front door, the garage and the garden. Where does the box go?',
          work: ['One box at the front door misses two ways out.', 'Three boxes work, until someone opens a fourth door.', 'Better: nobody gets out without paying at the desk. Take the key there.'],
          answer: 'Tie the return to something nobody can go around. That is what the language does.',
        },
        {
          title: 'Two files',
          ask: 'You copy a file: open the old one, open the new one, and the disk is full. What must be closed?',
          work: ['The old one is open: it owes a close.', 'Opening the new one failed, so there is nothing to close there.', 'If each close is arranged when its file is opened, this comes out right by itself.'],
          answer: 'Only the first one.',
        },
        {
          title: 'No bad line',
          ask: 'The lines are 80 and 90, and both are fine. Is the file closed now too?',
          algo: 'pl-file-close',
          input: { marks: '80 90' },
          answer: 'Yes, in the same way. The close doesn’t ask how the work went.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Every file', 'Even one that you only read.'],
        ['Connections', 'A database allows only so many at once. A forgotten one is missing for others.'],
        ['Locks', 'What one part of a program locks, it has to unlock, or the others wait for ever.'],
      ],
      avoid: [{ any: 'You want the whole text of a small file. One call that opens, reads and closes is simpler.', c: 'A program that ends at once: the system closes its files. But a full disk often shows only in `fclose`.' }],
    },
    { t: 'breakit', id: 'close', title: 'Where did it go?', say: 'It writes tea and milk, then reads the file. It should print `2 lines`.' },
    {
      t: 'recap',
      mistakes: [
        ['Printing the sum so far after a bad line.', '10 looks like the answer, and nobody is told.', 'Print “bad line”, and no sum.'],
        ['Keeping a thousand files open at the same time.', 'At some point, the next one can’t be opened.', 'Close each one before you open the next.'],
      ],
      points: [
        'Whoever opens a file has to close it.',
        'Every way out has to pass the close, an error too.',
        { python: '`with` does it for you.', java: '`try (…)` does it for you.', js: '`finally` runs either way.', go: '`defer` runs when the function ends.', c: 'One way out means one `fclose`.', cpp: 'The closing brace does it for you.', rust: 'The closing brace does it for you.' },
      ],
    },
    { t: 'arrange', id: 'safe', title: 'No number, but closed', goal: 'First the file holds 7, then x. Print the number or “no number”, and close the file either way.' },
    {
      t: 'make',
      id: 'sum',
      title: 'One way out',
      task: 'The program adds up the numbers in a file. If a line is no number it should print `bad line` instead. Either way it must **close the file**: `closed` comes last.',
      tests: [
        { input: '10\n20\n', output: '30\nclosed\n' },
        { input: '10\nx\n5\n', output: 'bad line\nclosed\n' },
        { input: '7\n', output: '7\nclosed\n' },
        { input: '?\n', output: 'bad line\nclosed\n' },
      ],
      hints: ['Try the program with a bad line. Is closed still printed?', 'The close must not stand on a path that an error jumps over.', 'Use what this page showed: the closing that runs on every way out.'],
      slips: [
        { id: 'not-closed', out: ['30\nclosed\n', 'bad line\n', '7\nclosed\n', 'bad line\n'], say: 'After a bad line the file stays open. Which way out goes past your close?' },
        { id: 'partial', out: ['30\nclosed\n', '10\nclosed\n', '7\nclosed\n', '0\nclosed\n'], say: 'It is closed, good. But 10 is not the sum of this file, and nobody is told.' },
        { id: 'too-early', out: ['closed\n30\n', 'closed\nbad line\n', 'closed\n7\n', 'closed\nbad line\n'], say: '“closed” is there, but it comes first. The task wants it last: what has to be printed before you close?' },
        { id: 'uncaught', out: ['30\nclosed\n', { stops: { python: 'ValueError', js: 'no number', java: 'NumberFormatException', cpp: 'invalid_argument', rust: 'InvalidDigit' } }, '7\nclosed\n', { stops: { python: 'ValueError', js: 'no number', java: 'NumberFormatException', cpp: 'invalid_argument', rust: 'InvalidDigit' } }], say: 'A bad line ends the program, and the line with close is never reached. Which part has to run either way?', langs: ['python', 'js', 'java', 'cpp', 'rust'] },
      ],
    },
    {
      t: 'bridge',
      id: 'close',
      title: 'Closing elsewhere',
      rows: [
        { id: 'how', name: 'Close, whatever happens' },
        { id: 'when', name: 'It runs' },
        { id: 'forget', name: 'If you forget' },
      ],
    },
    { t: 'check', ids: ['fil-when', 'fil-forget', 'fil-each', 'fil-other'] },
    {
      t: 'deeper',
      title: 'The same idea everywhere',
      blocks: [
        { t: 'md', md: 'Whoever takes something must give it back, on every way out. So write the giving back right beside the taking. This holds for files, for connections, for locks and for memory.' },
        { t: 'only', langs: ['python'], blocks: [{ t: 'md', md: '`with` works with anything that knows how to begin and end. One `with` can hold two files: `with open(a) as f, open(b, "w") as g:`.' }] },
        { t: 'only', langs: ['java'], blocks: [{ t: 'md', md: 'Several things in the brackets are closed in reverse order. If the close fails as well, its error is attached to the first one as “suppressed”.' }] },
        { t: 'only', langs: ['cpp'], blocks: [{ t: 'md', md: 'This is called **RAII**: a variable takes something when it is made and gives it back when its block ends. `std::unique_ptr` and `std::lock_guard` do the same for memory and locks.' }] },
        { t: 'only', langs: ['rust'], blocks: [{ t: 'md', md: 'The end of a block runs `drop` for each value it owns, in reverse order. A mistake while closing is swallowed there; `f.sync_all()?` lets you see it.' }] },
        { t: 'only', langs: ['go'], blocks: [{ t: 'md', md: 'Several defers run in reverse order. A `defer` inside a loop waits until the whole **function** ends, so many files pile up. Put the body in a function of its own.' }] },
        { t: 'only', langs: ['js'], blocks: [{ t: 'md', md: 'Newer versions have `using f = …`, which closes at the end of the block, as other languages do. `finally` works in all of them.' }] },
        { t: 'only', langs: ['c'], blocks: [{ t: 'md', md: 'With several things to give back, C programs use one exit at the bottom: `goto done;` jumps there from every failure. The Linux kernel is full of it.' }] },
        { t: 'md', md: '**Sources.** Hunt & Thomas, *The Pragmatic Programmer*, topic 26, “How to balance resources”; Bloch, *Effective Java*, item 9; Stroustrup, *A Tour of C++*, ch. 6; the Go blog, “Defer, Panic, and Recover”.' },
      ],
    },
  ],
}

export const missing: Page = {
  id: 'missing',
  title: 'It may not be there',
  summary: 'Every open can fail. Have a plan.',
  blocks: [
    {
      t: 'start',
      title: 'Why the first run is special',
      scene: 'A game shows your best score. On the very first day there is none yet, and the game must start all the same.',
      before: 'Without a plan, the program takes it for granted that the file is there.',
      trouble: 'On your computer it works for weeks. For everybody else it fails on the first start.',
      idea: 'Every opening **can fail**. Say beforehand what happens then: start with 0, make the file, or ask for another name.',
      like: [
        ['question', 'Is there a slip with a score?', 'trying to **open** the file'],
        ['folder', 'An empty drawer', 'the file is **not there**'],
        ['flag', 'Then we begin at 0', 'your **plan**'],
      ],
      terms: [
        ['Folder', 'A place for files. A plain name is looked up in the folder where the program was started.'],
      ],
    },
    { t: 'viz', algo: 'pl-file-story-score', caption: 'Three days of playing. The first one has no note.' },
    {
      t: 'reason',
      steps: [
        ['What do I need when the game starts?', 'The best score so far. It is in a file.'],
        ['Who made that file?', 'My game, the last time it ran. So on the first day, nobody has.'],
        ['Is a missing file a mistake, then?', 'Here it isn’t. It just says: nobody has played yet.'],
        ['What is the right value then?', '0. Every real score is higher, so the first game makes a new best.'],
        ['Should I ask first whether the file is there?', 'I would have to open it anyway, and that can fail for other reasons too. So I open it and look at the result.'],
        ['Does every failure mean “first day”?', '“You may not read this” doesn’t. There a file **is** there, and starting with 0 would write over the best score.'],
      ],
    },
    { t: 'viz', algo: 'pl-file-missing', caption: 'On the first run there is no file yet. That is normal, so have a plan for it.' },
    { t: 'syntax', id: 'missing', title: 'Open it, or do something else' },
    {
      t: 'recipe',
      title: 'How to be ready, and why',
      steps: [
        ['Simply try to open the file.', 'If you ask first and open later, it may be gone in between.'],
        [
          { any: 'Look at what went wrong.', python: 'Catch `FileNotFoundError`, and nothing else.', java: 'Catch `NoSuchFileException`, and nothing else.', js: 'Look for `ENOENT`, and throw everything else again.', go: 'Look for `fs.ErrNotExist`.', rust: 'Look for `NotFound`.', c: 'Look whether you got `NULL`.', cpp: 'Ask `if (f)` before you read.' },
          { any: '“You may not read this” is another problem, and needs another answer.', c: 'Reading through `NULL` crashes the program.', cpp: 'Otherwise the reading does nothing, and no one tells you.' },
        ],
        ['Not there? Use your start value.', 'On the first run that is normal.'],
        ['Save the new value.', 'The next run finds a file.'],
      ],
    },
    {
      t: 'lab',
      id: 'missing',
      title: 'Counting visits',
      ask: { q: 'visits.txt does not exist yet. The program calls visit() twice. What is the second line?', options: ['0', '1', '2', 'an error'], answer: 2, miss: ['It adds 1 before it prints.', 'That is the first line. Where was it saved?', '', 'The missing file is expected, and handled.'], why: 'The first visit finds no file, starts at 0 and saves 1. The second one finds that 1.' },
    },
    {
      t: 'worked',
      title: 'The same program, visit by visit',
      goal: 'Two visits, and no file at first. Follow `n`.',
      lab: 'missing',
      rows: [
        { do: 'Visit one: `visits.txt` is not there, so the plan says 0.', now: { n: '0' } },
        { do: 'Add 1, save it in the file, and print it.', now: { n: '1' }, out: 'visit 1' },
        { do: 'Visit two: now there is a file, and it says 1.', now: { n: '1' } },
        { do: 'Add 1, save it over the old number, and print it.', now: { n: '2' }, out: 'visit 2' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A program with settings',
          ask: 'The settings file is missing. Stop, or go on?',
          work: ['Can the program work without it? Yes, with settings that suit most people.', 'So use those.', 'Write them into a new file, so that they can be changed.'],
          answer: 'Go on. The missing file is normal at the first start.',
        },
        {
          title: 'A list of marks',
          ask: 'The user types `mraks.txt` to be added up, and there is no such file. Go on with 0?',
          work: ['Without this file there is nothing to add.', 'A total of 0 would look like a result.', 'The user can put it right, if you say the name you looked for.'],
          answer: 'No. Say “No file `mraks.txt` in this folder” and ask again.',
        },
        {
          title: 'A name that is there',
          ask: 'In the animation the file was missing. Try last.txt: what is different?',
          algo: 'pl-file-missing',
          input: { name: 'last.txt' },
          answer: 'The file is found, so the plan for a missing one isn’t needed. The program must be right both ways.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Settings', 'Bash reads your settings from `.bashrc`, if that file exists. If not, it starts all the same.'],
        ['A name the user typed', 'Say which file is missing, and ask again.'],
        ['Downloads you keep', 'Python’s `pip` looks in its own folder first, and downloads only what isn’t there yet.'],
      ],
      avoid: ['The program can’t work without the file. Then make nothing up: say what is missing, and stop.'],
    },
    { t: 'breakit', id: 'missing', title: 'No best score yet', say: 'best.txt does not exist yet. It should print `best: 0`.' },
    {
      t: 'recap',
      mistakes: [
        ['Taking every failed opening for a first run.', 'A file you may not read counts as “no score”, and nobody learns why.', 'Only “not there” means first run.'],
        ['Misspelling the name of the file.', 'No error: the plan takes over, and the old score seems lost.', 'Write the name in one place, and use that everywhere.'],
      ],
      points: [
        'Every opening can fail.',
        'On the first run, a missing file is normal.',
        'Try to open it, and have a start value ready.',
        'A wrong name looks just like a first run.',
      ],
    },
    {
      t: 'make',
      id: 'best',
      title: 'Keep the best score',
      task: '`best.txt` may hold the best score so far, or not exist. Save the new score **only if it is better**, or if there is none yet. The rest prints the file.',
      tests: [
        { input: 'none\n50\n', output: '50\n' },
        { input: '70\n50\n', output: '70\n' },
        { input: '70\n90\n', output: '90\n' },
        { input: 'none\n5\n', output: '5\n' },
        { input: 'none\n0\n', output: '0\n' },
        { input: '90\n100\n', output: '100\n' },
      ],
      hints: ['First find the old best score. If there is no file, start below every score there can be, such as −1.', 'Compare. Only a higher score is written.', 'Open the file for writing, not for adding: the old score has to go.'],
      slips: [
        { id: 'always', out: ['50\n', '50\n', '90\n', '5\n', '0\n', '100\n'], say: '70 was better than 50, and now it is gone. When should you write?' },
        { id: 'appends', out: ['50\n', '70\n', '70\n90\n', '5\n', '0\n', '90\n100\n'], say: 'Now the file holds two scores. Should the new one be added, or take the old one’s place?' },
        { id: 'nothing-saved', out: ['no file\n', '70\n', '90\n', 'no file\n', 'no file\n', '100\n'], say: 'With no file yet, nothing was saved. The first score has nothing to beat, so what should happen to it?' },
        { id: 'zero-lost', out: ['50\n', '70\n', '90\n', '5\n', 'no file\n', '100\n'], say: 'A first score of 0 was not saved. What could the best be before there is any, so that even 0 beats it?' },
        { id: 'as-text', out: ['50\n', '70\n', '90\n', '5\n', '0\n', '90\n'], say: '100 did not beat 90. As texts, 1 comes before 9: what should the two scores be before you compare them?', langs: ['python', 'js'] },
        { id: 'first-run', out: [{ stops: { python: 'FileNotFoundError', js: 'ENOENT', java: 'NoSuchFileException', rust: 'NotFound' } }, '70\n', '90\n', { stops: { python: 'FileNotFoundError', js: 'ENOENT', java: 'NoSuchFileException', rust: 'NotFound' } }, { stops: { python: 'FileNotFoundError', js: 'ENOENT', java: 'NoSuchFileException', rust: 'NotFound' } }, '100\n'], say: 'It works once there is a best score, but the very first run stops. What does opening do when the file isn’t there?', langs: ['python', 'js', 'java', 'rust'] },
      ],
    },
    {
      t: 'bridge',
      id: 'missing',
      title: 'A missing file elsewhere',
      rows: [
        { id: 'says', name: 'What a failed open does' },
        { id: 'only', name: 'Is it just missing?' },
        { id: 'ask', name: 'Only asking: is it there?' },
      ],
    },
    { t: 'check', ids: ['fil-where', 'fil-first', 'fil-check', 'fil-reason'] },
    {
      t: 'deeper',
      title: 'Where is “here”?',
      blocks: [
        { t: 'md', md: 'A name such as `best.txt` is looked up in the folder where the program was **started**, not where its code is saved. A name that begins at the top of the disk, such as `/home/asha/best.txt`, means the same file from anywhere.\n\nTo replace an important file safely, write a new one beside it and then rename it. If the power fails in between, the old file is still whole.' },
        { t: 'only', langs: ['python'], blocks: [{ t: 'md', md: '`Path("scores") / "best.txt"` from `pathlib` joins names with the right sign on every system, and `Path.cwd()` tells you where you are.' }] },
        { t: 'only', langs: ['js'], blocks: [{ t: 'md', md: '`path.join(__dirname, "best.txt")` means the file beside the code, wherever the program was started. `process.cwd()` tells you where that was.' }] },
        { t: 'only', langs: ['java'], blocks: [{ t: 'md', md: '`Path.of("scores", "best.txt")` joins names with the right sign on every system. `Path.of("").toAbsolutePath()` tells you where you are.' }] },
        { t: 'only', langs: ['cpp'], blocks: [{ t: 'md', md: '`std::filesystem::path` joins names with `/` on every system, and `std::filesystem::current_path()` tells you where you are.' }] },
        { t: 'only', langs: ['go'], blocks: [{ t: 'md', md: '`filepath.Join("scores", "best.txt")` joins names with the right sign on every system. `os.Getwd()` tells you where you are.' }] },
        { t: 'only', langs: ['rust'], blocks: [{ t: 'md', md: '`Path::new("scores").join("best.txt")` joins names with the right sign on every system. `env::current_dir()` tells you where you are.' }] },
        { t: 'only', langs: ['c'], blocks: [{ t: 'md', md: '`perror("best.txt")` prints the name and the reason: `best.txt: No such file or directory`. On Linux and Mac, `getcwd` tells you where you are.' }] },
        { t: 'md', md: '**Sources.** Kerrisk, *The Linux Programming Interface*, ch. 4 and 18; Bryant & O’Hallaron, *Computer Systems: A Programmer’s Perspective*, ch. 10; Python’s docs for pathlib; the Rust docs for std::fs.' },
      ],
    },
  ],
}
