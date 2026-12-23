import type { Page } from '@/learn/types'

/*
 * Iterating and transforming, in the seven-beat format (../AUTHORING.md): the
 * shared words. Everything written in a language is in in/<language>.ts.
 */

const protocol: Page = {
  id: 'protocol',
  title: 'What a for-each loop does',
  summary: 'It asks “next?” until nothing is left.',
  blocks: [
    { t: 'viz', algo: 'pl-it-next', caption: 'Three items. Count the questions.' },
    { t: 'syntax', id: 'next', title: 'The loop, by hand' },
    {
      t: 'lab',
      id: 'by-hand',
      title: 'Count the questions',
      ask: { q: 'The list holds 10, 20, 30. How often does the loop have to ask?', options: ['2 times', '3 times', '4 times'], answer: 2, miss: ['Three items need at least three questions.', 'After 30, the loop doesn’t know yet that it is over.', ''], why: 'Three questions bring the three items. The fourth finds out that it is over.' },
    },
    { t: 'breakit', id: 'while-walking', title: 'Two evens to drop', say: 'The list is 1, 2, 4, 5. It should drop 2 and 4, and print 1 and 5.' },
    { t: 'arrange', id: 'skip-first', title: 'Skip the first one', goal: 'The list is 99, 5, 8. Take the first item off by hand, and print the rest: 5, 8.' },
    {
      t: 'make',
      id: 'groups',
      title: 'A number says how many follow',
      task: 'The program has read a list of numbers. The first one says how many belong to the first group, then comes that group, then the next “how many”, and so on. Print the sum of each group on its own line.',
      tests: [
        { input: '2 5 6 3 1 1 1\n', output: '11\n3\n' },
        { input: '1 7\n', output: '7\n' },
        { input: '0 2 4 4\n', output: '0\n8\n' },
        { input: '3 1 2 3 0 1 9\n', output: '6\n0\n9\n' },
      ],
      hints: ['One walk over the list, but two places in the code that take the next number.', 'The outer loop takes a “how many”. The inner loop takes that many numbers and adds them.', 'Both must move the **same** iterator or position. Then the outer loop goes on where the inner one stopped.'],
      slips: [
        { id: 'counts-itself', out: ['13\n6\n', '8\n', '0\n10\n', '9\n0\n10\n'], say: 'Each sum is too large by the “how many”. That number doesn’t belong to the group.' },
        { id: 'one-group', out: ['11\n', '7\n', '0\n', '6\n'], say: 'The first group is right. What starts where it ends?' },
        { id: 'runs-on', out: ['11\n14\n', '7\n', '0\n8\n', '6\n6\n15\n'], say: 'Each sum still holds the groups before it. When should it start at 0 again?' },
        { id: 'no-empty', out: ['11\n3\n', '7\n', '8\n', '6\n9\n'], say: 'An empty group has no line. It is a group too, and its sum is 0.' },
      ],
    },
    {
      t: 'bridge',
      id: 'next',
      title: 'Asking for the next one in another language',
      rows: [
        { id: 'get', name: 'Start walking' },
        { id: 'next', name: 'The next item' },
        { id: 'none', name: 'Nothing left' },
        { id: 'each', name: 'All of it, in short' },
      ],
    },
    { t: 'check', ids: ['it-pro-asks', 'it-pro-used', 'it-pro-over', 'it-pro-two'] },
    {
      t: 'deeper',
      title: 'Why it is built this way',
      blocks: [
        {
          t: 'md',
          md: `The loop never learns *what* it walks over. A list, a map, the lines of a file, numbers from the network: whatever can answer “next?” fits into the same loop. This is one of the patterns in *Design Patterns* by Gamma, Helm, Johnson and Vlissides, where it is called Iterator.

An iterator only goes forward. When it is used up, get a new one from the list.`,
        },
      ],
    },
  ],
}

const combine: Page = {
  id: 'combine',
  title: 'Side by side',
  summary: 'Two lists, one walk, and sorting whole pairs.',
  blocks: [
    { t: 'viz', algo: 'pl-it-zip', caption: 'Three names, four marks. What happens to the 60?' },
    { t: 'syntax', id: 'pairs', title: 'The position, and the partner' },
    {
      t: 'lab',
      id: 'ranked',
      title: 'Best mark first',
      ask: { q: 'ravi has 78, asha 91 and meena 85. Which is the second line?', options: ['2. asha 91', '2. meena 85', '2. ravi 78', '2. meena 91'], answer: 1, miss: ['91 is the best mark, so asha is on line 1.', '', '78 is the lowest, so ravi is last.', 'A pair moves as a whole. meena keeps her own 85.'], why: 'Whole pairs are sorted, so meena keeps her 85. The number in front is counted while printing.' },
    },
    { t: 'breakit', id: 'lost-pair', title: 'Who is best?', say: 'ravi has 78 and asha has 91. It should print asha 91.' },
    { t: 'arrange', id: 'bill', title: 'What does it cost?', goal: 'The prices are 2 and 5, the amounts 3 and 4. Print the whole bill: 26.' },
    {
      t: 'make',
      id: 'winners',
      title: 'The ranking',
      task: 'The program has read `n` names and then `n` marks. Print one line for each name, best mark first: the place, a space and the name. With equal marks, the one who came first in the input stays first.',
      tests: [
        { input: '3\nravi asha meena\n78 91 85\n', output: '1 asha\n2 meena\n3 ravi\n' },
        { input: '3\ntom ann bob\n5 9 5\n', output: '1 ann\n2 tom\n3 bob\n' },
        { input: '1\nsolo\n0\n', output: '1 solo\n' },
        { input: '4\na b c d\n1 1 1 1\n', output: '1 a\n2 b\n3 c\n4 d\n' },
      ],
      hints: ['Make pairs of name and mark first.', 'Sort the pairs by mark, largest first. Use a sort that is **stable**: it leaves equal ones in their old order.', 'Count the places while you print. They start at 1.'],
      slips: [
        { id: 'worst-first', out: ['1 ravi\n2 meena\n3 asha\n', '1 tom\n2 bob\n3 ann\n', '1 solo\n', '1 a\n2 b\n3 c\n4 d\n'], say: 'The lowest mark stands on top. Turn the comparison around.' },
        { id: 'from-zero', out: ['0 asha\n1 meena\n2 ravi\n', '0 ann\n1 tom\n2 bob\n', '0 solo\n', '0 a\n1 b\n2 c\n3 d\n'], say: 'The order is right. But nobody wins place 0.' },
        { id: 'ties-turned', out: ['1 asha\n2 meena\n3 ravi\n', '1 ann\n2 bob\n3 tom\n', '1 solo\n', '1 d\n2 c\n3 b\n4 a\n'], say: 'tom and bob both have 5, and tom came first. Your sort turned equal ones around.' },
        { id: 'marks-alone', out: ['1 ravi\n2 asha\n3 meena\n', '1 tom\n2 ann\n3 bob\n', '1 solo\n', '1 a\n2 b\n3 c\n4 d\n'], say: 'The names stand as they came in. Sorting the marks alone does not move the names: keep each pair together.' },
      ],
    },
    {
      t: 'bridge',
      id: 'pairs',
      title: 'Side by side in another language',
      rows: [
        { id: 'index', name: 'Position and item' },
        { id: 'zip', name: 'Two lists together' },
        { id: 'sort', name: 'Sort, largest first' },
        { id: 'back', name: 'Walk backwards' },
      ],
    },
    { t: 'check', ids: ['it-cmb-zip', 'it-cmb-place', 'it-cmb-stable', 'it-cmb-order'] },
  ],
}

const comprehensions: Page = {
  id: 'comprehensions',
  title: 'Filter, map, reduce',
  summary: 'Keep some, change each, add them up.',
  blocks: [
    { t: 'viz', algo: 'pl-it-ride', caption: 'Follow the 4. Then follow the 5.' },
    { t: 'syntax', id: 'chain', title: 'Three stations in a line' },
    {
      t: 'lab',
      id: 'odd-squares',
      title: 'The odd ones, squared',
      ask: { q: 'The numbers are 1 to 5. Keep the odd ones, square them, add them up. What comes out?', options: ['9', '35', '55', '81'], answer: 1, miss: ['That is 1 + 3 + 5, without the squares.', '', 'That adds the squares of 2 and 4 too.', '9 × 9 adds first and squares last.'], why: '1, 3 and 5 pass. Their squares are 1, 9 and 25, together 35.' },
    },
    { t: 'breakit', id: 'wrong-order', title: 'Odd ones, doubled', say: 'From 1 to 5, keep the odd numbers, double them and add them up. It should print 18.' },
    { t: 'arrange', id: 'letters', title: 'Only the long words', goal: 'The words are go, rust, c and java. Count the letters of those longer than 2. Print 8.' },
    {
      t: 'make',
      id: 'sale',
      title: 'Ten off',
      task: 'The program has read a list of prices. Leave out every price below 100. Take 10 off each of the others. Print the new prices, one on each line, and then `total` with a space and their sum.',
      tests: [
        { input: '250 80 100\n', output: '240\n90\ntotal 330\n' },
        { input: '20 30\n', output: 'total 0\n' },
        { input: '100\n', output: '90\ntotal 90\n' },
        { input: '99 101 105\n', output: '91\n95\ntotal 186\n' },
      ],
      hints: ['Three stations: filter, map, reduce. Which is which here?', 'Filter first. A price of 105 stays, even though it is 95 afterwards.', 'Keep the new prices in a list. You need it twice: to print and to add.'],
      slips: [
        { id: 'old-sum', out: ['240\n90\ntotal 350\n', 'total 0\n', '90\ntotal 100\n', '91\n95\ntotal 206\n'], say: 'The total adds the old prices. Which prices did you print?' },
        { id: 'sale-first', out: ['240\ntotal 240\n', 'total 0\n', 'total 0\n', 'total 0\n'], say: '101 is gone. Do you compare with 100 before or after taking off 10?' },
        { id: 'above-only', out: ['240\ntotal 240\n', 'total 0\n', 'total 0\n', '91\n95\ntotal 186\n'], say: 'A price of exactly 100 is missing. Is 100 below 100?' },
        { id: 'used-up', out: ['240\n90\ntotal 0\n', 'total 0\n', '90\ntotal 0\n', '91\n95\ntotal 0\n'], say: 'The prices are right, but the total is 0. A generator can be walked only once, and printing used it up.', langs: ['python'] },
      ],
    },
    {
      t: 'bridge',
      id: 'chain',
      title: 'The same line in another language',
      rows: [
        { id: 'keep', name: 'Filter: keep some' },
        { id: 'change', name: 'Map: change each' },
        { id: 'fold', name: 'Reduce: many to one' },
        { id: 'collect', name: 'A new list out of it' },
      ],
    },
    { t: 'check', ids: ['it-ride-sum', 'it-ride-empty', 'it-com-read', 'it-com-which'] },
    {
      t: 'deeper',
      title: 'Line or loop?',
      blocks: [
        {
          t: 'md',
          md: `Both are right. A line of stations says *what* you want, and each station can be read alone. A loop is better when a step must leave early, change two things at once, or needs its neighbours.

A good test: read the line aloud. “The odd ones, squared, added up.” If you run out of breath, write the loop, or give a station a name.`,
        },
      ],
    },
  ],
}

const pipelines: Page = {
  id: 'pipelines',
  title: 'Just enough work',
  summary: 'Stop at the answer, even in an endless list.',
  blocks: [
    { t: 'viz', algo: 'pl-it-lazy', caption: 'Now type eager and run it again. Compare the work.' },
    { t: 'syntax', id: 'lazy', title: 'An endless line' },
    {
      t: 'lab',
      id: 'first-over',
      title: 'The first odd square above 50',
      ask: { q: 'The numbers 1, 2, 3, … never end. How many of them does the program look at?', options: ['All of them: it never ends', '50', '9', '5'], answer: 2, miss: ['The source never ends, but the asking does.', '50 is the limit for the square, not a count.', '', '5 × 5 is 25, still below 50.'], why: '9 × 9 = 81 is the first odd square above 50. Nobody asks for the 10.' },
    },
    { t: 'breakit', id: 'never-runs', title: 'One, two, three, done', say: 'It should print 1, 2, 3 and then done.' },
    { t: 'arrange', id: 'sevens', title: 'The first three', goal: 'Start with all numbers from 1. Print the first three that 7 divides: 7, 14, 21.' },
    {
      t: 'make',
      id: 'mirror',
      title: 'Mirror numbers',
      task: 'The program has read `n` and `k`. A mirror number reads the same from both ends, like 7 or 121. Print the first `k` mirror numbers above `n`, one on each line.',
      tests: [
        { input: '10 3\n', output: '11\n22\n33\n' },
        { input: '99 2\n', output: '101\n111\n' },
        { input: '5 1\n', output: '6\n' },
        { input: '8 4\n', output: '9\n11\n22\n33\n' },
        { input: '1000 2\n', output: '1001\n1111\n' },
      ],
      hints: ['You can’t know how far you must go. So start at `n + 1` with no end.', 'Is a number a mirror? Turn it round and compare the two.', 'Count the ones you have printed. Stop when it is `k`.'],
      slips: [
        { id: 'n-too', out: ['11\n22\n33\n', '99\n101\n', '5\n', '8\n9\n11\n22\n', '1001\n1111\n'], say: 'The numbers should be above n. Yours may be n itself.' },
        { id: 'k-tries', out: ['11\n', '101\n', '6\n', '9\n11\n', '1001\n'], say: 'You look at k numbers and keep the mirrors. Keep k mirrors instead.' },
        { id: 'one-too-many', out: ['11\n22\n33\n44\n', '101\n111\n121\n', '6\n7\n', '9\n11\n22\n33\n44\n', '1001\n1111\n1221\n'], say: 'One mirror number too many. Do you count before or after you print?' },
        { id: 'ends-only', out: ['11\n22\n33\n', '101\n111\n', '6\n', '9\n11\n22\n33\n', '1001\n1011\n'], say: '1011 is not a mirror number. Its two ends match. Do you look at what lies between them?' },
      ],
    },
    {
      t: 'bridge',
      id: 'lazy',
      title: 'Lazy or eager in another language',
      rows: [
        { id: 'endless', name: '1, 2, 3, … for ever' },
        { id: 'usual', name: 'The usual line' },
        { id: 'first', name: 'The first that fits' },
        { id: 'take', name: 'Only the first 3' },
      ],
    },
    { t: 'check', ids: ['it-pip-count', 'it-pip-first', 'it-pip-asks', 'it-pip-endless'] },
    {
      t: 'deeper',
      title: 'The price of being lazy',
      blocks: [
        {
          t: 'md',
          md: `A lazy step runs *later* than it is written, and maybe never. So don’t print or change things inside one. Someone who only reads the line can’t tell when that happens.

If you need the results twice, build a list once. A lazy line does its work again each time, or is used up after the first.`,
        },
      ],
    },
  ],
}

const generators: Page = {
  id: 'generators',
  title: 'A function that pauses',
  summary: 'It hands out one value and waits.',
  blocks: [
    { t: 'viz', algo: 'pl-it-gen', caption: 'Each number is the sum of the two before. When is it worked out?' },
    { t: 'syntax', id: 'gen', title: 'One value at a time' },
    {
      t: 'lab',
      id: 'fib',
      title: 'A loop without an end',
      ask: { q: 'The sequence inside never ends. What does the program do?', options: ['It runs for ever', 'It takes what it needs and ends', 'It stops with an error'], answer: 1, miss: ['It would, if someone asked for ever. The program stops asking.', '', 'Stopping early is normal. Nothing has gone wrong.'], why: 'A value is worked out only when someone asks. After the last question, nothing runs any more.' },
    },
    { t: 'breakit', id: 'ask-twice', title: 'Ask twice', say: 'It takes two numbers from the sequence 0, 1, 1, 2, … and should print 0, then 1.' },
    { t: 'arrange', id: 'down', title: 'Counting down', goal: 'Write a sequence that counts down to 1. Started at 3, it prints 3, 2, 1.' },
    {
      t: 'make',
      id: 'turns',
      title: 'Taking turns',
      task: 'The program has read `a` and `b`. Each starts a sequence: after an even x comes x / 2, after an odd x 3x + 1, and 1 is the last. Print from the two in turn. When one is over, the other goes on.',
      tests: [
        { input: '3 2\n', output: '3\n2\n10\n1\n5\n16\n8\n4\n2\n1\n' },
        { input: '1 1\n', output: '1\n1\n' },
        { input: '2 5\n', output: '2\n5\n1\n16\n8\n4\n2\n1\n' },
        { input: '1 4\n', output: '1\n4\n2\n1\n' },
      ],
      hints: ['Write one sequence that hands out one number each time. Then start it **twice**, from a and from b.', 'Each of the two remembers its own x. Taking from one does not move the other.', 'Go round while at least one of them still has a number. Ask each, and print only if something came.'],
      slips: [
        { id: 'one-by-one', out: ['3\n10\n5\n16\n8\n4\n2\n1\n2\n1\n', '1\n1\n', '2\n1\n5\n16\n8\n4\n2\n1\n', '1\n4\n2\n1\n'], say: 'The first sequence runs to its end before the second begins. Ask them in turn.' },
        { id: 'stop-together', out: ['3\n2\n10\n1\n', '1\n1\n', '2\n5\n1\n16\n', '1\n4\n'], say: 'When one is over, everything stops. The other one should go on.' },
        { id: 'prints-None', out: ['3\n2\n10\n1\n5\nNone\n16\nNone\n8\nNone\n4\nNone\n2\nNone\n1\nNone\n', '1\n1\n', '2\n5\n1\n16\nNone\n8\nNone\n4\nNone\n2\nNone\n1\n', '1\n4\nNone\n2\nNone\n1\n'], say: 'None stands where a sequence is already over. Print only when something came.', langs: ['python'] },
        { id: 'no-last-one', out: ['3\n2\n10\n5\n16\n8\n4\n2\n', '', '2\n5\n16\n8\n4\n2\n', '4\n2\n'], say: 'The 1 at the end of each sequence is missing. It is handed out too, and then the sequence is over.' },
      ],
    },
    {
      t: 'bridge',
      id: 'gen',
      title: 'Pausing in another language',
      rows: [
        { id: 'write', name: 'Write one' },
        { id: 'hand', name: 'Hand out a value' },
        { id: 'keep', name: 'Where it remembers' },
        { id: 'end', name: 'Say “no more”' },
      ],
    },
    { t: 'check', ids: ['it-gen-call', 'it-gen-take', 'it-gen-rounds', 'it-gen-keep'] },
    {
      t: 'deeper',
      title: 'A file bigger than your memory',
      blocks: [
        {
          t: 'md',
          md: `Lines of a file usually come this way: one is read, handed out and forgotten before the next. So a program can go through a file of 100 GB and keep only one line in memory.

Read all lines into a list first, and you need room for all of them.`,
        },
      ],
    },
    {
      t: 'deeper',
      title: 'Our sources for iteration',
      blocks: [
        {
          t: 'md',
          md: `Explained in our own words, from:

- Harold Abelson and Gerald Jay Sussman, *Structure and Interpretation of Computer Programs*, 2nd edition, section 3.5: lists that are made as you go.
- Luciano Ramalho, *Fluent Python*, 2nd edition, chapter 17: iterators and generators.
- Joshua Bloch, *Effective Java*, 3rd edition, item 45: when a stream helps, and when a loop is clearer.
- The official pages: [Python](https://docs.python.org/3/howto/functional.html), [Java](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/package-summary.html), [JavaScript](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Iterators_and_generators), [C++](https://cppreference.com/cpp/ranges), [Go](https://go.dev/blog/range-functions), [Rust](https://doc.rust-lang.org/book/ch13-02-iterators.html).`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [protocol, combine, comprehensions, pipelines, generators]
