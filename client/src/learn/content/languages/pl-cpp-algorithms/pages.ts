import type { Page } from '@/learn/types'

/* The algorithms: the shared words. The C++ is in in/cpp.ts. */

const sort: Page = {
  id: 'sort',
  title: 'sort',
  summary: 'A range goes in, and it comes out in order.',
  blocks: [
    {
      t: 'start',
      title: 'Why sort by splitting',
      scene: '200 exam papers are to be put in order of marks. First make two piles, below 50 and from 50 up. Then sort each pile the same way.',
      before: 'Without a plan, you look for the smallest, then for the next smallest, and so on.',
      trouble: 'For 200 papers that is about 20,000 looks. For a million numbers it takes far too long.',
      idea: 'Split around one value: smaller to the left, larger to the right. Now neither side needs the other **ever again**.',
      like: [
        ['pages', 'The whole pile', 'the **range**'],
        ['pin', 'The mark you split at', 'the **pivot**'],
        ['fork', 'Two smaller piles', 'two ranges, sorted the same way'],
      ],
      but: 'A teacher needs a table for the piles. sort swaps the items inside the vector and needs almost no extra room.',
      terms: [
        ['Range', 'The items from one place up to another. The last place is not included.'],
        ['Pivot', 'The value that decides who goes to the left and who to the right.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-alg-story-piles', caption: 'Split at a paper from the middle, then at the first one. The number of piles changes, the result does not.' },
    {
      t: 'reason',
      steps: [
        ['How do I find the paper that goes first?', 'Look at all of them. Then again for the second, and for the third. That is the whole pile, once per paper.'],
        ['What does one walk through the pile teach me?', 'Only the smallest one. That is little for so many looks.'],
        ['Could one walk settle more?', 'Yes: compare each paper with 50. Afterwards I know for every single one in which half it belongs.'],
        ['What is left to do?', 'Order the low half, and order the high half. They never have to be compared with each other again.'],
        ['How do I order a half?', 'The same way: pick a mark, split, and go on. A pile with one paper is in order by itself.'],
        ['What is this called?', '**Quicksort**, and the mark I split at is the **pivot**. `std::sort` begins like this too.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-alg-sort', caption: 'Try a vector that is sorted already: a bad pivot costs more. The library picks better ones.' },
    { t: 'syntax', id: 'sort', title: 'All of it, or a part' },
    {
      t: 'recipe',
      title: 'How to call it, and what it does for you',
      steps: [
        ['Give the range: `std::sort(v.begin(), v.end())`.', 'sort changes these items and no others.'],
        ['It picks a pivot and moves smaller items before it.', 'One walk, and every item is on the right side.'],
        ['It does the same with both sides.', 'Each side is shorter, so this comes to an end.'],
        ['Very short parts it sorts by simple insertion.', 'For a handful of items that is the quickest way.'],
      ],
    },
    {
      t: 'lab',
      id: 'part',
      title: 'Only the first three',
      ask: {
        q: 'What is printed?',
        options: ['1 2 5 8 9', '5 8 9 1 2', '5 8 9 2 1'],
        miss: ['That sorts everything. The range ends after three items.', 'Nothing sorts the last two. They stay as they were.', ''],
        answer: 2,
        why: 'The end is the place after the third item. 2 and 1 are outside the range and stay.',
      },
    },
    {
      t: 'worked',
      title: 'The same program, step by step',
      goal: 'Sort only the first three of five numbers.',
      lab: 'part',
      rows: [
        { do: 'Five numbers.', now: { v: '9 5 8 2 1' } },
        { do: 'The range starts at the 9. Its end is the place of the 2.' },
        { do: 'So 9, 5 and 8 are put in order: 5, 8, 9.', now: { v: '5 8 9 2 1' } },
        { do: '2 and 1 lie outside the range and stay. Print all.', out: '5 8 9 2 1' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'By hand',
          ask: 'The marks are 6, 2, 9, 4 and 7, and you split at 6. What are the two sides, and what comes next?',
          work: ['2 and 4 are smaller: left.', '9 and 7 are larger: right.', 'Left is 2, 4: done. Right becomes 7, 9.', 'Together: 2, 4, 6, 7, 9.'],
          answer: '2, 4 and 9, 7. Both are sorted alone, and the 6 already stands in its final place.',
        },
        {
          title: 'An unlucky split',
          ask: '1, 2, 3, 4, 5 is split at the first item each time. How many are on the two sides?',
          work: ['Split at 1: nothing is smaller, four are larger.', 'Split at 2: nothing, and three.', 'A good split would be near the middle: two and two.'],
          answer: '0 and 4, then 0 and 3. Each split settles only one item, so it is as slow as looking for the smallest.',
        },
        {
          title: 'Two items',
          ask: 'The animation sorts just 30 and 10. How much work is left after one split?',
          algo: 'pl-cpp-alg-sort',
          input: { a: '30 10' },
          answer: 'None. Each side has one item at most, and one item is always in order.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Before a search', 'In a sorted vector, `lower_bound` needs only a few looks.'],
        ['Before finding repeats', 'Equal items stand side by side after sorting.'],
        ['Tables on a screen', 'One click on a column sorts all rows by it.'],
      ],
      avoid: [
        'You only want the largest or the smallest. `std::max_element` finds it in one walk.',
        'You only want the ten best of a million. `std::partial_sort` puts only those in order.',
      ],
    },
    { t: 'breakit', id: 'dedupe', title: 'Each number once', say: 'It should print 1 2 3.' },
    {
      t: 'recap',
      mistakes: [
        ['Sorting again after each new item.', 'It gets slower and slower.', 'Add all first, then sort once.'],
        ['Expecting a new vector: `auto w = std::sort(…)`.', 'It does not compile: sort gives nothing back.', 'Copy first, then sort the copy.'],
      ],
      points: [
        'sort works in place, on a range you give it.',
        'It splits around a pivot, then does both sides.',
        'A million items take about 20 million comparisons.',
      ],
    },
    { t: 'arrange', id: 'median', title: 'The one in the middle', goal: 'Print the middle value of the marks, 60, and then the highest, 95.' },
    {
      t: 'make',
      id: 'closest',
      title: 'The closest two',
      task: 'Read at least two numbers. Print the **smallest difference** between any two of them.',
      tests: [
        { input: '30 5 20 90 23\n', output: '3\n' },
        { input: '4 9 4\n', output: '0\n' },
        { input: '100 1\n', output: '99\n' },
        { input: '-5 6 20 -1\n', output: '4\n' },
      ],
      hints: ['After sorting, the two closest numbers stand next to each other.', 'Sort, then look at each pair of neighbours `v[i] - v[i - 1]`.', 'Start the best with the first pair and use `std::min` to keep the smaller one.'],
      slips: [
        { id: 'unsorted', out: ['15\n', '5\n', '99\n', '11\n'], say: 'You compared neighbours in the order they were typed. The two closest may stand far apart until you sort.' },
        { id: 'largest', out: ['60\n', '5\n', '99\n', '14\n'], say: 'This is the largest gap between neighbours. The smallest one is asked for.' },
      ],
    },
    { t: 'check', ids: ['alg-so-range', 'alg-so-list', 'alg-so-cost'] },
    {
      t: 'deeper',
      title: 'What std::sort really does',
      blocks: [
        {
          t: 'md',
          md: `The standard only promises the result and at most about n · log n comparisons. The usual implementation, **introsort**, is three methods in one: splitting around a pivot as above, a switch to heapsort when the splits are bad, and insertion sort for short parts. The switch is why no input can make it slow.

For n = 1,000,000 that is about 20 million comparisons, against 500,000 million for comparing every pair.

Read more: [eel.is/c++draft/sort](https://eel.is/c++draft/sort). Josuttis, *The C++ Standard Library*, chapter 11. Meyers, *Effective STL*, Item 31: which sorting algorithm to choose.`,
        },
      ],
    },
  ],
}

const order: Page = {
  id: 'order',
  title: 'Your own order',
  summary: 'You say who comes first.',
  blocks: [
    {
      t: 'start',
      title: 'Why you say who comes first',
      scene: 'In a race the shortest time wins, in a high jump the greatest height. The judge can order any list, but someone must say what "better" means.',
      before: 'Numbers and words have one order that everyone knows: from small to large, from a to z.',
      trouble: 'Runners, students and orders have none. sort can’t guess whether you mean the name or the time.',
      idea: 'Give sort a small function that gets **two** items and answers one question: does a come before b?',
      like: [
        ['scale', 'Two runners side by side', 'the two parameters'],
        ['question', 'Is this one faster?', 'the **comparison**'],
        ['trophy', 'The list of places', 'the sorted vector'],
      ],
      but: 'A judge may think about a tie. The function must answer it at once: for equals, the answer is no.',
      terms: [
        ['Comparison', 'A function that says yes if its first argument has to stand before the second.'],
        ['Stable', 'Equal items keep the order they had before.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-alg-story-race', caption: 'The same people, two questions, two winners.' },
    {
      t: 'reason',
      steps: [
        ['Who is the best of these runners?', 'I can’t say before I know what counts: the time, the age or the name.'],
        ['How do I put them in order by time?', 'I hold two against each other: is this one faster? If yes, this one stands before the other.'],
        ['Is that one question enough for the whole list?', 'Yes. Whoever sorts can hold any two against each other. All moving about is their job.'],
        ['What if two have the same time?', 'Then neither is faster. The answer is no, whichever way I ask.'],
        ['And if the start number shall decide then?', 'I ask for the time first. Only if the times are equal do I ask about the number.'],
        ['What do I hand to sort?', 'A small function with two items and a yes or no: the **comparison**.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-alg-order', caption: 'You never move anything. You only answer yes or no.' },
    { t: 'syntax', id: 'lambda', title: 'The question, written down' },
    {
      t: 'recipe',
      title: 'How to write the question, and why like this',
      steps: [
        ['Take both items by `const&`.', 'sort asks thousands of times, and copies would be slow.'],
        ['Return `a.x < b.x` for small to large.', 'Yes means: a stands before b.'],
        ['Turn the sign round for large to small.', '`>` answers yes for the larger one.'],
        ['For two rules, use the second only when the first is equal.', 'Otherwise the first rule would be broken again.'],
        ['Never use `<=` or `>=`.', 'Two equal items would each want to be first.'],
      ],
    },
    {
      t: 'lab',
      id: 'marks',
      title: 'Highest marks first',
      ask: {
        q: 'Ravi and Meera both have 80. Who comes first?',
        options: ['Meera: M comes before R', 'Ravi: he was first in the vector', 'Nobody can say'],
        miss: ['The names are never compared.', '', 'That is plain sort. stable_sort promises more.'],
        answer: 1,
        why: 'stable_sort keeps equal items in their old order. With plain sort, nobody could say.',
      },
    },
    {
      t: 'worked',
      title: 'The same program, step by step',
      goal: 'Order three students, the highest marks first.',
      lab: 'marks',
      rows: [
        { do: 'Three students, in the order they were entered.', now: { v: 'Ravi 80, Asha 95, Meera 80' } },
        { do: 'Asha against Ravi: 95 is more than 80. Asha goes to the front.', now: { v: 'Asha 95, Ravi 80, Meera 80' } },
        { do: 'Ravi against Meera: 80 is not more than 80. Meera against Ravi: no, too. They are equal.' },
        { do: 'stable_sort leaves equals as they were, so Ravi stays before Meera.' },
        { do: 'Print the names.', out: 'Asha Ravi Meera' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Cheapest, then best',
          ask: 'Three hotels: 900 with 4 stars, 700 with 3, 700 with 5. Cheapest first, and more stars first when equal.',
          work: ['700 comes before 900, whatever the stars are.', 'The two 700s are equal, so the stars decide.', 'More stars first: 5 before 3.'],
          answer: '700 with 5, 700 with 3, 900 with 4.',
        },
        {
          title: 'A wrong question',
          ask: 'Someone writes `a.time <= b.time`. Two runners have 12 seconds each. What does sort hear?',
          work: ['Is the first before the second? 12 <= 12: yes.', 'Is the second before the first? Yes again.', 'With `<` both answers are no, which means: equal.'],
          answer: 'That each of them comes before the other. No order can do that, so anything may happen.',
        },
        {
          title: 'All of one length',
          ask: 'The words are `fig tea jam`, sorted by length. What moves?',
          algo: 'pl-cpp-alg-order',
          input: { s: 'fig tea jam' },
          answer: 'Nothing. For this question they are all equal, and stable_sort keeps equal ones as they came.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Price lists', 'Cheapest first, and equal prices by name.'],
        ['Tables', 'Sort by name, then stably by class. Inside each class, the names are still in order.'],
        ['Any type of your own', 'A vector of students, places or orders.'],
      ],
      avoid: [
        'The type has one natural order that you need everywhere. Give it `operator<=>` once.',
        'You compare by one single member. `std::ranges::sort(v, {}, &Student::marks)` is shorter.',
      ],
    },
    { t: 'breakit', id: 'whole', title: 'By age', say: 'It should print Zoya, the youngest.' },
    {
      t: 'recap',
      mistakes: [
        ['Returning a difference: `return a.x - b.x;`.', 'Every number but 0 counts as yes, so the order is nonsense.', 'Return `a.x < b.x`.'],
        ['Counting on the order of equal items with `std::sort`.', 'It may be another one with more items.', 'Use `std::stable_sort`, or add a second rule.'],
      ],
      points: [
        'The function answers: does a come before b?',
        'Equal items must get a no, both ways.',
        '`stable_sort` keeps equals in their old order.',
      ],
    },
    { t: 'arrange', id: 'two-keys', title: 'Two rules', goal: 'Most points first; equal points by name. It prints Asha, Zoya, Ravi.' },
    {
      t: 'make',
      id: 'last-digit',
      title: 'By the last digit',
      task: 'Read positive numbers. Print them ordered by their **last digit**, smallest first. When the last digits are equal, the **larger number** comes first.',
      tests: [
        { input: '21 40 13 91 7\n', output: '40 91 21 13 7\n' },
        { input: '5 15 25\n', output: '25 15 5\n' },
        { input: '9 8 7\n', output: '7 8 9\n' },
        { input: '30\n', output: '30\n' },
      ],
      hints: ['`x % 10` is the last digit.', 'If the last digits differ, compare those.', 'If they are the same: `return a > b;`.'],
      slips: [
        { id: 'one-key', out: ['40 21 91 13 7 \n', '5 15 25 \n', '7 8 9 \n', '30 \n'], say: 'The last digits are in order, but numbers with the same last digit are not. Your rule needs a second part.' },
        { id: 'and', out: ['40 21 91 13 7 \n', '5 15 25 \n', '9 8 7 \n', '30 \n'], say: 'Both rules at once never fit all pairs. Ask the second question only when the first one is a tie.' },
      ],
    },
    { t: 'check', ids: ['alg-or-strict', 'alg-or-says', 'alg-or-proj'] },
    {
      t: 'deeper',
      title: 'Why <= is a bug',
      blocks: [
        {
          t: 'md',
          md: `sort relies on three promises: no item comes before itself, a before b means b is not before a, and the order carries over from a to b to c. The standard calls this a **strict weak ordering**.

With \`a <= b\`, an item comes before itself, and the first two promises break. sort may then run past the end of the vector: undefined behaviour, often only with many equal items, so tests miss it.

Read more: Meyers, *Effective STL*, Item 21: always have comparison functions return false for equal values.`,
        },
      ],
    },
  ],
}

const search: Page = {
  id: 'search',
  title: 'Search by halving',
  summary: 'Twenty looks find one in a million.',
  blocks: [
    {
      t: 'start',
      title: 'Why halving is so quick',
      scene: 'Someone thinks of a number from 1 to 100. You say 50 and hear "higher". Half of the numbers are gone at once. Seven guesses are always enough.',
      before: 'Without order, you have to look at every item until you meet the right one.',
      trouble: 'In a million items that can take a million looks.',
      idea: 'If the items are **sorted**, one look in the middle rules out half of them. Twenty halvings make a million into one.',
      like: [
        ['question', 'Higher or lower?', 'compare with the middle'],
        ['scissors', 'Half of the numbers are gone', 'move `lo` or `hi`'],
        ['pin', 'The last number left', 'the place that is handed back'],
      ],
      but: 'A guesser always finds the number. Here it may be missing, and you get the place where it would go.',
      terms: [
        ['Lower bound', 'The first place whose item is not smaller than x.'],
        ['Upper bound', 'The first place whose item is larger than x.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-alg-story-guess', caption: 'Even the worst number is found in four questions.' },
    {
      t: 'reason',
      steps: [
        ['What does "higher" tell me when I say 50?', 'That 1 to 50 are all wrong. Fifty numbers are out with one question.'],
        ['And if I had said 1?', '"Higher" would rule out one number. The question in the middle is the one that always takes half.'],
        ['How often can I halve 100?', '100, 50, 25, 13, 7, 4, 2, 1: seven times. For a million it is twenty times.'],
        ['Can I do that with any list?', 'Only if it is in order. Otherwise "larger than the middle one" says nothing about the rest.'],
        ['What if the number isn’t in the list?', 'The halving still ends at one place. That is where it would have to stand.'],
        ['What is this called?', '**Binary search**. The place it ends at is the **lower bound**.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-alg-bound', caption: 'Look for 35, which is not there. The answer is where it would go.' },
    { t: 'syntax', id: 'bounds', title: 'Three questions' },
    {
      t: 'recipe',
      title: 'How to search, and why each step is there',
      steps: [
        ['Sort first, or keep the vector sorted.', 'Only then does one look tell you something about a whole half.'],
        ['Call `std::lower_bound(v.begin(), v.end(), x)`.', 'It gives the first place where x stands, or would stand.'],
        ['Check that it is not `v.end()`.', 'All items may be smaller than x.'],
        ['Check that `*it == x`.', 'The item there may be a larger one.'],
      ],
    },
    {
      t: 'lab',
      id: 'count-equal',
      title: 'How many are equal?',
      ask: {
        q: 'What is printed for 2?',
        options: ['1 and 4, so 3 of them', '1 and 3, so 2 of them', '2 and 4, so 2 of them'],
        miss: ['', 'Place 3 still holds a 2. upper_bound goes one further.', 'Place 1 is the first 2, counting from 0.'],
        answer: 0,
        why: 'lower_bound finds the first 2, at place 1. upper_bound finds the first item after them, at place 4.',
      },
    },
    {
      t: 'worked',
      title: 'The same program, step by step',
      goal: 'How often does the 2 stand in a sorted vector?',
      lab: 'count-equal',
      rows: [
        { do: 'The items are sorted, so equal ones stand together.', now: { v: '1 2 2 2 5' } },
        { do: 'lower_bound looks for the first item that is not smaller than 2. That is place 1.' },
        { do: 'upper_bound looks for the first item that is larger than 2. That is the 5, at place 4.' },
        { do: 'From place 1 up to place 4 there are 4 − 1 = 3 items.', out: '1 and 4, so 3 of them' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Which tax band?',
          ask: 'The bands start at 0, 300, 700 and 1200. In which band is 850? Use one search.',
          work: ['`upper_bound` for 850 gives the first start that is larger: 1200.', 'The band is the one just before it.', 'One step back: 700.'],
          answer: 'In the third, which starts at 700.',
        },
        {
          title: 'How many passed?',
          ask: 'The marks are sorted: 21, 35, 40, 40, 66, 90. The pass mark is 40. How many passed, without counting them one by one?',
          work: ['`lower_bound` for 40 gives place 2, the first 40.', 'Everything from there to the end is 40 or more.', '6 − 2 = 4.'],
          answer: 'Four: 6 items minus place 2.',
        },
        {
          title: 'Larger than everything',
          ask: 'The animation looks for 60 in 10 to 50. Where does it end?',
          algo: 'pl-cpp-alg-bound',
          input: { x: '60' },
          answer: 'Behind the last item, at `end()`. That is why you must check before you read.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Finding the change that broke a program', '`git bisect` halves the list of changes until one is left.'],
        ['Tables that change rarely', 'Sort once, then search as often as you like.'],
        ['Ranks and steps', 'Which tax band, which grade, which place in the list?'],
      ],
      avoid: [
        'The items are not sorted and you search only once. `std::find` is quicker than sorting first.',
        'New items come in all the time. A `std::set` stays sorted by itself.',
      ],
    },
    { t: 'breakit', id: 'not-sorted', title: 'Is 9 there?', say: 'It should print yes.' },
    {
      t: 'recap',
      mistakes: [
        ['Reading `*it` without a check.', 'It works until x is larger than everything.', 'Compare with `v.end()` first.'],
        ['Sorting from large to small, then calling `lower_bound(…, x)`.', 'It looks in the wrong half.', 'Give it the same comparison: `std::greater<>()`.'],
      ],
      points: [
        'It works only on a sorted range.',
        'Each look removes half of what is left.',
        '`lower_bound` gives a place, not a yes or no.',
        '`upper_bound` minus `lower_bound` is how many are equal.',
      ],
    },
    {
      t: 'make',
      id: 'rank',
      title: 'Your place in the list',
      task: 'Read `n` and `n` scores, then more scores until the input ends. For each of those, print its **rank**: 1 plus how many of the n scores are higher.',
      tests: [
        { input: '5\n70 90 80 90 60\n85 90 10\n', output: '3\n1\n6\n' },
        { input: '1\n50\n50 51 49\n', output: '1\n1\n2\n' },
        { input: '3\n5 5 5\n5 4\n', output: '1\n4\n' },
      ],
      hints: ['Sort the n scores once, before the questions.', 'The higher ones are all items from `upper_bound` to the end.', '`v.end() - std::upper_bound(v.begin(), v.end(), x) + 1`'],
      slips: [
        { id: 'lower', out: ['3\n3\n6\n', '2\n1\n2\n', '4\n4\n'], say: 'An equal score is counted as higher. Skip the equal ones too: one of the two bounds stops behind them.' },
        { id: 'from-front', out: ['4\n6\n1\n', '2\n2\n1\n', '4\n1\n'], say: 'You counted the lower scores. Rank 1 is the best, so count from the other end.' },
      ],
    },
    { t: 'check', ids: ['alg-se-looks', 'alg-se-found', 'alg-se-which'] },
    {
      t: 'deeper',
      title: 'What it costs',
      blocks: [
        {
          t: 'complexity',
          title: 'Looking for one of n items',
          rows: [
            { op: 'find', time: 'n', note: 'any range, any order' },
            { op: 'binary_search, lower_bound', time: 'log n', note: 'sorted, and with jumps: vector, deque, array' },
            { op: 'sort first, then search', time: 'n log n', note: 'worth it when you search many times' },
          ],
        },
        { t: 'md', md: 'On a `std::set`, call the member `s.lower_bound(x)`. The free `std::lower_bound` works too, but it has to walk the set step by step. See Meyers, *Effective STL*, Item 44: prefer member functions to algorithms with the same names.' },
      ],
    },
  ],
}

const remove: Page = {
  id: 'remove',
  title: 'remove, then erase',
  summary: 'Why taking items out needs two steps.',
  blocks: [
    {
      t: 'start',
      title: 'Why taking out needs two steps',
      scene: 'In a row of ten chairs, three people leave. The others move up to the front. Now everyone sits together, but there are still ten chairs.',
      before: 'You could erase each item alone, and close the gap each time.',
      trouble: 'With many to erase, the same items are moved again and again.',
      idea: 'Do it in **one walk**: move each item to keep to the next free place in front. Then cut off the tail at once.',
      like: [
        ['people', 'Those who stay move up', '`remove`'],
        ['flag', 'Behind the last one', 'the place it hands back'],
        ['scissors', 'Carry the empty chairs away', '`erase`'],
      ],
      but: 'Empty chairs are empty. The places at the end of the vector still hold old values.',
      terms: [
        ['Leftovers', 'The places behind the last kept item. Nobody promises what stands there.'],
        ['Idiom', 'A few words of code that everybody writes the same way.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-alg-story-chairs', caption: 'Everyone who stays moves at most once.' },
    {
      t: 'reason',
      steps: [
        ['Three people leave. What do I want in the end?', 'The others side by side at the front, still in the same order.'],
        ['What if I close each gap as soon as it is there?', 'Then the ones at the back move up three times, once for each who left.'],
        ['Can everybody move just once?', 'Yes, if I know how many seats before them are free. So I walk along and remember the next free seat.'],
        ['What does each person do, then?', 'Those who stay go to that seat, and the free seat is now one further. Those who leave are just passed over.'],
        ['Are there fewer chairs now?', 'No. People have moved, but nobody has carried a chair away. That is a second job, done once at the end.'],
        ['What are the two jobs called?', '**`remove`** moves the items to keep. **`erase`** cuts off the end.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-alg-remove', caption: 'One walk, and each item moves at most once.' },
    { t: 'syntax', id: 'erase', title: 'The old way and the short way' },
    {
      t: 'recipe',
      title: 'How to remove, and why it needs both calls',
      steps: [
        ['Call `std::remove(v.begin(), v.end(), x)`.', 'It moves the items to keep to the front, in their order.'],
        ['Take the place it hands back.', 'That is the new end: behind it are only leftovers.'],
        ['Call `v.erase(place, v.end())`.', 'Only the container itself can become shorter.'],
        ['In C++20, write `std::erase(v, x)`.', 'One call does both, so nothing can be forgotten.'],
      ],
    },
    {
      t: 'lab',
      id: 'leftovers',
      title: 'Only remove',
      ask: {
        q: 'The zeros are removed, with no erase. What are the size and the first three items?',
        options: ['3, and 5 8 2', '5, and 5 8 2', '5, and 5 0 8'],
        miss: ['The size changes only with erase.', '', 'The zeros in front are gone: 8 moved up.'],
        answer: 1,
        why: 'The items to keep are at the front. The vector itself never became shorter.',
      },
    },
    {
      t: 'worked',
      title: 'The same program, step by step',
      goal: 'Move the zeros out of the way, but do not cut.',
      lab: 'leftovers',
      rows: [
        { do: 'Five items, two of them zeros.', now: { v: '5 0 8 0 2' } },
        { do: '5 stays where it is. The 0 is passed over.' },
        { do: '8 moves to the second place, 2 to the third.' },
        { do: 'remove hands back the place behind the 2. It is kept in `first`.' },
        { do: 'The size is still 5. The loop prints only up to `first`.', out: '5, and 5 8 2' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'By hand',
          ask: 'Take the 3s out of 3, 8, 3, 5. What stands in the vector after remove, and what does it hand back?',
          work: ['The next free place is 0. The 3 is passed over.', '8 goes to place 0. The next free one is 1.', '3 is passed over. 5 goes to place 1.', 'The next free place is 2: that is the answer.'],
          answer: '8 and 5 stand at the front, and it hands back place 2. Behind that are leftovers.',
        },
        {
          title: 'Each once',
          ask: 'A guest list is sorted: Asha, Asha, Om, Ravi, Ravi. How do you get each name once?',
          work: ['`unique` keeps the first of each group and moves it up: Asha, Om, Ravi.', 'It hands back the place behind Ravi.', '`erase` cuts from there to the end.'],
          answer: '`unique`, then `erase`. It works because equal names stand side by side.',
        },
        {
          title: 'Nothing to take out',
          ask: 'All numbers are even, so all may stay. How much is moved, and how much is cut?',
          algo: 'pl-cpp-alg-remove',
          input: { a: '4 8 6' },
          answer: 'Nothing. The new end is the old end, so erase gets an empty range and does no harm.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Cleaning data', 'Readings that can’t be right, empty lines, orders that were cancelled.'],
        ['Games', 'Everything that was hit leaves the list, once per picture.'],
        ['Repeats', '`sort`, then `unique`, then `erase`: each value once.'],
      ],
      avoid: [
        'It is a list, a set or a map. They remove without shifting: use `std::erase_if(m, test)` or `l.remove(x)`.',
        'Only one item goes, and you know its place. `v.erase(it)` is enough.',
      ],
    },
    { t: 'breakit', id: 'only-remove', title: 'Away with the zeros', say: 'It should print 5 8 2.' },
    {
      t: 'recap',
      mistakes: [
        ['Writing `v.erase(std::remove(…))` without `v.end()`.', 'Only one item is cut off, or it crashes if nothing was found.', 'Give erase both ends.'],
        ['Printing the leftovers to see "what was removed".', 'You see any old values.', 'Use `std::partition` if you still need them.'],
      ],
      points: [
        '`remove` moves, `erase` cuts.',
        'After `remove` the size is the same as before.',
        '`std::erase(v, x)` and `std::erase_if(v, test)` do both.',
      ],
    },
    { t: 'arrange', id: 'unique', title: 'Each one once', goal: 'Print every number once, in order: 1 3 7. unique removes only equal neighbours.' },
    {
      t: 'make',
      id: 'clean',
      title: 'Clean the readings',
      task: 'The program has read numbers. Take out all that are **below 0 or above 100**. Print how many were taken out, then the rest on one line, or `none`.',
      tests: [
        { input: '50 -3 101 0 100\n', output: '2\n50 0 100\n' },
        { input: '-1 -1 200\n', output: '3\nnone\n' },
        { input: '7\n', output: '0\n7\n' },
      ],
      hints: ['`std::erase_if` takes the vector and a function that says which items go.', 'It hands back how many it took out.', '`[](int x) { return x < 0 || x > 100; }`'],
      slips: [
        { id: 'keep', out: ['3\n-3 101 \n', '0\n-1 -1 200 \n', '1\nnone\n'], say: 'The good ones went and the bad ones stayed. The function says who has to **go**.' },
        { id: 'edges', out: ['4\n50 \n', '3\nnone\n', '0\n7 \n'], say: '0 and 100 are allowed, and you took them out. Look at the signs at the two edges.' },
      ],
    },
    { t: 'check', ids: ['alg-re-size', 'alg-re-unique', 'alg-re-loop'] },
    {
      t: 'deeper',
      title: 'Why remove cannot do it alone',
      blocks: [
        {
          t: 'md',
          md: `An algorithm knows a range only by its two iterators. It can move items, but it cannot reach the container that owns them. So remove does its half and hands back the new end; the container's own erase does the other.

This is called the **erase-remove idiom**. Since C++20, \`std::erase(v, x)\` and \`std::erase_if(v, test)\` do both for every standard container.

Read more: Meyers, *Effective STL*, Item 32: follow remove-like algorithms by erase. [eel.is/c++draft/alg.remove](https://eel.is/c++draft/alg.remove).`,
        },
      ],
    },
  ],
}

const whole: Page = {
  id: 'whole',
  title: 'One call, no loop',
  summary: 'Every common loop has a name.',
  blocks: [
    {
      t: 'start',
      title: 'Why common loops have names',
      scene: 'In the evening a shopkeeper asks the till three things: how much came in, what was the largest sale, how many people paid by card?',
      before: 'For each question you write a loop with a variable before it and a test inside.',
      trouble: 'Three loops look almost the same. The reader has to study each one to see what it is for.',
      idea: 'Every common loop has a **name**. Read the name, and you know what the loop does.',
      like: [
        ['receipt', 'The list of sales', 'the range'],
        ['plus', 'How much came in?', '`accumulate`'],
        ['trophy', 'The largest sale', '`max_element`'],
        ['tick', 'How many by card?', '`count_if`'],
      ],
      but: 'A till answers with an amount. `max_element` answers with a place, and the star reads the amount there.',
      terms: [
        ['Start value', 'What the sum begins with, before the first item is added.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-alg-story-till', caption: 'One roll of paper, three questions, each with one thing to remember.' },
    {
      t: 'reason',
      steps: [
        ['What do all three questions have in common?', 'Go through the sales one by one, and remember one thing on the way.'],
        ['What do I remember for the sum?', 'The sum so far. It has to begin with something: 0, or the money that was in the till already.'],
        ['And for the largest sale?', 'Which one is the largest so far. If I keep its place, I can also say when it was.'],
        ['And for "how many"?', 'A count, and a question to each sale: were you paid by card?'],
        ['Would a reader see that in three loops?', 'Only after reading them. The walk looks the same in all three, and hides the one thing that differs.'],
        ['What if each walk had a name?', 'Then the name says it all: **`accumulate`**, **`max_element`**, **`count_if`**.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-alg-whole', caption: 'The start value can be anything, and it decides the type of the sum.' },
    { t: 'syntax', id: 'whole', title: 'The name says what it does' },
    {
      t: 'recipe',
      title: 'How to ask, and why each part is there',
      steps: [
        ['Pick the name that says what you want.', 'The next reader sees the purpose at once.'],
        ['Give the range.', 'The same call works on a vector, a list or a part of them.'],
        ['Give `accumulate` a start value: `0`, or `0.0`.', 'Its type is the type of the sum.'],
        ['Read a place with `*`.', '`max_element` hands back where the item stands.'],
      ],
    },
    {
      t: 'lab',
      id: 'report',
      title: 'Three at once',
      ask: {
        q: 'The marks are 72, 35, 90 and 58. What is printed?',
        options: ['3 passed, best 90, sum 255', '3 passed, best 3, sum 255', '1 passed, best 90, sum 255'],
        miss: ['', 'That is a place, not a mark. The code uses the star.', '1 is how many failed.'],
        answer: 0,
        why: 'max_element hands back a place, and the star reads the item there.',
      },
    },
    {
      t: 'worked',
      title: 'The same program, step by step',
      goal: 'Three answers about four marks.',
      lab: 'report',
      rows: [
        { do: 'The marks are ready.', now: { v: '72 35 90 58' } },
        { do: 'count_if asks each one: 40 or more? 72 yes, 35 no, 90 yes, 58 yes. That makes 3.' },
        { do: 'max_element remembers the place of the best so far: 72, then 90.' },
        { do: 'accumulate starts at 0: 72, 107, 197, 255.' },
        { do: 'Put together, that is one line.', out: '3 passed, best 90, sum 255' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'With money in the till',
          ask: 'The till starts with 500. The sales are 120 and 80. What does `accumulate` need to answer 700?',
          work: ['The start value is what the sum begins with: 500.', '500 + 120 = 620.', '620 + 80 = 700.'],
          answer: 'The start value 500, as its third argument.',
        },
        {
          title: 'Is anything sold out?',
          ask: 'The stock is 4, 0, 7 and 0. Which name fits "is anything at 0", and how far does it walk?',
          work: ['The answer is a yes or a no, not a number.', '4 is not 0. The next one is.', 'One yes is enough, so the rest is not looked at.'],
          answer: '`any_of`. It stops at the second item.',
        },
        {
          title: 'Start at nothing',
          ask: 'The start value is 0 now, and there is one item, 7. What is the sum?',
          algo: 'pl-cpp-alg-whole',
          input: { a: '7', x: '0' },
          answer: '7. An empty range would give the start value itself, so 0 is right for a sum.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Reports', 'A sum, an average, the largest, how many: one line each.'],
        ['Checks', '`all_of`, `any_of` and `none_of` say yes or no about the whole range.'],
        ['Copying with a change', '`transform` applies a function to every item.'],
      ],
      avoid: [
        'You need several answers and the range is very long. One loop walks it once, three calls walk it three times.',
        'The name would need a long, hidden lambda. A plain `for` says it better.',
      ],
    },
    { t: 'breakit', id: 'cut', title: 'The bill', say: 'It should print 6.75.' },
    {
      t: 'recap',
      mistakes: [
        ['Adding many large ints with start value `0`.', 'The sum runs over, and that is undefined behaviour.', 'Start with `0LL`.'],
        ['Reading `*std::max_element(…)` of an empty range.', 'Undefined behaviour: it hands back the end.', 'Ask `v.empty()` first.'],
      ],
      points: [
        'Say what you want, not how to loop.',
        'The start value sets the type of the sum.',
        '`max_element` and `min_element` give places.',
      ],
    },
    {
      t: 'make',
      id: 'below',
      title: 'Below the average',
      task: 'The program has read at least one number. Print how many are **below the average** of them all.',
      tests: [
        { input: '1 2 6\n', output: '2\n' },
        { input: '1 2\n', output: '1\n' },
        { input: '5 5 5\n', output: '0\n' },
        { input: '1 1 2 2 3\n', output: '2\n' },
      ],
      hints: ['First the sum with `std::accumulate`, then the average.', 'Start with `0.0`, so that the average keeps its decimals.', '`std::count_if` with a function that captures the average: `[=](int x) { return x < avg; }`.'],
      slips: [
        { id: 'whole-average', out: ['2\n', '0\n', '0\n', '0\n'], say: 'The average was cut to a whole number: for 1 1 2 2 3 it is 1.8. Look at the type of your start value.' },
        { id: 'equal-too', out: ['2\n', '1\n', '3\n', '2\n'], say: 'Numbers equal to the average are counted too. Below means less.' },
      ],
    },
    { t: 'check', ids: ['alg-wh-type', 'alg-wh-match', 'alg-wh-empty'] },
  ],
}

export const pages: Page[] = [sort, order, search, remove, whole]
