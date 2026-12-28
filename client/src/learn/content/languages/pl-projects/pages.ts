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
    {
      t: 'start',
      title: 'A program that remembers',
      scene: 'The month is over, and so is the money. You wrote down every tea and every bus ticket. How much was it, and what if one entry is wrong?',
      before: 'With a calculator you add as you go. It shows one number: the total so far.',
      trouble: 'Take one entry back? You can’t: the calculator has forgotten the single amounts. You begin again.',
      idea: 'Keep **every amount in a list**, and work out the total from it at the end. Then an entry can still be taken back.',
      like: [
        ['list', 'The page in your notebook', 'the **list** of expenses'],
        ['pencil', 'Write one more line', '**add** to the end of the list'],
        ['undo', 'Cross out the last line', 'take the **last one** off'],
        ['calculator', 'Add it all up', 'the **total**, worked out at the end'],
      ],
      terms: [
        ['Command', 'The first word of a line. It says what to do: `add` or `undo`.'],
        ['End of input', 'There is no more line to read. The loop stops there.'],
      ],
    },
    { t: 'viz', algo: 'pl-proj-story-notebook', caption: 'The last amount was a mistake. Who can take it back?' },
    {
      t: 'reason',
      steps: [
        ['What should the program tell me in the end?', 'One number: how much I spent.'],
        ['Then why not keep just that number?', 'Because I make mistakes. To take one back, I must know what it was.'],
        ['So what do I keep?', 'Everything I typed, in order: a list of amounts. The total can be worked out from it at any time.'],
        ['How do I say “add” and “take back”?', 'With the first word of a line. The program reads it and chooses what to do.'],
        ['When is the program over?', 'When no more line comes. Nobody has to say beforehand how many there are.'],
        ['What have I found?', 'Keep the **facts**, work out the **results**. It holds for almost every program that stores something.'],
      ],
    },
    { t: 'viz', algo: 'pl-proj-ledger', caption: 'Type your own amounts.' },
    { t: 'syntax', id: 'commands', title: 'Read until the input ends' },
    {
      t: 'recipe',
      title: 'How the tracker is built, and why in this order',
      steps: [
        ['Read one line, as long as there is one.', 'Nobody tells you beforehand how many expenses will come.'],
        ['Look at the first word.', 'It decides what the rest of the line means.'],
        ['Refuse a bad amount before you keep it.', 'What never gets into the list can’t spoil the total.'],
        ['Change only the list.', 'One place holds the truth, so taking one back is one small line.'],
        ['Work out the total after the loop.', 'Only then has every line had its say.'],
      ],
    },
    {
      t: 'worked',
      title: 'Another month, step by step',
      goal: 'The amounts are 50, 0, 30, −5 and 20. A 0 takes one back, and a number below 0 is refused.',
      algo: 'pl-proj-ledger',
      input: { amounts: '50, 0, 30, -5, 20' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A game of chess',
          ask: 'You want to be able to take moves back. Do you keep the board, or the list of moves?',
          work: ['From the board alone, you can’t see what stood there before.', 'From the moves, you can play the game again, up to any point.', 'To take one back: remove the last move and play the rest again.'],
          answer: 'The moves. The board can be worked out from them, and not the other way round.',
        },
        {
          title: 'The average as well',
          ask: 'Next month you also want the average and the largest amount. What must be changed in what you keep?',
          work: ['The average needs all the amounts, and how many there are: both are in the list.', 'The largest is in there too.'],
          answer: 'Nothing. That is the reward for keeping the facts.',
        },
        {
          title: 'Taking back too much',
          ask: 'In the animation, a 0 is an undo. What happens if the very first line is one?',
          algo: 'pl-proj-ledger',
          input: { amounts: '0, 30, 20' },
          answer: 'There is nothing to take back, so nothing happens. The program must look before it removes.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['The commands you typed', 'Bash, the usual command line on Linux, keeps your last 500 commands in a list, so you can go back to one.'],
        ['Taking a change back', 'Git keeps every saved version of a program, not only the newest.'],
      ],
      avoid: ['You need only the sum and will never look back, as with a million numbers from a meter. Then one running total is enough.'],
    },
    {
      t: 'recap',
      mistakes: [
        ['Keeping only the sum.', 'The first two steps pass. At `undo`, there is nothing to take back.', 'Keep the list, and work the sum out from it.'],
        [
          'Reading a category and an amount on every line.',
          {
            any: 'The line `undo` has only one word, and the program stops there.',
            c: 'After `undo`, the next words land in the wrong variables, and the total is wrong.',
            cpp: 'After `undo`, the next words land in the wrong variables, and the total is wrong.',
            go: 'After `undo`, the next words land in the wrong variables, and the total is wrong.',
            js: 'The amount of `undo` is `undefined`, and the total becomes `NaN`.',
          },
          'Read the first word, and then decide.',
        ],
      ],
      points: ['Read a line, decide, change the list.', 'Every total comes from the list.', 'One small step at a time, and the program works after each.'],
    },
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
    {
      t: 'start',
      title: 'One row for each category',
      scene: 'Forty small payments are on your list: food, bus, tea, food again. A friend asks: what did you spend the most on?',
      before: 'You go through all forty for food, then through all forty for the bus, and so on.',
      trouble: 'Ten categories mean ten walks. And a category you did not think of is never added up.',
      idea: 'Walk through the list **once**. Give each new category a row of its own, and add every amount to its row.',
      like: [
        ['table', 'A sheet with one row per category', { any: 'the **map** from name to sum', c: 'two **arrays**: names and sums', cpp: 'a **list of pairs**: name and sum', rust: 'a **list of pairs**: name and sum' }],
        ['tag', 'The word at the start of a row', 'the **name** you look up'],
        ['coins', 'The number at its end', 'the **sum** so far'],
        ['ordered', 'Copy the rows, the largest first', '**sorting** by the sum'],
      ],
      terms: [
        ['Category', 'What the money was for, such as food or bus.'],
        ['Stable', 'A sort is stable when equal things keep the order they had.'],
        ['Limit', 'The most a category may cost.'],
      ],
    },
    { t: 'viz', algo: 'pl-proj-story-piles', caption: 'Five receipts, three kinds, one walk.' },
    {
      t: 'reason',
      steps: [
        ['What is asked?', 'Which kind cost the most. So I need one sum for each kind.'],
        ['Do I know the kinds beforehand?', 'No. They come up while I read. So the sums can’t be fixed variables.'],
        ['Which picture fits?', 'A pile for each kind. I take a receipt, look at its kind, and put it on its pile.'],
        ['What does the program need for that?', 'A table that finds the sum when I say the kind.'],
        ['What if a kind comes up for the first time?', 'Then it has no row. I give it one, beginning at 0, and add to it as usual.'],
        ['When do I put them in order?', 'At the end. As long as receipts come in, any pile can still become the biggest.'],
      ],
    },
    { t: 'viz', algo: 'pl-proj-report', caption: 'Make tea the largest.' },
    { t: 'syntax', id: 'add', title: 'Add to one category' },
    {
      t: 'recipe',
      title: 'How to add up by category, and why',
      steps: [
        ['Walk through the expenses once.', 'Each belongs to exactly one category, so one walk is enough.'],
        ['Is the category new? Give it a row.', 'There must be something to add to.'],
        ['Add the amount to its row.', 'All sums grow side by side.'],
        ['Sort the finished rows.', 'While amounts still come in, the order can change.'],
        ['Then print them.', 'Working out and showing stay apart, so each can change alone.'],
      ],
    },
    {
      t: 'worked',
      title: 'Six other payments, step by step',
      goal: 'The amounts are now 30, 30, 10, 50, 20 and 5. Watch which row each one goes to.',
      algo: 'pl-proj-report',
      input: { amounts: '30, 30, 10, 50, 20, 5' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Votes for the class trip',
          ask: 'The slips say: sea, hills, sea, zoo, sea, hills. What does the table hold after each slip?',
          work: ['sea is new: 1. hills is new: 1.', 'sea again: 2. zoo is new: 1.', 'sea again: 3. hills again: 2.'],
          answer: 'sea 3, hills 2, zoo 1. The same walk, adding 1 each time in place of an amount.',
        },
        {
          title: 'Which street gets the most post?',
          ask: 'A postman has 500 letters for 30 streets. How many looks with one walk, and how many with a walk for each street?',
          work: ['One walk: each letter once, so 500.', 'A walk for each street: 30 times 500.'],
          answer: '500 against 15,000. The answer is the same.',
        },
        {
          title: 'Two that are equal',
          ask: 'All kinds end at the same sum. Which one is on top?',
          algo: 'pl-proj-report',
          input: { amounts: '10, 20, 30, 15, 20, 25' },
          answer: 'bus, because it came up first. The sort is **stable**: equal ones keep their order.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Databases', 'In SQL, `GROUP BY` makes one row for each group, with its sum beside it.'],
        ['Spreadsheets', 'A pivot table does the same: one row per category, one number for each.'],
      ],
      avoid: ['You want one sum for everything. A plain total needs no rows.', 'Only one category matters. Then skip the others and add.'],
    },
    {
      t: 'recap',
      mistakes: [
        ['Sorting the payments, not the sums.', 'The largest single payment is on top, not the largest category.', 'First add up, then sort the rows.'],
        ['Printing inside the walk.', 'food is printed three times, each time with another sum.', 'Print after the walk, once per row.'],
      ],
      points: ['One walk, one row per category.', 'New: make a row. Known: add to it.', 'Add up first, sort second, print last.', 'Equal sums keep the order they came in.'],
    },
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
    {
      t: 'start',
      title: 'What is a word?',
      scene: 'Your essay may have 500 words, and none should come up too often. You count by hand. Then you change a sentence, and you count again.',
      before: 'Without cleaning, a program cuts the text at its spaces and compares the pieces as they are.',
      trouble: '“The”, “the” and “the,” are three different texts to a computer. One word is counted as three.',
      idea: 'First make the pieces **look alike**: small letters, no marks. Then count them.',
      like: [
        ['scissors', 'Cut the text at its gaps', '**split** at the spaces'],
        ['filter', 'Take off commas and capitals', '**clean** one piece'],
        ['list', 'Note each word you have not seen yet', { any: 'the **set** of different words', c: 'the **array** of different words' }],
      ],
      but: 'Here only a to z count as letters. A word in Hindi would be wiped away whole.',
      terms: [
        ['Piece', 'What stands between two spaces, with its commas and capitals still on it.'],
        ['Clean', 'Here: every letter small, and everything except a to z gone.'],
      ],
    },
    { t: 'viz', algo: 'pl-proj-story-jars', caption: 'One label, one jar. But what is “the same” label?' },
    {
      t: 'reason',
      steps: [
        ['How would I count by hand?', 'I would put a mark beside each word I meet. “The” and “the” get marks on the same line.'],
        ['Would a computer do that?', 'No. It compares sign by sign, and `T` is another sign than `t`.'],
        ['How can I make it see them as the same?', 'I change them until they really are the same: all small, with no comma on them.'],
        ['When do I do that?', 'Before the comparison, at one single place. Then the rest of the program only ever sees clean words.'],
        ['What if nothing is left of a piece?', 'A dash alone becomes an empty text. That is no word, so I leave it out.'],
        ['What do I call this step?', '**Cleaning** the data. In real programs it is often more work than the counting itself.'],
      ],
    },
    { t: 'viz', algo: 'pl-proj-clean', caption: 'Try a text of your own.' },
    {
      t: 'recipe',
      title: 'From a text to words, and why each step',
      steps: [
        ['Cut each line at its spaces.', 'What stands between two gaps may be a word.'],
        ['Make each piece small, and drop what is no letter.', 'Now the same word always looks the same.'],
        ['Is anything left? If not, go on.', 'A lone dash or a number is no word here.'],
        ['Look it up among the words you have.', 'A new one goes in. A known one is only counted.'],
      ],
    },
    {
      t: 'worked',
      title: 'Another text, step by step',
      goal: 'The text is: Tea, tea - Cup! How many different words does it have?',
      algo: 'pl-proj-clean',
      input: { text: 'Tea, tea - Cup!' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Phone numbers',
          ask: 'Are `98765 43210`, `98765-43210` and `+91 9876543210` the same number?',
          work: ['Drop everything that is no digit.', 'That leaves 9876543210 twice, and 919876543210 once.', 'Drop the 91 in front when there are 12 digits.'],
          answer: 'Yes. Clean them once when they come in, then a plain comparison is enough.',
        },
        {
          title: 'Cleaning too much',
          ask: 'We drop everything but a to z. What becomes of “can’t” and of “COVID-19”?',
          work: ['“can’t” becomes `cant`. That will do.', '“COVID-19” becomes `covid`: the number is gone.', 'If the number matters, digits must stay.'],
          answer: 'Cleaning throws something away. Decide what you can do without.',
        },
        {
          title: 'Only marks',
          ask: 'The text is “Sun - sun!”. How many words are there?',
          algo: 'pl-proj-clean',
          input: { text: 'Sun - sun!' },
          answer: 'One. The dash is empty after cleaning, and the two suns are alike.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Counting on Linux', '`wc` prints how many lines, words and bytes a file has.'],
        ['Searching', 'A search engine cleans the words of a page and of your question in the same way, so that they match.'],
        ['Catching spam', 'A filter counts which words come up more often in spam than in other mail.'],
      ],
      avoid: ['Capitals or marks mean something, as in a password.', 'The text is not English. Then ask the language’s own library what a letter is.'],
    },
    {
      t: 'recap',
      mistakes: [
        ['Counting first, cleaning later.', '“The” and “the” already have two counts.', 'Clean each piece before you look it up.'],
        ['Forgetting pieces with nothing left.', 'An empty word turns up in the counts.', 'After cleaning, ask whether anything is left.'],
      ],
      points: ['Cut, clean, check, count: in this order.', 'Two texts are equal only if every character is.', 'What counts as a word is your decision. Make it once, in one function.'],
    },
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
    {
      t: 'start',
      title: 'From counting to finding',
      scene: 'A thick book said something about the sea. Do you read all its pages again, or do you open the list at the back?',
      before: 'Without such a list, every question means reading the whole text from the top.',
      trouble: 'Ten questions, ten long walks. The longer the text, the longer each answer takes.',
      idea: 'Walk through the text **once**, and note for each word the lines it is on. After that, an answer is one look.',
      like: [
        ['book', 'The list at the back of a book', 'the **index**'],
        ['tag', 'A word in that list', 'the **word** you look up'],
        ['pages', 'The page numbers beside it', 'its **list of lines**'],
      ],
      terms: [
        ['Index', 'A list of words, each with the places where it stands.'],
        ['Constant', 'A name for a value that never changes, such as TOP for 3.'],
      ],
    },
    { t: 'viz', algo: 'pl-proj-story-index', caption: 'Turn all the pages for each question, or once for all of them.' },
    {
      t: 'reason',
      steps: [
        ['How do I answer one question?', 'I read the text from the top, and note where the word comes up.'],
        ['And the second question?', 'I read the same text again. It hasn’t changed, so I do the same work twice.'],
        ['Can I do the work before anyone asks?', 'Yes. In one walk I note the lines of **every** word, not only of one.'],
        ['What do I keep for a word?', 'How often it came up, and on which lines. Two things that belong together: a record.'],
        ['How do I find its record quickly?', 'With a map: I say the word, and it leads me to the record.'],
        ['What do I call the whole thing?', 'An **index**, like the one at the back of a book. Every search engine is built on this.'],
      ],
    },
    { t: 'viz', algo: 'pl-proj-index', caption: 'Type your own words. A / starts a new line.' },
    {
      t: 'recipe',
      title: 'How to build an index, and why',
      steps: [
        ['Number the lines as you read them.', 'The number is the place you will note.'],
        ['Look the word up. Is it new?', 'A new word starts with a count of 0 and no lines.'],
        ['Add 1 to its count.', 'Every time it comes up counts.'],
        ['Note the line, if it is not noted yet.', 'A word twice on one line is still on one line.'],
        ['Choose what to print at the end.', 'Only then are the counts final.'],
      ],
    },
    {
      t: 'worked',
      title: 'Another text, step by step',
      goal: 'Three lines: “tea cup”, “tea tea” and “cup”. How often does each word come up, and where?',
      algo: 'pl-proj-index',
      input: { text: 'tea cup / tea tea / cup' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Which films is she in?',
          ask: 'You have 1000 films, each with its actors. You want to know the films of one actor, again and again.',
          work: ['Go through the films once.', 'For each actor in a film, add the film to the list of that actor.', 'Now one look gives you all of them.'],
          answer: 'You turned “film to actors” round into “actor to films”. That is what an index is.',
        },
        {
          title: 'Is it always worth it?',
          ask: 'You look for one word, one time, in a short text. Do you build an index?',
          work: ['Building it means reading everything once.', 'Searching means reading everything once, too.', 'With one question there is nothing to win.'],
          answer: 'No. It pays from the second question on.',
        },
        {
          title: 'The same word again and again',
          ask: 'The lines are “tea tea”, “tea” and “cup”. How often is tea counted, and how many lines does it get?',
          algo: 'pl-proj-index',
          input: { text: 'tea tea / tea / cup' },
          answer: 'Three times, on two lines. The count and the lines answer different questions.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Search in a database', 'PostgreSQL can keep one entry for each word, with a list of the places where it stands.'],
        ['Search engines', 'They look your words up in an index they made before you asked.'],
      ],
      avoid: ['You search a short text once. Reading it through is quicker than building a list.', 'The text changes all the time. Then the index has to change with it.'],
    },
    {
      t: 'recap',
      mistakes: [
        ['Counting the first line of the input as text.', 'Every line number is one too high.', 'It holds the words to leave out. Start counting after it.'],
        ['Building the index again for every question.', 'Each answer is as slow as reading the text.', 'Build it once, then only look things up.'],
      ],
      points: ['One walk fills the counts and the places.', 'A line is noted once for each word.', 'Work first, questions later: then answers are quick.'],
    },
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
    {
      t: 'start',
      title: 'A room on squared paper',
      scene: 'A vacuum robot is told: east, east, south. After one step there is a wall. How does it know that it can’t go on?',
      before: 'Without a map, the program needs a question for every single wall: in row 1, column 4, don’t go east.',
      trouble: 'Move one wall, and you have to rewrite the program.',
      idea: 'Write the room down as a **grid** of characters. Then one question fits every wall: what stands on the next place?',
      like: [
        ['grid', 'Squared paper', 'the **grid**, a list of rows'],
        ['place', 'Where you stand', 'a **row** and a **column**'],
        ['route', 'One step north', 'row − 1, the same column'],
        ['cone', 'A wall', 'the character `#`'],
      ],
      but: 'In a maths graph, up means more. In a grid, row 0 is at the top, so north means less.',
      terms: [
        ['Place', 'Two numbers: the row and the column.'],
        ['Direction', 'Two numbers as well: how much the row and the column change.'],
      ],
    },
    { t: 'viz', algo: 'pl-proj-story-robot', caption: 'One robot knows a sentence by heart. The other one looks.' },
    {
      t: 'reason',
      steps: [
        ['What does the robot have to know?', 'Where it is, and what is around it.'],
        ['Can I write a rule for every wall?', 'For this room, yes. For the next room, all over again.'],
        ['What do all these rules have in common?', 'Each asks: is there a wall on the next place? Only the place is different.'],
        ['So where do the walls go?', 'Into data: a grid of characters, one for each place. The rule stays in the code, once.'],
        ['How do I say “the next place”?', 'My row and column, plus a small change: east is column + 1, south is row + 1.'],
        ['And at the rim of the map?', 'There may be no next place. So I first ask “is it on the map?”, and only then “is it free?”'],
      ],
    },
    { t: 'viz', algo: 'pl-proj-walk', caption: 'Can you get both coins?' },
    {
      t: 'recipe',
      title: 'How one move works, and why',
      steps: [
        ['Turn the letter into two numbers.', 'Then one line of code does all four directions.'],
        ['Work out the next place, but don’t go yet.', 'It may be a wall, or lie outside the map.'],
        ['Is it on the map?', 'Ask this first: outside the map there is nothing to look at.'],
        ['Is it free?', 'Only now can you look at the character there.'],
        ['Then move.', 'A lost move has changed nothing, so there is nothing to put right.'],
      ],
    },
    {
      t: 'worked',
      title: 'Another walk, step by step',
      goal: 'The same map with the moves w, s, e, s and e. Which of them are lost?',
      algo: 'pl-proj-walk',
      input: { moves: 'wsese' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A knight on a chessboard',
          ask: 'A knight on row 0, column 1 goes 2 one way and 1 the other. Which of its 8 moves stay on the board?',
          work: ['Up is impossible: the rows −1 and −2 don’t exist.', 'Two down, one to the side: (2, 0) and (2, 2).', 'One down, two to the side: (1, 3), but not (1, −1).'],
          answer: 'Three. It is the same question for each: is the next place on the board?',
        },
        {
          title: 'A theatre',
          ask: 'The seats are a grid, with x for taken. Is there a pair of free seats side by side?',
          work: ['Go through all places.', 'For each free one, look at the place to the east.', 'On the last column there is none: ask that first.'],
          answer: 'The same two questions as in the game: on the map? free?',
        },
        {
          title: 'Off the map',
          ask: 'You start in the corner at the top left. The moves are n, n and w. Where does the walk end?',
          algo: 'pl-proj-walk',
          input: { moves: 'nnw' },
          answer: 'Where it began. All three moves are lost, and nothing has to be put right.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Robots', 'ROS, a toolkit for robots, keeps a room as a grid. A cell also says when nobody knows.'],
        ['Board games', 'A chess board is 8 rows of 8 squares, so a program can keep it as a grid.'],
      ],
      avoid: ['Towns and roads. In a grid only neighbours are joined, and a road can lead anywhere.', 'A huge map that is nearly empty. Keep only the places where something stands.'],
    },
    {
      t: 'recap',
      mistakes: [
        ['Moving first, asking later.', 'You stand in the wall and have to find the way back.', 'Work out the next place, ask, then move.'],
        ['Mixing up row and column.', 'You say south, and the player goes east.', 'Row first, then column, everywhere in the program.'],
      ],
      points: ['A place is a row and a column. A direction is a change of both.', 'First the edge, then the wall, then the step.', 'New walls change the map, never the program.'],
    },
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
  plainWords: ['key'],
  blocks: [
    {
      t: 'start',
      title: 'When two rules meet',
      scene: 'A cave has one door, one key and one way out. Your lamp has oil for six steps. With the last drop you reach the way out. Did you win?',
      before: 'Without thinking about the order, you write each rule where it comes to mind.',
      trouble: 'Sooner or later two rules fit the same step. Then the one that stands first wins, and nobody decided that.',
      idea: 'Note what the game must **remember**, and decide the **order** of the questions. Then every step has one clear result.',
      like: [
        ['key', 'The key in your pocket', 'a variable that says **yes or no**'],
        ['door', 'The door', 'a wall, until you have the key'],
        ['steps', 'The steps you have walked', 'a **counter**, compared with the oil'],
        ['flag', 'How it ended', 'a word: `inside`, `out` or `dark`'],
      ],
      terms: [
        ['State', 'Everything the program remembers from one step to the next.'],
        ['Turn', 'One round of the loop: one move, and all it causes.'],
      ],
    },
    { t: 'viz', algo: 'pl-proj-story-oil', caption: 'One walk, two judges, and two questions in another order.' },
    {
      t: 'reason',
      steps: [
        ['What has to be remembered from step to step?', 'Where I am, the steps so far, and whether I have the key. Not more.'],
        ['Why is that worth writing down?', 'It is all the program knows. If something is missing there, no rule can ask about it.'],
        ['What happens in one step?', 'Several things: I move, I pick something up, the oil goes down, the game may end.'],
        ['Can two rules fit at the same time?', 'Yes. With the last drop I reach the way out: “no oil” and “out” are both true.'],
        ['Who decides then?', 'The rule that stands first in the code. So the order is a decision, and I want to make it myself.'],
        ['How do I make sure that it stays so?', 'With a test for exactly that moment: oil for six steps, way out on the sixth.'],
      ],
    },
    { t: 'viz', algo: 'pl-proj-lamp', caption: 'Is oil for 5 steps enough?' },
    {
      t: 'recipe',
      title: 'The order of the questions, and why',
      steps: [
        ['Can the next place be entered?', 'A bump is no step, so it must not use oil.'],
        ['Move, and count the step.', 'From here on, the step has happened.'],
        ['What do you stand on: a coin, the key, the way out?', 'The way out ends the game, even with the last drop.'],
        ['Is the oil used up?', 'This comes last, because reaching the way out should win.'],
      ],
    },
    {
      t: 'worked',
      title: 'Less oil, step by step',
      goal: 'The same cave, with oil for only 4 steps. Where does it get dark?',
      algo: 'pl-proj-lamp',
      input: { oil: '4' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A lift',
          ask: 'The doors are closing. Someone presses “open”, and someone else has pressed floor 5. What comes first?',
          work: ['State: the floor, the doors, and the buttons pressed.', '“Open” and “go to 5” both fit now.', 'Going off with somebody in the door is dangerous.'],
          answer: 'Open first. Where safety is at stake, its question stands on top.',
        },
        {
          title: 'A discount and a voucher',
          ask: 'A cart of 1000 rupees gets 10% off and a voucher of 100. In which order?',
          work: ['First 10% off: 900. Then the voucher: 800.', 'First the voucher: 900. Then 10% off: 810.'],
          answer: '800 or 810. Both are right sums, so the shop has to decide. The code will do one of the two in any case.',
        },
        {
          title: 'Exactly enough',
          ask: 'The way takes 5 steps. What happens with oil for exactly 5?',
          algo: 'pl-proj-lamp',
          input: { oil: '5' },
          answer: 'You are out. The way out is asked before the oil, so the last drop is enough.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Firewalls', 'They go through their rules from the top. A rule that says “drop” ends the search at once.'],
        ['Connections', 'A TCP connection is always in one named state, such as LISTEN or ESTABLISHED.'],
      ],
      avoid: ['Rules that can never meet. Any order works, so take the one that reads best.', 'A value you can work out from others. Remember it as well, and one day the two disagree.'],
    },
    {
      t: 'recap',
      mistakes: [
        ['Counting the step before you ask about the place.', 'Bumping into the door uses up oil.', 'Count after the move.'],
        ['Letting the loop go on after the end.', 'The player walks on in the dark.', 'Leave the loop as soon as the game is won or lost.'],
      ],
      points: ['State is what the next step needs to know.', 'When two rules meet, their order decides. Choose it.', 'Win, lose, still inside: each ending has its own word.'],
    },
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
