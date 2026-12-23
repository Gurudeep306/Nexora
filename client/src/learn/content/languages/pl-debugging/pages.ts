import type { Page } from '@/learn/types'

/*
 * Debugging as one habit in six moves: read, repeat, guess, look, fix, test
 * all. Each page adds a move, and every task is a program that is wrong.
 */

export const message: Page = {
  id: 'message',
  title: 'Read the message',
  summary: 'An error message says what happened and where. The reason may be somewhere else.',
  blocks: [
    { t: 'viz', algo: 'pl-dbg-crash', caption: 'Move 1, **read**. The program stops where it can’t go on, not where the mistake was made.' },
    { t: 'syntax', id: 'message', title: 'A real message, part by part' },
    {
      t: 'lab',
      id: 'message',
      title: 'A program that asks first',
      ask: { q: 'Ravi has 74 and Zoya is not in the list. What is the second line?', options: ['74', 'an error', 'no Zoya', '0'], answer: 2, miss: ['That is Ravi, on the first line.', 'This version checks before it reads the mark.', '', 'Nobody wrote a 0 for a missing name.'], why: 'This version checks what find handed back before it reads the mark.' },
    },
    { t: 'breakit', id: 'message', title: 'Three reports', say: 'Three names are looked up, and each should get an answer.' },
    {
      t: 'make',
      id: 'message',
      title: 'Repair the lookup',
      task: 'The program prints the mark of each name it reads, and stops at a name it doesn’t know. Make it print `unknown` for such a name and go on.',
      tests: [
        { input: '2\nAsha\nRavi\n', output: '82\n74\n' },
        { input: '3\nAsha\nZoya\nMeena\n', output: '82\nunknown\n91\n' },
        { input: '1\nzoya\n', output: 'unknown\n' },
        { input: '2\nKabir\nTara\n', output: 'unknown\nunknown\n' },
      ],
      hints: ['Run it with a name that is not in the list, and read which line it stops on.', 'That line reads a mark from nothing. Decide before it.', 'If find handed back nothing, print unknown. Otherwise print the mark.'],
      slips: [
        { id: 'stops', out: ['82\n74\n', '82\nunknown\n', 'unknown\n', 'unknown\n'], say: 'It says unknown and then leaves the loop. Someone may still be waiting after that name.' },
        { id: 'silent', out: ['82\n74\n', '82\n91\n', '', ''], say: 'Names that are not in the list leave no trace. What should be printed for them?' },
        { id: 'both', out: ['82\n74\n', '82\nunknown\nNone\n91\n', 'unknown\nNone\n', 'unknown\nNone\nunknown\nNone\n'], say: 'After “unknown” comes None: the mark is still printed for a missing name. What should happen only when there is one?', langs: ['python'] },
        { id: 'still-stops', out: ['82\n74\n', { stops: { python: 'NoneType', js: 'TypeError', java: 'NullPointerException', go: 'nil pointer', rust: 'None' } }, { stops: { python: 'NoneType', js: 'TypeError', java: 'NullPointerException', go: 'nil pointer', rust: 'None' } }, { stops: { python: 'NoneType', js: 'TypeError', java: 'NullPointerException', go: 'nil pointer', rust: 'None' } }], say: 'It still stops at a name it doesn’t know. What does find hand back then, and what does the next line do with it?', langs: ['python', 'js', 'java', 'go', 'rust'] },
      ],
    },
    {
      t: 'bridge',
      id: 'message',
      title: 'The same crash elsewhere',
      rows: [
        { id: 'says', name: 'What it says' },
        { id: 'line', name: 'Where the line is' },
        { id: 'before', name: 'Caught before running?' },
      ],
    },
    {
      t: 'deeper',
      title: 'How to read a long one',
      blocks: [
        { t: 'only', langs: ['python'], blocks: [{ t: 'md', md: 'The last line says what happened. Above it stand the calls, the newest at the bottom. Go up until you meet a line that you wrote: start there.' }] },
        { t: 'only', langs: ['java', 'js', 'go'], blocks: [{ t: 'md', md: 'The first line says what happened. Below it stand the calls, the newest on top. Go down until you meet a line that you wrote: start there.' }] },
        { t: 'only', langs: ['java'], blocks: [{ t: 'md', md: 'If it says `because "<local1>" is null`, the program was built without the names of its variables. Build with `javac -g`, as every editor does, and it says `because "s" is null`.' }] },
        { t: 'only', langs: ['c', 'cpp'], blocks: [{ t: 'md', md: '`Segmentation fault` says nothing about the place. Build with `-g -fsanitize=address,undefined` and run again: now the message names the file, the line and the calls. During practice, build like this every time.\n\nFrom the compiler, repair the **first** error and build again. The others are often echoes of it.' }] },
        { t: 'only', langs: ['rust'], blocks: [{ t: 'md', md: 'Run with `RUST_BACKTRACE=1` to see the list of calls. For compiler errors, `rustc --explain E0382` prints a page with examples.' }] },
        { t: 'md', md: 'Searching for a message? Leave out your own names and paths, keep the words that everybody gets.\n\n**Sources.** Agans, *Debugging*, rule 3; Zeller, *Why Programs Fail*, ch. 1; Becker and others, *Compiler Error Messages Considered Unhelpful* (2019); the documentation of each compiler.' },
      ],
    },
    { t: 'check', ids: ['dbg-where', 'dbg-first', 'dbg-silent', 'dbg-calls'] },
  ],
}

export const repeat: Page = {
  id: 'repeat',
  title: 'Make it happen again, smaller',
  summary: 'A mistake you can repeat with two numbers is nearly found.',
  blocks: [
    { t: 'viz', algo: 'pl-dbg-shrink', caption: 'Move 2, **repeat**. Throw away half. Still wrong? Then that half was not needed.' },
    { t: 'syntax', id: 'repeat', title: 'Write the failing case down' },
    {
      t: 'lab',
      id: 'repeat',
      title: 'Two short lists',
      ask: { q: 'Both lines should be 9. What does the second one print?', options: ['4', '9', '0', 'an error'], answer: 0, miss: ['', 'That needs the last number to be looked at.', 'best starts with the first number, not with 0.', 'No place outside the list is read.'], why: 'The loop ends one too early, so the last number is never looked at. In [9, 4] that does no harm.' },
    },
    { t: 'breakit', id: 'repeat', title: 'Counting the even numbers', say: 'The list is 4, 7, 8, 10. It should print 3.' },
    { t: 'arrange', id: 'case', title: 'A case that speaks up', goal: 'Run `largest` on 4 and 9, compare with what you want, and report the difference.' },
    {
      t: 'make',
      id: 'repeat',
      title: 'Right for some lists',
      task: '`smallest` is right for some lists and wrong for others. Find a list of one or two numbers where it fails, then repair it.',
      tests: [
        { input: '3\n-5 2 -9\n', output: '-9\n' },
        { input: '1\n7\n', output: '7\n' },
        { input: '4\n12 8 30 9\n', output: '8\n' },
        { input: '2\n640 500\n', output: '500\n' },
        { input: '2\n2000000 1500000\n', output: '1500000\n' },
      ],
      hints: ['Try one number: 7. Then try −7.', 'Look at the value smallest starts with. Is it in your list?', 'Start with the first number of the list instead of 0.'],
      slips: [
        { id: 'from-zero', out: ['-9\n', '0\n', '0\n', '0\n', '0\n'], say: 'Right only when a number is below 0. What does best hold before the first number?' },
        { id: 'from-hundred', out: ['-9\n', '7\n', '8\n', '100\n', '100\n'], say: 'A list of only large numbers gives 100. No fixed start is safe, however large: where could the first best come from?' },
      ],
    },
    {
      t: 'bridge',
      id: 'repeat',
      title: 'Writing a case elsewhere',
      rows: [
        { id: 'claim', name: 'Claim that it holds' },
        { id: 'fails', name: 'If it doesn’t' },
        { id: 'always', name: 'Always checked?' },
      ],
    },
    {
      t: 'deeper',
      title: 'When it won’t happen again',
      blocks: [
        { t: 'md', md: 'A program does the same thing for the same input, so if it behaves differently, something else changed. Look for: the time or date, random numbers, a file or network answer, memory that was never filled (C and C++), the order of a map, or two things running at once.\n\nFix that part, for example by choosing the random seed yourself, and the mistake usually comes back every time.' },
        { t: 'md', md: 'Making a failing input smaller step by step can be done by a program. The method is called **delta debugging**.\n\n**Sources.** Zeller & Hildebrandt, *Simplifying and Isolating Failure-Inducing Input* (2002); Zeller, *Why Programs Fail*, ch. 4 and 5; Agans, *Debugging*, rule 2.' },
      ],
    },
    { t: 'check', ids: ['dbg-small', 'dbg-which', 'dbg-half', 'dbg-random'] },
  ],
}

export const look: Page = {
  id: 'look',
  title: 'Guess, then look',
  summary: 'Say what it should be, freeze, compare.',
  blocks: [
    { t: 'viz', algo: 'pl-dbg-freeze', caption: 'Moves 3 and 4, **guess** and **look**. The first difference is where the mistake happens.' },
    { t: 'syntax', id: 'look', title: 'A line that shows you' },
    {
      t: 'lab',
      id: 'look',
      title: 'Look inside the loop',
      ask: { q: 'The marks are 70, 80 and 60, and total should add them up. Which line is the first with a wrong total?', options: ['the first', 'the second', 'the third', 'none'], answer: 1, miss: ['After one mark, 70 is right.', '', 'It is wrong there too, but not for the first time.', '70 + 80 is 150. Is that what it shows?'], why: 'After the first mark, 70 is right. After the second it should be 150, but total shows 80.' },
    },
    { t: 'breakit', id: 'look', title: 'How many passed?', say: 'The marks are 70, 30 and 90. It should say 2 passed.' },
    {
      t: 'make',
      id: 'look',
      title: 'The longest streak',
      task: '`streak` should give the longest row of passes (40 or more) without a fail between them. It gives too much. Print the variables in each round, find the first wrong one, repair the line.',
      tests: [
        { input: '6\n50 60 30 70 80 90\n', output: '3\n' },
        { input: '3\n10 20 30\n', output: '0\n' },
        { input: '4\n40 41 39 55\n', output: '2\n' },
        { input: '5\n45 10 45 10 45\n', output: '1\n' },
      ],
      hints: ['Use 45 10 45. The answer should be 1.', 'Print run and best at the end of each round. What should run be after the 10?', 'A fail ends the row: set run back to 0. Remove your extra prints before you test.'],
      slips: [
        { id: 'counts-all', out: ['5\n', '0\n', '3\n', '3\n'], say: 'That counts every pass in the list. What should happen to run at a fail?' },
        { id: 'last-row', out: ['3\n', '0\n', '1\n', '1\n'], say: 'With 40, 41, 39, 55 you get 1. Which of the two variables remembers the longest row?' },
        { id: 'starts-at-one', out: ['4\n', '0\n', '2\n', '2\n'], say: 'Some streaks are one too long. How many passes in a row are there right after a fail?' },
      ],
    },
    {
      t: 'bridge',
      id: 'look',
      title: 'Looking elsewhere',
      rows: [
        { id: 'print', name: 'Show it, beside the output' },
        { id: 'pause', name: 'Freeze here' },
        { id: 'tool', name: 'The debugger' },
      ],
    },
    {
      t: 'deeper',
      title: 'Breakpoints',
      blocks: [
        { t: 'md', md: 'In an editor such as VS Code, click beside a line number. The red dot is a **breakpoint**: the program freezes before that line and shows every variable. *Step over* runs one line, *step into* follows a call, *continue* runs to the next breakpoint. A breakpoint can have a condition, `i == 900`, so you don’t press the button 900 times.\n\nPress **Step through** under a program on this site to see the same thing.' },
        { t: 'md', md: 'Printing or a debugger? Print when you want to see many rounds at once. Freeze when you want to look around in one moment.\n\n**Sources.** Kernighan & Pike, *The Practice of Programming*, ch. 5; Agans, *Debugging*, rule 3, "Quit thinking and look"; the documentation of gdb, pdb, Delve and Node’s inspector.' },
      ],
    },
    { t: 'check', ids: ['dbg-guess', 'dbg-diff', 'dbg-freeze', 'dbg-stream'] },
  ],
}

export const halve: Page = {
  id: 'halve',
  title: 'Halve the search',
  summary: 'Look in the middle. Right there? Then the mistake comes later.',
  blocks: [
    { t: 'viz', algo: 'pl-dbg-halves', caption: 'Still **guess** and **look**, but each look throws away half of the program.' },
    { t: 'syntax', id: 'halve', title: 'The middle of what is left' },
    {
      t: 'lab',
      id: 'halve',
      title: 'A bill in three steps',
      ask: { q: 'The price is 200. First 10% off, then 40 for delivery, then 10% tax. It prints the value after each step. Which step is broken?', options: ['the tax', 'the delivery', 'none', 'the discount'], answer: 3, miss: ['It gets a wrong value already.', 'It adds 40, as it should.', '200 less 10% is not 220.', ''], why: 'After the first step it should be 180. It is 220, so the steps after it only pass the mistake on.' },
    },
    { t: 'breakit', id: 'halve', title: '3725 seconds', say: 'It should say 1 h 2 min 5 s.' },
    {
      t: 'make',
      id: 'halve',
      title: 'One step is broken',
      task: 'The input is how many and the price of one. From 100 on, 10% is taken off. Then 20 is added for delivery, unless at least 200 is left to pay. One of the three steps is wrong: find it and repair only that one.',
      tests: [
        { input: '3 20\n', output: '80\n' },
        { input: '5 20\n', output: '110\n' },
        { input: '10 30\n', output: '270\n' },
        { input: '7 30\n', output: '209\n' },
      ],
      hints: ['Take 5 20 and work out by hand: 100, then 90, then 110.', 'Print the value after the second step. Is it 90?', 'The step hands back only the 10%. It should hand back what is left to pay.'],
      slips: [
        { id: 'tenth', out: ['80\n', '30\n', '50\n', '41\n'], say: '100 should become 90 before delivery, and here it becomes 10. Which step does that?' },
        { id: 'ten-off', out: ['80\n', '110\n', '290\n', '200\n'], say: 'Right for 100, wrong for 300. Is it 10 off, or 10%?' },
        { id: 'over-hundred', out: ['80\n', '120\n', '270\n', '209\n'], say: 'Right for 300, wrong for exactly 100. The task says “from 100 on”: is 100 part of that?' },
        { id: 'with-point', out: ['80\n', '110.0\n', '270.0\n', '209.0\n'], say: 'The value is right, but it has a decimal point now. Which division stays with whole numbers?', langs: ['python'] },
      ],
    },
    {
      t: 'bridge',
      id: 'halve',
      title: 'Halving elsewhere',
      rows: [
        { id: 'mid', name: 'The middle' },
        { id: 'loop', name: 'While steps are left' },
        { id: 'early', name: 'Stop the program here' },
      ],
    },
    {
      t: 'deeper',
      title: 'Halving the past',
      blocks: [
        { t: 'md', md: 'It worked last month and it is broken today, with 500 changes in between? `git bisect start`, `git bisect bad`, `git bisect good <old version>`: git hands you the change in the middle, you say good or bad, and after about 9 answers it names the guilty change.' },
        { t: 'md', md: 'Why 9? Each answer halves what is left: 500, 250, 125 and so on until 1. Doubling the number of changes costs only one more question.\n\n**Sources.** *Pro Git*, §7.10; Zeller, *Why Programs Fail*, ch. 13; Agans, *Debugging*, rule 4, "Divide and conquer".' },
      ],
    },
    { t: 'check', ids: ['dbg-mid', 'dbg-looks', 'dbg-pass', 'dbg-bisect'] },
  ],
}

export const tests: Page = {
  id: 'tests',
  title: 'One change, all tests',
  summary: 'A repair can break what worked.',
  blocks: [
    { t: 'viz', algo: 'pl-dbg-table', caption: 'Moves 5 and 6, **fix** and **test all**. One change, then every test, old ones too.' },
    { t: 'syntax', id: 'tests', title: 'Tests in a table' },
    {
      t: 'lab',
      id: 'tests',
      title: 'The second version',
      ask: { q: 'This version says: divisible by 4, but not by 100. Which year gets the wrong answer?', options: ['2023', '1900', '2000', 'none'], answer: 2, miss: ['2023 is not divisible by 4: no leap year, and it says so.', 'Divisible by 100, so no leap year. That is right.', '', 'One of them breaks a rule this version does not know.'], why: '2000 is divisible by 400, and such years are leap years after all.' },
    },
    { t: 'breakit', id: 'tests', title: 'Three tests for area', say: 'All three should say ok.' },
    { t: 'arrange', id: 'table', title: 'Count the failures', goal: 'Run `leap` on 2024, 2023 and 1900 and print how many answers are wrong.' },
    {
      t: 'make',
      id: 'tests',
      title: 'Tickets by age',
      task: 'Under 5 is free. From 5 to 17 costs 50, from 18 to 64 costs 100, and from 65 on 70. `price` has **two** mistakes. Repair one at a time and run all tests after each.',
      tests: [
        { input: '4\n', output: '0\n' },
        { input: '5\n', output: '50\n' },
        { input: '17\n', output: '50\n' },
        { input: '18\n', output: '100\n' },
        { input: '64\n', output: '100\n' },
        { input: '65\n', output: '70\n' },
      ],
      hints: ['Mistakes like to sit on the edges: try 4, 5, 17, 18, 64 and 65.', 'One edge is off by one year. Repair it and test again.', 'The other mistake is a condition that catches people who belong to a later line.'],
      slips: [
        { id: 'one-left', out: ['0\n', '50\n', '50\n', '100\n', '100\n', '100\n'], say: 'One mistake is gone. The oldest visitor still pays too much: which line can never be reached?' },
        { id: 'other-left', out: ['0\n', '50\n', '100\n', '100\n', '100\n', '70\n'], say: 'One mistake is gone. At 17 it is still wrong: check the edge between 50 and 100.' },
        { id: 'edge-64', out: ['0\n', '50\n', '50\n', '100\n', '70\n', '70\n'], say: 'At 64 the price is already 70. From which age does it change?' },
      ],
    },
    {
      t: 'bridge',
      id: 'tests',
      title: 'Test tools elsewhere',
      rows: [
        { id: 'table', name: 'A table of cases' },
        { id: 'tool', name: 'The usual test tool' },
        { id: 'run', name: 'Run every test' },
      ],
    },
    {
      t: 'deeper',
      title: 'Keep the test',
      blocks: [
        { t: 'md', md: 'The small case from move 2 goes into the table and stays there. Such a **regression test** makes sure this mistake never comes back unnoticed.\n\nChange one thing at a time. If you change three and it works, you don’t know which one did it, or what the other two will do tomorrow.' },
        { t: 'md', md: 'Before you leave: where else did you write the same thing? A mistake made once was often made twice.\n\n**Sources.** Kernighan & Pike, *The Practice of Programming*, ch. 6; Agans, *Debugging*, rules 5 and 9; Zeller, *Why Programs Fail*, ch. 3 and 15; Michaeli & Romeike (2019) on teaching a fixed way to debug.' },
      ],
    },
    { t: 'check', ids: ['dbg-one', 'dbg-old', 'dbg-edge', 'dbg-order'] },
  ],
}
