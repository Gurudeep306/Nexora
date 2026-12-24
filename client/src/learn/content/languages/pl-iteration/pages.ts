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
    {
      t: 'start',
      title: 'What does “for each” do?',
      scene: 'A waiter brings the plates one at a time. After each you say “next, please”. Some time the waiter says “that was all”, and you stop asking.',
      before: 'You could count positions: 0, 1, 2, up to the length.',
      trouble: 'Not everything has positions. A set has none, and for a file you don’t know the length.',
      idea: 'Ask for **the next one**, again and again, until the answer is “nothing left”. You needn’t know how the things are kept.',
      like: [
        ['person', 'The waiter', 'the **iterator**: it knows where it is'],
        ['question', '“Next, please”', { any: 'asking for the **next** item', c: '`it++`, one step further' }],
        ['flag', '“That was all”', { any: 'the **end**', c: '`it` has reached `end`' }],
      ],
      terms: [
        ['Iterator', 'Something that hands out items one by one and remembers where it is.'],
      ],
    },
    { t: 'viz', algo: 'pl-it-next', caption: 'Three items. Count the questions.' },
    { t: 'syntax', id: 'next', title: 'The loop, by hand' },
    {
      t: 'recipe',
      title: 'What the loop does for you',
      steps: [
        ['Get an iterator.', 'It stands before the first item, and nothing is handed out yet.'],
        ['Ask for the next item.', 'The iterator moves on by itself.'],
        ['Is there none left? Stop.', 'So there is always one question more than items.'],
        ['Otherwise do your work, and ask again.', 'The list itself stays as it was.'],
      ],
    },
    {
      t: 'worked',
      title: 'Two items, three questions',
      goal: 'Count how often “next?” is asked.',
      algo: 'pl-it-next',
      input: { xs: '7 4' },
    },
    {
      t: 'lab',
      id: 'by-hand',
      title: 'Count the questions',
      ask: { q: 'The list holds 10, 20, 30. How often does the loop have to ask?', options: ['2 times', '3 times', '4 times'], answer: 2, miss: ['Three items need at least three questions.', 'After 30, the loop doesn’t know yet that it is over.', ''], why: 'Three questions bring the three items. The fourth finds out that it is over.' },
    },
    {
      t: 'use',
      good: [
        ['Every for-each loop', 'It asks these questions behind the scenes.'],
        ['Reading a file', 'Line after line, without knowing how many there are.'],
      ],
      avoid: [
        'You need the position, or want to go backwards. Then count positions yourself.',
      ],
    },
    { t: 'breakit', id: 'while-walking', title: 'Two evens to drop', say: 'The list is 1, 2, 4, 5. It should drop 2 and 4, and print 1 and 5.' },
    {
      t: 'recap',
      mistakes: [
        ['Using the same iterator for a second walk.', 'Nothing comes: it stands at the end.', 'Get a new one for each walk.'],
        ['Asking twice in one round.', 'Every second item is missing from your work.', 'Ask once, and keep the item in a variable.'],
      ],
      points: [
        'Ask, use, ask again, until nothing is left.',
        'One more question than items.',
        'An iterator is used up after one walk.',
        'Don’t change the list while you walk.',
      ],
    },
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
    {
      t: 'start',
      title: 'Names here, marks there',
      scene: 'One sheet has the names, another the marks, both in the same order. You lay them side by side and read across: Asha, 91.',
      before: 'You could walk over the names, then over the marks.',
      trouble: 'Then you have the names, and later the marks, and nothing that says who has which.',
      idea: 'Walk over **both at once**. Each step gives a pair, and the pair stays together from then on.',
      like: [
        ['pages', 'Two sheets side by side', 'the **two lists**'],
        ['link', 'Name and mark on one line', 'a **pair**'],
        ['flag', 'The shorter sheet ends', 'the walk **stops** there'],
      ],
    },
    { t: 'viz', algo: 'pl-it-zip', caption: 'Three names, four marks. What happens to the 60?' },
    { t: 'syntax', id: 'pairs', title: 'The position, and the partner' },
    {
      t: 'recipe',
      title: 'How to combine two lists',
      steps: [
        ['Check that both have the same order.', 'The position is all that joins them.'],
        ['Walk with one position for both.', { any: 'Your language has a tool that hands you the pairs.', c: '`names[i]` and `marks[i]` belong together.', cpp: '`names[i]` and `marks[i]` belong together.', java: '`names[i]` and `marks[i]` belong together.', go: '`names[i]` and `marks[i]` belong together.', js: '`names[i]` and `marks[i]` belong together.' }],
        ['Decide what happens when one is longer.', 'The rest has no partner. Usually you stop.'],
        ['Want to sort? Sort the pairs.', 'If you sort only the marks, every name gets somebody else’s.'],
      ],
    },
    {
      t: 'worked',
      title: 'Two names, three marks',
      goal: 'Who gets the third mark?',
      algo: 'pl-it-zip',
      input: { a: 'pen cup', b: '5 9 2' },
    },
    {
      t: 'lab',
      id: 'ranked',
      title: 'Best mark first',
      ask: { q: 'ravi has 78, asha 91 and meena 85. Which is the second line?', options: ['2. asha 91', '2. meena 85', '2. ravi 78', '2. meena 91'], answer: 1, miss: ['91 is the best mark, so asha is on line 1.', '', '78 is the lowest, so ravi is last.', 'A pair moves as a whole. meena keeps her own 85.'], why: 'Whole pairs are sorted, so meena keeps her 85. The number in front is counted while printing.' },
    },
    {
      t: 'use',
      good: [
        ['Rankings', 'Sort the pairs by marks, then number them.'],
        ['Bills', 'Price times amount, line by line, then the total.'],
      ],
      avoid: [
        'Name and mark come from the same place. Keep them together from the start, as one thing with two parts.',
      ],
    },
    { t: 'breakit', id: 'lost-pair', title: 'Who is best?', say: 'ravi has 78 and asha has 91. It should print asha 91.' },
    {
      t: 'recap',
      mistakes: [
        ['Taking the longer list as the limit.', { any: 'The program asks for a partner that isn’t there.', js: 'The last ones get `undefined` as a partner.', python: 'With positions: an error. `zip` stops by itself.' }, 'Stop at the shorter one.'],
        ['Losing the places after a filter.', 'You drop one name, and all the marks behind belong to the wrong one.', 'Pair first, filter afterwards.'],
      ],
      points: [
        'One position for both lists.',
        'The shorter list ends the walk.',
        'Sort pairs, never one list alone.',
        'Pair first, then sort or filter.',
      ],
    },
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
    {
      t: 'start',
      title: 'Three jobs that always come back',
      scene: 'Mangoes run along a belt. One worker takes out the bad ones, the next puts a label on each, the last counts the money.',
      before: 'You could write a loop, with an `if` and a variable for the total in it.',
      trouble: 'It works, but a reader has to follow all of it to see what it does: pick, change or add up?',
      idea: 'Name the three jobs: **filter** picks, **map** changes, **reduce** makes one value of many. Put them one behind the other.',
      like: [
        ['filter', 'Taking out the bad ones', '**filter**: fewer, unchanged'],
        ['tag', 'A label on each', '**map**: just as many, changed'],
        ['coins', 'Counting the money', '**reduce**: one value'],
      ],
    },
    { t: 'viz', algo: 'pl-it-ride', caption: 'Follow the 4. Then follow the 5.' },
    { t: 'syntax', id: 'chain', title: 'Three stations in a line' },
    {
      t: 'recipe',
      title: 'How to build such a chain',
      steps: [
        ['Say in words what should come out.', '“The sum of the squares of the odd numbers” names all three jobs.'],
        ['Filter first.', 'What is gone needs no more work. And after a change the question may mean something else.'],
        ['Then change each item.', 'One goes in, one comes out.'],
        ['Add up last.', 'Start with a value that changes nothing: 0 for a sum.'],
      ],
    },
    {
      t: 'worked',
      title: 'Two, five and three',
      goal: 'Keep the odd ones, square them, add them up.',
      algo: 'pl-it-ride',
      input: { xs: '2 5 3' },
    },
    {
      t: 'lab',
      id: 'odd-squares',
      title: 'The odd ones, squared',
      ask: { q: 'The numbers are 1 to 5. Keep the odd ones, square them, add them up. What comes out?', options: ['9', '35', '55', '81'], answer: 1, miss: ['That is 1 + 3 + 5, without the squares.', '', 'That adds the squares of 2 and 4 too.', '9 × 9 adds first and squares last.'], why: '1, 3 and 5 pass. Their squares are 1, 9 and 25, together 35.' },
    },
    {
      t: 'use',
      good: [
        ['Reports', 'Only paid bills, only their amounts, then the total.'],
        ['Very large data', 'Google’s MapReduce shared the same steps among thousands of machines.'],
      ],
      avoid: [
        'The work does something for each item, such as printing or saving, or it stops halfway. A plain loop shows that better.',
      ],
    },
    { t: 'breakit', id: 'wrong-order', title: 'Odd ones, doubled', say: 'From 1 to 5, keep the odd numbers, double them and add them up. It should print 18.' },
    {
      t: 'recap',
      mistakes: [
        ['Filtering after the change.', 'Once doubled, every number is even, and nothing gets through.', 'Filter first.'],
        ['Putting everything on one line.', 'Nobody sees where one job ends.', 'One job on each line, or a loop.'],
      ],
      points: [
        'filter: fewer items. map: as many, but changed. reduce: one value.',
        'The order of the jobs matters.',
        'The list you began with stays.',
        'The best way is the one you can read aloud.',
      ],
    },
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
    {
      t: 'start',
      title: 'Work only when someone asks',
      scene: 'You want the first red card in a pile. Do you sort the whole pile by colour first, or turn cards over until a red one comes?',
      before: 'You could work out all the values, put them into a list, and look for the first that fits.',
      trouble: 'Most of that work is thrown away. And with numbers that never end, the list is never finished.',
      idea: 'Take **one item at a time** all the way through. Fetch the next only when it is needed, and stop at the answer.',
      like: [
        ['card', 'Turning over one card', 'one item, **on demand**'],
        ['question', '“Is it red?”', 'the **test** at the end'],
        ['box', 'The cards never touched', 'work that is **never done**'],
      ],
      terms: [
        ['Lazy', 'Works something out only when someone asks for it.'],
      ],
    },
    { t: 'viz', algo: 'pl-it-lazy', caption: 'Now type eager and run it again. Compare the work.' },
    { t: 'syntax', id: 'lazy', title: 'An endless line' },
    {
      t: 'recipe',
      title: 'How to do just enough',
      steps: [
        ['Describe where the items come from.', 'They may go on for ever, because nobody fetches them all.'],
        [{ any: 'Add the steps: filter, change.', c: 'In a loop, test and change one item.', go: 'In a loop, test and change one item.' }, { any: 'So far nothing runs. You only say what should happen.', c: 'Skip what doesn’t fit with `continue`.', go: 'Skip what doesn’t fit with `continue`.' }],
        ['Ask for what you need: the first one, or the first ten.', { any: 'Only this sets it all in motion.', c: 'Leave with `break` as soon as you have it.', go: 'Leave with `break` as soon as you have it.' }],
        ['Make sure there is an answer.', 'If nothing ever fits, an endless search never ends.'],
      ],
    },
    {
      t: 'worked',
      title: 'The limit is 20',
      goal: 'The first odd square above 20, one number at a time.',
      algo: 'pl-it-lazy',
      input: { limit: '20' },
    },
    {
      t: 'lab',
      id: 'first-over',
      title: 'The first odd square above 50',
      ask: { q: 'The numbers 1, 2, 3, … never end. How many of them does the program look at?', options: ['All of them: it never ends', '50', '9', '5'], answer: 2, miss: ['The source never ends, but the asking does.', '50 is the limit for the square, not a count.', '', '5 × 5 is 25, still below 50.'], why: '9 × 9 = 81 is the first odd square above 50. Nobody asks for the 10.' },
    },
    {
      t: 'use',
      good: [
        ['The start of a long file', '`head -n 5` shows five lines and leaves the rest alone.'],
        ['The first free seat', 'Stop at the first, and don’t list them all.'],
      ],
      avoid: [
        'You need all of them, and more than once. Then work them out once, and keep them in a list.',
      ],
    },
    { t: 'breakit', id: 'never-runs', title: 'One, two, three, done', say: 'It should print 1, 2, 3 and then done.' },
    {
      t: 'recap',
      mistakes: [
        [{ any: 'Building the chain and never asking for a result.', c: 'Collecting everything first, and then looking for one.', go: 'Collecting everything first, and then looking for one.' }, { any: 'Nothing happens, and no error comes.', c: 'It works, but does far more than it has to.', go: 'It works, but does far more than it has to.' }, { any: 'End with a step that asks: a loop, a sum, “the first”.', c: 'Test inside the loop, and leave with `break`.', go: 'Test inside the loop, and leave with `break`.' }],
        ['Asking an endless row for its sum or its length.', 'The program never ends.', 'First say how many you want.'],
      ],
      points: [
        'One item goes all the way, then the next.',
        { any: 'Nothing runs until someone asks.', c: 'The loop stops as soon as the answer is there.', go: 'The loop stops as soon as the answer is there.' },
        'Endless is fine, as long as you stop.',
        'What you don’t need is never worked out.',
      ],
    },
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
    {
      t: 'start',
      title: 'A pause in the middle',
      scene: 'A storyteller tells one chapter each evening. The next night they go on exactly where they stopped. Nobody asks them to start again.',
      before: 'You could write a function that works out all the numbers and returns them in a list.',
      trouble: 'How many? Ten are too few for one, a million are too many for another. And the first is needed now.',
      idea: { any: 'Let the function hand out one value and **pause**. At the next question it goes on from there.', c: 'Hand out one value for each call, and **remember** where you are. The next call goes on from there.', cpp: 'Hand out one value for each call, and **remember** where you are. The next call goes on from there.', java: 'Hand out one value for each call, and **remember** where you are. The next call goes on from there.', rust: 'Hand out one value for each call, and **remember** where you are. The next call goes on from there.' },
      like: [
        ['book', 'One chapter a night', 'one **value** for each question'],
        ['flag', 'The bookmark', 'the **variables** it remembers'],
        ['clock', 'Nobody asks: nothing happens', 'it **waits**'],
      ],
    },
    { t: 'viz', algo: 'pl-it-gen', caption: 'Each number is the sum of the two before. When is it worked out?' },
    { t: 'syntax', id: 'gen', title: 'One value at a time' },
    {
      t: 'recipe',
      title: 'How to write such a sequence',
      steps: [
        ['Write down what it must remember.', 'For “the sum of the two before”, those are the last two numbers.'],
        [{ any: 'Write a loop that may run for ever.', c: 'Write a function that gives one value.', cpp: 'Write a function that gives one value.', java: 'Write a function that gives one value.', rust: 'Write a function that gives one value.' }, { any: 'It pauses at each value, so endless does no harm.', c: 'The one who asks decides how often.', cpp: 'The one who asks decides how often.', java: 'The one who asks decides how often.', rust: 'The one who asks decides how often.' }],
        [{ any: 'Hand out a value where it is ready.', c: 'Keep the value of now, and get the next one ready.', cpp: 'Keep the value of now, and get the next one ready.', java: 'Keep the value of now, and get the next one ready.', rust: 'Keep the value of now, and get the next one ready.' }, { any: 'The function stops there, and all its variables stay.', c: 'What it remembers has to live longer than the call.', cpp: 'What it remembers has to live longer than the call.', java: 'What it remembers has to live longer than the call.', rust: 'What it remembers has to live longer than the call.' }],
        ['Start it once, and ask that one again and again.', 'A new start begins at the first value.'],
      ],
    },
    {
      t: 'worked',
      title: 'Three questions',
      goal: 'Each number is the sum of the two before.',
      algo: 'pl-it-gen',
      input: { k: '3' },
    },
    {
      t: 'lab',
      id: 'fib',
      title: 'A loop without an end',
      ask: { q: 'The sequence inside never ends. What does the program do?', options: ['It runs for ever', 'It takes what it needs and ends', 'It stops with an error'], answer: 1, miss: ['It would, if someone asked for ever. The program stops asking.', '', 'Stopping early is normal. Nothing has gone wrong.'], why: 'A value is worked out only when someone asks. After the last question, nothing runs any more.' },
    },
    {
      t: 'use',
      good: [
        ['Huge files', 'One line in memory at a time, however long the file is.'],
        ['New numbers', 'Ticket 101, 102, 103: each question gives the next.'],
      ],
      avoid: [
        'There are few values, and you need them all. A plain list is easier to look at and to test.',
      ],
    },
    { t: 'breakit', id: 'ask-twice', title: 'Ask twice', say: 'It takes two numbers from the sequence 0, 1, 1, 2, … and should print 0, then 1.' },
    {
      t: 'recap',
      mistakes: [
        ['Expecting the first line to run at once.', { any: 'Nothing is printed until someone asks.', c: 'Nothing comes until the first call.', cpp: 'Nothing comes until the first call.', java: 'Nothing comes until the first call.', rust: 'Nothing comes until the first call.' }, 'Ask for the first value.'],
        ['Walking over it a second time.', 'It goes on where it was, or has nothing left.', 'Start a new one.'],
      ],
      points: [
        'One question, one value, then a pause.',
        'It remembers its variables.',
        'A new start begins at the beginning.',
        'The one who asks decides how many.',
      ],
    },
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
