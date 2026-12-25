import type { Page } from '@/learn/types'

/* itertools and functools: the shared words. The Python is in in/python.ts. */

const lazy: Page = {
  id: 'lazy',
  title: 'Values on demand',
  summary: 'Nothing is made until someone asks.',
  blocks: [
    {
      t: 'start',
      title: 'Why make everything if you need three?',
      scene: 'A machine prints queue tickets: 1, 2, 3 and so on. Nobody prints a million tickets in the morning. It prints one when someone presses the button.',
      before: 'Without such tools, you build the whole list first and then take what you need.',
      trouble: 'That costs memory and time for values nobody asks for. And a list without an end can’t be built at all.',
      idea: 'These tools hold **no list**. They know how to make the next value, and they make it when someone asks.',
      like: [
        ['ticket', 'The ticket machine', '`count(1)`'],
        ['hand', 'Pressing the button', 'asking for the **next** value'],
        ['scissors', 'Only three tickets, please', '`islice(…, 3)`'],
      ],
      terms: [
        ['Iterator', 'Something that hands out one value at a time and remembers where it is.'],
        ['Lazy', 'Working out a value only when it is asked for.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-itt-story-machine', caption: 'What does the machine have to remember between two people?' },
    {
      t: 'reason',
      steps: [
        ['How many tickets will be needed today?', 'Nobody knows. So any number printed in the morning is wrong: too many or too few.'],
        ['What does the machine need for the next ticket?', 'One number. From 7 it knows how to make 8. It needs no list of the rest.'],
        ['When should it make it?', 'When someone asks. A ticket nobody wants is never printed.'],
        ['Can it go on without an end?', 'Yes, because the end is never made. “All numbers” is a rule, not a pile.'],
        ['Who stops it, then?', 'The one who asks. Three tickets, please, and no fourth question.'],
        ['What is such a machine called?', 'An **iterator**: it hands out the next value when asked. Making values only then is called **lazy**.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-itt-lazy', caption: 'Without islice, list would never come back.' },
    { t: 'syntax', id: 'lazy', title: 'Four small machines' },
    {
      t: 'recipe',
      title: 'How to use endless values safely, and why',
      steps: [
        ['Choose the source: `count`, `cycle` or `chain`.', 'None of them makes anything yet.'],
        ['Decide what ends it: `islice`, a `break`, or `zip` with something short.', '`count` and `cycle` never end by themselves.'],
        ['Turn it into a list only at the end, if you need one.', 'A list asks for every value at once.'],
        ['Use the values once, or keep them in a list.', 'An iterator doesn’t go back.'],
      ],
    },
    {
      t: 'lab',
      id: 'goes-on',
      title: 'And the next two?',
      ask: {
        q: 'We take two, and then two more. What is printed?',
        options: ['[1, 2] [1, 2]', '[1, 2] [3, 4]', '[1, 2] []'],
        miss: ['It is the same count, and it does not go back.', '', 'islice is over, but count is not.'],
        answer: 1,
        why: 'count remembers where it is. The second islice goes on from there.',
      },
    },
    {
      t: 'worked',
      title: 'Another counter, step by step',
      goal: 'Start at 1, go up by 7, and take four values.',
      algo: 'pl-py-itt-lazy',
      input: { a: '1', s: '7', n: '4' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Who washes up?',
          ask: 'Asha, Om and Ravi take turns. Who washes up on day 5?',
          work: ['`cycle` hands them out for ever: Asha, Om, Ravi, Asha, Om, …', 'Day 4 is Asha again, and day 5 is Om.', '`islice` or a `break` ends it.'],
          answer: 'Om. Nobody wrote a list with every day in it.',
        },
        {
          title: 'Two shopping lists',
          ask: 'One list has tea and milk, the other rice. You go through both. Do you have to join them?',
          work: ['`chain(a, b)` first asks a: tea, milk.', 'a has nothing left, so it asks b: rice.', 'No third list is built.'],
          answer: 'No. `chain` walks through one after the other.',
        },
        {
          title: 'Only one, please',
          ask: 'Count from 10 in steps of 10, but take just one. What has `count` made?',
          algo: 'pl-py-itt-lazy',
          input: { a: '10', s: '10', n: '1' },
          answer: 'One value, 10. The other numbers were never made.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Giving out numbers', 'Python names new threads Thread-1, Thread-2 and so on, with a `count`.'],
        ['Files too large for memory', 'Lines go through one at a time.'],
        ['Taking turns', '`cycle` starts again after the last one.'],
      ],
      avoid: [
        'You need the length, an index or a second walk. Make a list.',
        'The list is small. Then being lazy saves nothing.',
      ],
    },
    { t: 'breakit', id: 'cut', title: 'The first three', say: 'It should print 10 11 12.' },
    {
      t: 'recap',
      mistakes: [
        ['Calling `list(count(1))`.', 'The program hangs and uses more and more memory.', 'Cut it with `islice` first.'],
        ['Writing `count(1)[:3]`.', '`TypeError`: it can’t be sliced.', '`islice(count(1), 3)` does that job.'],
      ],
      points: [
        'Nothing is made until someone asks.',
        '`count` and `cycle` need something that stops them.',
        '`chain` walks through several, one after the other, without copying.',
      ],
    },
    {
      t: 'make',
      id: 'turns',
      title: 'Whose turn is it?',
      task: 'The first line has names, the second has jobs. Give out the jobs in turn; after the last name, start again with the first. Print `job: name`.',
      tests: [
        { input: 'asha ravi\ndishes floor bins plants laundry\n', output: 'dishes: asha\nfloor: ravi\nbins: asha\nplants: ravi\nlaundry: asha\n' },
        { input: 'asha ravi meena\ndishes\n', output: 'dishes: asha\n' },
        { input: 'zoya\na b\n', output: 'a: zoya\nb: zoya\n' },
      ],
      hints: ['`cycle(names)` hands out the names for ever.', 'zip stops with the shorter one, so it stops when the jobs are over.', '`for job, name in zip(jobs, cycle(names)):`'],
      slips: [
        { id: 'runs-out', out: ['dishes: asha\nfloor: ravi\n', 'dishes: asha\n', 'a: zoya\n'], say: 'The names run out, and zip stops there. Who starts again after the last name?' },
        { id: 'everyone', out: ['dishes: asha\ndishes: ravi\nfloor: asha\nfloor: ravi\nbins: asha\nbins: ravi\nplants: asha\nplants: ravi\nlaundry: asha\nlaundry: ravi\n', 'dishes: asha\ndishes: ravi\ndishes: meena\n', 'a: zoya\nb: zoya\n'], say: 'Everyone does every job. You need both walks side by side, not one inside the other.' },
      ],
    },
    { t: 'check', ids: ['it-la-end', 'it-la-chain', 'it-la-match'] },
    {
      t: 'deeper',
      title: 'Why not just a list?',
      blocks: [
        {
          t: 'md',
          md: `\`a + b\` copies both lists. \`chain(a, b)\` copies nothing and walks through one after the other, even if they are files of many gigabytes.

The price: such a value can be used **once**. There is no length, no index and no way back. When you need the values twice, make a list.

\`takewhile(test, xs)\` stops at the first item that fails the test. Since Python 3.12, \`batched(xs, 10)\` hands out tuples of ten.

Read more: [itertools](https://docs.python.org/3/library/itertools.html), with a page of recipes. Ramalho, *Fluent Python*, chapter 17. Beazley and Jones, *Python Cookbook*, recipe 4.7.`,
        },
      ],
    },
  ],
}

const combos: Page = {
  id: 'combos',
  title: 'All pairs, all orders',
  summary: 'No more loops inside loops.',
  blocks: [
    {
      t: 'start',
      title: 'How many matches must be played?',
      scene: 'Four teams, and each plays each other once. You write the matches on paper. Did you forget one? Did you write one twice?',
      before: 'You write one loop inside another over the same list.',
      trouble: 'Every match comes twice, and each team also plays itself. You need extra tests to throw these out.',
      idea: 'These tools give **every** choice exactly once, in a fixed order. You only decide which kind of choice you mean.',
      like: [
        ['people', 'The teams', 'the **items**'],
        ['link', 'One match', 'a **pair**'],
        ['checklist', 'The complete plan, no match twice', 'what `combinations` gives'],
      ],
      terms: [
        ['Combination', 'A choice where the order doesn’t count: A with B is the same as B with A.'],
        ['Permutation', 'A choice where the order counts: gold and silver are different.'],
        ['Product', 'One from the first list with one from the second, in every way.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-itt-story-matches', caption: 'Which squares are left out, and why?' },
    {
      t: 'reason',
      steps: [
        ['What is one match?', 'Two different teams. So I choose two out of four.'],
        ['What does a loop inside a loop give me?', 'Every square of the table, 16 of them. Too many.'],
        ['Which ones are wrong?', 'A with A is no match. And B with A is the same one as A with B.'],
        ['How do I get each pair only once?', 'For each team, take only the teams that stand **behind** it in the list. Then no pair can come back turned round.'],
        ['When would both orders count?', 'Gold and silver: “A before B” is not “B before A”. Then I want all orders.'],
        ['What are the names?', 'Order doesn’t count: **`combinations`**. Order counts: **`permutations`**. One from each of several lists: **`product`**.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-itt-pairs', caption: 'Watch the partners: always to the right.' },
    { t: 'syntax', id: 'three', title: 'Which one?' },
    {
      t: 'recipe',
      title: 'How to choose, and why',
      steps: [
        ['Do you pick from one list or from several?', 'From several, one each: `product`.'],
        ['From one list: does the order count?', 'Yes: `permutations`. No: `combinations`.'],
        ['May the same item come twice?', 'Then use `product` with `repeat`, as for dice.'],
        ['Work out how many there will be before you loop.', 'The numbers grow very fast.'],
      ],
    },
    {
      t: 'lab',
      id: 'how-many',
      title: 'Three letters, two places',
      ask: {
        q: 'combinations, permutations, product: how many of each?',
        options: ['3 6 9', '3 3 9', '6 6 6'],
        miss: ['', 'For permutations, AB and BA are two.', 'Only one of them counts both orders without doubles.'],
        answer: 0,
        why: 'AB AC BC are 3. Both orders make 6. With AA, BB and CC there are 9.',
      },
    },
    {
      t: 'worked',
      title: 'Three players, step by step',
      goal: 'All matches between X, Y and Z.',
      algo: 'pl-py-itt-pairs',
      input: { w: 'XYZ' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Shirts and trousers',
          ask: 'Three shirts and two pairs of trousers. How many days can you look different?',
          work: ['One from each of two lists: `product(shirts, trousers)`.', 'Each of the 3 shirts goes with 2 pairs.', '3 · 2 = 6.'],
          answer: '6 days.',
        },
        {
          title: 'Gold, silver, bronze',
          ask: 'Three runners are in the final. In how many ways can they come in?',
          work: ['The order counts: `permutations(runners)`.', 'Three can be first. Then two are left for second place, and one for third.', '3 · 2 · 1 = 6.'],
          answer: '6 ways.',
        },
        {
          title: 'Only two teams',
          ask: 'How many matches do P and Q play?',
          algo: 'pl-py-itt-pairs',
          input: { w: 'PQ' },
          answer: 'One. By the rule, 2 · 1 / 2.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Testing every setting', 'Each browser with each language: `product` gives all the cases.'],
        ['Comparing each item with each other', 'Which two files are the same, which two points are nearest?'],
        ['Finding a pair with a property', 'Two prices that use up a voucher.'],
      ],
      avoid: [
        'There are many items. All orders of 15 items are more than a million million.',
        'You need just one random choice. `random.sample` picks it at once.',
      ],
    },
    { t: 'breakit', id: 'dice', title: 'Two dice', say: 'Three throws add up to 4: 1+3, 2+2 and 3+1. It should print 3.' },
    {
      t: 'recap',
      mistakes: [
        ['Using two loops over the same list.', 'Each pair comes twice, and each item meets itself.', '`combinations(items, 2)`'],
        ['Expecting equal values to be dropped.', '`combinations([3, 3], 2)` still has one pair.', 'They work by place. Use a `set` first if you want different values.'],
      ],
      points: [
        'Order doesn’t count: `combinations`. Order counts: `permutations`.',
        'One from each list: `product`.',
        'They come one by one, so they need little memory, but maybe much time.',
      ],
    },
    { t: 'arrange', id: 'menu', title: 'Every menu', goal: 'Each drink with each snack. It prints tea-bun, tea-roll, milk-bun, milk-roll.' },
    {
      t: 'make',
      id: 'voucher',
      title: 'Use up the voucher',
      task: 'The first line is a voucher, the second a list of prices. In how many ways can you pick **two different items** that cost exactly that much together?',
      tests: [
        { input: '50\n20 30 25 25 10\n', output: '2\n' },
        { input: '10\n5 1 8\n', output: '0\n' },
        { input: '6\n3 3 3\n', output: '3\n' },
      ],
      hints: ['Go through all pairs of items.', 'Each pair should come once, and no item with itself: `combinations(prices, 2)`.', '`sum(a + b == voucher for a, b in …)` counts the hits.'],
      slips: [
        { id: 'both-orders', out: ['4\n', '0\n', '6\n'], say: 'Everything is counted twice. Item 1 with item 2 is the same choice as 2 with 1.' },
        { id: 'itself', out: ['6\n', '1\n', '9\n'], say: 'One 5 is not 5 + 5. An item was paired with itself, and pairs came in both orders.' },
      ],
    },
    { t: 'check', ids: ['it-co-kind', 'it-co-count', 'it-co-words'] },
    {
      t: 'deeper',
      title: 'How many are coming?',
      blocks: [
        {
          t: 'md',
          md: `For n items and pairs: $n(n-1)/2$ combinations, $n(n-1)$ permutations, $n^2$ products. All orders of n items: $n!$, which is 3,628,800 for only 10.

They are made one by one, so memory is no problem. Time is. Before you loop over them, work out how many there are: \`math.comb(n, k)\` and \`math.perm(n, k)\`.

They work by **position**, not by value: \`combinations([3, 3], 2)\` has one pair, (3, 3).

Read more: [combinatoric iterators](https://docs.python.org/3/library/itertools.html#itertools.combinations). Beazley and Jones, *Python Cookbook*, recipe 4.9. Ramalho, *Fluent Python*, chapter 17.`,
        },
      ],
    },
  ],
}

const groups: Page = {
  id: 'groups',
  title: 'groupby: equal neighbours',
  summary: 'A new group wherever it changes.',
  blocks: [
    {
      t: 'start',
      title: 'Folding what is the same and side by side',
      scene: 'Beads on a string: two red, two blue, one red. You say “2 red, 2 blue, 1 red”, and anyone can thread the same string.',
      before: 'You go through the items and remember the last one and a count.',
      trouble: 'After the loop, the last group is still in your hand. Forget to print it, and it is missing.',
      idea: '`groupby` starts a new group whenever the item **changes**. It only looks at neighbours.',
      like: [
        ['dot', 'A bead', 'an **item**'],
        ['tag', 'Its colour', 'the **key**'],
        ['boxes', 'Beads of one colour in a row', 'one **group**'],
      ],
      but: 'You might gather all red beads in one box. groupby never does; the red one at the end is a group of its own.',
      terms: [
        ['Run', 'Several equal items next to each other.'],
        ['Key', 'What is compared to decide whether two items belong together.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-itt-story-beads', caption: 'When do you say something? Not at every bead.' },
    {
      t: 'reason',
      steps: [
        ['What do I need to know at each bead?', 'Whether it has the same colour as the one before. Older beads don’t matter.'],
        ['The colour is the same. What changes?', 'Only the count.'],
        ['And when it is another one?', 'The group before is complete. I say it, and begin a new one.'],
        ['What ends the last group?', 'No new colour, but the end of the string. That is why it is easily forgotten.'],
        ['If red comes back later, is it the old group?', 'No. It is a new one, because something else was in between. I only ever compare **neighbours**.'],
        ['Who does the watching for me?', '**`groupby`**. It ends a group at each change, and the last one at the end.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-itt-runs', caption: 'The a comes back at the end. What does that mean for the groups?' },
    { t: 'syntax', id: 'groupby', title: 'A key and its items' },
    {
      t: 'recipe',
      title: 'How to group, and why',
      steps: [
        ['Say what makes two items alike, and write it as `key=`.', 'Without a key, the items themselves are compared.'],
        ['One group per key wanted? Sort by the same key first.', 'Sorting brings equal ones next to each other.'],
        ['Loop over pairs of key and group.', 'groupby gives both.'],
        ['Use the group at once, or turn it into a list.', 'It is empty as soon as the loop goes on.'],
      ],
    },
    {
      t: 'lab',
      id: 'by-length',
      title: 'Grouped by length',
      ask: {
        q: 'The words are grouped by their length. How many lines are printed?',
        options: ['2', '3', '4'],
        miss: ['to and be share a group. mango and cat have different lengths, so they are two more.', '', 'to and be stand side by side, so they share one group.'],
        answer: 1,
        why: 'Lengths 2 2, then 5, then 3: three groups.',
      },
    },
    {
      t: 'worked',
      title: 'A word with a double letter',
      goal: 'Which runs are there in hello?',
      algo: 'pl-py-itt-runs',
      input: { w: 'hello' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Rainy days',
          ask: 'The days were wet, wet, dry, wet, wet, wet. How long was the longest rainy spell?',
          work: ['The groups: 2 wet, 1 dry, 3 wet.', 'Keep only the wet ones: 2 and 3.', 'The larger is 3.'],
          answer: '3 days in a row, though it rained on 5.',
        },
        {
          title: 'Orders by town',
          ask: 'The orders are from Pune, Goa, Pune. You want one group for each town. What comes out?',
          work: ['As they stand, there are three groups: Pune, Goa, Pune.', 'Sorted by town first, they are Goa, Pune, Pune.', 'Now there are two groups.'],
          answer: 'First sort, then group, and both by the same key.',
        },
        {
          title: 'Nothing changes',
          ask: 'The text is “zzzz”. How many groups?',
          algo: 'pl-py-itt-runs',
          input: { w: 'zzzz' },
          answer: 'One, with 4 in it. It ends only because the text does.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['The `uniq` command', 'It removes a repeated line only if the two lines stand next to each other.'],
        ['Making data smaller', '“200 white dots” is shorter than 200 times “white”.'],
        ['The longest streak', 'Wins in a row, rainy days in a row.'],
      ],
      avoid: [
        'You want all items with the same key, in any order. A `defaultdict(list)` needs no sorting.',
        'You only need totals. A `Counter` is enough.',
      ],
    },
    { t: 'breakit', id: 'unsorted', title: 'Cities by state', say: 'It should print MH 2, then KA 1.' },
    {
      t: 'recap',
      mistakes: [
        ['Asking a group for its length with `len(group)`.', '`TypeError`: a group has no length.', '`len(list(group))`'],
        ['Keeping the groups in a list and reading them later.', 'They are empty.', 'Store `list(group)`.'],
      ],
      points: [
        'A new group begins where the key changes.',
        'Sort by the same key first to get one group per key.',
        'A group can be read once, and only now.',
      ],
    },
    { t: 'arrange', id: 'streak', title: 'The longest streak', goal: 'W is a win, L a loss. Print the most wins in a row: 3.' },
    {
      t: 'make',
      id: 'squeeze',
      title: 'Squeeze a text',
      task: 'Read a word. Write each **run** of equal letters as the letter and its length, with spaces between.',
      tests: [
        { input: 'aaabccd\n', output: 'a3 b1 c2 d1\n' },
        { input: 'abab\n', output: 'a1 b1 a1 b1\n' },
        { input: 'zzzz\n', output: 'z4\n' },
      ],
      hints: ['groupby gives the letter and the items of the run.', 'The items have no length: `len(list(run))`.', '`" ".join(…)` puts the pieces together.'],
      slips: [
        { id: 'all-together', out: ['a3 b1 c2 d1\n', 'a2 b2\n', 'z4\n'], say: 'You counted each letter in the whole word. abab has four runs of one letter.' },
        { id: 'no-one', out: ['a3 b c2 d\n', 'a b a b\n', 'z4\n'], say: 'The task wants the number behind every letter, even when it is 1.' },
      ],
    },
    { t: 'check', ids: ['it-gr-count', 'it-gr-sort', 'it-gr-later'] },
    {
      t: 'deeper',
      title: 'A group does not wait',
      blocks: [
        {
          t: 'md',
          md: `The group is not a list. It reads from the same source as groupby itself, so when you go on to the next group, the old one is **empty**. Turn it into a list at once if you need it later.

For one group per key, sort by the same key first: \`groupby(sorted(xs, key=f), key=f)\`. If the order does not matter, a \`defaultdict(list)\` needs no sorting and is often simpler.

Read more: [groupby](https://docs.python.org/3/library/itertools.html#itertools.groupby). Beazley and Jones, *Python Cookbook*, recipe 1.15.`,
        },
      ],
    },
  ],
}

const cache: Page = {
  id: 'cache',
  title: 'functools: remember it',
  summary: 'One line, and nothing is worked out twice.',
  blocks: [
    {
      t: 'start',
      title: 'Why work it out twice?',
      scene: 'Someone asks you 47 times 23. You work it out and write the answer on a note. When they ask again, you read the note.',
      before: 'The function works everything out again at each call.',
      trouble: 'A function that calls itself twice asks the same small questions again and again. fib(40) takes hundreds of millions of calls.',
      idea: '`@cache` keeps such notes for a function. Asked again with the same values, it doesn’t run: it hands back the answer.',
      like: [
        ['question', 'The question', 'the **arguments**'],
        ['calculator', 'Working it out', 'the function **runs**'],
        ['note', 'The note with the answer', 'the **cache**'],
      ],
      terms: [
        ['Cache', 'A store of answers that were already worked out.'],
        ['Decorator', 'A line with `@` above a function that changes how it behaves. A later chapter explains it.'],
        ['Recursion', 'A function that calls itself with a smaller problem.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-itt-story-notes', caption: 'How many of the questions were really worked out?' },
    {
      t: 'reason',
      steps: [
        ['What is annoying here?', 'I do the same sum again, though I know that I did it before. I only forgot the answer.'],
        ['What would I have to keep?', 'The question and its answer, side by side.'],
        ['What do I do when a question comes?', 'First look for a note. Only if there is none, work it out and write one.'],
        ['When would a note be wrong?', 'If the same question had another answer tomorrow. The price must depend on nothing else.'],
        ['Where does this help most?', 'Where a function asks itself the same small things again and again, as `fib` does.'],
        ['Must I write that into every function?', 'No. It is the same around all of them. **`@cache`** puts it around yours.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-itt-cache', caption: 'fib(0) is 0, fib(1) is 1. Every other one is the sum of the two before it.' },
    { t: 'syntax', id: 'tools', title: 'Three from functools' },
    {
      t: 'recipe',
      title: 'When and how to use it, and why',
      steps: [
        ['Check that the answer depends only on the arguments.', 'A stored answer must still be true later.'],
        ['Check that the arguments never change: numbers, texts, tuples.', 'They become the key of a dict.'],
        ['Write `@cache` on the line above `def`.', 'The function itself stays as it is.'],
        ['For very many different questions, use `lru_cache(maxsize=…)`.', 'A cache without a limit only grows.'],
      ],
    },
    {
      t: 'lab',
      id: 'once',
      title: 'How often does it work?',
      ask: {
        q: 'square is called with 4, 5 and 4 again. What is printed?',
        options: ['work work work 16', 'work work 16', 'work 16'],
        miss: ['The second 4 is answered from the cache.', '', '5 is a different number, so it runs for 5, too.'],
        answer: 1,
        why: 'It runs once for each different number.',
      },
    },
    {
      t: 'worked',
      title: 'One number further, step by step',
      goal: 'Work out fib(4) with a cache. Which calls find a note?',
      algo: 'pl-py-itt-cache',
      input: { n: '4' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Climbing stairs',
          ask: 'You take 1 or 2 steps at a time. In how many ways can you climb 5 stairs?',
          work: ['The last step comes from stair 4 or from stair 3. So ways(5) = ways(4) + ways(3).', 'ways(1) is 1, and ways(2) is 2.', 'Then 3, 5 and 8.'],
          answer: '8 ways. With a cache, each stair is worked out only once.',
        },
        {
          title: 'The weather',
          ask: 'A function asks a website for the temperature in Pune. Should it get `@cache`?',
          work: ['The first call asks the website and keeps 31 degrees.', 'Every later call reads the note: 31 degrees.', 'In the evening it is still 31, on the note.'],
          answer: 'No. The answer changes though the question is the same.',
        },
        {
          title: 'The smallest case that calls itself',
          ask: 'Work out fib(2). Does the cache help already?',
          algo: 'pl-py-itt-cache',
          input: { n: '2' },
          answer: 'No. fib(1) and fib(0) are two different questions. From fib(3) on, one comes back.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Inside Python itself', '`fnmatch`, which compares file names with patterns such as `*.txt`, keeps its prepared patterns with `lru_cache`.'],
        ['Recursion that meets the same case again', 'Climbing stairs, splitting money, counting ways.'],
      ],
      avoid: [
        'The function prints, saves, or reads the clock. The second call would do nothing.',
        'It is quick already. Looking up the note costs time too.',
      ],
    },
    { t: 'breakit', id: 'lists', title: 'The sum of a list', say: 'It should print 6.' },
    {
      t: 'recap',
      mistakes: [
        ['Caching a function that takes a list.', '`TypeError: unhashable type: \'list\'`', 'Give it a tuple.'],
        ['Changing a list that a cached function returned.', 'The next caller gets the changed list.', 'Return a tuple, or copy before you change it.'],
      ],
      points: [
        'Same arguments, same answer, no second run.',
        'Arguments must be hashable: numbers, texts, tuples.',
        '`cache` keeps everything, `lru_cache` only the most recent.',
      ],
    },
    {
      t: 'make',
      id: 'stairs',
      title: 'Climbing stairs',
      task: 'You climb n stairs, taking **1 or 2** at a time. In how many ways can you do it? For 3 stairs: 1+1+1, 1+2, 2+1. It must be fast for 50.',
      tests: [
        { input: '3\n', output: '3\n' },
        { input: '5\n', output: '8\n' },
        { input: '50\n', output: '20365011074\n' },
      ],
      hints: ['The last move was 1 stair or 2. So `ways(n)` is the sum of two smaller ones.', 'There is one way to climb 0 stairs, and one for 1 stair.', 'Without `@cache` above the function, 50 would take many minutes.'],
      slips: [
        { id: 'one-behind', out: ['2\n', '5\n', '12586269025\n'], say: 'One step behind: 2 stairs can be climbed in two ways. Check your smallest cases.' },
        { id: 'no-order', out: ['2\n', '3\n', '26\n'], say: '1+2 and 2+1 are two different ways. You counted them as one.' },
        { id: 'slow', out: ['3\n', '8\n', null], say: 'Right, but it never finishes for 50. The same numbers are worked out again and again. What keeps an answer?' },
      ],
    },
    { t: 'check', ids: ['it-ca-when', 'it-ca-key', 'it-ca-partial'] },
    {
      t: 'deeper',
      title: 'What the cache costs',
      blocks: [
        {
          t: 'md',
          md: `\`cache\` keeps every answer for as long as the program runs. \`lru_cache(maxsize=1000)\` keeps the last thousand and forgets the ones not used for longest.

Only cache functions whose answer depends on nothing but their arguments. A function that reads the clock or a file would give yesterday's answer.

\`partial(f, 2)\` is a new function with the first argument already filled in. \`reduce(f, xs)\` puts a list together two by two; for sums use \`sum\`, and otherwise a loop is often easier to read.

Read more: [functools](https://docs.python.org/3/library/functools.html). Ramalho, *Fluent Python*, chapters 7 and 9. Beazley and Jones, *Python Cookbook*, recipe 7.8.`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [lazy, combos, groups, cache]
