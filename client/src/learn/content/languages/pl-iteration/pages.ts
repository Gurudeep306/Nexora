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
      title: 'What a loop really does',
      scene: 'A doctor doesn’t know how many people are waiting. “Next, please!” One comes in. “Next, please!” Until nobody comes.',
      before: 'You walk with a position: 0, 1, 2 and so on, up to the length.',
      trouble: 'A set has no positions. A file or a network doesn’t know its length. For each, you would need another loop.',
      idea: 'Use one single question for everything: **“next, please”**. You get an item, or the answer that nothing is left.',
      like: [
        ['people', 'The waiting room', { any: 'the **list**, set or file', c: 'the **array**' }],
        ['bell', '“Next, please!”', { any: '`next`', python: '`next(it)`', java: '`it.next()`', js: '`it.next()`', go: '`next()`', rust: '`it.next()`', c: '`*it`, and then `it++`', cpp: '`*it`, and then `++it`' }],
        ['door', 'Nobody comes', { any: 'nothing is left', python: '`StopIteration`', java: '`hasNext()` says false', js: '`done` is true', go: '`ok` is false', rust: '`None`', c: '`it == end`', cpp: '`it == xs.end()`' }],
      ],
      but: 'People leave the waiting room. The items stay in the list: only the place moves on.',
      terms: [['Iterator', { any: 'A thing that remembers where you are, and hands out the next item.', c: 'A thing that remembers where you are. In C, a pointer does this.' }]],
    },
    { t: 'viz', algo: 'pl-it-story-doctor', caption: 'Count the calls. Then try an empty waiting room.' },
    {
      t: 'reason',
      steps: [
        ['What does the doctor need to know?', 'Only who is next. Not how many there are, and not where they sit.'],
        ['What can the answer be?', 'Somebody, or nobody. Every “next, please” ends in one of these two.'],
        ['Why isn’t one question enough at the start?', 'Because the room may be empty. So the first call is already a real question.'],
        ['Who remembers how far we are?', 'Something must. If I count positions myself, I need a collection that has positions. A set or a file has none.'],
        ['Could the collection help me?', { any: 'Yes: it can give me a small helper that stands at one place, hands out the item there and moves on.', c: 'In C, a pointer does this job: it stands at one item, and one step takes it to the next.' }],
        ['What is this helper called?', { any: 'An **iterator**. And a `for` loop over a list is nothing else than asking it until it says “nothing left”.', c: 'In other languages, an **iterator**. In C, it is a pointer, and an `end` that says when to stop.' }],
      ],
    },
    { t: 'viz', algo: 'pl-it-next', caption: 'Three items. Count the questions.' },
    { t: 'syntax', id: 'next', title: 'The loop, by hand' },
    {
      t: 'recipe',
      title: 'What happens in every pass, and why',
      steps: [
        [{ any: 'Get an iterator from the list.', c: 'Set a pointer to the first item.', cpp: 'Get an iterator with `xs.begin()`.' }, 'It stands before the first item, and it will remember the place for you.'],
        ['Ask whether something is left.', 'The list may even be empty. So ask before the first item too.'],
        ['Take the item, and move on by one.', 'Without moving on, you would get the same one for ever.'],
        [{ any: 'Do all of this by hand only when you need to.', c: 'Always write the three parts: the test, the item, the step.' }, { any: 'The everyday `for` over a list does exactly this for you.', c: 'C has no loop that does them for you.' }],
      ],
    },
    {
      t: 'lab',
      id: 'by-hand',
      title: 'Count the questions',
      ask: { q: 'The list holds 10, 20, 30. How often does the loop have to ask?', options: ['2 times', '3 times', '4 times'], answer: 2, miss: ['Three items need at least three questions.', 'After 30, the loop doesn’t know yet that it is over.', ''], why: 'Three questions bring the three items. The fourth finds out that it is over.' },
    },
    {
      t: 'worked',
      title: 'Three items, four questions',
      goal: 'Walk over 10, 20 and 30 by hand, and count the questions.',
      lab: 'by-hand',
      rows: [
        { do: 'First question: is there one? Yes, 10.', now: { asked: '1' }, out: '10' },
        { do: 'Second question. The place has moved on by one, so now it is 20.', now: { asked: '2' }, out: '20' },
        { do: 'Third question: 30.', now: { asked: '3' }, out: '30' },
        { do: 'Fourth question: nothing is left. The loop ends without printing an item.', now: { asked: '4' } },
        { do: 'One question more than there are items. Only the last one could tell that it was over.', out: 'asked 4' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A pack of cards',
          ask: 'You turn over cards until the pack is empty. There are 52. How often do you reach for the pack?',
          work: ['52 times you get a card.', 'After the last one, you don’t know yet that it was the last.', 'You reach once more, and nothing is there.'],
          answer: '53 times: one more than there are cards.',
        },
        {
          title: 'Two at a time',
          ask: 'The items are a, 1, b, 2: always a name and its number. How do you read them with one iterator?',
          work: ['In each pass, ask twice: once for the name, once for the number.', 'First pass: a and 1. Second pass: b and 2.', 'The fifth question says that nothing is left.'],
          answer: 'Two questions in each pass, on purpose. This works because the items come in pairs.',
        },
        {
          title: 'One item',
          ask: 'The list is just 7. How many questions?',
          algo: 'pl-it-next',
          input: { xs: '7' },
          answer: 'Two: one that brings the 7, and one that says it is over.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['A large file', 'You take one line at a time. The whole file never has to be in memory.'],
        ['Rows from a database', 'In Python’s `sqlite3`, a `for` over the answer hands you one row after the other.'],
        ['The first item is special', 'Take the heading by hand, then let a loop have the rest. You try this below.'],
      ],
      avoid: ['You need the position, or want to go back. Then walk with a position.', { any: 'You simply want every item. The `for` over the list is shorter and safer.', c: 'You simply want every item. `xs[i]` with a counter is easier to read.' }],
    },
    { t: 'breakit', id: 'while-walking', title: 'Two evens to drop', say: 'The list is 1, 2, 4, 5. It should drop 2 and 4, and print 1 and 5.' },
    {
      t: 'recap',
      mistakes: [
        ['Walking a second time with the same iterator.', { any: 'Nothing comes: it is at the end already.', c: 'Nothing comes: the pointer is at the end already.' }, { any: 'Get a new one from the list.', c: 'Set the pointer back to the first item.' }],
        [{ any: 'Taking the next one twice in a single pass.', c: 'Moving the pointer on twice in a single pass.', cpp: 'Moving the iterator on twice in a single pass.' }, 'Every second item is missing.', 'Take it once, keep it in a variable, and use that.'],
      ],
      points: [
        'A loop asks for the next item until nothing is left.',
        'n items take n + 1 questions.',
        { any: 'The iterator remembers the place, not the list.', c: 'The pointer remembers the place, not the array.' },
        'One walk uses it up. Begin afresh for a second one.',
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
      title: 'When two lists belong together',
      scene: 'One sheet has the names ravi, asha and meena. Another has the marks 78, 91 and 85, in the same order. Who came first, second and third?',
      before: 'You sort the marks: 91, 85, 78. The names stay where they were.',
      trouble: 'Now 91 stands beside ravi, who had 78. Each list is fine, but together they are wrong.',
      idea: 'Tie each name to its mark **first**. Then the pairs move as one, and nobody loses their mark.',
      like: [
        ['link', 'Staple each name to its mark', { any: 'make **pairs**', python: '`zip`: make **pairs**', rust: '`zip`: make **pairs**' }],
        ['ordered', 'Put the stapled sheets in order', '**sort** by the mark'],
        ['trophy', 'Write 1, 2, 3 on them', { any: 'the **position** plus 1', python: '`enumerate`, from 1' }],
      ],
      terms: [
        ['Pair', 'Two values that travel together.'],
        ['Stable sort', 'Equal ones stay in the order they had before.'],
      ],
    },
    { t: 'viz', algo: 'pl-it-story-staple', caption: 'What does it say about ravi now? Then staple first.' },
    {
      t: 'reason',
      steps: [
        ['How do I know which mark belongs to ravi?', 'It stands at the same place on the other sheet. Only the place ties them together.'],
        ['What does sorting do to places?', 'It changes them. So sorting one sheet cuts every tie.'],
        ['Could I sort both sheets?', 'Each one by itself, yes: but the names from a to z, and the marks by size. They still don’t fit together.'],
        ['What has to be true before I move anything?', 'Name and mark must be one thing, so that nobody can move one without the other.'],
        ['And where do 1, 2 and 3 come from?', 'From the places after the sorting. The first place is 0, so I add 1.'],
        ['What are these two moves called?', { any: 'Tying two lists together item by item is **zipping**. Going through with the place beside each item is **enumerating**.', python: 'Tying two lists together item by item is **zipping**: `zip`. Going through with the place beside each item is `enumerate`.', rust: 'Tying two lists together item by item is **zipping**: `zip`. Going through with the place beside each item is `enumerate`.' }],
      ],
    },
    { t: 'viz', algo: 'pl-it-zip', caption: 'Three names, four marks. What happens to the 60?' },
    { t: 'syntax', id: 'pairs', title: 'The position, and the partner' },
    {
      t: 'recipe',
      title: 'From two lists to a ranking, and why in this order',
      steps: [
        ['Take one item from each list, and tie them together.', 'What belongs together must be one thing before anything moves.'],
        ['Stop at the end of the shorter list.', { any: 'After that, there is no partner left.', python: 'After that, there is no partner left. `zip` does this by itself.', rust: 'After that, there is no partner left. `zip` does this by itself.' }],
        ['Sort the pairs by the mark, the largest first.', 'The name comes along, because it is part of the pair.'],
        ['Only now count the places: position plus 1.', 'Before the sorting, a position says nothing about who is best.'],
      ],
    },
    {
      t: 'lab',
      id: 'ranked',
      title: 'Best mark first',
      ask: { q: 'ravi has 78, asha 91 and meena 85. Which is the second line?', options: ['2. asha 91', '2. meena 85', '2. ravi 78', '2. meena 91'], answer: 1, miss: ['91 is the best mark, so asha is on line 1.', '', '78 is the lowest, so ravi is last.', 'A pair moves as a whole. meena keeps her own 85.'], why: 'Whole pairs are sorted, so meena keeps her 85. The number in front is counted while printing.' },
    },
    {
      t: 'worked',
      title: 'From two sheets to one ranking',
      goal: 'Give ravi, asha and meena their places by their marks.',
      lab: 'ranked',
      rows: [
        { do: 'Each name gets the mark from the same position.', now: { rows: 'ravi 78, asha 91, meena 85' } },
        { do: 'Sort by the mark, largest first. The names move along.', now: { rows: 'asha 91, meena 85, ravi 78' } },
        { do: 'The first pair is at position 0. For people, that is place 1.', out: '1. asha 91' },
        { do: 'Position 1 is place 2.', out: '2. meena 85' },
        { do: 'Position 2 is place 3.', out: '3. ravi 78' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'What did the meter use?',
          ask: 'A meter showed 100, 130 and 180 at the end of three months. How much was used in between?',
          work: ['Pair each reading with the next: (100, 130) and (130, 180).', 'Take the difference in each pair.', '30 and 50.'],
          answer: '30 and 50. Three readings make two pairs.',
        },
        {
          title: 'Two with the same mark',
          ask: 'tom has 5, ann 9, bob 5, in this order. Sort by mark, best first. Who comes second?',
          work: ['ann is first with 9.', 'tom and bob both have 5. The mark doesn’t decide.', 'A **stable** sort leaves them as they were: tom before bob.'],
          answer: 'tom. An unstable sort might put bob there.',
        },
        {
          title: 'One mark is missing',
          ask: 'Two names, but only one mark. How many pairs are there?',
          algo: 'pl-it-zip',
          input: { a: 'asha ravi', b: '91' },
          answer: 'One. ravi is left out, and no error tells you.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Two files side by side', 'On Linux, `paste names.txt marks.txt` puts line 1 beside line 1, line 2 beside line 2, and so on.'],
        ['Prices and amounts', 'Multiply each pair, add everything up, and the bill is done.'],
        ['Lines with numbers', 'Position and line together: “error in line 12”.'],
      ],
      avoid: ['The two lists are not in the same order. Then a map from name to mark finds the partner.', 'The values belong together from the start. Keep them in one record, not in two lists.'],
    },
    { t: 'breakit', id: 'lost-pair', title: 'Who is best?', say: 'ravi has 78 and asha has 91. It should print asha 91.' },
    {
      t: 'recap',
      mistakes: [
        ['Pairing three names with four marks.', { any: 'The fourth mark is left out without a word.', js: 'The fourth mark is left out. The other way round, a name gets `undefined`.', c: 'With 4 as the length, you read a name that isn’t there.', cpp: 'With 4 as the length, you read a name that isn’t there.', java: 'With 4 as the length, the program stops at the missing name.', go: 'With 4 as the length, the program stops at the missing name.' }, 'Compare the two lengths first. A difference is mostly a mistake.'],
        ['Writing the places before the sorting.', 'asha comes first, but with a 2.', 'Sort first, then count.'],
      ],
      points: [
        'Pair first, then sort.',
        'The shorter list decides how many pairs there are.',
        'Places come last, and begin at 1.',
        { any: 'This sort is stable: with equal marks, the first one stays first.', cpp: 'For equal marks, `std::ranges::stable_sort` keeps the old order. `sort` doesn’t promise it.', go: 'For equal marks, `slices.SortStableFunc` keeps the old order. `SortFunc` doesn’t promise it.', c: '`qsort` doesn’t promise any order for equal marks. Compare the old position too.' },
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
      title: 'Three small jobs in a line',
      scene: 'A shop has a sale: whatever costs 100 or more is 10 cheaper. What do these things cost now, and what is it all together?',
      before: 'One loop does it all at once: test, calculate, print and add, all mixed up.',
      trouble: 'Another rule comes along, and you have to look through the whole loop to find the right spot.',
      idea: 'You met filter, map and reduce in Closures. Now put them in one line, like **three stations**: each does its job and hands on.',
      like: [
        ['filter', 'Only what costs 100 or more', '**filter**: keep some'],
        ['pencil', 'A new price on every tag', '**map**: change each one'],
        ['receipt', 'One sum at the bottom', '**reduce**: many become one'],
      ],
      terms: [
        ['Filter', 'Keeps the items that pass a test. It may leave fewer.'],
        ['Map', 'Makes one new item from each old one. It isn’t the map with keys.'],
        ['Reduce', 'Makes one value from many, such as a sum.'],
      ],
    },
    { t: 'viz', algo: 'pl-it-story-sale', caption: 'Who does what? Then try prices that are all below 100.' },
    {
      t: 'reason',
      steps: [
        ['What do I do with one price?', 'I look whether it takes part, I work out the new price, and I add it up. Three different things.'],
        ['Which of them can say “no”?', 'Only the first. It leaves a price out, but it never changes one.'],
        ['Which of them changes something?', 'Only the second. It makes one new price from each old one, and never leaves one out.'],
        ['And the third?', 'It sees all the new prices, and keeps just one number.'],
        ['Does the order matter?', 'Yes. With 10 taken off first, 105 would be 95 and fall out of the sale. The question was about the old price.'],
        ['Where have I met these three?', 'In Closures: **filter** lets through, **map** changes each one, **reduce** brings them together. New is the short form: all three in one line, as long as it can be read aloud.'],
      ],
    },
    { t: 'viz', algo: 'pl-it-ride', caption: 'Follow the 4. Then follow the 5.' },
    { t: 'syntax', id: 'chain', title: 'Three stations in a line' },
    {
      t: 'recipe',
      title: 'How to plan the three stations, and why so',
      steps: [
        ['Which items take part? That is the filter.', 'Early, it saves the work on all the others.'],
        ['What becomes of each one? That is the map.', 'Look at one item only. It doesn’t have to know its neighbours.'],
        ['Do you want a single answer? That is the reduce.', 'It needs a start: 0 for a sum, 1 for a product.'],
        ['Read your line aloud: “the squares, of the odd ones, added up”.', { any: 'If you can’t say it in one breath, a plain loop is clearer.', c: 'In C, the three stations are three lines in one loop.', go: 'In Go, the three stations are three lines in one loop.' }],
      ],
    },
    {
      t: 'lab',
      id: 'odd-squares',
      title: 'The odd ones, squared',
      ask: { q: 'The numbers are 1 to 5. Keep the odd ones, square them, add them up. What comes out?', options: ['9', '35', '55', '81'], answer: 1, miss: ['That is 1 + 3 + 5, without the squares.', '', 'That adds the squares of 2 and 4 too.', '9 × 9 adds first and squares last.'], why: '1, 3 and 5 pass. Their squares are 1, 9 and 25, together 35.' },
    },
    {
      t: 'worked',
      title: 'The odd squares, station by station',
      goal: 'From 1 to 5: keep the odd ones, square them, and add them up.',
      lab: 'odd-squares',
      rows: [
        { do: 'Filter: 2 and 4 are even, so they stop here. 1, 3 and 5 go on.' },
        { do: 'Map: 1 × 1.', out: '1' },
        { do: 'Map: 3 × 3.', out: '9' },
        { do: 'Map: 5 × 5.', out: '25' },
        { do: 'Reduce: 0 + 1 + 9 + 25.', out: 'total 35' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'The heaviest small parcel',
          ask: 'Parcels weigh 7, 30, 4 and 9 kg. The van takes up to 10 kg. How heavy is the heaviest one inside?',
          work: ['Filter: up to 10 kg. The 30 falls out.', 'Map: nothing has to change, so leave this station out.', 'Reduce: keep the larger of two, 7, then 7, then 9.'],
          answer: '9 kg. Not every line needs all three, and reduce isn’t only for sums.',
        },
        {
          title: 'How many passed?',
          ask: 'The marks are 55, 28, 71, 40. How many are 40 or more, and what is their average?',
          work: ['Filter: 55, 71 and 40 stay.', 'Reduce to how many: 3. Reduce to a sum: 166.', '166 divided by 3.'],
          answer: '3 passed, with an average of about 55.3. There is no map in it.',
        },
        {
          title: 'Nothing comes through',
          ask: 'The numbers are 2 and 4, and only odd ones may pass. What is the total?',
          algo: 'pl-it-ride',
          input: { xs: '2 4' },
          answer: '0: the start of the sum. So an empty list is no special case.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Work for thousands of computers', 'In 2004, Google described *MapReduce*: many machines do the map, and the results are then brought together.'],
        ['Questions to a database', 'In SQL, `WHERE` filters, `SELECT` picks what you want, and `SUM` brings it together.'],
        ['Lists on a screen', 'Only the open tasks, and from each one just its title.'],
      ],
      avoid: ['You want to stop at the first match. A loop with `break` says that better.', 'An item needs its neighbours, as in “larger than the one before”. Use a loop with positions.'],
    },
    { t: 'breakit', id: 'wrong-order', title: 'Odd ones, doubled', say: 'From 1 to 5, keep the odd numbers, double them and add them up. It should print 18.' },
    {
      t: 'recap',
      mistakes: [
        [
          { any: 'Writing the test where the change belongs.', c: 'Adding to the total above the `continue`.', go: 'Adding to the total above the `continue`.' },
          { any: 'You get a list of true and false, as long as the old one.', c: 'The even ones are counted too.', go: 'The even ones are counted too.' },
          { any: 'A test goes into the filter, a sum into the map.', c: 'First the test, then the change, then the total.', go: 'First the test, then the change, then the total.' },
        ],
        ['Starting a product at 0.', 'The answer is always 0.', 'A product starts at 1, a sum at 0.'],
      ],
      points: [
        'Filter: fewer items, unchanged.',
        'Map: just as many items, changed.',
        'Reduce: one single value.',
        'The order matters: first filter, then change.',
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
      title: 'Only as much work as needed',
      scene: 'Which is the first number above 99 that reads the same from both ends? You try 100: no. 101: yes. And there you stop.',
      before: 'You first write down all the candidates, and search the list afterwards.',
      trouble: 'How many should you write down? Too few, and the answer isn’t there. Too many, and most of the work was for nothing.',
      idea: 'Take **one number all the way through**, and only then the next. Stop as soon as you have your answer.',
      like: [
        ['water', 'A tap: water comes only while it is open', { any: 'the **source**: 1, 2, 3, …', c: '`for (int n = 1; ; n++)`', go: '`for n := 1; ; n++`' }],
        ['filter', 'What doesn’t fit goes no further', { any: 'the **filter**', c: '`continue`', go: '`continue`' }],
        ['checked', 'Glass full: turn it off', { any: 'the question at the end', python: '`next(…)`', java: '`findFirst()`', js: '`.find(…)`', rust: '`.find(…)`', cpp: '`break`', c: '`break`', go: '`break`' }],
      ],
      terms: [
        ['Lazy', 'Works something out only when somebody asks for it.'],
        ['Eager', 'Works everything out at once, wanted or not.'],
      ],
    },
    { t: 'viz', algo: 'pl-it-story-mirror', caption: 'How far did you look? Then start above 250.' },
    {
      t: 'reason',
      steps: [
        ['How many numbers will I have to try?', 'I can’t know. If I knew, I would have the answer already.'],
        ['Can I write all the candidates down first?', 'There is no end to them. And if I stop somewhere, the answer may come after that.'],
        ['What do I need at one moment?', 'One number. I try it completely, before I even think of the next.'],
        ['So who decides when it is over?', 'The one who wants the answer. The numbers themselves never end.'],
        ['Is it the same work, only in another order?', 'No, it is less. What comes after the answer is never made and never tested.'],
        ['What is this way of working called?', { any: 'Doing nothing until someone asks: **lazy**. Doing everything at once is **eager**.', c: 'Doing nothing until someone asks: **lazy**. In C, a loop with `break` works this way.', go: 'Doing nothing until someone asks: **lazy**. In Go, a loop with `break` works this way.' }],
      ],
    },
    { t: 'viz', algo: 'pl-it-lazy', caption: 'Now type eager and run it again. Compare the work.' },
    { t: 'syntax', id: 'lazy', title: 'An endless line' },
    {
      t: 'recipe',
      title: 'How to build a lazy line, and why it can be endless',
      steps: [
        ['Begin with a source that may have no end.', 'You don’t know beforehand how far you must go.'],
        [{ any: 'Hang the filter and the map onto it.', c: 'In the loop: first the test with `continue`, then the calculation.', go: 'In the loop: first the test with `continue`, then the calculation.' }, { any: 'This runs nothing yet. It only describes what will be done.', c: 'A number that fails costs nothing more.', go: 'A number that fails costs nothing more.' }],
        ['At the end, say when it is enough: the first one, or the first three.', 'This is what makes it stop. Without it, it runs for ever.'],
        ['Need the results again later? Store them in a list.', { any: 'The line keeps nothing for you.', c: 'The loop keeps nothing for you.', go: 'The loop keeps nothing for you.' }],
      ],
    },
    {
      t: 'worked',
      title: 'The first odd square above 20',
      goal: 'Seven numbers are ready. How many of them are ever touched?',
      algo: 'pl-it-lazy',
      input: { mode: 'lazy', limit: '20' },
    },
    {
      t: 'lab',
      id: 'first-over',
      title: 'The first odd square above 50',
      ask: { q: 'The numbers 1, 2, 3, … never end. How many of them does the program look at?', options: ['All of them: it never ends', '50', '9', '5'], answer: 2, miss: ['The source never ends, but the asking does.', '50 is the limit for the square, not a count.', '', '5 × 5 is 25, still below 50.'], why: '9 × 9 = 81 is the first odd square above 50. Nobody asks for the 10.' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'The first free table',
          ask: 'Of 40 tables, you want a free one for six. Tables 1 to 4 don’t fit, table 5 does. How many do you see?',
          work: ['Take table 1 completely: large enough? free?', 'It fails, so take the next one.', 'Table 5 passes both tests: sit down.'],
          answer: '5, not 40. Checking all the sizes first would have been 40 looks already.',
        },
        {
          title: 'The first three',
          ask: 'From 1 on without end: keep what 4 divides, and take three. How many numbers are looked at?',
          work: ['4 is the first, 8 the second, 12 the third.', 'After the third, nobody asks any more.', 'So the numbers 1 to 12 were looked at.'],
          answer: '12, and the results are 4, 8 and 12.',
        },
        {
          title: 'Nothing is found',
          ask: 'Seven numbers, and you want the first odd square above 60. How many are looked at now?',
          algo: 'pl-it-lazy',
          input: { mode: 'lazy', limit: '60' },
          answer: 'All seven, and there is no answer. With an endless source, a search like this would never stop.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Commands in a row', 'On Linux, `yes` prints y without end. `yes | head -n 3` still stops, after three lines.'],
        ['The first match in a huge file', 'If it is in line 5, nobody reads line 6.'],
        ['“Is there one at all?”', 'The first yes is enough. The rest doesn’t matter.'],
      ],
      avoid: ['You need all the results, and more than once. Make a list.', 'A step must happen at a certain moment, such as sending a mail. Lazy steps run later, or never.'],
    },
    { t: 'breakit', id: 'never-runs', title: 'One, two, three, done', say: 'It should print 1, 2, 3 and then done.' },
    {
      t: 'recap',
      mistakes: [
        ['Asking an endless source for everything, for a list or a sum.', 'The program never ends, or the memory runs out.', 'Always say how many, or until when.'],
        [
          { any: 'Walking over the same lazy line twice.', cpp: 'Thinking that a second walk over the line is free.', c: 'Counting the tries when you want three finds.', go: 'Counting the tries when you want three finds.' },
          { any: 'The second time, it is empty.', java: 'The program stops with an IllegalStateException.', rust: 'The compiler refuses: the first walk has used it up.', cpp: 'It works, but every test and sum is done again.', c: 'You look at three numbers, and may find nothing.', go: 'You look at three numbers, and may find nothing.' },
          { any: 'Build it again, or keep a list.', cpp: 'Keep the results in a vector.', c: 'Count after the test, where the find is.', go: 'Count after the test, where the find is.' },
        ],
      ],
      points: [
        'Lazy: one item through all the stations, then the next.',
        'What nobody asks for is never worked out.',
        'A source may be endless. The question at the end may not.',
        'For results you need twice, make a list.',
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
      title: 'One number for every nod',
      scene: 'A friend goes on with 0, 1, 1, 2, 3: always the sum of the last two. At each nod of yours, you hear one more number.',
      before: 'A function works out the whole row and gives you the list.',
      trouble: 'How long should the row be? It never ends. And perhaps you only want the first three.',
      idea: {
        any: 'Write something that hands out **one value, and remembers** what it needs for the next.',
        python: 'Write a function that hands out **one value and pauses**. At the next question, it goes on right there.',
        js: 'Write a function that hands out **one value and pauses**. At the next question, it goes on right there.',
        go: 'Write a function that hands out **one value after the other**, as long as the loop wants more.',
      },
      like: [
        ['bell', 'You nod', { any: 'the next call', python: '`next(it)`', js: '`it.next()`', go: 'one more pass of `range`', rust: '`fib.next()`' }],
        ['loud', 'The next number', { any: 'the value that comes back', python: '`yield a`', js: '`yield a`', go: '`yield(a)`', rust: '`Some(now)`' }],
        ['bulb', 'Your friend keeps the last two in mind', '`a` and `b` stay between the questions'],
      ],
      terms: [[{ any: 'State', python: 'Generator', js: 'Generator' }, { any: 'What a thing must remember between two questions.', python: 'What a function with `yield` gives you: it hands out one value per question.', js: 'What a function with `yield` gives you: it hands out one value per question.' }]],
    },
    { t: 'viz', algo: 'pl-it-story-friend', caption: 'What happens between two nods? Then never nod at all.' },
    {
      t: 'reason',
      steps: [
        ['Can I hand out the whole row at once?', 'No, it has no end. I can only ever give the next number.'],
        ['What do I need for the next number?', 'The last two. All the earlier ones may be forgotten.'],
        ['An ordinary function forgets its variables when it returns. Is that a problem?', 'Yes. At the next question it would begin again at 0 and 1.'],
        ['So where can the two numbers live?', { any: 'Somewhere that outlasts the call, and that belongs to this one row only.', python: 'In the function itself, if it doesn’t end but only **pauses** after each number.', js: 'In the function itself, if it doesn’t end but only **pauses** after each number.', go: 'In the function itself, if it keeps running and calls the loop’s body for each number.' }],
        ['Who says when it is over?', 'The one who asks. When no question comes, nothing is worked out.'],
        ['What is such a thing called?', { any: 'Something that hands out one value per question and keeps its place: an **iterator you wrote yourself**. Other languages have **generators** for it.', python: 'A function that hands out a value with `yield` and waits there: a **generator**.', js: 'A function that hands out a value with `yield` and waits there: a **generator**.', go: 'A function that hands its values to `yield`, one by one: an **iterator function**. Other languages have **generators** for it.' }],
      ],
    },
    { t: 'viz', algo: 'pl-it-gen', caption: 'Each number is the sum of the two before. When is it worked out?' },
    { t: 'syntax', id: 'gen', title: 'One value at a time' },
    {
      t: 'recipe',
      title: 'How to write a sequence, and why it stops in time',
      steps: [
        ['Ask what you must remember to find the next value.', 'Here it is the last two numbers. The others can be forgotten.'],
        ['Set the start values once: a = 0, b = 1.', { any: 'They belong before the first question, not into every one.' }],
        [{ any: 'Hand out one value.', python: 'Hand it out with `yield`, inside a loop.', js: 'Hand it out with `yield`, inside a loop.', go: 'Hand it out with `yield`, and stop when it says false.' }, { any: 'Whoever asked goes on with it. Nothing more is worked out.', go: 'False means that the loop outside has ended.' }],
        ['Get the next one ready: a becomes b, b becomes a + b.', 'So the next question finds everything prepared.'],
      ],
    },
    {
      t: 'worked',
      title: 'Three nods',
      goal: 'Take three numbers. What happens between two questions?',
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
      t: 'tries',
      items: [
        {
          title: 'Days of the week, for ever',
          ask: 'Hand out Mon, Tue, … Sun, and then Mon again, without end. What must be remembered?',
          work: ['One number: which day comes next, 0 to 6.', 'Hand out that day, then add 1.', 'At 7, go back to 0: the remainder of a division by 7.'],
          answer: 'One number. The row is endless, what is remembered isn’t.',
        },
        {
          title: 'Two at the counter',
          ask: 'Two counters each hand out tickets 1, 2, 3. You take two on the left, one on the right. Which numbers are they?',
          work: ['Left: 1, then 2.', 'Right has its own place, so it begins with 1.', 'What the left one did changes nothing there.'],
          answer: '1, 2 and 1. Each start makes a row of its own.',
        },
        {
          title: 'Asked only once',
          ask: 'You take one single number. How many are worked out?',
          algo: 'pl-it-gen',
          input: { k: '1' },
          answer: 'One, and it is 0. The rest of the endless row was never started.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Folders in folders', 'Python’s `os.walk` hands you one folder at a time, so you can stop in the middle.'],
        ['Ticket numbers', 'Always one more, and nobody knows the last one.'],
        ['Page by page', 'Get page 2 of the results only when someone has finished page 1.'],
      ],
      avoid: ['There are few values, and you need them several times. A list is simpler.', 'You want number 500 directly. Here you must first take the 499 before it.'],
    },
    { t: 'breakit', id: 'ask-twice', title: 'Ask twice', say: 'It takes two numbers from the sequence 0, 1, 1, 2, … and should print 0, then 1.' },
    {
      t: 'recap',
      mistakes: [
        ['Setting a and b to their start values at every question.', 'You get 0, 0, 0 and so on.', 'The start belongs before the first value.'],
        ['Writing a = b first, and then b = a + b.', 'You get 0, 1, 2, 4, 8: the old a is already lost.', { any: 'Change both at once: `a, b = b, a + b`.', js: 'Change both at once: `[a, b] = [b, a + b]`.', c: 'Keep the old a in `now`, and add that.', cpp: 'Keep the old a in `now`, and add that.', java: 'Keep the old value in `now`, and add that.', rust: 'Keep the old a in `now`, and add that.' }],
      ],
      points: [
        'One question, one value.',
        'Between two questions, only the last two numbers are remembered.',
        'The one who asks decides when it ends.',
        'Start it twice, and you have two sequences that don’t disturb each other.',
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
