import type { Page } from '@/learn/types'

/*
 * Arrays and lists, in the seven-beat format (../AUTHORING.md): the shared
 * words. Everything written in a language is in in/<language>.ts.
 */

const fixed: Page = {
  id: 'fixed',
  title: 'A row of numbered places',
  summary: 'One name, many values. Positions start at 0.',
  blocks: [
    {
      t: 'opening',
      title: 'What this part is for',
      points: [
        ['list', 'What you can do already', 'Keep one value under one name, repeat work, and put work into functions.'],
        ['question', 'What is missing', 'A class has 40 marks, a book has 100,000 words. Nobody can invent a name for each of them.'],
        ['boxes', 'Holding many values', 'One name for all of them, and a quick way to the one you want.'],
        ['route', 'Going through them', 'One loop, whether there are three values or three million.'],
        ['scale', 'Choosing', 'A row, a table, a text, or boxes with names on them: each makes one question easy.'],
      ],
      stops: [
        ['Arrays and lists', 'You can keep many values in a row and reach any of them at once.'],
        ['Grids and matrices', 'You can work with rows and columns: boards, pictures, tables.'],
        ['Working with strings', 'You can search a text, cut it, take it apart and build a new one.'],
        ['Maps and sets', 'You can find a value by its name, count things, and spot repeats.'],
        ['Iterating and transforming', 'You can pick, change and add up many values in a few clear lines.'],
      ],
    },
    {
      t: 'start',
      title: 'Why keep values in a row',
      scene: 'A shop wrote down its parcels for five days: 3, 1, 4, 1 and 5. The count of the third day was wrong. It should be 9.',
      before: 'Without a row, each day needs a name of its own: `day0`, `day1`, `day2` and so on.',
      trouble: 'A year needs 365 names. And no loop can walk along them, because it can’t count up a name.',
      idea: 'Give the whole row **one name** and number the places from 0. The name and a number lead to any item.',
      like: [
        ['calendar', 'Five days, side by side', { any: 'the **array** `a`', python: 'the **list** `a`' }],
        ['number', 'Which day?', 'the **position**'],
        ['pencil', 'Cross out the 4, write 9', '`a[2] = 9`'],
      ],
      but: 'People call the first day 1. The computer calls it 0: the number says how many places to skip.',
      terms: [
        [{ any: 'Array', python: 'List' }, { any: 'Values side by side under one name. Its length is fixed.', js: 'Values side by side under one name. In JavaScript it can also grow.', python: 'Values side by side under one name. It can also grow.' }],
        ['Length', 'How many items there are.'],
      ],
    },
    { t: 'viz', algo: 'pl-arr-story-days', caption: 'The problem itself, with paper and pencil. Then correct day 1.' },
    {
      t: 'reason',
      steps: [
        ['What do I have, and what do I want?', 'Five counts that belong together, one for each day. I want to reach any one of them.'],
        ['What makes one count different from the next?', 'Only the day it belongs to. They are all the same kind of thing.'],
        ['So do I need five names?', 'No. One name for the week, and a number for the day. A number can be worked out, and a loop can count it up.'],
        ['How do I get to a day without looking at the others?', 'If all places are equally wide, I know how far it is: so many places from the start.'],
        ['Then which number does the first one get?', 'To reach it, I skip nothing. So its number is 0, and the third one has number 2.'],
        ['What do I call this?', { any: 'Equal places side by side, one name, and numbers from 0: an **array**.', python: 'Equal places side by side, one name, and numbers from 0. In general this is an **array**; Python’s own version is the **list**.' }],
      ],
    },
    { t: 'viz', algo: 'pl-arr-index', caption: 'Side by side, all the same size. One sum finds any item.' },
    { t: 'syntax', id: 'fixed', title: 'Make it, change it, read it' },
    {
      t: 'recipe',
      title: 'How to use a row, and why it works',
      steps: [
        ['Write all the values down once, under one name.', 'The places lie side by side, all equally wide.'],
        ['Count from 0 to the place you want.', 'The number says how many places to skip.'],
        ['Read or write with the name and that number: `a[2]`.', 'One sum finds the place, in a long row too.'],
        [{ any: 'For the last item, take the length minus 1.', python: 'For the last item, take the length minus 1, or simply `a[-1]`.' }, 'Counting began at 0, so five items end at position 4.'],
      ],
    },
    {
      t: 'lab',
      id: 'change',
      title: 'Change one, read another',
      ask: {
        q: 'a is 3, 1, 4, 1, 5. The program puts 9 in a[2]. What does a hold now?',
        options: ['3 9 4 1 5', '3 1 9 1 5', '3 1 9 4 1 5', '9 1 4 1 5'],
        answer: 1, miss: ['That is a[1], the second place. Counting starts at 0.', '', 'Writing replaces the 4. It does not push it along.', 'That is a[0], the first place.'],
        why: 'Position 2 is the third place, because counting starts at 0. The 4 is replaced and nothing moves.',
      },
    },
    {
      t: 'worked',
      title: 'Correcting the third day, step by step',
      goal: 'Put 9 in place of the 4. Then read the length and the last item.',
      lab: 'change',
      rows: [
        { do: 'The row is made. Its places are 0, 1, 2, 3 and 4.', now: { a: '3 1 4 1 5' } },
        { do: 'The third day is position 2: skip two places. Write 9 over the 4.', now: { a: '3 1 9 1 5' } },
        { do: 'Print the row. Only one place has changed, and nothing has moved.', out: { any: '3 1 9 1 5', java: '[3, 1, 9, 1, 5]', rust: '[3, 1, 9, 1, 5]', go: '[3 1 9 1 5]' } },
        { do: 'Ask for the length. Writing did not make the row longer.', out: 'length 5' },
        { do: 'The last item is at 5 − 1, so at position 4.', out: 'last 5' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Seats in a train',
          ask: 'A carriage has 40 seats in an array. Which positions do the first, the tenth and the last seat have?',
          work: ['The first seat: skip none, so 0.', 'The tenth: skip nine, so 9.', 'The last: 40 seats, so 40 − 1.'],
          answer: '0, 9 and 39.',
        },
        {
          title: 'Two values change places',
          ask: 'The row is 7, 2, 5. The first and the last should change places. What must you be careful about?',
          work: ['Write the 5 over the 7: now it is 5, 2, 5. The 7 is lost.', 'So first keep the 7 in a variable of its own.', 'Then write 5 at position 0, and the kept 7 at position 2.'],
          answer: '5, 2, 7. Writing replaces, so keep what you still need.',
        },
        {
          title: 'A row with one item',
          ask: 'The row holds only a 7. Which position is the first, and which is the last?',
          algo: 'pl-arr-index',
          input: { a: '7', i: '0' },
          answer: 'Both are 0. The length is 1, and 1 − 1 is 0.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['One value for each day, seat or month', 'The number of the day leads straight to its value.'],
        ['The words typed after a command', 'Linux hands them to a program as an array. By custom, the program’s own name is at position 0.'],
      ],
      avoid: ['The values mean different things, such as a name, an age and a town. Give each a name of its own.', 'You look things up by a word and not by a number. A map does that, later in this stage.'],
    },
    { t: 'breakit', id: 'from-one', title: 'The sum of a list', say: 'The numbers are 3, 1, 4, 1, 5. It should print 14.' },
    {
      t: 'recap',
      mistakes: [
        ['Taking position 3 for “the third item”.', 'You get the fourth.', 'Third means two to skip: position 2.'],
        ['Expecting `a[2] = 9` to push the 4 along.', 'The 4 is gone, and the length is still 5.', 'Writing replaces. To squeeze an item in, you insert: “Lists that grow” shows how.'],
      ],
      points: [
        'One name for the row, one number for each place.',
        'The first place is 0. The last is the length minus 1.',
        'One sum finds any place.',
      ],
    },
    { t: 'arrange', id: 'swap', title: 'Trade places', goal: 'Swap the first and the last item, then print both: 5, then 3.' },
    {
      t: 'make',
      id: 'backwards',
      title: 'Backwards',
      task: 'The program has read some numbers. Print them from last to first, one on each line.',
      tests: [
        { input: '3 1 4\n', output: '4\n1\n3\n' },
        { input: '7\n', output: '7\n' },
        { input: '10 20 30 40 50\n', output: '50\n40\n30\n20\n10\n' },
      ],
      hints: ['The last item is at the length minus 1. The first is at 0.', 'Count i down, from the length minus 1 to 0, with 0 included.', 'On each pass, print the item at position `i`.'],
      slips: [
        { id: 'stops-early', out: ['4\n1\n', '', '50\n40\n30\n20\n'], say: 'One number is missing each time. Which position does your loop never reach?' },
        { id: 'forwards', out: ['3\n1\n4\n', '7\n', '10\n20\n30\n40\n50\n'], say: 'The order has not changed. Where should i start, and which way should it go?' },
        { id: 'positions', out: ['2\n1\n0\n', '0\n', '4\n3\n2\n1\n0\n'], say: 'These are the positions, not the numbers that lie there.' },
        { id: 'last-lost', out: ['1\n3\n', '', '40\n30\n20\n10\n'], say: 'The last number is missing. At which position does it lie, when counting starts at 0?' },
      ],
    },
    {
      t: 'bridge',
      id: 'fixed',
      title: 'The same row in another language',
      rows: [
        { id: 'make', name: 'With these values' },
        { id: 'zeros', name: 'Five zeros' },
        { id: 'length', name: 'How many' },
        { id: 'last', name: 'The last one' },
        { id: 'copy', name: 'A second name' },
      ],
    },
    { t: 'check', ids: ['ar-fix-index', 'ar-fix-last', 'ar-fix-addr', 'ar-fix-second'] },
    {
      t: 'deeper',
      title: 'What is really in the boxes',
      blocks: [
        {
          t: 'only',
          langs: ['c', 'cpp', 'java', 'go', 'rust'],
          blocks: [{ t: 'md', md: 'The numbers themselves sit in the row, so each place has the size of one number. That is why every item must have the same type: with mixed sizes, one sum could not find them.' }],
        },
        {
          t: 'only',
          langs: ['python'],
          blocks: [{ t: 'md', md: 'A Python list holds **arrows**, not the values. Every arrow is 8 bytes, whatever it points at, so one list can mix numbers and words and the sum still works. For a million plain numbers, `array` or NumPy keeps the numbers themselves in the row and needs far less memory.' }],
        },
        {
          t: 'only',
          langs: ['js'],
          blocks: [{ t: 'md', md: 'JavaScript says how an array behaves, not how it is stored. Engines keep ordinary arrays as one row, like the picture. Leave big gaps (`a[100000] = 1` in a short array) and V8 switches to a slower table. For plain numbers in a fixed row, there is `Int32Array`.' }],
        },
        {
          t: 'only',
          langs: ['c'],
          blocks: [{ t: 'callout', kind: 'pitfall', title: 'A function does not see the length', md: 'Inside `void f(int a[])`, a is only the address of the first item. `sizeof a` gives the size of an address, not of the row. Pass the length too: `void f(int a[], int n)`.' }],
        },
      ],
    },
  ],
}

const boundsPage: Page = {
  id: 'bounds',
  title: 'One step past the end',
  summary: 'Five items: 0 to 4. What happens at 5?',
  blocks: [
    {
      t: 'start',
      title: 'Why you look before you read',
      scene: 'The seats in a small row are numbered 0 to 4. Your ticket says seat 5. A good usher looks at the number before sending you in.',
      before: 'Without an usher, the program goes to place 5 at once and reads what is there.',
      trouble: {
        any: 'There is no such place. The program stops in the middle of its work, with an error.',
        c: 'There is no such place, and nobody stops you. You get a number that isn’t yours, or a crash.',
        cpp: 'There is no such place, and nobody stops you. You get a number that isn’t yours, or a crash.',
        js: 'You get `undefined`, without a word. Later sums with it go wrong, far away from the mistake.',
        python: 'Past the end, the program stops with an error. Below 0 it quietly counts from the end.',
      },
      idea: {
        any: 'Ask before you read. Is the position **at least 0, and below the length**? Only then open that place.',
        rust: 'Ask before you read. `a.get(i)` gives `Some(item)` or `None`, so a missing place is never opened.',
      },
      like: [
        ['ticket', 'The number on your ticket', 'the **position** `i`'],
        ['eye', 'The usher looks at it', { any: 'the test in the `if`', rust: '`a.get(i)`' }],
        ['cross', '“There is no seat 5”', { any: 'the `else`', rust: '`None`' }],
      ],
      terms: [
        ['Bounds', 'The first and the last position that exist.'],
        ['Out of bounds', 'Below the first position, or past the last one.'],
      ],
    },
    { t: 'viz', algo: 'pl-arr-story-usher', caption: 'Then try ticket 4, and ticket −1.' },
    {
      t: 'reason',
      steps: [
        ['Which positions exist at all?', 'In a row of five: 0, 1, 2, 3 and 4. So the smallest is 0, and the largest is one less than the length.'],
        ['In which ways can a number be wrong?', 'Too small or too large. There is no third way, so two questions are enough.'],
        ['Is 5 too large, or just right?', 'Too large, although there are five items. So I ask “is it **below** the length?”, not “up to the length”.'],
        ['When do I have to ask?', 'Before I read. Afterwards the harm is done.'],
        ['What do I do if the answer is no?', 'Say so: “there is no such item”. A missing place isn’t a 0, and it isn’t an empty text either.'],
        ['What is this called?', { any: 'Asking whether a position lies between the first and the last one: a **bounds check**.', rust: 'Asking whether a position lies between the first and the last one: a **bounds check**. In Rust, `get` does it and hands you the answer.' }],
      ],
    },
    { t: 'viz', algo: 'pl-arr-bounds', caption: 'Try 4, then −1.' },
    { t: 'syntax', id: 'safe', title: 'Look before you read' },
    {
      t: 'recipe',
      title: 'How to read safely, and why',
      steps: [
        [{ any: 'Get the length from the row itself.', c: 'Keep the length in a variable, beside the array.' }, { any: 'A 5 typed by hand is wrong as soon as the row changes.', c: 'C does not carry the length along with the array for you.' }],
        [{ any: 'Check that the position is not below 0.', rust: 'Keep the position in a `usize`.' }, { any: 'A subtraction or a failed search can easily give −1.', rust: 'It can’t go below 0, so that side is safe already.' }],
        [{ any: 'Check that it is **below** the length.', rust: 'Ask with `a.get(i)`.' }, { any: 'Five items end at 4, so 5 is already too far.', rust: 'It compares `i` with the length for you.' }],
        [{ any: 'Read in the `if`. In the `else`, say that there is no such item.', rust: 'Say in a `match` what happens for `Some` and for `None`.' }, 'Whoever asked should get an answer in both cases.'],
      ],
    },
    {
      t: 'worked',
      title: 'One place before the start',
      goal: 'The same row, asked for position −1. Does your language stop you?',
      algo: 'pl-arr-bounds',
      input: { i: '-1' },
    },
    {
      t: 'lab',
      id: 'safe',
      title: 'Is there a number 5?',
      stdin: '5\n',
      ask: {
        q: 'There are 5 items and the input is 5. What does it print?',
        options: ['the last item', 'no item 5', 'an error message'],
        answer: 1, miss: ['The last item is at position 4.', '', 'The test stops the bad read before it happens.'],
        why: '5 is not below 5, so the program never tries to read. The last item is at position 4.',
      },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'The neighbours of a house',
          ask: 'Six houses stand in a row, at positions 0 to 5. Which of them have a left **and** a right neighbour?',
          work: ['The left neighbour is at i − 1. It exists if i is at least 1.', 'The right one is at i + 1. It must be below 6, so i is at most 4.', 'Both are true for 1, 2, 3 and 4.'],
          answer: 'Four houses: positions 1 to 4. The two ends have one neighbour each.',
        },
        {
          title: 'A menu',
          ask: 'A screen shows dishes 1 to 4. A guest types 0. The program takes 1 off and reads position −1. Where is the mistake?',
          work: ['People count from 1, so position = number − 1.', '0 − 1 is −1, and that is below 0.', 'The check belongs after the subtraction, and it needs both sides.'],
          answer: 'Only “too large” was checked. 0 is a wrong number too.',
        },
        {
          title: 'The last one that is allowed',
          ask: 'Five items, and you ask for position 4. Does it still work?',
          algo: 'pl-arr-bounds',
          input: { i: '4' },
          answer: 'Yes. 4 is below 5, so it is the last good position.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['A number someone typed', 'A menu has four dishes, and the guest types 9. Test it before you use it as a position.'],
        ['Neighbours', 'The first item has nothing before it, and the last has nothing after it.'],
        ['Safety on the internet', 'One such check was missing in OpenSSL. In 2014, *Heartbleed* let strangers read the memory of web servers through that hole.'],
      ],
      avoid: ['A loop that hands you every item needs no check: it only visits places that exist.', 'You worked the position out yourself, and it must be right. A quiet check would only hide your mistake.'],
    },
    { t: 'breakit', id: 'too-far', title: 'All five', say: 'It should print the five items, 3, 1, 4, 1, 5, and nothing else.' },
    {
      t: 'recap',
      mistakes: [
        [
          { any: 'Reading first and checking afterwards, as in `a[i] > 0 && i < n`.', python: 'Reading first and checking afterwards, as in `a[i] > 0 and i < len(a)`.' },
          { any: 'The program stops before your check has its turn.', c: 'The wrong memory has been read before your check has its turn.', cpp: 'The wrong memory has been read before your check has its turn.', js: '`undefined` is compared before your check has its turn.' },
          { any: 'Put the check on the left of `&&`. Then the right side waits for it.', python: 'Put the check on the left of `and`. Then the right side waits for it.' },
        ],
        ['Reading the neighbour `a[i + 1]` of the last item.', 'The loop goes one step past the end.', 'Stop the loop one item earlier.'],
      ],
      points: [
        'n items have the positions 0 to n − 1. Position n does not exist.',
        'A good position is at least 0 and below the length.',
        {
          any: 'A wrong position stops the program.',
          c: 'C never checks. You do.',
          cpp: '`a[i]` never checks. `a.at(i)` does.',
          java: 'A wrong position throws an exception.',
          python: 'Past the end is an IndexError. −1 is the last item.',
          js: 'A wrong position gives `undefined`, and no error.',
          go: 'A wrong position stops the program: a panic.',
          rust: '`a[i]` stops the program for a wrong position. `a.get(i)` gives `None`.',
        },
        'Check first, then read.',
      ],
    },
    { t: 'arrange', id: 'steps', title: 'From one to the next', goal: 'For 5, 9, 2, 8, print how much each item is above the one before it: 4, −7, 6.' },
    {
      t: 'make',
      id: 'lookup',
      title: 'Ask the list',
      task: 'The program has read a position `i` and then a list. Print the item at that position, or `none` if there isn’t one. Watch out for −1.',
      tests: [
        { input: '1 10 20 30\n', output: '20\n' },
        { input: '3 10 20 30\n', output: 'none\n' },
        { input: '-1 10 20 30\n', output: 'none\n' },
        { input: '0 7\n', output: '7\n' },
      ],
      hints: ['Two things can be wrong: `i` is too big, or `i` is below 0.', 'The position is good when it is at least 0 **and** below the length.', 'Test both in one `if`. Print the item there, and `none` in the `else`.'],
      slips: [
        { id: 'from-one', out: ['10\n', '30\n', 'none\n', 'none\n'], say: 'Position 1 gave the first item. At which number does counting start?' },
        { id: 'last-missing', out: ['20\n', 'none\n', 'none\n', 'none\n'], say: 'In a list with one item, position 0 is the last one. Your test leaves the last one out.' },
        { id: 'from-the-end', out: ['20\n', 'none\n', '30\n', '7\n'], say: 'For −1 you got the last item. Python counts from the end there, so test both sides.', langs: ['python'] },
        { id: 'undefined', out: ['20\n', 'undefined\n', 'undefined\n', '7\n'], say: 'undefined means: there is no such position. Ask before you read.', langs: ['js'] },
      ],
    },
    {
      t: 'bridge',
      id: 'safe',
      title: 'The missing item in another language',
      rows: [
        { id: 'past', name: 'Position 5 of 5 items' },
        { id: 'minus', name: 'Position −1' },
        { id: 'checked', name: 'Ask, then read' },
      ],
    },
    { t: 'check', ids: ['ar-bnd-three', 'ar-bnd-inside', 'ar-bnd-test', 'ar-bnd-next'] },
    {
      t: 'deeper',
      title: 'Why some languages don’t check',
      blocks: [
        {
          t: 'md',
          md: `A check is one extra question on every read. C, made in the early 1970s for small machines, leaves it to you, and C++ kept that for \`a[i]\`.

The price is real. Writing past the end of a block (a *buffer overflow*) has been one of the most common security holes for decades. In 1988 the Morris worm used one to spread to thousands of machines.

Compilers can often prove a position is safe, in a for-each loop for example, and then leave the check out.`,
        },
        {
          t: 'only',
          langs: ['c', 'cpp'],
          blocks: [{ t: 'callout', kind: 'tip', title: 'Let a tool catch it', md: 'While testing, compile with `-fsanitize=address`. The program then stops at the exact line that leaves the array.' }],
        },
      ],
    },
  ],
}

const lists: Page = {
  id: 'lists',
  title: 'Lists that grow',
  summary: 'The end is cheap, the front is not.',
  blocks: [
    {
      t: 'start',
      title: 'When the row must grow and shrink',
      scene: 'Three people stand in a queue. A friend squeezes in behind the first one. The first is served and leaves. Then someone joins at the end.',
      before: { any: 'With a row of fixed length, you keep spare places and move the items along yourself.', python: 'Without these tools, you would build a whole new row for every small change.', js: 'Without these tools, you would build a whole new row for every small change.' },
      trouble: 'Every change becomes a loop of its own. And in each loop, an item can get lost.',
      idea: {
        any: 'A **list** does the moving for you. You say what to add, insert or remove, and the others make room or close up.',
        c: 'Keep the items together at the front and **count** them. The others make room or close up.',
      },
      like: [
        ['people', 'The queue', { any: 'the **list** `xs`', c: 'the array `xs`, and its count `n`' }],
        ['plus', 'Someone joins at the end', '**add** at the end'],
        ['hand', 'Squeezing in behind the first', '**insert** at position 1'],
        ['door', 'The first one leaves', '**remove** at position 0'],
      ],
      but: 'People step back together. Items move one by one.',
      terms: [
        ['Insert', 'Put an item in at a position. Those after it move one place right.'],
        ['Remove', 'Take an item out. Those after it move one place left.'],
      ],
    },
    { t: 'viz', algo: 'pl-arr-story-queue', caption: 'Then let your friend squeeze in behind nobody, or behind all three.' },
    {
      t: 'reason',
      steps: [
        ['What changes here that didn’t change before?', 'Not only the values: also **how many** there are. The queue is sometimes longer and sometimes shorter.'],
        ['What must stay true, whatever happens?', 'No gaps. Then the third item is still found with one sum.'],
        ['Somebody goes in. What happens to the others?', 'Everyone behind has to move one place, or there is no room.'],
        ['Somebody leaves. And now?', 'Everyone behind closes up, or a hole stays.'],
        ['When does nobody have to move?', 'When it happens at the end. Nobody stands behind the last one.'],
        ['Who does all this moving?', { any: 'I don’t want to write it again and again. A row that makes room and closes gaps by itself is a **list**.', c: 'In other languages a **list** does it by itself. In C, I write two short loops, and keep the count.' }],
      ],
    },
    { t: 'viz', algo: 'pl-arr-insert', caption: 'Everything after the new item makes room. Try inserting at 4.' },
    { t: 'syntax', id: 'ops', title: 'Five things to do with a list' },
    {
      t: 'recipe',
      title: 'How to change a list, and what each step costs',
      steps: [
        [{ any: 'Start with an empty list.', c: 'Make an array with enough room, and set the count to 0.' }, { any: 'It grows with every item, so you need no number beforehand.', c: 'C has no list that grows. The count says how much is in use.' }],
        ['If you may choose, add at the **end**.', 'The next place there is free, so nobody has to move.'],
        [{ any: 'To insert, name the position.', c: 'To insert, first move the later items right, beginning with the last.' }, { any: 'That item and all behind it move one place right.', c: 'The last one goes into a free place, so nothing is overwritten.' }],
        ['After removing, look at your positions again.', 'Everything behind the gap is now one place further left.'],
      ],
    },
    {
      t: 'lab',
      id: 'follow',
      title: 'Follow the list',
      ask: {
        q: 'Start with 10, 20, 30. Insert 15 at position 1, remove the first, add 40 at the end. What is left?',
        options: ['10 15 20 30 40', '15 20 30 40', '20 15 30 40', '15 10 20 30'],
        answer: 1, miss: ['The 10 was removed.', '', '15 goes to position 1, in front of the 20.', 'The 10 is removed, and 40 is still to come.'],
        why: '10 15 20 30, then 15 20 30, then 15 20 30 40.',
      },
    },
    {
      t: 'worked',
      title: 'The queue, step by step',
      goal: 'Start with 10, 20 and 30. Squeeze in 15, let the first one go, and add 40.',
      lab: 'follow',
      rows: [
        { do: 'Three items stand at positions 0, 1 and 2.', now: { xs: '10 20 30' } },
        { do: 'Insert 15 at position 1. First 30 and 20 move right, then 15 goes in.', now: { xs: '10 15 20 30' } },
        { do: { any: 'Remove the first. The other three each move one place left.', go: 'Drop the first: the slice now begins one place later. This time, Go moves nothing.' }, now: { xs: '15 20 30' } },
        { do: 'Add 40 at the end. Nobody moves.', now: { xs: '15 20 30 40' } },
        { do: 'Print the list.', out: { any: '[15, 20, 30, 40]', c: '15\n20\n30\n40', cpp: '15\n20\n30\n40', js: '[ 15, 20, 30, 40 ]', go: '[15 20 30 40]' } },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Songs to play',
          ask: 'The songs are A, B, C, D. Remove B, then insert E at position 1. What is the order now?',
          work: ['Remove B: C and D move up. A, C, D.', 'Insert at position 1: C and D move back.', 'E goes between A and C.'],
          answer: 'A, E, C, D. Four items moved, to change one song.',
        },
        {
          title: 'Undoing',
          ask: 'You typed three words: red, green, blue. You press undo twice. Which end of the list do you need, and why?',
          work: ['Each word was added at the end.', 'Undo takes back the newest first: blue, then green.', 'The newest is at the end, and there nobody has to move.'],
          answer: 'The end. Only red is left.',
        },
        {
          title: 'Inserting at the very end',
          ask: 'Four items, and 15 goes in at position 4. How many items have to move?',
          algo: 'pl-arr-insert',
          input: { at: '4' },
          answer: 'None. Inserting at the length is the same as adding at the end.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Undo', 'The editor Emacs keeps a list of your changes and takes back the newest first. You build a small one below.'],
        ['Reading a file', 'You can’t know how many lines will come. Each new one goes to the end.'],
      ],
      avoid: ['You keep taking from the front of a long list. A queue with two ends does that without moving the others.', 'You mostly ask “is it in there?”. A set answers that faster, later in this stage.'],
    },
    { t: 'breakit', id: 'slip', title: 'A small change', say: { any: 'A 4 goes to the end. It should print `[1, 2, 3, 4]`.', go: 'A 4 goes to the end. It should print `[1 2 3 4]`.', c: 'A 15 goes in at position 1. It should print 10, 15, 20, 30 and 40.', cpp: 'The list should have three items, and the first one is a 7.', java: 'The 1 should go. It should print `[5, 7]`.', js: 'The 7 should go. It should print `2 [ 5, 1 ]`.' } },
    {
      t: 'recap',
      mistakes: [
        [
          'Taking the last item out of an empty list.',
          {
            any: 'The program stops with an error.',
            c: 'The count becomes −1, and the next item lands outside the array.',
            cpp: '`pop_back` does not check, so anything can happen.',
            js: 'You get `undefined`, and no error.',
            rust: 'You get `None`. An `unwrap` on it stops the program.',
          },
          'Ask first whether the length is above 0.',
        ],
        ['Using an old position after an insert.', 'It now leads to the neighbour.', 'Work the position out again after each change.'],
      ],
      points: [
        'At the end, adding and removing move nobody.',
        'At the front or in the middle, all later items move.',
        'The longer the list, the more a change at the front costs.',
        'After a change, the same position can mean another item.',
      ],
    },
    { t: 'arrange', id: 'pile', title: 'Add, add, take, add', goal: 'Add 4, then 8. Take the last one out, then add 6. Print what is left: 4 and 6.' },
    {
      t: 'make',
      id: 'undo',
      title: 'Undo',
      task: 'The program has read some numbers. Add each one to a new list, but a **0** means undo: remove the last one added, if there is one. Print what is left, one on each line.',
      tests: [
        { input: '5 8 0 3\n', output: '5\n3\n' },
        { input: '1 2 3 0 0\n', output: '1\n' },
        { input: '0 4\n', output: '4\n' },
        { input: '9 0\n', output: '' },
        { input: '1 2 3 4 0\n', output: '1\n2\n3\n' },
      ],
      hints: ['Start with an empty list, `kept`. Walk the numbers one by one.', 'If the number is 0, remove the last of `kept`. Otherwise add the number to the end.', 'An undo with nothing in `kept` must do nothing: check that its length is above 0 first.'],
      slips: [
        { id: 'only-skips', out: ['5\n8\n3\n', '1\n2\n3\n', '4\n', '9\n', '1\n2\n3\n4\n'], say: 'The zeros are gone, but the number each one should undo is still there.' },
        { id: 'from-the-front', out: ['8\n3\n', '3\n', '4\n', '', '2\n3\n4\n'], say: 'The first number went. Undo takes back the last one.' },
        { id: 'empties', out: ['3\n', '', '4\n', '', ''], say: 'One 0 threw everything away. It should take back one number only.' },
        { id: 'two-gone', out: ['3\n', '', '4\n', '', '1\n2\n'], say: 'Each 0 took two numbers away. How many should one undo take?' },
        { id: 'keeps-zero', out: ['5\n3\n', '1\n', '0\n4\n', '', '1\n2\n3\n'], say: 'A 0 with nothing to undo landed in the list. It is a command, not a number to keep.' },
      ],
    },
    {
      t: 'bridge',
      id: 'ops',
      title: 'The same five in another language',
      rows: [
        { id: 'empty', name: 'An empty list' },
        { id: 'add', name: 'Add at the end' },
        { id: 'insert', name: 'Insert at 1' },
        { id: 'remove', name: 'Remove at 1' },
        { id: 'pop', name: 'Remove the last' },
        { id: 'value', name: 'Remove the value 7' },
      ],
    },
    { t: 'check', ids: ['ar-lst-follow', 'ar-lst-cost', 'ar-lst-moves', 'ar-lst-add'] },
    {
      t: 'deeper',
      title: 'What each one costs',
      blocks: [
        {
          t: 'md',
          md: `Count the items that move in a list of n:

| | Items moved |
|---|---|
| Read or change any position | 0 |
| Add or remove at the end | 0 |
| Insert or remove at the front | all of them |
| Insert or remove in the middle | about half |

So a loop that removes the first item again and again gets slow quickly: 100,000 items mean about 5 billion moves. When you need both ends, use a double-ended queue. Your language's Library track shows it.`,
        },
      ],
    },
  ],
}

const growth: Page = {
  id: 'growth',
  title: 'A full list moves house',
  summary: 'When a list runs out of room, it moves.',
  blocks: [
    {
      t: 'start',
      title: 'What happens when a list is full',
      scene: 'Your bookshelf is full, and a wall stands beside it. So you buy a longer shelf for another room and carry all your books over.',
      before: 'You could buy a shelf that is only one book longer each time.',
      trouble: 'Then the next book needs a new shelf again. Every single book makes you carry all the others.',
      idea: 'When you have to move, take **much more room than you need now**. The next items then go in without any moving.',
      like: [
        ['library', 'How many books you have', 'the **length**'],
        ['ruler', 'How many fit on the shelf', 'the **capacity**'],
        ['truck', 'Carrying them all over', '**copying** the items'],
      ],
      terms: [
        ['Capacity', 'How many items fit before the list has to move.'],
        ['Block', 'One unbroken piece of memory.'],
      ],
    },
    { t: 'viz', algo: 'pl-arr-story-shelf', caption: 'Look at “carried”. Then try the other plan with 8 books.' },
    {
      t: 'reason',
      steps: [
        ['Why can’t the row simply go on where it ends?', 'The memory behind it may belong to something else, just like the wall behind the shelf.'],
        ['So what is left to do?', 'Find a longer free place somewhere else, and carry everything over. The items must stay side by side.'],
        ['What does that cost?', 'As much work as there are items. That is fine once, but not at every new item.'],
        ['How much longer should the new place be?', 'One place longer, and the next item makes me move again. Much longer, and I have peace for a while.'],
        ['Why twice as long, and not 10 places longer?', '10 places help a small list, but not one with a million items. Twice as long grows along with the list, so moves stay rare.'],
        ['What do I have now?', 'A place that is larger than what lies in it. How much lies in it is the **length**. How much fits is the **capacity**.'],
      ],
    },
    { t: 'viz', algo: 'pl-arr-grow', caption: '**Length** is how many items there are. **Capacity** is how many fit.' },
    { t: 'syntax', id: 'reserve', title: 'Ask for the room first' },
    {
      t: 'recipe',
      title: 'The growing rule, and the reason for each step',
      steps: [
        ['Compare the length with the capacity.', 'If they are equal, no place is free.'],
        ['Full? Get a new block, about twice as large.', 'The more room now, the later the next move.'],
        ['Copy all the items over, and give the old block back.', 'They must stay side by side, or one sum could not find them any more.'],
        ['Put the new item into the first free place.', 'Most of the time, this is the only step.'],
        ['You know how many will come? Ask for the room at the start.', 'Then the list never moves.'],
      ],
    },
    {
      t: 'worked',
      title: 'The fifth item, step by step',
      goal: 'Five items for a list with room for 4. Which one makes it move?',
      algo: 'pl-arr-grow',
      input: { n: '5' },
    },
    {
      t: 'lab',
      id: 'copies',
      title: 'Ten items, how many copies?',
      ask: {
        q: 'The list starts with no room and doubles each time it is full: 1, 2, 4, 8, 16. Ten items are added. How many copies are made on the way?',
        options: ['10', '15', '45', '100'],
        answer: 1, miss: ['That counts the ten items going in, not the old ones moving.', '', 'That would be a move for every single item. Doubling makes moves rare.', 'That is ten times ten. No move copies more than 8.'],
        why: '1 + 2 + 4 + 8 = 15. Fewer than two for each item added.',
      },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Counting the copies',
          ask: 'A list starts with room for 1 and doubles when it is full. You add 9 items. How many copies is that in all?',
          work: ['It is full at 1, 2, 4 and 8 items.', 'Each time, all of them are copied: 1, 2, 4 and 8.', '1 + 2 + 4 + 8 = 15.'],
          answer: '15 copies for 9 items. That is less than 2 for each.',
        },
        {
          title: 'The same, one place at a time',
          ask: 'Now the list only ever gets one place longer. How many copies are 9 items?',
          work: ['It is full at every new item.', 'Before the second item, 1 is copied. Before the third, 2. Before the ninth, 8.', '1 + 2 + 3 + … + 8 = 36.'],
          answer: '36. And with 1000 items it is 499,500, against 1023.',
        },
        {
          title: 'Just full',
          ask: 'A list has room for 4, and you add exactly 4. Does it have to move?',
          algo: 'pl-arr-grow',
          input: { n: '4' },
          answer: 'Not yet. Being full is no problem. Only the next item is.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Every list that grows', { any: 'Your language’s list works like this inside. It moves by itself.', c: 'The growing lists of C++, Java and Python work like this inside. In C you write it yourself.' }],
        ['A text that grows', 'Java’s `StringBuilder` has a capacity too, and makes itself larger when it is full.'],
        ['A size you can ask for', 'Go’s `os.ReadFile` first asks how large the file is, and then makes the room in one go.'],
      ],
      avoid: ['The list stays short: a few copies cost nothing.', 'No single step may ever be slow, as in live music. Make all the room before you begin.'],
    },
    { t: 'breakit', id: 'one-more', title: 'A hundred items', say: 'It adds 100 items to a list. With the rule from above, it should copy only 127 along the way.' },
    {
      t: 'recap',
      mistakes: [
        [
          { any: 'Taking the capacity for the length.', python: 'Making `[0] * 1000` and then using `append`.', js: 'Making `new Array(1000).fill(0)` and then using `push`.', java: 'Writing `new ArrayList<>(1000)` and then `xs.set(0, 7)`.', go: 'Making `make([]int, 1000)` and then using `append`.', rust: 'Writing `Vec::with_capacity(1000)` and then `xs[0] = 7`.' },
          { any: 'You read places where no item is yet.', python: 'You have 1001 items, and the first 1000 are zeros.', js: 'You have 1001 items, and the first 1000 are zeros.', java: 'An IndexOutOfBoundsException: there is room, but no item 0.', go: 'You have 1001 items, and the first 1000 are zeros.', rust: 'The program stops: there is room, but no item 0.' },
          { any: 'Loop up to the length. The capacity is only room.', python: 'Those are real items, not room. Fill them with `xs[i] = …`.', js: 'Those are real items, not room. Fill them with `xs[i] = …`.', java: 'Put the items in with `xs.add(7)`.', go: 'Write `make([]int, 0, 1000)`: no items yet, and room for 1000.', rust: 'Put the items in with `xs.push(7)`.' },
        ],
        ['Thinking that every new item copies the whole list.', 'You avoid lists for no reason.', 'Copies happen only when the list is full.'],
      ],
      points: [
        'Length is how many there are. Capacity is how many fit.',
        'A full list gets a larger block, and all items move there.',
        'If you know the number, ask for the room first.',
      ],
    },
    { t: 'arrange', id: 'rule', title: 'The growing rule', goal: 'Start with room for 1. Add 5 items, doubling the room whenever it is full. Print the capacity: 8.' },
    {
      t: 'make',
      id: 'room',
      title: 'How big did it get?',
      task: 'A list starts with room for **4** and doubles when it is full. Read n. Print its capacity after n items are added.',
      tests: [
        { input: '3\n', output: '4\n' },
        { input: '4\n', output: '4\n' },
        { input: '5\n', output: '8\n' },
        { input: '100\n', output: '128\n' },
        { input: '1\n', output: '4\n' },
      ],
      hints: ['You don’t need a list. Two numbers are enough: n and the capacity.', 'While n items don’t fit, double the capacity.', 'n items fit when the capacity is **at least** n, so go on while it is below n.'],
      slips: [
        { id: 'too-early', out: ['4\n', '8\n', '8\n', '128\n', '4\n'], say: '4 items fit into 4 places. Only the fifth needs more room.' },
        { id: 'adds-four', out: ['4\n', '4\n', '8\n', '100\n', '4\n'], say: 'Small lists look right, but 100 does not. By how much does your room grow each time?' },
        { id: 'is-n', out: ['3\n', '4\n', '5\n', '100\n', '1\n'], say: 'That is n itself. The capacity only ever goes 4, 8, 16, …' },
        { id: 'once', out: ['4\n', '4\n', '8\n', '8\n', '4\n'], say: '8 places are not enough for 100 items. How often may the list double?' },
        { id: 'from-one', out: ['4\n', '4\n', '8\n', '128\n', '1\n'], say: 'With one item you say 1. How much room does the list start with?' },
      ],
    },
    {
      t: 'bridge',
      id: 'reserve',
      title: 'Spare room in another language',
      rows: [
        { id: 'see', name: 'See the capacity' },
        { id: 'ask', name: 'Room for 1000' },
        { id: 'factor', name: 'When it is full' },
      ],
    },
    { t: 'check', ids: ['ar-gro-copies', 'ar-gro-cap', 'ar-gro-why', 'ar-gro-none'] },
    {
      t: 'deeper',
      title: 'Why doubling is cheap',
      blocks: [
        {
          t: 'md',
          md: `Say the last move copied n items. The one before copied n/2, the one before that n/4, and so on. Together:

$$n + \\frac{n}{2} + \\frac{n}{4} + \\dots < 2n$$

So the copying never adds up to more than two per item. One addition may be slow, but the average is constant. This is called **amortised O(1)**.

With one more place each time, the copies are 1 + 2 + 3 + … + (n − 1), about n²/2. That is the difference between 127 and 4950 above.`,
        },
        {
          t: 'only',
          langs: ['c', 'cpp', 'rust', 'go'],
          blocks: [
            {
              t: 'callout',
              kind: 'pitfall',
              title: 'The old address is stale',
              md: 'After a move, an old pointer into the list points at the old block. In C and C++ using it is undefined. Rust refuses to compile it. In Go, the old slice still reads the old block and stops seeing changes.',
            },
          ],
        },
        { t: 'door', topic: 'pl-dynamic-memory', langs: ['c', 'cpp'], say: 'How a program asks for a block and gives it back:' },
      ],
    },
    {
      t: 'deeper',
      title: 'Our sources for arrays and lists',
      blocks: [
        {
          t: 'md',
          md: `Explained in our own words, from:

- Thomas Cormen, Charles Leiserson, Ronald Rivest and Clifford Stein, *Introduction to Algorithms*, 3rd edition, section 17.4: tables that grow.
- Brian Kernighan and Dennis Ritchie, *The C Programming Language*, 2nd edition, sections 1.6 and 5.3: arrays, and pointers into them.
- Joshua Bloch, *Effective Java*, 3rd edition, item 28: prefer lists to arrays.
- The official pages: [Python](https://docs.python.org/3/tutorial/datastructures.html), [Java](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ArrayList.html), [JavaScript](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Indexed_collections), [C](https://en.cppreference.com/c/language/array), [C++](https://en.cppreference.com/cpp/container/vector), [Go](https://go.dev/blog/slices-intro), [Rust](https://doc.rust-lang.org/book/ch08-01-vectors.html).`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [fixed, boundsPage, lists, growth]
