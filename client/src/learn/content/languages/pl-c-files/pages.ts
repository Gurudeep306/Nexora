import type { Page } from '@/learn/types'

/* Files with stdio: the buffer, long lines, the end, bytes and places, errors. The C is in in/c.ts. */

const buffer: Page = {
  id: 'buffer',
  title: 'First the buffer, then the file',
  summary: 'What you print waits in memory.',
  blocks: [
    {
      t: 'start',
      title: 'Why what you print waits',
      scene: 'A shopkeeper needs small things from the market all day. Walking there for each one would take the whole day. So they collect a list, and go once.',
      before: 'Without a buffer, each small print would be a request to the system of its own.',
      trouble: 'A request costs far more than putting a few letters into memory. A program that writes much would mostly wait.',
      idea: 'C collects what you print, and sends it **in one trip**: when the place is full, when you say so, or when you close.',
      like: [
        ['list', 'The list by the door', 'the **buffer**'],
        ['steps', 'Going to the market', 'writing to the **disk**'],
        ['bell', '“Go now!”', '`fflush(f)`'],
      ],
      terms: [
        ['Buffer', 'A piece of memory where data waits.'],
        ['Flush', 'Send on what is waiting.'],
        ['`FILE *`', 'What fopen hands you. All other file functions want it.'],
      ],
    },
    { t: 'viz', algo: 'pl-c-fil-story-market', caption: 'The walk is the dear part, not the writing.' },
    {
      t: 'reason',
      steps: [
        ['What do I want?', 'Many small pieces of text in a file: a number here, a word there.'],
        ['What does it cost to send one piece?', 'A request to the operating system. It has to stop my program, look after the disk, and come back.'],
        ['Does a longer piece cost much more?', 'Hardly. The request itself is the expensive part, not the letters in it.'],
        ['So how do I save requests?', 'Send many pieces together. Until then they have to wait somewhere, and memory is right here.'],
        ['When must they be sent, at the latest?', 'When the place is full, when somebody needs to see them, and before the program ends.'],
        ['What is that waiting place called?', 'A **buffer**. `fprintf` fills it, `fflush` and `fclose` empty it into the file.'],
      ],
    },
    { t: 'viz', algo: 'pl-c-fil-buf' },
    { t: 'syntax', id: 'buffer', title: 'Three ways to empty it' },
    {
      t: 'recipe',
      title: 'How to write a file, and why',
      steps: [
        ['Open it with a mode: `"w"` or `"a"`.', '`"w"` begins with an empty file, `"a"` adds at the end.'],
        ['Ask whether you got `NULL`.', 'The folder may be missing, or the file not yours.'],
        ['Write with `fprintf`.', 'It works like printf, with the file in front.'],
        ['Close it with `fclose`.', 'That sends the rest and gives the file back. The system allows only so many open ones.'],
      ],
    },
    {
      t: 'lab',
      id: 'too-soon',
      title: 'Look into the file too soon',
      ask: {
        q: 'The file is read twice: before fflush, and after. What is printed?',
        options: ['tea, then tea', 'nothing yet, then tea', 'tea, then nothing yet'],
        miss: ['At the first look, tea is still in the buffer.', '', 'fflush does not take away. It sends.'],
        answer: 1,
        why: 'fprintf only fills the buffer. fflush sends it to the file.',
      },
    },
    {
      t: 'worked',
      title: 'Three words, step by step',
      goal: 'Write `we`, `like` and `tea`. When does the file get its first letter?',
      algo: 'pl-c-fil-buf',
      input: { w: 'we like tea' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Letters to print',
          ask: 'The buffer holds 4000 letters. You print 10000 letters, one by one. How many trips to the disk?',
          work: [
            'After 4000 letters it is full: first trip.',
            'After 8000 the second one.',
            '2000 are left over, and they leave with fclose.',
          ],
          answer: '3 trips, not 10000.',
        },
        {
          title: 'Stopped by force',
          ask: 'A program writes `score 90` with fprintf and then waits for a key. You press Ctrl+C. What is in the file?',
          work: [
            'fprintf filled the buffer only.',
            'Nobody called fflush or fclose.',
            'Ctrl+C ends the program at once, and its memory goes with it.',
          ],
          answer: 'Nothing. Before a long wait, flush.',
        },
        {
          title: 'One small word',
          ask: 'Is there a trip for a single word too?',
          algo: 'pl-c-fil-buf',
          input: { w: 'ok' },
          answer: 'Yes, one: at fclose. It always sends what is left, however little it is.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Large exports', 'A million short lines become some thousand trips.'],
        ['Diaries of a server', 'Such a log is opened with `"a"`, so old lines stay.'],
        ['Errors', '`stderr` does not wait, so the message is there before a crash.'],
      ],
      avoid: [
        'A line that must be seen at once: call `fflush`, or print to `stderr`.',
      ],
    },
    { t: 'breakit', id: 'log', title: 'A diary of three days', say: 'It should print day 1, day 2 and day 3.' },
    {
      t: 'recap',
      mistakes: [
        ['Looking into the file before it is closed.', 'It is empty, or the end is missing.', 'Close it first, or flush.'],
        ['Looking for a bug with printf before a crash.', 'The last message never shows, so you search in the wrong place.', 'End it with `\\n` and flush, or use `stderr`.'],
      ],
      points: [
        'Printed is not yet written.',
        'fflush sends now. fclose sends and ends.',
        '`"w"` empties, `"a"` adds, `"r"` reads.',
        'Ask for NULL after every fopen.',
      ],
    },
    {
      t: 'make',
      id: 'save',
      title: 'Save the list',
      task: 'Write `save`: it puts every word on a line of its own in the file `name`. main reads the file back and counts the lines.',
      tests: [
        { input: 'tea milk\n', output: 'tea\nmilk\n2 lines\n' },
        { input: 'rice\n', output: 'rice\n1 lines\n' },
        { input: 'a b c d\n', output: 'a\nb\nc\nd\n4 lines\n' },
      ],
      hints: ['Open the file once, before the loop, with `"w"`.', '`fprintf(f, "%s\\n", words[i]);`', 'When is the last word really in the file? After `fclose(f)`.'],
      slips: [
        { id: 'not-closed', out: ['0 lines\n', '0 lines\n', '0 lines\n'], say: 'main finds an empty file. Your words are still waiting in the buffer.' },
        { id: 'opened-again', out: ['milk\n1 lines\n', 'rice\n1 lines\n', 'd\n1 lines\n'], say: 'Only the last word is left. "w" empties the file each time it is opened.' },
      ],
    },
    { t: 'check', ids: ['cfi-bu-when', 'cfi-bu-crash', 'cfi-bu-err'] },
    {
      t: 'deeper',
      title: 'Why there is a buffer at all',
      blocks: [
        {
          t: 'md',
          md: `Going to the disk is slow, thousands of times slower than writing into memory. So stdio collects some thousand characters and sends them in one trip.

The screen is different: \`stdout\` is usually sent at every newline. When its output goes into a file or to another program, it waits like any file. That is why the last \`printf\` before a crash can be missing: end it with \`\\n\` and call \`fflush(stdout)\`, or print to \`stderr\`, which does not wait.

\`fflush\` and \`fclose\` hand the text to the operating system, and that may keep it in memory for some seconds more. This protects you from a crash of the program, not from a power cut. For that, Linux and macOS have \`fsync\`, called after \`fflush\`.

Read more: Kernighan and Ritchie, *The C Programming Language*, 7.5 and 8.5, where a small stdio is built. King, *C Programming: A Modern Approach*, chapter 22. [setvbuf](https://en.cppreference.com/w/c/io/setvbuf) on cppreference.`,
        },
      ],
    },
  ],
}

const lines: Page = {
  id: 'lines',
  title: 'A line that is too long',
  summary: 'fgets takes what fits, and comes back.',
  blocks: [
    {
      t: 'start',
      title: 'A small bag and a long queue',
      scene: 'You carry sand with a bucket. The heap is larger than the bucket, so you go again, and each time you take what fits. Nothing is lost.',
      before: 'You could read with `scanf("%s", s)`.',
      trouble: 'It stops at the first space, and it does not know how large your array is.',
      idea: '`fgets` takes **what fits**, puts the end mark behind it, and leaves the rest for the next call.',
      like: [
        ['box', 'The bucket and its size', '`s` and `sizeof s`'],
        ['repeat', 'Going again', 'the next call in the **loop**'],
        ['flag', 'The end of the heap', 'the newline `\\n`, or `NULL`'],
      ],
      terms: [
        ['Line', 'Everything up to and including the next newline.'],
        ['stdin', 'What comes from the keyboard, or from a file sent into the program.'],
      ],
    },
    { t: 'viz', algo: 'pl-c-fil-story-sand', caption: 'Try a heap of exactly 10 kg.' },
    {
      t: 'reason',
      steps: [
        ['What do I want?', 'One line that somebody typed, spaces and all.'],
        ['How long will it be?', 'I can’t know. But I have to make the array before I read.'],
        ['What should happen with a line that is too long?', 'It must not run over the end of my array. And it should not be thrown away either.'],
        ['Who has to know the size, then?', 'The function that reads. So I hand it the array and the number of its places.'],
        ['How do I notice that a line was only half read?', 'The newline is missing. It stands at the end of every full line, and it is read along with it.'],
        ['Which function does all that?', '`fgets`: it reads up to the newline, or until the array is full. That is **reading with a limit**.'],
      ],
    },
    { t: 'viz', algo: 'pl-c-fil-fgets', caption: '↵ is the newline. Try 6 places.' },
    { t: 'syntax', id: 'lines', title: 'A whole line, or a piece?' },
    {
      t: 'recipe',
      title: 'How to read lines, and why',
      steps: [
        ['Make an array larger than the usual line.', 'Then most lines come in one piece.'],
        ['Call `fgets` in the test of the loop.', 'It returns NULL when nothing is left, and the loop ends.'],
        ['Look for the newline with `strchr`.', 'If it is there, you have the end of the line. If not, more follows.'],
        ['Put `\\0` over it.', 'Else every text ends in a newline, and no comparison is true.'],
      ],
    },
    {
      t: 'lab',
      id: 'pieces',
      title: 'One line, short array',
      stdin: 'masala chai\n',
      ask: {
        q: 'The input is masala chai, and s has 6 places. How often does fgets run well?',
        options: ['once', 'twice', 'three times'],
        miss: ['The line is longer than the array.', '5 and 5 make 10. There are 12 characters, with the newline.', ''],
        answer: 2,
        why: 'Five characters fit each time: masal, then a cha, then i and the newline.',
      },
    },
    {
      t: 'worked',
      title: 'A larger array, step by step',
      goal: 'Now s has 6 places. The two lines are `chai` and `tea`. How many calls?',
      algo: 'pl-c-fil-fgets',
      input: { w: 'chai tea', n: '6' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A greeting',
          ask: '`s` has 10 places. The line is `good morning`. How many calls does it take?',
          work: [
            'With the space it has 12 characters, and the newline is number 13.',
            'Each call takes at most 9.',
            'The first gets `good morn`, the second `ing` and the newline.',
          ],
          answer: 'Two. Only the second piece ends with a newline.',
        },
        {
          title: 'The same word, not equal',
          ask: 'Someone types `yes`. Why does `strcmp(s, "yes")` not give 0?',
          work: [
            'fgets takes the newline along.',
            'So s holds four characters: y, e, s, newline.',
            'strcmp finds the newline where `"yes"` ends.',
          ],
          answer: 'The texts differ by the newline. Put `\\0` over it first.',
        },
        {
          title: 'Just one place too small',
          ask: '`chai` has 4 letters and `s` has 5 places. Does one call do for that line?',
          algo: 'pl-c-fil-fgets',
          input: { w: 'chai ok', n: '5' },
          answer: 'No. The letters and the end mark fill s, and the newline comes alone with the next call.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Settings files', 'One setting a line: read it, cut it at the `=`.'],
        ['Chat and commands', 'A program answers when a line is complete.'],
        ['Large logs', 'One line in memory at a time, however large the file is.'],
      ],
      avoid: [
        'Pictures and other binary data have no lines. Use `fread`.',
        'Lines of any length, kept whole: POSIX has `getline`.',
      ],
    },
    { t: 'breakit', id: 'greet', title: 'Do I know you?', say: 'The input is asha, so it should print hello.', stdin: 'asha\n' },
    {
      t: 'recap',
      mistakes: [
        ['Using `gets`.', 'Too long a line writes over other data. C11 took it out.', '`fgets`, with the size.'],
        ['Counting calls as lines.', 'Long lines count twice.', 'Count newlines.'],
      ],
      points: [
        'fgets reads at most size minus 1 characters.',
        'The newline stays in the text.',
        'No newline in it: the line goes on, or the file ended.',
        'NULL means nothing was read.',
      ],
    },
    {
      t: 'make',
      id: 'count-lines',
      title: 'Count the lines',
      task: 'Count the lines of the input. s has only 8 places, and that must be enough. The last line may have no newline.',
      tests: [
        { input: 'tea\nmilk\n', output: '2\n' },
        { input: 'this is a rather long line\nok\n', output: '2\n' },
        { input: 'one\ntwo', output: '2\n' },
        { input: '\n', output: '1\n' },
      ],
      hints: ['A piece ends a line if it holds a newline: `strchr(s, \'\\n\') != NULL`.', 'Count those pieces.', 'Remember whether the last piece ended its line. If not, there is one line more.'],
      slips: [
        { id: 'pieces', out: ['2\n', '5\n', '2\n', '1\n'], say: 'The long line was counted once for each piece. Which piece is the end of a line?' },
        { id: 'newlines', out: ['2\n', '2\n', '1\n', '1\n'], say: 'Right as long as every line ends in a newline. The line two has none.' },
      ],
    },
    { t: 'check', ids: ['cfi-li-room', 'cfi-li-newline', 'cfi-li-gets'] },
    {
      t: 'deeper',
      title: 'fgets, scanf, getline',
      blocks: [
        {
          t: 'md',
          md: `\`scanf("%s", s)\` reads one word and has no limit. Give it one, \`%7s\` for an array of 8, or do not use it for text.

Many C programs read a line with \`fgets\` and then take it apart with \`sscanf\`. A bad line is then simply skipped, and the next read starts at a new line.

POSIX has \`getline\`, which gets as much memory as the line needs. You free it at the end.

Read more: King, chapter 22. Seacord, *Effective C*, chapter 8. SEI CERT C, [FIO37-C](https://wiki.sei.cmu.edu/confluence/display/c/FIO37-C.+Do+not+assume+that+fgets%28%29+or+fgetws%28%29+returns+a+nonempty+string+when+successful). [fgets](https://en.cppreference.com/w/c/io/fgets) on cppreference.`,
        },
      ],
    },
  ],
}

const eof: Page = {
  id: 'eof',
  title: 'When is it over?',
  summary: 'Ask the read. feof answers too late.',
  blocks: [
    {
      t: 'start',
      title: 'How do you know the jar is empty?',
      scene: 'Is there a biscuit left in the tin? It is closed, and you can’t see. You reach in. Your hand comes out empty: now you know.',
      before: 'Asking first sounds right: `while (!feof(f))`, and then read.',
      trouble: 'feof knows nothing about the next read. The loop goes round once too often.',
      idea: 'No function can say “the next read will fail”. So **read first**, and ask whether you got something.',
      like: [
        ['hand', 'Reaching in', '`fscanf` or `fgetc`'],
        ['question', 'Is something in your hand?', '`== 1`, `!= EOF`'],
        ['box', '“Oh, it was empty”', '`feof`, true only **after** a failed read'],
      ],
      terms: [
        ['EOF', 'End of file: a special answer, not a character in the file.'],
      ],
    },
    { t: 'viz', algo: 'pl-c-fil-story-tin', caption: 'Count how often you reach in. Try an empty tin.' },
    {
      t: 'reason',
      steps: [
        ['What do I want?', 'Every number in the file, and then stop.'],
        ['Do I know how many there are?', 'No. The file does not say it at the front, and I should not have to count beforehand.'],
        ['Can I ask whether another one follows?', 'Not for sure. There may be a space, a newline or a word left. Is that “another one”?'],
        ['What can I find out, then?', 'Whether the read that I just did worked. Its answer is a fact, not a guess.'],
        ['Where does that answer belong?', 'In the test of the loop. Then the body only ever sees numbers that were really read.'],
        ['How do I say that?', '`while (fscanf(f, "%d", &x) == 1)`: **read, then ask**.'],
      ],
    },
    { t: 'viz', algo: 'pl-c-fil-eof', caption: 'This program has a famous mistake. Watch the last number.' },
    { t: 'syntax', id: 'eof', title: 'Every read tells you how it went' },
    {
      t: 'recipe',
      title: 'How to read to the end, and why',
      steps: [
        ['Put the read itself into the test of the loop.', 'Then the body runs only for something that was really read.'],
        ['Compare with what success looks like.', '`fscanf` says how many values it got, `fgetc` gives the character.'],
        ['Work with the value in the body.', 'It is fresh in every pass.'],
        ['After the loop, ask why it ended.', 'Over, broken, or a word where a number should be?'],
      ],
    },
    {
      t: 'lab',
      id: 'apples',
      title: 'Two numbers, please',
      ask: {
        q: 'sscanf reads from a text, here 12 apples, and wants two numbers. What is printed?',
        options: ['1 12', '2 12', '-1 0'],
        miss: ['', 'apples is no number, so only one was read.', 'EOF, −1, is for a text that ends before anything was found.'],
        answer: 0,
        why: 'It hands back how many values it filled in. One is not two, so check it.',
      },
    },
    {
      t: 'worked',
      title: 'Three numbers, step by step',
      goal: 'The file holds 20, 5 and 40. The loop asks feof, so watch the last pass.',
      algo: 'pl-c-fil-eof',
      input: { a: '20 5 40' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A word among the numbers',
          ask: 'The file holds `10 20 x 30`. The loop above adds them up. What is the sum?',
          work: [
            '10 is read: the sum is 10.',
            '20 is read: the sum is 30.',
            '`x` is no number. fscanf gives 0, and the loop ends.',
          ],
          answer: '30. The last 30 is never reached. After the loop, ask feof to see whether it really was the end.',
        },
        {
          title: 'An empty file',
          ask: 'How often does the body of the good loop run when the file is empty?',
          work: [
            'The first fscanf finds nothing at all.',
            'It gives EOF, and that is not 1.',
          ],
          answer: 'Not once, and no `if` was needed for it.',
        },
        {
          title: 'Only one number',
          ask: 'What does the loop with feof make of a file that holds only 50?',
          algo: 'pl-c-fil-eof',
          input: { a: '50' },
          answer: '100. With one number, the mistake doubles the answer.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Totals of a file', 'Prices, marks, steps: add until nothing comes.'],
        ['Joining programs', 'In `ls | wc -l`, wc reads until ls has nothing more to say.'],
        ['Copying', 'One character in, one out, until EOF.'],
      ],
      avoid: [
        'You know how many there are: count with `for`, but still check each read.',
      ],
    },
    { t: 'breakit', id: 'twice', title: 'Who is coming?', say: 'It should print asha, then ravi.' },
    {
      t: 'recap',
      mistakes: [
        ['Reading numbers with `!= EOF`.', 'At a word fscanf gives 0 for ever, and the loop never ends.', '`== 1`: did I get my number?'],
        ['Keeping `fgetc` in a `char`.', 'It may stop too early, or never.', 'An `int` holds every character, and EOF as well.'],
      ],
      points: [
        'The read tells you. feof only explains it afterwards.',
        'fscanf: how many values did it get?',
        'fgetc: a character, or EOF.',
        'A word among numbers ends the loop too.',
      ],
    },
    { t: 'arrange', id: 'no-spaces', title: 'Letter by letter', goal: 'Copy the input without its spaces. It prints teaandmilk.', stdin: 'tea and milk\n' },
    {
      t: 'make',
      id: 'until-bad',
      title: 'Until it is no number',
      task: 'Add up the numbers of the input. Stop at its end, or at the first thing that is no number. Print how many there were, and the sum.',
      tests: [
        { input: '70 85\n', output: '2 155\n' },
        { input: '5\n', output: '1 5\n' },
        { input: '1 2 3 x 9\n', output: '3 6\n' },
      ],
      hints: ['`scanf("%d", &x)` hands back 1 when it got a number.', 'Put it into the condition: `while (scanf("%d", &x) == 1)`.', 'Count and add only inside that loop.'],
      slips: [
        { id: 'feof', out: ['3 240\n', '2 10\n', null], say: 'The last number is counted twice. When you asked feof, nobody had read past the end yet.' },
        { id: 'not-eof', out: ['2 155\n', '1 5\n', null], say: 'At x your loop never stops. scanf gives 0 there, and 0 is not EOF.' },
      ],
    },
    { t: 'check', ids: ['cfi-eo-when', 'cfi-eo-int', 'cfi-eo-which'] },
    {
      t: 'deeper',
      title: 'What feof is for',
      blocks: [
        {
          t: 'md',
          md: `A read can stop for two reasons: the file is over, or something broke, such as a USB stick pulled out. **After** a read has failed, \`feof(f)\` and \`ferror(f)\` tell you which it was.

\`fgetc\` hands back an \`int\`, not a \`char\`. It must be able to say 0 to 255, and EOF as well, and that is one value more than a char can hold.

Read more: Kernighan and Ritchie, 1.5 and 7.5. King, chapter 22. SEI CERT C, [FIO34-C](https://wiki.sei.cmu.edu/confluence/display/c/FIO34-C.+Distinguish+between+characters+read+from+a+file+and+EOF+or+WEOF). [feof](https://en.cppreference.com/w/c/io/feof) on cppreference.`,
        },
      ],
    },
  ],
}

const seek: Page = {
  id: 'seek',
  title: 'Bytes, and jumping',
  summary: 'Same size each: any record is one jump away.',
  blocks: [
    {
      t: 'start',
      title: 'Lockers of one size',
      scene: 'A long wall of lockers, each 40 cm wide. Where is locker 25? You don’t open 24 doors. You measure 24 times 40 cm, and walk there.',
      before: 'With numbers written as text, you read from the start and count until you are there.',
      trouble: 'For the last of a million numbers, you read a million.',
      idea: 'If every record has the **same size**, number k begins at k times that size. Jump there and read one.',
      like: [
        ['ruler', 'The width of a locker', '`sizeof x`'],
        ['steps', 'Walking straight there', '`fseek`'],
        ['opened', 'Opening just that one', '`fread` of one item'],
      ],
      terms: [
        ['Byte', 'Eight bits, the unit in which sizes are counted.'],
        ['Binary file', 'It holds the bytes as they lie in memory, not digits to read.'],
        ['Record', 'One item of the file, always of the same size.'],
      ],
    },
    { t: 'viz', algo: 'pl-c-fil-story-lockers', caption: 'Try a locker with none in front of it.' },
    {
      t: 'reason',
      steps: [
        ['What do I want?', 'One single record out of a large file, number 25 for example.'],
        ['What does it cost to read from the start?', 'All the records before it. The further back it stands, the longer it takes.'],
        ['What would I need to know to go there at once?', 'The byte where it begins.'],
        ['When can I work that out?', 'When every record in front of it takes the same number of bytes. Then it is a multiplication.'],
        ['Do numbers written as digits have one size?', 'No: 7 takes one byte and 1000 takes four. Written as they lie in memory, every int takes four.'],
        ['So what do I do?', 'Write with `fwrite`, jump with `fseek`, read with `fread`: a **binary file with fixed records**.'],
      ],
    },
    { t: 'viz', algo: 'pl-c-fil-seek', caption: 'Above each box: the byte where it starts, in the file n.bin.' },
    { t: 'syntax', id: 'seek', title: 'Write, jump, read' },
    {
      t: 'recipe',
      title: 'How to jump, and why',
      steps: [
        ['Open with a `b` in the mode, such as `"rb"`.', 'On Windows, text mode changes some bytes on the way.'],
        ['Work out the place: k times the size.', 'The first record has k = 0 and lies at byte 0.'],
        ['Go there with `fseek(f, place, SEEK_SET)`.', 'SEEK_SET counts from the start of the file.'],
        ['Read one, and ask whether `fread` gave 1.', 'A place behind the end is no error for fseek. Only the read shows it.'],
      ],
    },
    {
      t: 'lab',
      id: 'sizes',
      title: 'A billion, twice',
      ask: {
        q: 'The number 1000000000 is written with fprintf, then with fwrite. How many bytes is each?',
        options: ['10, then 10', '4, then 4', '10, then 4'],
        miss: ['fwrite copies the int as it is in memory.', 'fprintf writes digits, one byte each.', ''],
        answer: 2,
        why: 'As text it has ten digits. As an int it has four bytes, like every other int.',
      },
    },
    {
      t: 'worked',
      title: 'A place that does not exist',
      goal: 'The file holds 5, 6 and 7. Ask for number 4.',
      algo: 'pl-c-fil-seek',
      input: { a: '5 6 7', k: '4' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A photo album',
          ask: 'Each entry of an album takes 200 bytes. At which byte does entry 12 begin, if the first is entry 0?',
          work: [
            'Twelve entries lie in front of it: 0 to 11.',
            '12 × 200 = 2400.',
          ],
          answer: 'At byte 2400. `fseek(f, 12 * 200, SEEK_SET)`.',
        },
        {
          title: 'How many are in there?',
          ask: 'A file of 40-byte records is 4800 bytes long. How many records does it hold?',
          work: [
            'Go to the end: `fseek(f, 0, SEEK_END)`.',
            '`ftell(f)` says 4800.',
            '4800 / 40.',
          ],
          answer: '120, without reading one of them.',
        },
        {
          title: 'The first one',
          ask: 'Is number 0 a special case?',
          algo: 'pl-c-fil-seek',
          input: { a: '7 8 9', k: '0' },
          answer: 'No. 0 × 4 is 0, and byte 0 is the start of the file.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Databases', 'SQLite keeps its data in pages of one size, so any page is one jump away.'],
        ['Pictures and sound', 'Go to the second you want to hear, without reading what is before it.'],
      ],
      avoid: [
        'Records of different length, such as lines: there is no place to work out.',
        'Data for people or other programs: text is easier to read and to repair.',
      ],
    },
    { t: 'breakit', id: 'back', title: 'Write it, read it', say: 'It should print 42.' },
    {
      t: 'recap',
      mistakes: [
        ['Opening with `"w+b"` to change one record.', 'The whole file is emptied first.', '`"r+b"` keeps what is there.'],
        ['Using k as the place in bytes.', 'You land in the middle of a number.', 'k times `sizeof x`.'],
      ],
      points: [
        'Place = k × size of one record.',
        'fseek goes, ftell says where you are.',
        'fread returns how many items it got.',
        'Binary is small and quick, text can be read by all.',
      ],
    },
    { t: 'arrange', id: 'change', title: 'Change one number', goal: 'The file holds 10, 20 and 30. Change the 20 to 99, and leave the others.' },
    {
      t: 'make',
      id: 'at',
      title: 'Get number k',
      task: 'The file holds ints, counted from 0. Write `at`: it hands back number k without reading the others, or −1 if there is none.',
      tests: [
        { input: '3 10 20 30\n2\n', output: '30\n' },
        { input: '3 10 20 30\n0\n', output: '10\n' },
        { input: '2 5 6\n7\n', output: '-1\n' },
      ],
      hints: ['Number k starts at byte `k * sizeof(int)`.', '`fseek(f, k * (long)sizeof(int), SEEK_SET)`', '`fread` hands back how many it got. If that is not 1, return −1.'],
      slips: [
        { id: 'bytes', out: ['1310720\n', '10\n', '-1\n'], say: 'You jumped k bytes, into the middle of a number. How many bytes is one int?' },
        { id: 'from-here', out: ['-1\n', '-1\n', '-1\n'], say: 'You jumped from where the file stands, and that is its end. Count from the start.' },
        { id: 'no-check', out: ['30\n', '10\n', '0\n'], say: 'There is no number 7, and your function does not say so. What does fread hand back?' },
      ],
    },
    { t: 'check', ids: ['cfi-se-byte', 'cfi-se-mode', 'cfi-se-text'] },
    {
      t: 'deeper',
      title: 'When bytes, when text',
      blocks: [
        {
          t: 'md',
          md: `Binary files are small and fast, and every record is one jump away. But no editor can show them, and they belong to one kind of machine: another may store an int the other way round, or give a struct different gaps.

So: text for what people or other programs read, binary for large data of your own, with the layout written down. Never \`fwrite\` a struct that holds a pointer. You would save an address, and it means nothing tomorrow.

Between reading and writing on the same file there must be an \`fseek\`, \`rewind\` or \`fflush\`.

Read more: King, chapter 22. Seacord, *Effective C*, chapter 8. [fseek](https://en.cppreference.com/w/c/io/fseek) on cppreference.`,
        },
      ],
    },
  ],
}

const errors: Page = {
  id: 'errors',
  title: 'What went wrong?',
  summary: 'errno holds the reason. Say it.',
  blocks: [
    {
      t: 'start',
      title: 'A door that does not open',
      scene: 'You ring, and nobody opens. A note at the door helps: “Moved to number 12” or “Back at 5”. Without it you only know that it failed.',
      before: 'You could print “can’t open the file” and stop.',
      trouble: 'Is the name wrong? Is it not yours? Is the disk gone? Whoever reads it has to guess.',
      idea: 'A call that fails says so with its result. The **reason** it leaves in `errno`. Turn that into words, and add what you tried.',
      like: [
        ['door', 'Nobody opens', '`f == NULL`'],
        ['note', 'The note', '`errno`'],
        ['loud', 'Reading it aloud', '`perror(name)`'],
      ],
      terms: [
        ['errno', 'A number that a failed call sets: the reason.'],
        ['stderr', 'The way out for messages, apart from the results.'],
      ],
    },
    { t: 'viz', algo: 'pl-c-fil-story-door', caption: 'Then try it without a note.' },
    {
      t: 'reason',
      steps: [
        ['What can go wrong when I open a file?', 'The name is not there, it is not mine to read, the disk is gone. All of that is outside my program.'],
        ['How do I notice it?', '`fopen` hands back `NULL` instead of an open file.'],
        ['Is that enough for whoever uses my program?', 'No. They need to know what to do, and that depends on why it failed.'],
        ['Who knows the reason?', 'The operating system. It refused, so it left a number behind.'],
        ['How long is that number good?', 'Until another call changes it. So I look at once, before I do anything else.'],
        ['How do I turn it into a message?', '`perror(name)` prints what I tried, and the reason from **errno** in words.'],
      ],
    },
    { t: 'viz', algo: 'pl-c-fil-err', caption: 'Try marks.txt, and secret.txt.' },
    { t: 'syntax', id: 'errors', title: 'NULL says that, errno says why' },
    {
      t: 'recipe',
      title: 'How to report a failure, and why',
      steps: [
        ['Ask right after the call whether it failed.', 'Later calls may change errno.'],
        ['Say what you tried, with the name.', '“No such file” helps little if ten files are open.'],
        ['Add the reason: `perror(name)`.', 'It puts errno into words, on stderr.'],
        ['Give up, or go on with something sensible.', 'Whatever you choose, never use the NULL.'],
      ],
    },
    {
      t: 'lab',
      id: 'reason',
      title: 'In plain words',
      ask: {
        q: 'The file is not there. What does strerror(errno) give?',
        options: ['2', 'No such file or directory', 'NULL'],
        miss: ['errno is the number. strerror turns it into words.', '', 'NULL came from fopen.'],
        answer: 1,
        why: 'The system has a sentence for every number. perror prints the same one.',
      },
    },
    {
      t: 'worked',
      title: 'A file you may not read',
      goal: 'Now the name is `secret.txt`. Which reason comes out?',
      algo: 'pl-c-fil-err',
      input: { name: 'secret.txt' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A folder instead of a file',
          ask: '`notes` is a folder. What happens at `fopen("notes", "w")` on Linux?',
          work: [
            'A folder can’t be written like a file.',
            'fopen gives NULL and sets errno.',
            'perror puts it into words.',
          ],
          answer: '`notes: Is a directory`. Now the user knows what to correct.',
        },
        {
          title: 'The disk is full',
          ask: 'fopen worked and every fprintf worked. Can something still go wrong?',
          work: [
            'fprintf may only have filled the buffer.',
            'The real writing happens at the latest in fclose.',
            'fclose gives 0 when all went well, else `EOF`.',
          ],
          answer: 'Yes. For data that matters, check fclose too.',
        },
        {
          title: 'When nothing is wrong',
          ask: 'What does errno say after a call that worked?',
          algo: 'pl-c-fil-err',
          input: { name: 'marks.txt' },
          answer: 'Nothing useful. First look at the result, and at errno only after a failure.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['The tools you type', '`cat nofile` prints the name and “No such file or directory”: this very text.'],
        ['Programs that run alone', 'At night nobody watches. The message is all you have in the morning.'],
      ],
      avoid: [
        'A missing file may be normal, as on the first start. Then begin with defaults, and stay quiet.',
      ],
    },
    { t: 'breakit', id: 'first-day', title: 'The very first day', say: 'There is no list yet, so it should print no list yet.' },
    {
      t: 'recap',
      mistakes: [
        ['Asking errno without a failure.', 'It holds an old reason, and you report an error that is none.', 'First the result of the call, then errno.'],
        ['Printing only “error”.', 'Whoever reads it can do nothing.', 'What you tried, and why it failed.'],
      ],
      points: [
        'Every call on files can fail.',
        'NULL says that it failed, errno says why.',
        'perror prints it, strerror hands you the text.',
        'Messages go to stderr, results to stdout.',
      ],
    },
    {
      t: 'make',
      id: 'load',
      title: 'A message that helps',
      task: 'Write `load`: print the number in the file `name`. If it cannot be opened, print the name, a colon and the reason. If no number is in it, print the name and `no number`.',
      tests: [
        { input: 'marks.txt\n', output: '70\n' },
        { input: 'mark.txt\n', output: 'mark.txt: No such file or directory\n' },
        { input: 'empty.txt\n', output: 'empty.txt: no number\n' },
      ],
      hints: ['After fopen: `if (f == NULL)`, print `strerror(errno)` and return.', 'Ask fscanf too: did it hand back 1?', '`printf("%s: %s\\n", name, strerror(errno));`'],
      slips: [
        { id: 'no-name', out: ['70\n', 'No such file or directory\n', 'no number\n'], say: 'The reason is right. But a user with ten files will ask: which one?' },
        { id: 'zero', out: ['70\n', 'mark.txt: No such file or directory\n', '0\n'], say: 'empty.txt gives 0, as if someone had 0 marks. Did fscanf really read a number?' },
      ],
    },
    { t: 'check', ids: ['cfi-er-when', 'cfi-er-perror', 'cfi-er-close'] },
    {
      t: 'deeper',
      title: 'Even fclose can fail',
      blocks: [
        {
          t: 'md',
          md: `If the disk is full, \`fprintf\` may still look fine, because it only filled the buffer. The error comes when the buffer is sent. So a program that must not lose data checks \`fclose(f) != 0\` as well.

errno is only worth reading **right after** a call has failed. No library function ever sets it back to 0, and a later call, even a good one, may change it.

Messages go to \`stderr\`: \`fprintf(stderr, …)\`. Then they still reach the screen when the output of the program goes into a file.

Read more: Kernighan and Ritchie, 7.6. King, chapter 24. SEI CERT C, [ERR30-C](https://wiki.sei.cmu.edu/confluence/display/c/ERR30-C.+Take+care+when+reading+errno). [errno](https://en.cppreference.com/w/c/error/errno) on cppreference.`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [buffer, lines, eof, seek, errors]
