import type { Page } from '@/learn/types'

/*
 * Three projects, two pages and six judged steps each. A step says which one
 * it goes on from (`from`), so the student's own program is carried along.
 * The programs are in in/<language>.ts and solutions/<language>.ts, where a
 * step's solution is what the next step starts with.
 */

const ledger: Page = {
  id: 'expenses',
  title: 'An expense tracker',
  summary: 'It remembers what you spent.',
  blocks: [
    { t: 'viz', algo: 'pl-proj-ledger', caption: 'Type your own amounts.' },
    { t: 'syntax', id: 'commands', title: 'Read until the input ends' },
    {
      t: 'make',
      id: 'total',
      title: 'Step 1 of 6: the total',
      task: 'Each line says `add`, a category and an amount. Read them all, then print `total` and the sum.',
      tests: [
        { input: 'add food 120\nadd bus 40\nadd food 60\n', output: 'total 220\n' },
        { input: 'add tea 10\n', output: 'total 10\n' },
        { input: 'add a 1\nadd b 2\nadd c 3\nadd d 4\n', output: 'total 10\n' },
      ],
      hints: ['Keep every amount in a list. Later steps need them.', 'Write a function that gets the list and hands back the sum.', 'Print once, after the loop.'],
      slips: [
        { id: 'count', out: ['total 3\n', 'total 1\n', 'total 4\n'], say: 'That is how many lines there were. What should each line add?' },
        { id: 'last', out: ['total 60\n', 'total 10\n', 'total 4\n'], say: 'Only the last amount is there. Does each amount replace the one before?' },
        { id: 'each', out: ['total 120\ntotal 160\ntotal 220\n', 'total 10\n', 'total 1\ntotal 3\ntotal 6\ntotal 10\n'], say: 'The last line is right. A total is printed after every expense, and it is wanted once.' },
      ],
    },
    {
      t: 'make',
      id: 'refuse',
      from: 'total',
      title: 'Step 2 of 6: no nonsense',
      task: 'An amount below 1 is no expense. Print `refused` and the amount at once, and leave it out.',
      tests: [
        { input: 'add food 120\nadd bus -40\nadd tea 10\n', output: 'refused -40\ntotal 130\n' },
        { input: 'add tea 0\nadd tea 1\n', output: 'refused 0\ntotal 1\n' },
        { input: 'add pen 5\n', output: 'total 5\n' },
      ],
      hints: ['Look at the amount before it goes into the list.', 'Below 1: 0 is refused too.', 'After printing `refused`, go on with the next line.'],
      slips: [
        { id: 'counted', out: ['refused -40\ntotal 90\n', 'refused 0\ntotal 1\n', 'total 5\n'], say: 'It says refused, and the total still changed. What happens to the amount after the message?' },
        { id: 'zero', out: ['refused -40\ntotal 130\n', 'total 1\n', 'total 5\n'], say: 'Nothing was said about an amount of 0. Is 0 below 1?' },
        { id: 'bare', out: ['refused\ntotal 130\n', 'refused\ntotal 1\n', 'total 5\n'], say: 'It says refused, but not what. Print the amount after it.' },
        { id: 'silent', out: ['total 130\n', 'total 1\n', 'total 5\n'], say: 'The bad amount is left out, and nobody is told. Print a line about it.' },
        { id: 'ends', out: ['refused -40\ntotal 120\n', 'refused 0\ntotal 0\n', 'total 5\n'], say: 'The reading stopped at the refused line. What comes after it still counts.' },
      ],
    },
    { t: 'arrange', id: 'kinds', title: 'Three kinds of numbers', goal: '0 takes back the newest number, one below 0 is refused, all others are kept. Then print the sum.' },
    {
      t: 'make',
      id: 'undo',
      from: 'refuse',
      title: 'Step 3 of 6: undo',
      task: 'The line `undo` takes back the newest expense that was kept. With nothing to take back, it does nothing.',
      tests: [
        { input: 'add food 120\nadd bus 40\nadd tea 5\nundo\nundo\n', output: 'total 120\n' },
        { input: 'undo\nadd tea 10\nundo\nundo\nadd tea 5\n', output: 'total 5\n' },
        { input: 'add a 10\nadd b -5\nundo\n', output: 'refused -5\ntotal 0\n' },
      ],
      hints: ['`undo` stands alone: read the first word before you read the rest.', 'The newest expense is the last one in your list.', 'Ask first whether the list has anything in it.'],
      slips: [
        { id: 'oldest', out: ['total 5\n', 'total 5\n', 'refused -5\ntotal 0\n'], say: 'The first expense is gone, and the newest is still there. At which end do new ones arrive?' },
        { id: 'all', out: ['total 0\n', 'total 5\n', 'refused -5\ntotal 0\n'], say: 'One `undo` took everything back. Each should take one expense.' },
        { id: 'nothing', langs: ['python', 'java', 'go'], out: ['total 120\n', { stops: { python: 'IndexError', java: 'IndexOutOfBounds', go: 'out of range' } }, 'refused -5\ntotal 0\n'], say: 'It stops when nothing is left to take back. Look into the list before you take from it.' },
      ],
    },
    {
      t: 'lab',
      id: 'replay',
      title: 'Undo, then add',
      ask: {
        q: 'Two go in, the newest is taken back, one more goes in. What is the total?',
        options: ['165', '125', '45'],
        answer: 1,
        why: '120 and 5 are in the list.',
        miss: ['40 was taken back, so it no longer counts.', '', '120 stays. The newest one, 40, is taken back.'],
      },
    },
    {
      t: 'bridge',
      id: 'commands',
      title: 'The same in another language',
      rows: [
        { id: 'until', name: 'Until the input ends' },
        { id: 'last', name: 'Take the last one away' },
      ],
    },
    { t: 'check', ids: ['pj-list', 'pj-order', 'pj-undo'] },
    {
      t: 'deeper',
      title: 'Why small steps?',
      blocks: [
        {
          t: 'md',
          md: `After each step you have a program that works. If the next step goes wrong, the mistake is in the few lines you just wrote.

The step that pays off later is the first one: it keeps the **list**, though the sum alone would do. Undo, categories and limits are all easy with the list, and impossible with only the sum.

**Sources.** Hunt & Thomas, *The Pragmatic Programmer* (20th anniversary ed.), "Tracer Bullets"; Kernighan & Pike, *The Practice of Programming*, ch. 4; each language’s documentation on reading standard input.`,
        },
      ],
    },
  ],
}

const report: Page = {
  id: 'report',
  title: 'Where the money went',
  summary: 'From a list to a report.',
  blocks: [
    { t: 'viz', algo: 'pl-proj-report', caption: 'Make tea the largest.' },
    { t: 'syntax', id: 'add', title: 'Add to one category' },
    {
      t: 'make',
      id: 'groups',
      from: 'undo',
      title: 'Step 4 of 6: by category',
      task: 'Before the total, print each category once with its sum, in the order they first came.',
      tests: [
        { input: 'add food 120\nadd bus 40\nadd food 60\n', output: 'food 180\nbus 40\ntotal 220\n' },
        { input: 'add tea 10\nundo\nadd bus 5\n', output: 'bus 5\ntotal 5\n' },
        { input: 'add a 1\nadd b 2\nadd a 3\nadd c 4\n', output: 'a 4\nb 2\nc 4\ntotal 10\n' },
      ],
      hints: ['Now the list has to remember the category as well as the amount.', 'Go through the list once and keep one sum per category.', 'Look a category up: known, add to its sum; new, start one.'],
      slips: [
        { id: 'rows', out: ['food 120\nbus 40\nfood 60\ntotal 220\n', 'bus 5\ntotal 5\n', 'a 1\nb 2\na 3\nc 4\ntotal 10\n'], say: 'food is there twice. That is your list, not yet the sums.' },
        { id: 'newest', out: ['food 60\nbus 40\ntotal 220\n', 'bus 5\ntotal 5\n', 'a 3\nb 2\nc 4\ntotal 10\n'], say: 'food shows its newest amount only. Is it added, or put in place of the old sum?' },
        { id: 'alphabet', out: ['bus 40\nfood 180\ntotal 220\n', 'bus 5\ntotal 5\n', 'a 4\nb 2\nc 4\ntotal 10\n'], say: 'The sums are right, in the order of the alphabet. food came first, so it is printed first.' },
      ],
    },
    {
      t: 'make',
      id: 'order',
      from: 'groups',
      title: 'Step 5 of 6: the largest first',
      task: 'Print the category with the largest sum first. Where two are equal, the one that came first stays first.',
      tests: [
        { input: 'add food 10\nadd tea 70\nadd bus 60\nadd bus 60\n', output: 'bus 120\ntea 70\nfood 10\ntotal 200\n' },
        { input: 'add a 1\nadd c 5\nadd b 5\nadd d 9\n', output: 'd 9\nc 5\nb 5\na 1\ntotal 20\n' },
        { input: 'add tea 3\n', output: 'tea 3\ntotal 3\n' },
      ],
      hints: ['Make the sums first, then put them in order, then print.', 'Compare by the sum, not by the name.', 'Equal sums must not change places.'],
      slips: [
        { id: 'small', out: ['food 10\ntea 70\nbus 120\ntotal 200\n', 'a 1\nc 5\nb 5\nd 9\ntotal 20\n', 'tea 3\ntotal 3\n'], say: 'In order, but the smallest is on top. Which way round do you compare?' },
        { id: 'equal', out: ['bus 120\ntea 70\nfood 10\ntotal 200\n', 'd 9\nb 5\nc 5\na 1\ntotal 20\n', 'tea 3\ntotal 3\n'], say: 'c and b are equal, and they changed places. c came first.' },
        { id: 'name', out: ['bus 120\nfood 10\ntea 70\ntotal 200\n', 'a 1\nb 5\nc 5\nd 9\ntotal 20\n', 'tea 3\ntotal 3\n'], say: 'That is the order of the alphabet. Which of the two do you compare, the name or the sum?' },
        { id: 'single', out: ['tea 70\nbus 120\nfood 10\ntotal 200\n', 'd 9\nc 5\nb 5\na 1\ntotal 20\n', 'tea 3\ntotal 3\n'], say: 'tea has the largest single expense, but bus has the largest sum. Which one is compared?' },
      ],
    },
    {
      t: 'lab',
      id: 'equal',
      title: 'Two equal sums',
      ask: {
        q: 'tea and pen are equal. In which order do they come out?',
        options: ['bus tea pen', 'bus pen tea', 'tea bus pen'],
        answer: 0,
        why: 'bus is the largest. tea came before pen, and stays before it.',
        miss: ['', 'pen would have to jump over tea, and nothing makes it.', 'bus is larger, so it comes first.'],
      },
    },
    { t: 'breakit', id: 'left', title: 'What is left?', say: 'food may cost 200. bus has no limit, so nothing should be said about it.' },
    {
      t: 'make',
      id: 'limits',
      from: 'order',
      title: 'Step 6 of 6: limits',
      task: '`limit food 100` sets a limit, and a later one replaces it. A category over its limit gets `over by` and how much.',
      tests: [
        { input: 'limit food 100\nlimit bus 50\nadd food 80\nadd food 40\nadd bus 40\nadd tea 5\n', output: 'food 120 over by 20\nbus 40\ntea 5\ntotal 165\n' },
        { input: 'add tea 50\nlimit tea 50\nlimit pen 5\n', output: 'tea 50\ntotal 50\n' },
        { input: 'limit a 10\nadd a 30\nadd b 9\nlimit a 25\n', output: 'a 30 over by 5\nb 9\ntotal 39\n' },
      ],
      hints: ['Keep the limits apart from the expenses, one number per category.', 'A category without a limit is never over.', 'Look at the limits in the report, when all lines are read.'],
      slips: [
        { id: 'at', out: ['food 120 over by 20\nbus 40\ntea 5\ntotal 165\n', 'tea 50 over by 0\ntotal 50\n', 'a 30 over by 5\nb 9\ntotal 39\n'], say: '50 out of 50 is all used, but not over. What does your comparison say when both are equal?' },
        { id: 'first', out: ['food 120 over by 20\nbus 40\ntea 5\ntotal 165\n', 'tea 50\ntotal 50\n', 'a 30 over by 20\nb 9\ntotal 39\n'], say: 'The first limit of a is used, 10. The later one, 25, should have replaced it.' },
        { id: 'nolimit', out: ['food 120 over by 20\nbus 40\ntea 5 over by 5\ntotal 165\n', 'tea 50\ntotal 50\n', 'a 30 over by 5\nb 9 over by 9\ntotal 39\n'], say: 'Nobody set a limit for tea, and it is over by 5. No limit is not the same as a limit of 0.' },
        { id: 'shared', out: ['food 120 over by 70\nbus 40\ntea 5\ntotal 165\n', 'tea 50 over by 45\ntotal 50\n', 'a 30 over by 5\nb 9\ntotal 39\n'], say: 'food is held to 50, and that is the limit of bus. How many limits does your program keep?' },
        { id: 'newest', out: ['food 120\nbus 40\ntea 5\ntotal 165\n', 'tea 50\ntotal 50\n', 'a 30 over by 5\nb 9\ntotal 39\n'], say: 'food is 120 with a limit of 100, and nothing is said. Do you compare the sum, or only the last expense?' },
      ],
    },
    {
      t: 'review',
      id: 'tracker',
      title: 'Read your own tracker',
      make: 'limits',
      points: [
        { id: 'names', ask: 'Does every name say what it holds?' },
        { id: 'once', ask: 'Is everything said only once?' },
      ],
    },
    {
      t: 'bridge',
      id: 'sums',
      title: 'Sums in another language',
      rows: [
        { id: 'add', name: 'Add to a category' },
        { id: 'rank', name: 'Largest first' },
      ],
    },
    { t: 'check', ids: ['pj-late', 'pj-stable', 'pj-missing'] },
    {
      t: 'deeper',
      title: 'Is it good, or does it only work?',
      blocks: [
        {
          t: 'md',
          md: `The tests ask whether the answer is right. A reader asks two more things: can I understand it, and can I change it? Those are what people look at when they read each other’s code at work.

A cheap way to find out: put the program away for a week, then add one more command to it.

**Sources.** Kernighan & Pike, *The Practice of Programming*, ch. 1 ("Style"); Ousterhout, *A Philosophy of Software Design*, ch. 14 ("Choosing Names"); each language’s documentation of its sort.`,
        },
      ],
    },
  ],
}

const words: Page = {
  id: 'words',
  title: 'A word counter',
  summary: 'Hand it any text.',
  blocks: [
    { t: 'viz', algo: 'pl-proj-clean', caption: 'Try a text of your own.' },
    {
      t: 'make',
      id: 'count',
      title: 'Step 1 of 6: lines and words',
      task: 'Read a whole text. Print how many lines it has, and how many words. An empty line is a line too.',
      tests: [
        { input: 'the sea is big\nthe ship is small\n', output: 'lines 2\nwords 8\n' },
        { input: 'one\n\ntwo three\n', output: 'lines 3\nwords 3\n' },
        { input: '  hi   there\n', output: 'lines 1\nwords 2\n' },
      ],
      hints: ['Read line by line, so that you can count the lines.', 'Split each line into words, and add up how many there are.', 'Several spaces in a row are one gap, and an empty line has no words.'],
      slips: [
        { id: 'spaces', out: ['lines 2\nwords 8\n', 'lines 3\nwords 4\n', 'lines 1\nwords 6\n'], say: '"hi there" with extra spaces gave 6. You are counting gaps, not words.' },
        { id: 'empty', out: ['lines 2\nwords 8\n', 'lines 2\nwords 3\n', 'lines 1\nwords 2\n'], say: 'The words are right. The empty line in the middle was not counted.' },
        { id: 'extra', out: ['lines 3\nwords 8\n', 'lines 4\nwords 3\n', 'lines 2\nwords 2\n'], say: 'One line too many. After the last line break there is nothing more, and that is no line.' },
        { id: 'letters', out: ['lines 2\nwords 31\n', 'lines 3\nwords 12\n', 'lines 1\nwords 12\n'], say: '31 words in two short lines? You are counting the characters.' },
      ],
    },
    { t: 'syntax', id: 'clean', title: 'Only small letters' },
    {
      t: 'make',
      id: 'clean',
      from: 'count',
      title: 'Step 2 of 6: different words',
      task: 'Make every letter small and keep only a to z. A piece with none of them left is not counted. Then also print how many `different` words there are.',
      tests: [
        { input: 'The sea, the SEA!\nBig sea.\n', output: 'lines 2\nwords 6\ndifferent 3\n' },
        { input: "Don't (sea) dont - 3 x1 Sea\n", output: 'lines 1\nwords 5\ndifferent 3\n' },
        { input: 'a a a\n', output: 'lines 1\nwords 3\ndifferent 1\n' },
      ],
      hints: ['Write a function that takes one piece of text and hands back the clean word.', 'After cleaning, throw empty ones away before you count.', 'A set, or a map with counts, holds each word once.'],
      slips: [
        { id: 'case', out: ['lines 2\nwords 6\ndifferent 5\n', 'lines 1\nwords 5\ndifferent 5\n', 'lines 1\nwords 3\ndifferent 1\n'], say: 'The marks are gone, but The, the and SEA, sea still count as different.' },
        { id: 'dash', out: ['lines 2\nwords 6\ndifferent 3\n', 'lines 1\nwords 7\ndifferent 4\n', 'lines 1\nwords 3\ndifferent 1\n'], say: 'The dash and the 3 were counted. What is left of them when you keep only letters?' },
        { id: 'digits', out: ['lines 2\nwords 6\ndifferent 3\n', 'lines 1\nwords 6\ndifferent 4\n', 'lines 1\nwords 3\ndifferent 1\n'], say: '3 was counted as a word. Digits are not letters: only a to z stay.' },
      ],
    },
    {
      t: 'make',
      id: 'top',
      from: 'clean',
      title: 'Step 3 of 6: the top three',
      task: 'After that, print the three words used most, with their counts. Equal ones in alphabetical order.',
      tests: [
        { input: 'b a b\nc a b\n', output: 'lines 2\nwords 6\ndifferent 3\nb 3\na 2\nc 1\n' },
        { input: 'one two three four\n', output: 'lines 1\nwords 4\ndifferent 4\nfour 1\none 1\nthree 1\n' },
        { input: 'Hi!\n', output: 'lines 1\nwords 1\ndifferent 1\nhi 1\n' },
      ],
      hints: ['Now you need a count for each word: a map from word to number.', 'Order by count, the largest first. If the counts are equal, compare the words.', 'There may be fewer than three words.'],
      slips: [
        { id: 'reverse', out: ['lines 2\nwords 6\ndifferent 3\nb 3\na 2\nc 1\n', 'lines 1\nwords 4\ndifferent 4\ntwo 1\nthree 1\none 1\n', 'lines 1\nwords 1\ndifferent 1\nhi 1\n'], say: 'The counts are in order. Where they are equal, the alphabet runs backwards.' },
        { id: 'all', out: ['lines 2\nwords 6\ndifferent 3\nb 3\na 2\nc 1\n', 'lines 1\nwords 4\ndifferent 4\nfour 1\none 1\nthree 1\ntwo 1\n', 'lines 1\nwords 1\ndifferent 1\nhi 1\n'], say: 'The order is right. There are four lines of words, and only three were asked for.' },
      ],
    },
    {
      t: 'lab',
      id: 'pieces',
      title: 'Two spaces',
      ask: {
        q: 'There are two spaces between a and b, and the text is cut at every single one. How many pieces?',
        options: ['2', '3', '4'],
        answer: 1,
        why: 'a, then nothing, then b. The piece between the two spaces is empty, and it counts.',
        miss: ['Between the two spaces there is a piece as well, an empty one.', '', 'Two cuts make three pieces.'],
      },
    },
    {
      t: 'bridge',
      id: 'clean',
      title: 'Text in another language',
      rows: [
        { id: 'letters', name: 'Is it a small letter?' },
        { id: 'split', name: 'Split into words' },
      ],
    },
    { t: 'check', ids: ['pj-clean', 'pj-dont', 'pj-tie'] },
    {
      t: 'deeper',
      title: 'A small program with a long history',
      blocks: [
        {
          t: 'md',
          md: `Counting lines and words is one of the first real programs in the first book on C, and the tool \`wc\` has done it on Unix since the 1970s.

What a word is, is a decision. Here **don’t** becomes *dont*, and a word in Hindi has no letter from a to z at all. A real counter asks the language’s own library what a letter is.

**Sources.** Kernighan & Ritchie, *The C Programming Language* (2nd ed.), §1.5.4 "Word Counting" and §6.5; Unicode Standard Annex #29 (word boundaries); each language’s documentation on characters.`,
        },
      ],
    },
  ],
}

const lines: Page = {
  id: 'lines',
  title: 'Which words, and where?',
  summary: 'The counter becomes an index.',
  blocks: [
    { t: 'viz', algo: 'pl-proj-index' },
    {
      t: 'make',
      id: 'ignore',
      from: 'top',
      title: 'Step 4 of 6: leave some out',
      task: 'The first line now lists words to leave out of the top three. It is not part of the text. The other numbers still count every word of the text.',
      tests: [
        { input: 'The, is\nthe sea is the sea\nthe big he\n', output: 'lines 2\nwords 8\ndifferent 5\nsea 2\nbig 1\nhe 1\n' },
        { input: '\nb a b\n', output: 'lines 1\nwords 3\ndifferent 2\nb 2\na 1\n' },
        { input: 'a the\nthe a the sea a the\nbig sea\n', output: 'lines 2\nwords 8\ndifferent 4\nsea 2\nbig 1\n' },
      ],
      hints: ['Take the first line away before the loop starts.', 'Clean its words like all the others.', 'Leave them out when you choose the top three, not when you count.'],
      slips: [
        { id: 'gone', out: ['lines 2\nwords 4\ndifferent 3\nsea 2\nbig 1\nhe 1\n', 'lines 1\nwords 3\ndifferent 2\nb 2\na 1\n', 'lines 2\nwords 3\ndifferent 2\nsea 2\nbig 1\n'], say: 'The top is right, but `words` got smaller. Those words still belong to the text.' },
        { id: 'titled', out: ['lines 3\nwords 10\ndifferent 5\nsea 2\nbig 1\nhe 1\n', 'lines 2\nwords 3\ndifferent 2\nb 2\na 1\n', 'lines 3\nwords 10\ndifferent 4\nsea 2\nbig 1\n'], say: 'One line too many. The first line was counted as text.' },
        { id: 'late', out: ['lines 2\nwords 8\ndifferent 5\nsea 2\nbig 1\n', 'lines 1\nwords 3\ndifferent 2\nb 2\na 1\n', 'lines 2\nwords 8\ndifferent 4\nsea 2\n'], say: 'Only two words, and there is room for three. What comes first: choosing three, or leaving some out?' },
        { id: 'one', out: ['lines 2\nwords 8\ndifferent 5\nsea 2\nbig 1\nhe 1\n', 'lines 1\nwords 3\ndifferent 2\nb 2\na 1\n', 'lines 2\nwords 8\ndifferent 4\nthe 3\nsea 2\nbig 1\n'], say: 'In the last test, a is left out and the is still there. The first line can hold more than one word.' },
        { id: 'part', out: ['lines 2\nwords 8\ndifferent 5\nsea 2\nbig 1\n', 'lines 1\nwords 3\ndifferent 2\nb 2\na 1\n', 'lines 2\nwords 8\ndifferent 4\nsea 2\nbig 1\n'], say: 'he is missing, and nobody asked for that. It is a part of the. Compare whole words.' },
      ],
    },
    { t: 'arrange', id: 'best', title: 'The winner', goal: 'Print the word with the largest count. Of equal ones, the first in the alphabet.' },
    {
      t: 'lab',
      id: 'two',
      title: 'Only two places',
      ask: {
        q: 'the came 3 times, sea and big 2 times each. Which two are printed?',
        options: ['the sea', 'big sea', 'the big'],
        answer: 2,
        why: 'the has the most. Of the other two, b comes before s.',
        miss: ['sea came first in the list, but equal counts go by the alphabet.', 'the has the largest count.', ''],
      },
    },
    {
      t: 'make',
      id: 'where',
      from: 'ignore',
      title: 'Step 5 of 6: where is it?',
      task: 'After each of the top words, print the lines it is on, as in `sea 3: 1 3`. A line is named once.',
      tests: [
        { input: 'the\nsea the sea\nthe end\na sea\n', output: 'lines 3\nwords 7\ndifferent 4\nsea 3: 1 3\na 1: 3\nend 1: 2\n' },
        { input: '\nb a b\na\n', output: 'lines 2\nwords 4\ndifferent 2\na 2: 1 2\nb 2: 1\n' },
      ],
      hints: ['Count the lines as you read them. The first line of the text is 1.', 'Give every word a list of line numbers.', 'Add a number only if it is not in the list yet.'],
      slips: [
        { id: 'twice', out: ['lines 3\nwords 7\ndifferent 4\nsea 3: 1 1 3\na 1: 3\nend 1: 2\n', 'lines 2\nwords 4\ndifferent 2\na 2: 1 2\nb 2: 1 1\n'], say: 'Line 1 is named two times, because the word is on it two times.' },
        { id: 'zero', out: ['lines 3\nwords 7\ndifferent 4\nsea 3: 0 2\na 1: 2\nend 1: 1\n', 'lines 2\nwords 4\ndifferent 2\na 2: 0 1\nb 2: 0\n'], say: 'Every line number is one too small. People count lines from 1.' },
        { id: 'last', out: ['lines 3\nwords 7\ndifferent 4\nsea 3: 3\na 1: 3\nend 1: 2\n', 'lines 2\nwords 4\ndifferent 2\na 2: 2\nb 2: 1\n'], say: 'Only the newest line is there. Does the new number join the list, or replace it?' },
        { id: 'first', out: ['lines 3\nwords 7\ndifferent 4\nsea 3: 1\na 1: 3\nend 1: 2\n', 'lines 2\nwords 4\ndifferent 2\na 2: 1\nb 2: 1\n'], say: 'sea is on line 3 as well. Later lines have to be added too.' },
      ],
    },
    {
      t: 'make',
      id: 'lengths',
      from: 'where',
      title: 'Step 6 of 6: a small chart',
      task: 'At the end, print a line for each word length that occurs, the shortest first: the length, and one `#` per word.',
      tests: [
        { input: 'the\nsea the sea\nthe end\na sea\n', output: 'lines 3\nwords 7\ndifferent 4\nsea 3: 1 3\na 1: 3\nend 1: 2\n1 #\n3 ######\n' },
        { input: '\nstrawberries for two\n', output: 'lines 1\nwords 3\ndifferent 3\nfor 1: 1\nstrawberries 1: 1\ntwo 1: 1\n3 ##\n12 #\n' },
      ],
      hints: ['One more count, this time by length.', 'Every word counts, also the ones that come again.', 'Go through the lengths from small to large, and skip those that never came.'],
      slips: [
        { id: 'different', out: ['lines 3\nwords 7\ndifferent 4\nsea 3: 1 3\na 1: 3\nend 1: 2\n1 #\n3 ###\n', 'lines 1\nwords 3\ndifferent 3\nfor 1: 1\nstrawberries 1: 1\ntwo 1: 1\n3 ##\n12 #\n'], say: 'Three marks for sea, the and end. But sea and the came more than once.' },
        { id: 'gaps', out: ['lines 3\nwords 7\ndifferent 4\nsea 3: 1 3\na 1: 3\nend 1: 2\n1 #\n2\n3 ######\n', 'lines 1\nwords 3\ndifferent 3\nfor 1: 1\nstrawberries 1: 1\ntwo 1: 1\n1\n2\n3 ##\n4\n5\n6\n7\n8\n9\n10\n11\n12 #\n'], say: 'There is a line for length 2, and no word has two letters.' },
        { id: 'astext', langs: ['js'], out: ['lines 3\nwords 7\ndifferent 4\nsea 3: 1 3\na 1: 3\nend 1: 2\n1 #\n3 ######\n', 'lines 1\nwords 3\ndifferent 3\nfor 1: 1\nstrawberries 1: 1\ntwo 1: 1\n12 #\n3 ##\n'], say: '12 stands before 3. As text it does. Tell `sort` how to compare numbers.' },
        { id: 'number', out: ['lines 3\nwords 7\ndifferent 4\nsea 3: 1 3\na 1: 3\nend 1: 2\n1 1\n3 6\n', 'lines 1\nwords 3\ndifferent 3\nfor 1: 1\nstrawberries 1: 1\ntwo 1: 1\n3 2\n12 1\n'], say: 'The numbers are right. Now draw them: 6 becomes ######.' },
      ],
    },
    {
      t: 'review',
      id: 'counter',
      title: 'Read your own counter',
      make: 'lengths',
      points: [
        { id: 'number', ask: 'Does every number have a name?' },
        { id: 'job', ask: 'Does each function do one thing?' },
      ],
    },
    {
      t: 'bridge',
      id: 'index',
      title: 'Words in another language',
      rows: [
        { id: 'has', name: 'Is it in there?' },
        { id: 'row', name: 'The same sign, n times' },
      ],
    },
    { t: 'check', ids: ['pj-where', 'pj-magic', 'pj-walks'] },
    {
      t: 'deeper',
      title: 'The back of the book',
      blocks: [
        {
          t: 'md',
          md: `A list of words with the places where each one stands is called an **index**. You find one at the end of many books, and a search engine is built around one: it doesn’t read the web when you ask, it looks your words up.

**Sources.** Manning, Raghavan & Schütze, *Introduction to Information Retrieval*, ch. 1; Kernighan & Pike, *The Practice of Programming*, ch. 1.5 ("Magic Numbers"); each language’s documentation of its maps.`,
        },
      ],
    },
  ],
}

const map: Page = {
  id: 'map',
  title: 'A game on a map',
  summary: 'Walk around, and mind the walls.',
  blocks: [
    { t: 'viz', algo: 'pl-proj-walk', caption: 'Can you get both coins?' },
    {
      t: 'make',
      id: 'place',
      title: 'Step 1 of 6: where am I?',
      task: 'Read the number of rows, then the rows. Print `at` with the row and the column of `@`, counted from 1.',
      tests: [
        { input: '3\n#####\n#.@.#\n#####\n', output: 'at 2 3\n' },
        { input: '1\n@..\n', output: 'at 1 1\n' },
        { input: '2\n...\n..@\n', output: 'at 2 3\n' },
      ],
      hints: ['Keep the rows in a list: a list of texts is a grid.', 'Go through the rows, and look for `@` in each.', 'Your program counts from 0. Add 1 only when you print.'],
      slips: [
        { id: 'turned', out: ['at 3 2\n', 'at 1 1\n', 'at 3 2\n'], say: 'The two numbers changed places. The row comes first, then the column.' },
        { id: 'zero', out: ['at 1 2\n', 'at 0 0\n', 'at 1 2\n'], say: 'Both are one too small. The player counts from 1.' },
      ],
    },
    { t: 'syntax', id: 'step', title: 'A direction is two numbers' },
    {
      t: 'make',
      id: 'walk',
      from: 'place',
      title: 'Step 2 of 6: walk',
      task: 'After the map comes a word of moves: `n`, `e`, `s`, `w`. A wall `#` or the edge of the map stops a move. Print where you end.',
      tests: [
        { input: '3\n#####\n#@..#\n#####\nee\n', output: 'at 2 4\n' },
        { input: '3\n#####\n#@..#\n#####\neeen\n', output: 'at 2 4\n' },
        { input: '2\n@.\n..\nnwssee\n', output: 'at 2 2\n' },
        { input: '1\n@..\nw\n', output: 'at 1 1\n' },
      ],
      hints: ['Work out the new place first, and don’t go there yet.', 'Write a function that says whether a place can be entered: on the map, and no wall.', 'If not, stay, and go on with the next move.'],
      slips: [
        { id: 'through', out: ['at 2 4\n', 'at 1 5\n', 'at 2 2\n', 'at 1 0\n'], say: 'You walked into the wall. Look at the new place before you move.' },
        { id: 'stops', out: ['at 2 4\n', 'at 2 4\n', 'at 1 1\n', 'at 1 1\n'], say: 'The first bump ends the whole game. Only that one move should be lost.' },
        { id: 'updown', out: ['at 2 4\n', 'at 2 4\n', 'at 1 2\n', 'at 1 1\n'], say: 'North and south are changed over. Row 1 is at the top, so north makes the row smaller.' },
        { id: 'edges', out: ['at 2 4\n', 'at 2 4\n', 'at 2 2\n', 'at 1 0\n'], say: 'There is no column 0. A map has four edges: do you stop at the one on the west?' },
      ],
    },
    { t: 'breakit', id: 'edge', title: 'A row of two', say: 'Three steps east from the first place. It should print `at 2`.' },
    {
      t: 'make',
      id: 'coins',
      from: 'walk',
      title: 'Step 3 of 6: coins',
      task: 'Stepping on `o` takes the coin, and it is gone from the map. Print `coins` and how many you have.',
      tests: [
        { input: '1\n@oo.o\nee\n', output: 'at 1 3\ncoins 2\n' },
        { input: '1\n@o.\newe\n', output: 'at 1 2\ncoins 1\n' },
        { input: '2\n#o\n.@\nnw\n', output: 'at 1 2\ncoins 1\n' },
      ],
      hints: ['After a move, look at what is under your feet.', 'Taking a coin changes the map: put a `.` in its place.', 'Can a row be changed in your language? If not, keep each row as a list of characters.'],
      slips: [
        { id: 'again', out: ['at 1 3\ncoins 2\n', 'at 1 2\ncoins 2\n', 'at 1 2\ncoins 1\n'], say: 'You came back to the same place and got the coin again.' },
        { id: 'floor', out: ['at 1 3\ncoins 2\n', 'at 1 2\ncoins 3\n', 'at 1 2\ncoins 1\n'], say: 'Every step brings a coin. Was there one on that place?' },
        { id: 'all', out: ['at 1 3\ncoins 3\n', 'at 1 2\ncoins 1\n', 'at 1 2\ncoins 1\n'], say: 'There are 3 coins on the first map, and you stepped on 2 of them.' },
      ],
    },
    {
      t: 'lab',
      id: 'bump',
      title: 'Five steps east',
      ask: {
        q: 'The row is `@..#.` and there are five steps east. Which column does it print?',
        options: ['3', '4', '5', '6'],
        answer: 0,
        why: 'Column 4 is a wall. The last three moves are lost, one after the other.',
        miss: ['', 'Column 4 is the wall itself.', 'Column 5 is behind the wall.', 'The row has only five places.'],
      },
    },
    {
      t: 'bridge',
      id: 'map',
      title: 'Maps in another language',
      rows: [
        { id: 'cell', name: 'One place' },
        { id: 'change', name: 'Change it in a row of text' },
      ],
    },
    { t: 'check', ids: ['pj-first', 'pj-table', 'pj-edge'] },
    {
      t: 'deeper',
      title: 'A game is a loop',
      blocks: [
        {
          t: 'md',
          md: `Every game, from this one to the biggest, goes round the same ring: **read** what the player does, **change** the world, **show** it. Yours reads all moves at once, so that it can be tested. That is also how large games are tested: a recorded list of moves, and the place where it must end.

**Sources.** Nystrom, *Game Programming Patterns*, "Game Loop"; Kernighan & Pike, *The Practice of Programming*, ch. 6; each language’s documentation of strings and arrays.`,
        },
      ],
    },
  ],
}

const lampPage: Page = {
  id: 'lamp',
  title: 'The key, the door, the lamp',
  summary: 'Now it can be won, and lost.',
  blocks: [
    { t: 'viz', algo: 'pl-proj-lamp', caption: 'Is oil for 5 steps enough?' },
    {
      t: 'make',
      id: 'door',
      from: 'coins',
      title: 'Step 4 of 6: a door',
      task: '`D` is a door: a wall, until you have stepped on the key `k`. One key opens every door.',
      tests: [
        { input: '1\nD@k#.\nweeww\n', output: 'at 1 1\ncoins 0\n' },
        { input: '1\n@Dok\nee\n', output: 'at 1 1\ncoins 0\n' },
        { input: '1\nk@DoD.\nweeeee\n', output: 'at 1 6\ncoins 1\n' },
      ],
      hints: ['One more thing to remember: do you have the key?', 'The function that asks whether a place can be entered has to know it too.', 'Only the door is new there. Walls stay walls.'],
      slips: [
        { id: 'open', out: ['at 1 1\ncoins 0\n', 'at 1 3\ncoins 1\n', 'at 1 6\ncoins 1\n'], say: 'You went through the door without a key.' },
        { id: 'wall', out: ['at 1 2\ncoins 0\n', 'at 1 1\ncoins 0\n', 'at 1 2\ncoins 0\n'], say: 'The door stays shut, even with the key in your hand.' },
        { id: 'once', out: ['at 1 1\ncoins 0\n', 'at 1 1\ncoins 0\n', 'at 1 4\ncoins 1\n'], say: 'You are stuck at the second door. Is the key used up?' },
      ],
    },
    {
      t: 'make',
      id: 'lamp',
      from: 'door',
      title: 'Step 5 of 6: win or lose',
      task: 'The last number is the oil: that many steps of light. `X` is the way out. End with `out`, `dark` or `inside`, and the steps. A bump is no step.',
      tests: [
        { input: '1\n@..X\neee\n2\n', output: 'at 1 3\ncoins 0\ndark, steps 2\n' },
        { input: '1\n@.X\nwwee\n2\n', output: 'at 1 3\ncoins 0\nout, steps 2\n' },
        { input: '1\n@.X\nwe\n5\n', output: 'at 1 2\ncoins 0\ninside, steps 1\n' },
        { input: '1\n.@Xo\nee\n5\n', output: 'at 1 3\ncoins 0\nout, steps 1\n' },
        { input: '1\n@...\nee\n2\n', output: 'at 1 3\ncoins 0\ndark, steps 2\n' },
      ],
      hints: ['Start with `inside`. Two things can change it, and both end the game.', 'Count a step only when you have really moved.', 'Reaching the exit with the last drop is a win. Which question comes first?'],
      slips: [
        { id: 'bumps', out: ['at 1 3\ncoins 0\ndark, steps 2\n', 'at 1 3\ncoins 0\nout, steps 4\n', 'at 1 2\ncoins 0\ninside, steps 2\n', 'at 1 3\ncoins 0\nout, steps 1\n', 'at 1 3\ncoins 0\ndark, steps 2\n'], say: 'Running into a wall was counted as a step.' },
        { id: 'last', out: ['at 1 3\ncoins 0\ndark, steps 2\n', 'at 1 3\ncoins 0\ndark, steps 2\n', 'at 1 2\ncoins 0\ninside, steps 1\n', 'at 1 3\ncoins 0\nout, steps 1\n', 'at 1 3\ncoins 0\ndark, steps 2\n'], say: 'In test 2 the last drop of oil was enough to reach the exit. The program says dark.' },
        { id: 'after', out: ['at 1 4\ncoins 0\nout, steps 3\n', 'at 1 3\ncoins 0\nout, steps 2\n', 'at 1 2\ncoins 0\ninside, steps 1\n', 'at 1 3\ncoins 0\nout, steps 1\n', 'at 1 3\ncoins 0\ndark, steps 2\n'], say: 'The oil was used up after 2 steps, and the walk went on in the dark.' },
        { id: 'late', out: ['at 1 3\ncoins 0\ndark, steps 2\n', 'at 1 3\ncoins 0\nout, steps 2\n', 'at 1 2\ncoins 0\ninside, steps 1\n', 'at 1 3\ncoins 0\nout, steps 1\n', 'at 1 3\ncoins 0\ninside, steps 2\n'], say: 'In test 5 the last move uses the last oil, and nobody looks at the lamp after it.' },
      ],
    },
    {
      t: 'lab',
      id: 'drop',
      title: 'The last drop',
      ask: {
        q: 'The exit is 2 steps away, and there is oil for 2. What is printed?',
        options: ['dark', 'out', 'both'],
        answer: 1,
        why: 'The exit is looked at first, and it ends the loop.',
        miss: ['The question about the oil comes second, and is never reached.', '', 'The first of the two ends the loop.'],
      },
    },
    {
      t: 'make',
      id: 'draw',
      from: 'lamp',
      title: 'Step 6 of 6: show it',
      task: 'At the end, draw the map as it is now, with `@` where you stand. What you took or opened, and where you started, is `.`.',
      tests: [
        { input: '3\n#####\n#@ok#\n#.DX#\neewsw\n9\n', output: 'at 3 2\ncoins 1\ninside, steps 5\n#####\n#...#\n#@.X#\n' },
        { input: '1\n@o.X\ne\n9\n', output: 'at 1 2\ncoins 1\ninside, steps 1\n.@.X\n' },
        { input: '2\n@.\n.X\nes\n9\n', output: 'at 2 2\ncoins 0\nout, steps 2\n..\n.@\n' },
      ],
      hints: ['Your map already knows what was taken.', 'The old `@` has to go, right after you have found it.', 'Put the new `@` on the map last, then print it row by row.'],
      slips: [
        { id: 'trail', out: ['at 3 2\ncoins 1\ninside, steps 5\n#####\n#@..#\n#@.X#\n', 'at 1 2\ncoins 1\ninside, steps 1\n@@.X\n', 'at 2 2\ncoins 0\nout, steps 2\n@.\n.@\n'], say: 'There are two of you. One is still where the game started.' },
        { id: 'hidden', out: ['at 3 2\ncoins 1\ninside, steps 5\n#####\n#...#\n#..X#\n', 'at 1 2\ncoins 1\ninside, steps 1\n...X\n', 'at 2 2\ncoins 0\nout, steps 2\n..\n.X\n'], say: 'The map is right, but where are you on it?' },
        { id: 'old', out: ['at 3 2\ncoins 1\ninside, steps 5\n#####\n#@ok#\n#.DX#\n', 'at 1 2\ncoins 1\ninside, steps 1\n@o.X\n', 'at 2 2\ncoins 0\nout, steps 2\n@.\n.X\n'], say: 'That is the map from the start. Draw the one that you changed on the way.' },
      ],
    },
    {
      t: 'review',
      id: 'game',
      title: 'Read your own game',
      make: 'draw',
      points: [
        { id: 'table', ask: 'Could a small table replace a row of ifs?' },
        { id: 'question', ask: 'Can you read each if aloud?' },
      ],
    },
    {
      t: 'bridge',
      id: 'end',
      title: 'The end in another language',
      rows: [
        { id: 'yes', name: 'Yes or no' },
        { id: 'say', name: 'Numbers inside a text' },
      ],
    },
    { t: 'check', ids: ['pj-drop', 'pj-one', 'pj-next'] },
    {
      t: 'deeper',
      title: 'Make it yours',
      blocks: [
        {
          t: 'md',
          md: `The steps are over, and the game is yours. Ideas, from easy to hard: a second kind of coin; oil lying on the map; a guard who walks two steps for each of yours; a program that finds the shortest way out by itself. The last one has a name, *breadth-first search*, and a lesson in the DSA course.

Each idea is small enough for one evening. Write the test first: a map, some moves, and what must come out.

**Sources.** Nystrom, *Game Programming Patterns*, "State"; Ousterhout, *A Philosophy of Software Design*, ch. 18 ("Code Should be Obvious"); Cormen et al., *Introduction to Algorithms*, ch. 20 (breadth-first search).`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [ledger, report, words, lines, map, lampPage]
