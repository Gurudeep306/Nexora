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
    {
      t: 'opening',
      title: 'What this part is for',
      points: [
        ['tick', 'What you can do already', 'Write programs that do the right thing when everything goes well.'],
        ['question', 'What is missing', 'Someone types a word instead of a number. A file isn’t there. You write a mistake yourself.'],
        ['search', 'Your own mistakes', 'Everybody makes them. You will learn a way to find them, not to guess.'],
        ['umbrella', 'The world’s surprises', 'They are no mistakes of yours. But your program must have an answer.'],
      ],
      stops: [
        ['Reading errors and debugging', 'You can go from “it’s wrong” to the one line that is wrong.'],
        ['Exceptions and error values', 'You can plan what happens when a call fails.'],
        ['Files and cleaning up', 'You can keep things on the disk, and leave nothing open behind you.'],
      ],
    },
    {
      t: 'start',
      title: 'Why you read the message first',
      scene: 'A teacher looks up the marks of three students. The second name is not on the list, and everything stops. The third student gets no answer.',
      before: 'Without reading the message, you change a line here and a line there, and hope.',
      trouble: 'Every change can add a new mistake, and the first one is still there.',
      idea: {
        any: 'The message says **what** happened and **where** it stopped. Read both, then ask how it came to that.',
        c: 'The message says **what** happened, but not where. The last thing printed tells you how far it came.',
        cpp: 'The message says **what** happened, but not where. The last thing printed tells you how far it came.',
      },
      like: [
        ['cross', 'The answers stop', 'the program **stops**'],
        ['search', 'Which name was asked last?', { any: 'the **line** in the message', c: 'the last thing **printed**', cpp: 'the last thing **printed**' }],
        ['list', 'Was it ever on the list?', 'the **reason**, often some lines earlier'],
      ],
      terms: [
        ['Bug', 'A mistake in a program. Finding and repairing it is called **debugging**.'],
        ['Crash', 'The program stops in the middle of its work.'],
        [{ any: '`null`', python: '`None`', js: '`undefined`', c: '`NULL`', cpp: '`nullptr`', go: '`nil`', rust: '`None`' }, 'It stands for “there is nothing here”.'],
      ],
    },
    { t: 'viz', algo: 'pl-dbg-story-names', caption: 'Look twice: the place where it stops, and the place where it went wrong.' },
    {
      t: 'reason',
      steps: [
        ['What do I know when a program stops?', { any: 'More than I think: it tells me what happened, and in which line.', c: 'What happened, such as “Segmentation fault”. And I see what was printed before.', cpp: 'What happened, such as “Segmentation fault”. And I see what was printed before.' }],
        ['Is the line where it stopped the wrong line?', 'Not always. The teacher stopped at the missing name, but the name was left out on Monday.'],
        ['Then what does that place tell me?', 'Which value was bad **there**. That is a clue, and I can follow it.'],
        ['Where did this value come from?', 'From a call or a line before. I ask the same question there, and go back step by step.'],
        ['When have I gone back far enough?', 'At the first place where the values going in were good, and the one coming out was bad.'],
        ['What do I call this?', '**Debugging**: from the message, back to the cause.'],
      ],
    },
    { t: 'viz', algo: 'pl-dbg-crash', caption: 'Move 1, **read**. The program stops where it can’t go on, not where the mistake was made.' },
    { t: 'syntax', id: 'message', title: 'A real message, part by part' },
    {
      t: 'recipe',
      title: 'Move 1, read: how and why',
      steps: [
        ['Read what happened.', 'The words tell you what kind of mistake to look for.'],
        [{ any: 'Go to the line it names.', c: 'Find the place: look at the last thing printed.', cpp: 'Find the place: look at the last thing printed.' }, { any: 'There the program could not go on.', c: 'The program stopped soon after that.', cpp: 'The program stopped soon after that.' }],
        ['Ask which value there is not what the line needs.', 'A line fails because of what it was given.'],
        ['Walk back to where that value came from.', 'The mistake is often there, and not where it stopped.'],
      ],
    },
    {
      t: 'lab',
      id: 'message',
      title: 'A program that asks first',
      ask: { q: 'Ravi has 74 and Zoya is not in the list. What is the second line?', options: ['74', 'an error', 'no Zoya', '0'], answer: 2, miss: ['That is Ravi, on the first line.', 'This version checks before it reads the mark.', '', 'Nobody wrote a 0 for a missing name.'], why: 'This version checks what find handed back before it reads the mark.' },
    },
    {
      t: 'worked',
      title: 'The same program, name by name',
      goal: 'Follow what `find` hands back, and who looks at it.',
      lab: 'message',
      rows: [
        { do: 'The first name is Ravi. `find` hands back a record.', now: { s: 'the record of Ravi' } },
        { do: 'There is a record, so its mark can be read.', now: { s: 'the record of Ravi' }, out: '74' },
        { do: 'The next name is Zoya. `find` hands back nothing, and there is still no error.', now: { s: 'nothing' } },
        { do: 'Reading a mark now would stop the program. This one looks at `s` first.', now: { s: 'nothing' }, out: 'no Zoya' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A parcel at the wrong door',
          ask: 'The postman can’t deliver: there is no house 71. Is the postman the problem?',
          work: ['It stopped at the street: no house 71.', 'Where does the 71 come from? From the label.', 'Who wrote the label? The shop, from your order.', 'Your order says 17. So the shop mixed up the digits.'],
          answer: 'No. It stopped at the postman, and it went wrong in the shop.',
        },
        {
          title: 'An average that stops',
          ask: 'The message says “division by zero” in the line `total / count`. What do you look at?',
          work: ['The line divides, so `count` was 0.', 'Where is `count` changed? In the loop, once for each mark.', 'It stayed 0, so the loop never ran.', 'So the list was empty. Why? Look at where it was filled.'],
          answer: 'Not at the division, but at the list that came in empty.',
        },
        {
          title: 'A name that is there',
          ask: 'The animation looked for Zoya. What happens with Asha?',
          algo: 'pl-dbg-crash',
          input: { name: 'Asha' },
          answer: 'Nothing goes wrong. The same line is fine with a good value, so the line was never the cause.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['A misspelt name', 'Python often knows what you meant. Its message then ends with “Did you mean …?”'],
        [{ any: 'The compiler finds ten errors', python: 'A long list of calls', js: 'A long list of calls' }, { any: 'Start with the first. The others may only follow from it.', python: 'Look for the newest call that is a line of your own.', js: 'Look for the newest call that is a line of your own.' }],
        ['Errors with a number', 'Rust’s compiler gives most errors a code. `rustc --explain` and that code print a page with examples.'],
      ],
      avoid: ['There is no message, only a wrong answer. The next pages are for that.'],
    },
    { t: 'breakit', id: 'message', title: 'Three reports', say: 'Three names are looked up, and each should get an answer.' },
    {
      t: 'recap',
      mistakes: [
        ['Changing the line that stopped until it is quiet.', 'The wrong value is still there and does harm later.', 'Go back to where the value came from.'],
        ['Repairing five things and then running once.', 'You don’t know which repair helped, or which one hurt.', 'Repair one, then run again.'],
      ],
      points: [
        'The message says what happened.',
        { any: 'The line it names is where the program stopped.', c: 'It may not say where. What was printed last is your clue.', cpp: 'It may not say where. What was printed last is your clue.' },
        'The reason is often some lines earlier.',
      ],
    },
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
    { t: 'check', ids: ['dbg-where', 'dbg-first', 'dbg-silent', 'dbg-calls'] },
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
  ],
}

export const repeat: Page = {
  id: 'repeat',
  title: 'Make it happen again, smaller',
  summary: 'A mistake you can repeat with two numbers is nearly found.',
  blocks: [
    {
      t: 'start',
      title: 'Why a small case helps',
      scene: 'A shop asks for the price of its cheapest phone. The answer is 0 rupees, and no phone costs that.',
      before: 'With the full list of 200 prices, you go through it line after line.',
      trouble: 'Nobody can follow 200 numbers by hand. You are tired before you find anything.',
      idea: 'Look for the **smallest input** that still goes wrong. With one or two numbers, you can follow every step.',
      like: [
        ['pages', 'The full price list', 'the **input** that fails'],
        ['scissors', 'Cutting it in half', '**throwing away** what isn’t needed'],
        ['note', 'Two prices on a slip', 'the **smallest case**'],
      ],
      terms: [
        ['Case', 'One input, together with the answer you want.'],
      ],
    },
    { t: 'viz', algo: 'pl-dbg-story-phones', caption: 'Half of the prices go each time. Watch what stays wrong.' },
    {
      t: 'reason',
      steps: [
        ['What do I want to find?', 'The step that goes wrong. For that I have to follow the program by hand.'],
        ['Can I follow 200 prices?', 'No. But who says that all 200 are needed to make it fail?'],
        ['How do I find out which ones are needed?', 'Take some away and run it again. If it is still wrong, those didn’t matter.'],
        ['How many should I take away at a time?', 'One at a time could take 200 runs. Half at a time takes about 8.'],
        ['And if it is right without that half?', 'Then something in it was needed. Put it back and throw away the other half.'],
        ['What is left at the end?', 'The smallest input that fails. It is often so small that the cause can be seen.'],
      ],
    },
    { t: 'viz', algo: 'pl-dbg-shrink', caption: 'Move 2, **repeat**. Throw away half. Still wrong? Then that half was not needed.' },
    { t: 'syntax', id: 'repeat', title: 'Write the failing case down' },
    {
      t: 'recipe',
      title: 'Move 2, repeat: how and why',
      steps: [
        ['Write down an input that fails, and the answer you want.', 'Now you can run it as often as you like.'],
        ['Throw away half of it, and run again.', 'Still wrong? Then that half did not matter.'],
        ['Right now? Then try the other half.', 'What makes it fail was in the part you threw away.'],
        ['Stop when you need every number that is left.', 'So few numbers nearly point at the mistake.'],
      ],
    },
    {
      t: 'worked',
      title: 'Four numbers this time',
      goal: 'The largest is 12, but the program says 8. Make the list shorter.',
      algo: 'pl-dbg-shrink',
      input: { xs: '3 8 5 12' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Lights that go out',
          ask: 'You plug in 8 devices, and the fuse goes. Which device is it?',
          work: ['Take out 4. The fuse goes again: it is one of the 4 still in.', 'Take out 2 of them. It holds now: it was one of those 2.', 'Plug in one of the two. The fuse goes.'],
          answer: 'Found after three tries, not eight.',
        },
        {
          title: 'Two that only fail together',
          ask: 'The input `4 4` prints one line too few. `4` alone is right. Can you go smaller?',
          work: ['Take away one: right. So both are needed.', 'What is special about them? They are equal.', 'Try `4 5`: right. Try `7 7`: wrong.'],
          answer: 'No, `4 4` is the smallest. It points at how equal numbers are handled.',
        },
        {
          title: 'A shorter list',
          ask: 'The animation had 8 numbers. How far does it get with 2 6 1 9?',
          algo: 'pl-dbg-shrink',
          input: { xs: '2 6 1 9' },
          answer: 'To `2 6`, after three runs. The larger one is last, and the last number is never looked at.',
        },
      ],
    },
    {
      t: 'lab',
      id: 'repeat',
      title: 'Two short lists',
      ask: { q: 'Both lines should be 9. What does the second one print?', options: ['4', '9', '0', 'an error'], answer: 0, miss: ['', 'That needs the last number to be looked at.', 'best starts with the first number, not with 0.', 'No place outside the list is read.'], why: 'The loop ends one too early, so the last number is never looked at. In [9, 4] that does no harm.' },
    },
    {
      t: 'use',
      good: [
        ['A file with a thousand lines fails', 'Halve it ten times, and one line is left.'],
        ['Reporting a mistake to others', 'The makers of GCC, a C compiler, ask for a small case, and explain how to cut a large one down.'],
        ['After the repair', 'The small case stays as a test.'],
      ],
      avoid: ['The message already names the line and the reason. Then go straight there.'],
    },
    { t: 'breakit', id: 'repeat', title: 'Counting the even numbers', say: 'The list is 4, 7, 8, 10. It should print 3.' },
    {
      t: 'recap',
      mistakes: [
        ['Changing the code while you make the input smaller.', 'You can’t tell which of the two made the difference.', 'First the small case, then the code.'],
        ['Not writing down the answer you want.', 'You look at the output and can’t say if it is wrong.', 'Work it out by hand first.'],
      ],
      points: [
        'A mistake you can repeat is half found.',
        'Throw away what isn’t needed, half at a time.',
        'A case is an input and the right answer.',
      ],
    },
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
    { t: 'check', ids: ['dbg-small', 'dbg-which', 'dbg-half', 'dbg-random'] },
    {
      t: 'deeper',
      title: 'When it won’t happen again',
      blocks: [
        { t: 'md', md: 'A program does the same thing for the same input, so if it behaves differently, something else changed. Look for: the time or date, random numbers, a file or network answer, memory that was never filled (C and C++), the order of a map, or two things running at once.\n\nFix that part, for example by choosing the random seed yourself, and the mistake usually comes back every time.' },
        { t: 'md', md: 'Making a failing input smaller step by step can be done by a program. The method is called **delta debugging**.\n\n**Sources.** Zeller & Hildebrandt, *Simplifying and Isolating Failure-Inducing Input* (2002); Zeller, *Why Programs Fail*, ch. 4 and 5; Agans, *Debugging*, rule 2.' },
      ],
    },
  ],
}

export const look: Page = {
  id: 'look',
  title: 'Guess, then look',
  summary: 'Say what it should be, freeze, compare.',
  blocks: [
    {
      t: 'start',
      title: 'Why you guess before you look',
      scene: 'Six exams: passed, passed, failed, passed, passed, passed. The longest row without a fail is 3. The program says 5.',
      before: 'Without looking inside, you read the code again and again, and it seems fine.',
      trouble: 'You see what you wanted to write, not what is there.',
      idea: 'Say what a variable **should** hold at one moment. Then freeze the program there, and look.',
      like: [
        ['pencil', 'Counting along on paper', 'what you **expect**'],
        ['stamp', 'One still picture of a film', 'the **frozen** program'],
        ['eye', 'Comparing the two', 'the **first difference**'],
      ],
      terms: [
        ['Freeze', 'Stop the program for a moment, without ending it.'],
        ['Debugger', 'A tool that freezes a program and shows its variables.'],
      ],
    },
    { t: 'viz', algo: 'pl-dbg-story-exams', caption: 'Your own count above, the machine’s below.' },
    {
      t: 'reason',
      steps: [
        ['I have read the code three times. Why don’t I see it?', 'Because I read what I meant. The computer does what is written.'],
        ['What could show me the difference?', 'The values themselves, while the program runs.'],
        ['Which values, and when?', 'One moment that comes back, such as the end of each round. And the variables the answer depends on.'],
        ['What do I compare them with?', 'With my own count. I write it down **before** I look, or I will believe anything.'],
        ['Which difference matters?', 'The first. From there on, everything is worked out from a wrong value.'],
        ['How do I look inside?', 'Print the variables, or stop the program with a **debugger**. Both answer the same question.'],
      ],
    },
    { t: 'viz', algo: 'pl-dbg-freeze', caption: 'Moves 3 and 4, **guess** and **look**. The first difference is where the mistake happens.' },
    { t: 'syntax', id: 'look', title: 'A line that shows you' },
    {
      t: 'recipe',
      title: 'Moves 3 and 4, guess and look: how and why',
      steps: [
        ['Choose a moment, such as the end of each round.', 'It comes back every time, so you can count along.'],
        ['Say what each variable should hold there.', 'Say it first. Afterwards, every value looks right.'],
        ['Print the variables, or freeze the program.', 'Now you see what is there.'],
        ['Look for the first round that differs.', 'All later ones may only pass the mistake on.'],
      ],
    },
    {
      t: 'lab',
      id: 'look',
      title: 'Look inside the loop',
      ask: { q: 'The marks are 70, 80 and 60, and total should add them up. Which line is the first with a wrong total?', options: ['the first', 'the second', 'the third', 'none'], answer: 1, miss: ['After one mark, 70 is right.', '', 'It is wrong there too, but not for the first time.', '70 + 80 is 150. Is that what it shows?'], why: 'After the first mark, 70 is right. After the second it should be 150, but total shows 80.' },
    },
    {
      t: 'worked',
      title: 'The same program, round by round',
      goal: 'Work out each total by hand, then compare it with the line it prints.',
      lab: 'look',
      rows: [
        { do: 'Round 1 by hand: 0 + 70 = 70. The program agrees.', now: { total: '70' }, out: 'mark 70 total 70' },
        { do: 'Round 2 by hand: 70 + 80 = 150. The program has 80. This is the first difference.', now: { total: '80' }, out: 'mark 80 total 80' },
        { do: 'Round 3 is wrong as well, but that only follows from round 2.', now: { total: '60' }, out: 'mark 60 total 60' },
        { do: 'So look at the line that changes `total`. It replaces the old value and doesn’t add to it.' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Water in a tank',
          ask: 'A tank gets 5 litres an hour and should hold 20 after 4 hours. It holds 14. The notes say 5, 10, 12, 14.',
          work: ['By hand: 5, 10, 15, 20.', 'The notes: 5, 10, 12, 14.', 'The first difference is in hour 3: 2 litres came, not 5.', 'Hour 4 is just as slow, but it is no new riddle.'],
          answer: 'Ask what happened in hour 3.',
        },
        {
          title: 'One round too few',
          ask: 'A loop should add 1 to 4. It prints the totals 1, 3, 6 and ends with 6.',
          work: ['By hand: 1, 3, 6, 10.', 'The three totals that are there are right.', 'The fourth is missing: the loop ended too early.', 'So look at the test of the loop, not at the adding.'],
          answer: 'The body is fine. The loop stops one round too soon.',
        },
        {
          title: 'Other marks',
          ask: 'Freeze the same program with the marks 50 and 90. What do the variables say?',
          algo: 'pl-dbg-freeze',
          input: { marks: '50 90' },
          answer: 'Say the values first, then step. The same mistake shows, whatever the marks are.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['A wrong answer without a message', 'Only a comparison shows where it goes wrong.'],
        ['Many rounds: print', 'Inside Linux, printing with `printk` is the most basic way to follow what the system does.'],
        ['One strange moment: freeze', 'Chrome’s developer tools stop a page at a line you choose, and show its variables.'],
      ],
      avoid: ['A million rounds would print a million lines. Make the case small first.'],
    },
    { t: 'breakit', id: 'look', title: 'How many passed?', say: 'The marks are 70, 30 and 90. It should say 2 passed.' },
    {
      t: 'recap',
      mistakes: [
        ['Printing values without their names.', 'It says `80 3 60`, and you don’t know which is which.', 'Print the name beside each value.'],
        ['Leaving the extra prints in.', 'They mix with the real output, and the tests fail.', 'Take them out before you test.'],
      ],
      points: [
        'Guess first, then look.',
        'The first difference shows where the mistake happens.',
        'Printing shows many rounds, freezing shows one moment.',
      ],
    },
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
    { t: 'check', ids: ['dbg-guess', 'dbg-diff', 'dbg-freeze', 'dbg-stream'] },
    {
      t: 'deeper',
      title: 'Breakpoints',
      blocks: [
        { t: 'md', md: 'In an editor such as VS Code, click beside a line number. The red dot is a **breakpoint**: the program freezes before that line and shows every variable. *Step over* runs one line, *step into* follows a call, *continue* runs to the next breakpoint. A breakpoint can have a condition, `i == 900`, so you don’t press the button 900 times.\n\nPress **Step through** under a program on this site to see the same thing.' },
        { t: 'md', md: 'Printing or a debugger? Print when you want to see many rounds at once. Freeze when you want to look around in one moment.\n\n**Sources.** Kernighan & Pike, *The Practice of Programming*, ch. 5; Agans, *Debugging*, rule 3, "Quit thinking and look"; the documentation of gdb, pdb, Delve and Node’s inspector.' },
      ],
    },
  ],
}

export const halve: Page = {
  id: 'halve',
  title: 'Halve the search',
  summary: 'Look in the middle. Right there? Then the mistake comes later.',
  blocks: [
    {
      t: 'start',
      title: 'Why you look in the middle',
      scene: 'A bill of 200 rupees: first 10% off, then 40 for delivery, then 10% tax. The total is wrong. Which step did it?',
      before: 'Without a plan, you check one step after another, from the first.',
      trouble: 'With a hundred steps, that can take a hundred looks.',
      idea: 'Look at the value **in the middle**. Right there? The mistake comes later. Wrong? It has already happened.',
      like: [
        ['book', 'Opening a dictionary in the middle', 'looking after the **middle** step'],
        ['question', 'Is my word before or after?', 'is the value **right** here?'],
        ['bin', 'Forgetting the other half', 'half of the steps are **out**'],
      ],
      terms: [
        ['Step', 'A part of the program that takes a value and hands on a new one.'],
      ],
    },
    { t: 'viz', algo: 'pl-dbg-story-bill', caption: 'Two looks are enough for four steps.' },
    {
      t: 'reason',
      steps: [
        ['What do I know?', 'The value going in is right, and the one coming out is wrong. In between, one step spoils it.'],
        ['What does one look tell me?', 'Whether it has happened already at that place, or not yet.'],
        ['Where is a look worth the most?', 'After step 1 it most likely says “not yet”, and I have ruled out one step. In the middle it rules out half.'],
        ['What do I do with the half that is left?', 'The same again: look in its middle.'],
        ['How fast is that?', 'Each look halves what is left. 100 steps become 50, 25, 13, 7, 4, 2, 1: seven looks.'],
        ['Do I know this from somewhere?', 'Yes, from a dictionary: open it in the middle, then in the right half. It is called **binary search**.'],
      ],
    },
    { t: 'viz', algo: 'pl-dbg-halves', caption: 'Still **guess** and **look**, but each look throws away half of the program.' },
    { t: 'syntax', id: 'halve', title: 'The middle of what is left' },
    {
      t: 'recipe',
      title: 'How to halve, and why it is quick',
      steps: [
        ['Write down the steps between the input and the output.', 'The mistake is in one of them.'],
        ['Work out by hand what the value should be in the middle.', 'Without it, you can’t say right or wrong.'],
        ['Look. Right? Go on in the second half. Wrong? In the first.', 'One look settles half of the steps.'],
        ['Do it again until one step is left.', '8 steps need 3 looks, and 1000 need about 10.'],
      ],
    },
    {
      t: 'worked',
      title: 'Another broken step',
      goal: 'Again eight steps, and this time step 3 is broken. Count the looks.',
      algo: 'pl-dbg-halves',
      input: { bad: '3' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A garden hose',
          ask: 'Water goes into a hose of 16 metres, and none comes out. Where is it blocked?',
          work: ['Loosen it in the middle, at 8 m: water comes. So the block is behind that.', 'At 12 m: nothing. It lies between 8 and 12.', 'At 10 m: water. Between 10 and 12.', 'At 11 m: nothing. Between 10 and 11.'],
          answer: 'Four looks for 16 metres.',
        },
        {
          title: 'Guess my number',
          ask: 'I think of a number from 1 to 100. You guess, and I say “higher”, “lower” or “yes”. How many guesses do you need at most?',
          work: ['Guess 50. Half of the numbers are gone, whatever I say.', 'Guess the middle of the rest: 100 becomes 50, 25, 12, 6, 3, 1.', 'With 1, 2, 3 and so on, it could take 100 guesses.'],
          answer: '7. A guess in the middle is worth the most, whichever answer comes.',
        },
        {
          title: 'The last step',
          ask: 'Eight steps again, and now step 8 is broken. Does that take more looks?',
          algo: 'pl-dbg-halves',
          input: { bad: '8' },
          answer: 'No. It takes three looks wherever the mistake is.',
        },
      ],
    },
    {
      t: 'lab',
      id: 'halve',
      title: 'A bill in three steps',
      ask: { q: 'The price is 200. First 10% off, then 40 for delivery, then 10% tax. It prints the value after each step. Which step is broken?', options: ['the tax', 'the delivery', 'none', 'the discount'], answer: 3, miss: ['It gets a wrong value already.', 'It adds 40, as it should.', '200 less 10% is not 220.', ''], why: 'After the first step it should be 180. It is 220, so the steps after it only pass the mistake on.' },
    },
    {
      t: 'use',
      good: [
        ['A long chain of steps', 'Read, clean, sort, count, print: look after “sort” first.'],
        ['It worked last month', '`git bisect` halves the changes since then. Linux’s own guide uses it to find the change that broke something.'],
        ['A web page looks wrong', 'Take half of it out. Still wrong? Then it is in the rest.'],
      ],
      avoid: ['With two or three steps, looking at each one is just as quick.'],
    },
    { t: 'breakit', id: 'halve', title: '3725 seconds', say: 'It should say 1 h 2 min 5 s.' },
    {
      t: 'recap',
      mistakes: [
        ['Looking without knowing the right value.', 'You see 220 and can’t say if that is good.', '200 less 10% is 180. Work it out first.'],
        ['Going back to step 1 after every look.', 'You check the same steps again.', 'Remember two places: right up to here, wrong from there.'],
      ],
      points: [
        'Right in the middle: the mistake comes later.',
        'Wrong in the middle: it has already happened.',
        'Twice as many steps cost only one more look.',
      ],
    },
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
    { t: 'check', ids: ['dbg-mid', 'dbg-looks', 'dbg-pass', 'dbg-bisect'] },
    {
      t: 'deeper',
      title: 'Halving the past',
      blocks: [
        { t: 'md', md: 'It worked last month and it is broken today, with 500 changes in between? `git bisect start`, `git bisect bad`, `git bisect good <old version>`: git hands you the change in the middle, you say good or bad, and after about 9 answers it names the guilty change.' },
        { t: 'md', md: 'Why 9? Each answer halves what is left: 500, 250, 125 and so on until 1. Doubling the number of changes costs only one more question.\n\n**Sources.** *Pro Git*, §7.10; Zeller, *Why Programs Fail*, ch. 13; Agans, *Debugging*, rule 4, "Divide and conquer".' },
      ],
    },
  ],
}

export const tests: Page = {
  id: 'tests',
  title: 'One change, all tests',
  summary: 'A repair can break what worked.',
  blocks: [
    {
      t: 'start',
      title: 'Why you run every test again',
      scene: 'Tickets are free under 5, cost 50 up to 17, 100 up to 64, and 70 from 65. Someone of 17 pays 100. Is that the only wrong price?',
      before: 'Without tests, you try the one age that was wrong, and stop when it works.',
      trouble: 'The repair may have broken another age, and nobody looks.',
      idea: 'Make **one change**, then run **every test**, the old ones too.',
      like: [
        ['ticket', 'One age and its right price', 'one **test**'],
        ['checklist', 'The list of all ages to try', 'the **table** of tests'],
        ['repeat', 'Going through it after each repair', '**running all** of them'],
      ],
      terms: [
        ['Test', 'An input and the right answer, compared by the program itself.'],
        ['Edge', 'Where a rule changes, such as between 17 and 18.'],
      ],
    },
    { t: 'viz', algo: 'pl-dbg-story-tickets', caption: 'The first repair helps one age and hurts another.' },
    {
      t: 'reason',
      steps: [
        ['17 is right now. Am I done?', 'I know one thing: 17 is right. The change touched a rule that other ages use too.'],
        ['Which ages could have changed?', 'Those near the border I moved. And I may be wrong about that, so I ask for all.'],
        ['Must I try everything from 0 to 99?', 'No. Between two borders all ages are treated alike. One on each side of a border is enough.'],
        ['Who does all this asking?', 'The program. I write each age with its right price once, and it compares them in a moment.'],
        ['Why keep the tests when all is well?', 'Next month I change something else. The same questions tell me at once if I broke this again.'],
        ['What do I call this?', 'Each question with its right answer is a **test**. The border it stands at is an **edge**.'],
      ],
    },
    { t: 'viz', algo: 'pl-dbg-table', caption: 'Moves 5 and 6, **fix** and **test all**. One change, then every test, old ones too.' },
    { t: 'syntax', id: 'tests', title: 'Tests in a table' },
    {
      t: 'recipe',
      title: 'Moves 5 and 6, fix and test all: how and why',
      steps: [
        ['Write the tests first, with answers from your own head.', 'Copied from the program, they would only repeat its mistake.'],
        ['Choose values on both sides of every edge.', 'Mistakes like to sit there.'],
        ['Change one thing.', 'If it helps, you know what it was.'],
        ['Run every test, not only the one that failed.', 'A repair can break what worked before.'],
      ],
    },
    {
      t: 'lab',
      id: 'tests',
      title: 'The second version',
      ask: { q: 'This version says: divisible by 4, but not by 100. Which year gets the wrong answer?', options: ['2023', '1900', '2000', 'none'], answer: 2, miss: ['2023 is not divisible by 4: no leap year, and it says so.', 'Divisible by 100, so no leap year. That is right.', '', 'One of them breaks a rule this version does not know.'], why: '2000 is divisible by 400, and such years are leap years after all.' },
    },
    {
      t: 'worked',
      title: 'The same program, test by test',
      goal: 'Its rule: divisible by 4, but not by 100. Check it against the real calendar.',
      lab: 'tests',
      rows: [
        { do: '2023 is not divisible by 4, so it says no. That is what we want.', out: '2023 ok' },
        { do: '1900 is divisible by 4, and by 100 too, so it says no. Right again.', out: '1900 ok' },
        { do: '2000 is divisible by 100, so it says no. But 2000 was a leap year.', out: '2000 wrong' },
        { do: 'The missing rule: every 400 years, a full hundred is a leap year after all.' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Free delivery',
          ask: 'Delivery is free from 500 rupees. Which orders do you test?',
          work: ['The edge is between 499 and 500.', 'So test 499: not free. And 500: free.', 'One far from the edge on each side: 100 and 2000.', 'And the smallest order there can be: 1.'],
          answer: '1, 100, 499, 500 and 2000. The two in the middle find the most mistakes.',
        },
        {
          title: 'Two changes at once',
          ask: 'You change two lines, and a test that was right is wrong now. Which line did it?',
          work: ['It could be either, or both together.', 'Take one of them back and run the tests.', 'Right again? Then it was that one.'],
          answer: 'You can’t say without that extra run. So change one thing at a time.',
        },
        {
          title: 'The year 1900',
          ask: 'The animation asked about 2024. Is 1900 a leap year?',
          algo: 'pl-dbg-table',
          input: { year: '1900' },
          answer: 'No. It can be divided by 100, but not by 400. 2000 was one.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['After every repair', 'The case that failed joins the table and stays there.'],
        ['Before you tidy up code', 'The tests pass before and after, so what they check still works.'],
        ['Changing a language', 'Before a risky change, Rust’s makers build and test the published Rust programs, to see how many would break.'],
      ],
      avoid: ['A try-out that you throw away today. Looking at the output is enough.'],
    },
    { t: 'breakit', id: 'tests', title: 'Three tests for area', say: 'All three should say ok.' },
    {
      t: 'recap',
      mistakes: [
        ['Testing only ages in the middle, such as 10, 30 and 70.', 'All of them say ok, and at 17 the price is still wrong.', 'Test both sides of every edge.'],
        ['Changing three things and then testing.', 'It works, and you don’t know why.', 'Change one, test all, then the next.'],
      ],
      points: [
        'One change, then all tests.',
        'The answers come from you, not from the program.',
        'Edges find more mistakes than the middle.',
        'A case that once failed stays in the table.',
      ],
    },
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
    { t: 'check', ids: ['dbg-one', 'dbg-old', 'dbg-edge', 'dbg-order'] },
    {
      t: 'deeper',
      title: 'Keep the test',
      blocks: [
        { t: 'md', md: 'The small case from move 2 goes into the table and stays there. Such a **regression test** makes sure this mistake never comes back unnoticed.\n\nChange one thing at a time. If you change three and it works, you don’t know which one did it, or what the other two will do tomorrow.' },
        { t: 'md', md: 'Before you leave: where else did you write the same thing? A mistake made once was often made twice.\n\n**Sources.** Kernighan & Pike, *The Practice of Programming*, ch. 6; Agans, *Debugging*, rules 5 and 9; Zeller, *Why Programs Fail*, ch. 3 and 15; Michaeli & Romeike (2019) on teaching a fixed way to debug.' },
      ],
    },
  ],
}
