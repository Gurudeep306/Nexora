import type { Page } from '@/learn/types'

/* Sorting and searching: the shared words. The Go is in in/go.ts. */

const sortPage: Page = {
  id: 'sort',
  title: 'Sort a slice',
  summary: 'slices.Sort changes the slice you give it.',
  blocks: [
    {
      t: 'start',
      title: 'Why sorting changes the slice',
      scene: 'Exam papers lie on a table in any order. You sort them where they lie, best on top. You don’t photocopy all of them first.',
      before: 'Without this idea, you look for the largest, write it down, cross it out, and begin again.',
      trouble: 'That takes a walk through the whole pile for each paper. And you expect a new list that never comes.',
      idea: '`slices.Sort` moves the items **where they are**. Afterwards the same slice is in order.',
      like: [
        ['pages', 'The pile of papers', 'the **slice**'],
        ['swap', 'Moving papers around', '`slices.Sort(xs)`'],
        ['copy', 'A copy, if you need the old order', '`slices.Clone(xs)`'],
      ],
      terms: [
        ['In place', 'The items move in their own array. No second one is made.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-so-story-papers', caption: 'One table, one pile. Look where the papers lie at the end.' },
    {
      t: 'reason',
      steps: [
        ['What do I have on the table?', 'One pile, and no room for a second one. I don’t need one either.'],
        ['What would I do by hand?', 'Take the next paper, and push it to its place among those that are in order already.'],
        ['What must I know for that?', 'Only which of two is the smaller one. For numbers and texts, Go knows that itself.'],
        ['Where do the papers lie in the end?', 'On the same table. The old order is gone.'],
        ['Who else looks at this table?', 'Everyone who has a slice of the same array. If someone needs the old order, I copy it first.'],
        ['So what do I write?', '`slices.Sort(xs)`, with nothing on the left. There is no new slice to keep.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-so-sort', caption: 'Give it numbers that are sorted already. How many move?' },
    { t: 'syntax', id: 'sort', title: 'Sort, and look at the ends' },
    {
      t: 'recipe',
      title: 'How to get them from the top, each once',
      steps: [
        ['Still need the old order? Clone first.', 'Afterwards it is gone.'],
        ['Sort: `slices.Sort(xs)`.', 'Equal values now stand side by side.'],
        ['Remove repeats: `xs = slices.Compact(xs)`.', 'It only looks at neighbours, so it must come after sorting.'],
        ['Turn it around: `slices.Reverse(xs)`.', 'Sort always goes from small to large.'],
      ],
    },
    {
      t: 'lab',
      id: 'texts',
      title: 'Sorting texts',
      ask: {
        q: 'The slice holds "file10", "file9" and "Zoo". In which order do they come out?',
        options: ['Zoo file10 file9', 'file9 file10 Zoo', 'file10 file9 Zoo'],
        miss: ['', 'Texts are compared letter by letter. The 1 of 10 comes before the 9.', 'Capital letters have smaller numbers, so they all come first.'],
        answer: 0,
        why: 'Letter by letter: Z comes before every small letter, and 1 before 9.',
      },
    },
    {
      t: 'worked',
      title: 'Texts, step by step',
      goal: 'See why file10 comes before file9.',
      lab: 'texts',
      rows: [
        { do: 'Three texts, in any order.', now: { ws: '[file10 file9 Zoo]' } },
        { do: 'Capitals have smaller numbers than small letters, so Zoo goes first.', now: { ws: '[Zoo file10 file9]' } },
        { do: 'file1 and file9 differ at the fifth letter. 1 is smaller than 9, whatever follows.', now: { ws: '[Zoo file10 file9]' } },
        { do: 'Print the slice. It is sorted itself.', now: { ws: '[Zoo file10 file9]' }, out: '[Zoo file10 file9]' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Three medals',
          ask: 'Four runners need 52, 48, 61 and 50 seconds. Which times win a medal?',
          work: ['Sort them: 48, 50, 52, 61.', 'The smallest time is the best.', 'The first three are `xs[:3]`.'],
          answer: '48, 50 and 52.',
        },
        {
          title: 'Which numbers were drawn?',
          ask: 'The draw gives 7, 3, 7, 1, 3. Print each number once.',
          work: ['Sort: 1, 3, 3, 7, 7.', 'Now equal ones stand side by side.', 'Compact keeps the first of each group.'],
          answer: '`[1 3 7]`. Before sorting, Compact would have found nothing to remove.',
        },
        {
          title: 'In order already',
          ask: 'The animation gets 1, 2, 3. What moves?',
          algo: 'pl-go-so-sort',
          input: { xs: '1, 2, 3' },
          answer: 'Nothing. Each item is only compared with its left neighbour.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Lists for people', 'Names, dates and prices are easier to read in order.'],
        ['Before a search or Compact', 'Both need equal or near values side by side.'],
      ],
      avoid: ['You only want the smallest or largest. `slices.Min` and `slices.Max` need one walk, and no sorting.'],
    },
    { t: 'breakit', id: 'no-result', title: 'Sort and keep', say: 'It should print the numbers from small to large.' },
    {
      t: 'recap',
      mistakes: [
        ['Calling Compact before Sort.', 'Some repeats are still there.', 'First sort, then Compact.'],
        ['Sorting a slice that others look at.', 'Their order changes too.', 'Sort a Clone.'],
      ],
      points: [
        'Sort works in place and returns nothing.',
        'Small to large; Reverse turns it around.',
        'Texts are compared letter by letter, capitals first.',
        'Compact removes equal neighbours, and returns the slice.',
      ],
    },
    {
      t: 'make',
      id: 'down',
      title: 'From the top',
      task: 'Read numbers. Print them from **large to small**, each value only **once**.',
      tests: [
        { input: '3 7 3 1 7\n', output: '[7 3 1]\n' },
        { input: '5 5 5\n', output: '[5]\n' },
        { input: '-2 0 10 0\n', output: '[10 0 -2]\n' },
      ],
      slips: [
        { id: 'compact-first', out: ['[7 7 3 3 1]\n', '[5]\n', '[10 0 0 -2]\n'], say: 'Some values are still there twice. Compact only sees **neighbours** that are equal, so sort first.' },
        { id: 'upwards', out: ['[1 3 7]\n', '[5]\n', '[-2 0 10]\n'], say: 'The smallest stands in front. Turn the slice around at the end.' },
      ],
      hints: ['Three steps: sort, remove the repeats, turn around.', '`xs = slices.Compact(xs)` keeps one of each group of equal neighbours.', '`slices.Reverse(xs)` turns the slice around, in place.'],
    },
    { t: 'check', ids: ['so-so-new', 'so-so-max', 'so-so-clone'] },
    {
      t: 'deeper',
      title: 'What runs inside',
      blocks: [
        {
          t: 'md',
          md: `For up to 12 items, Go inserts each one into its place, as in the picture. For longer slices it uses *pattern-defeating quicksort*. That one splits the slice around a chosen item, and changes to heapsort when the splits are bad. So the work grows like n · log n, even in the worst case.

Older code uses the package \`sort\`: \`sort.Ints(xs)\` or \`sort.Slice(xs, func(i, j int) bool { … })\`. The package \`slices\` came with Go 1.21. It is shorter and usually faster.

Read more: the package [slices](https://pkg.go.dev/slices). Bodner, *Learning Go*, chapter 8, on generic functions in the library. Donovan and Kernighan, 7.6, on the older \`sort\`.`,
        },
      ],
    },
  ],
}

const comparePage: Page = {
  id: 'compare',
  title: 'Your own order',
  summary: 'You say which of two items comes first.',
  blocks: [
    {
      t: 'start',
      title: 'Why Go asks you',
      scene: 'A librarian sorts names. Should “de Souza” stand under d, whether it is written large or small? Only people can decide that.',
      before: 'Without your own rule, capitals come first, and Zoe stands before asha.',
      trouble: 'For records, such as a player with points, Go can’t even know what “smaller” means.',
      idea: 'You write a small function that is asked about **two items**: which one comes first?',
      like: [
        ['scale', 'A pair of scales', 'your **function**'],
        ['people', 'The two on it', '`a` and `b`'],
        ['minus', 'Left one first', 'a number **below 0**'],
      ],
      terms: [
        ['Comparison', 'A function that says of two items which comes first.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-so-story-scales', caption: 'The scales only ever see two parcels.' },
    {
      t: 'reason',
      steps: [
        ['What does sorting need to know?', 'The same thing again and again: here are two, which one stands first?'],
        ['Can Go answer that for players?', 'No. By points, by name or by age? Only I know what the list is for.'],
        ['What can I give to Go, then?', 'My rule. It gets two items and says which one goes first.'],
        ['Are yes and no enough for an answer?', 'No. Two can also be equal. So there are three answers: before, equal, after.'],
        ['How can one number say three things?', 'Below 0, exactly 0, above 0. Like a pair of scales: down on one side, level, down on the other.'],
        ['How do the two come together?', 'The rule is a function, and `slices.SortFunc(xs, rule)` calls it for each pair it needs.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-so-compare', caption: 'Try three words of the same length. What does it return?' },
    { t: 'syntax', id: 'func', title: 'The comparing function' },
    {
      t: 'recipe',
      title: 'How to write the function',
      steps: [
        ['Head: `func(a, b string) int`.', 'Sort hands it two items, again and again.'],
        ['Work out what you compare, such as len(a).', 'The items themselves stay as they are.'],
        ['Return `cmp.Compare(x, y)`.', 'It gives −1, 0 or 1, and never goes wrong with large numbers.'],
        ['Large to small? Put b first.', 'That turns every answer around.'],
      ],
    },
    {
      t: 'lab',
      id: 'swap-ab',
      title: 'a and b change places',
      ask: {
        q: 'The function returns cmp.Compare(b, a), not (a, b). The numbers are 4, 1 and 8. What is printed?',
        options: ['[1 4 8]', '[8 4 1]', '[4 1 8]'],
        miss: ['That is cmp.Compare(a, b).', '', 'It still sorts, only by another rule.'],
        answer: 1,
        why: 'With b first, a larger a gives a result below zero. So the largest comes first.',
      },
    },
    {
      t: 'worked',
      title: 'From large to small, step by step',
      goal: 'See what changing a and b does.',
      lab: 'swap-ab',
      rows: [
        { do: 'Three numbers.', now: { xs: '[4 1 8]' } },
        { do: 'Is a before b for 8 and 4? Compare(4, 8) is −1, so 8 goes first.', now: { xs: '[8 4 1]' } },
        { do: 'Print them: the largest is in front.', now: { xs: '[8 4 1]' }, out: '[8 4 1]' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'The cheapest first',
          ask: 'bread costs 30, tea 20 and jam 45. The rule is `cmp.Compare(a.price, b.price)`. What is the order?',
          work: ['tea and bread: 20 and 30 give −1, so tea goes first.', 'bread and jam: 30 and 45 give −1, so bread goes first.'],
          answer: 'tea, bread, jam.',
        },
        {
          title: 'The last train first',
          ask: 'Trains leave at 9, 17 and 12. The rule is `cmp.Compare(b, a)`. What is the order?',
          work: ['The larger one should stand first, so b comes before a in the call.', 'a is 9 and b is 17: the call compares 17 with 9 and gives 1.', 'Above 0 means that a goes behind b.'],
          answer: '17, 12, 9. Only two letters of the rule changed places.',
        },
        {
          title: 'All of one length',
          ask: 'The words are now fig, egg and oil. What does the rule say?',
          algo: 'pl-go-so-compare',
          input: { w: 'fig egg oil' },
          answer: 'Always 0, because it only looks at the length. No word moves.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Names without capitals', 'Compare `strings.ToLower(a)` with that of b, and print the names as they were typed.'],
        ['Records', 'Players by points, files by size, trains by time.'],
      ],
      avoid: ['Plain numbers or texts from small to large. `slices.Sort` is shorter.'],
    },
    { t: 'breakit', id: 'yes-no', title: 'Shortest first', say: 'It should print the shortest word first.' },
    {
      t: 'recap',
      mistakes: [
        ['Returning `a - b`.', 'Wrong for very large numbers, which run over.', '`cmp.Compare(a, b)`'],
        ['Changing something in the comparison.', 'A strange order: it is called many times, in any order.', 'Only compare.'],
      ],
      points: [
        'Below 0: a first. Above 0: b first. 0: equal.',
        'cmp.Compare gives exactly that.',
        'Swap a and b for large to small.',
        'The items are not changed, only moved.',
      ],
    },
    { t: 'arrange', id: 'longest', title: 'Longest word first', goal: 'Sort the words so that the **longest** comes first.' },
    {
      t: 'make',
      id: 'any-case',
      title: 'Like a phone book',
      task: 'Read words. Sort them as if all were in **small letters**, but print them as they were typed.',
      tests: [
        { input: 'pear Zoo apple\n', output: '[apple pear Zoo]\n' },
        { input: 'b C a\n', output: '[a b C]\n' },
        { input: 'Go\n', output: '[Go]\n' },
      ],
      slips: [
        { id: 'plain', out: ['[Zoo apple pear]\n', '[C a b]\n', '[Go]\n'], say: 'Capital letters come first. Compare the small-letter forms: `strings.ToLower(a)`.' },
        { id: 'lowered', out: ['[apple pear zoo]\n', '[a b c]\n', '[go]\n'], say: 'The order is right, but the words were changed. Use ToLower only inside the comparison.' },
      ],
      hints: ['You need `slices.SortFunc` with a function of two strings.', 'Inside, return `cmp.Compare(…, …)` of two texts.', '`cmp.Compare(strings.ToLower(a), strings.ToLower(b))`'],
    },
    { t: 'check', ids: ['so-co-sign', 'so-co-last', 'so-co-field'] },
    {
      t: 'deeper',
      title: 'What the function must promise',
      blocks: [
        {
          t: 'md',
          md: `The library trusts your function. If a comes before b, then b must not come before a. If a comes before b, and b before c, then a must come before c. If that is broken, no error appears. The order is just wrong.

Do not write \`return a - b\` for numbers that can be very large. The difference can be too big for an int, and then the sign turns. \`cmp.Compare\` never has this problem, and it also knows what to do with NaN.

Read more: the package [cmp](https://pkg.go.dev/cmp). Donovan and Kernighan, 7.6. Bodner, *Learning Go*, chapter 5, “Passing Functions as Parameters”.`,
        },
      ],
    },
  ],
}

const tiesPage: Page = {
  id: 'ties',
  title: 'When two are equal',
  summary: 'A second question breaks the tie.',
  blocks: [
    {
      t: 'start',
      title: 'Why one question is not enough',
      scene: 'Two runners have the same time. Who stands higher on the list? The organisers have a second rule: then the name decides.',
      before: 'Without a second rule, players with equal points stand in any order.',
      trouble: 'The list looks different from one run to the next, and people ask why they went down.',
      idea: 'Ask **questions in a row**. The next one counts only if the one before says “equal”.',
      like: [
        ['trophy', 'First: the points', 'the first `cmp.Compare`'],
        ['letters', 'Then: the name', 'the second one'],
        ['ordered', 'The first real answer counts', '`cmp.Or`'],
      ],
      terms: [
        ['Tie', 'Two items that are equal for the first question.'],
        ['Stable', 'Equal items keep the order they had before.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-so-story-runners', caption: 'The name is asked only when the times are equal.' },
    {
      t: 'reason',
      steps: [
        ['What decides first?', 'The points. If they differ, nothing else matters.'],
        ['And if they are the same?', 'Then the first question answers 0. That means: ask me something else.'],
        ['What do I ask next?', 'The name, so that people find themselves on the list.'],
        ['When do I have enough questions?', 'When no two items can be equal any more, or when their order does not matter.'],
        ['Which of the answers counts?', 'The first one that is not 0. All behind it are ignored.'],
        ['How do I write that?', '`cmp.Or(…)` returns the first value that is not 0. The comparisons stand in it, the most important one first.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-so-ties', caption: 'Give all three the same points. Who decides now?' },
    { t: 'syntax', id: 'or', title: 'Two keys' },
    {
      t: 'recipe',
      title: 'How to break a tie',
      steps: [
        ['Write the most important comparison first.', 'It decides whenever it can.'],
        ['Write the next one for equal items.', 'Names differ, so an order is always found.'],
        ['Put both into `cmp.Or(…)`.', 'It gives back the first answer that is not 0.'],
        ['Turn around only what goes from large to small.', 'Points: b before a. Names: a before b.'],
      ],
    },
    {
      t: 'lab',
      id: 'stable',
      title: 'Sort twice',
      ask: {
        q: 'The words are fig, egg, date and kiwi. They are sorted by the alphabet, then by length with SortStableFunc. What is printed?',
        options: ['[date egg fig kiwi]', '[fig egg date kiwi]', '[egg fig date kiwi]'],
        miss: ['The second sort moves the short words to the front.', 'The first sort put egg before fig, and that stays.', ''],
        answer: 2,
        why: 'A stable sort leaves equal items in the order they had. So the alphabet still holds inside each length.',
      },
    },
    {
      t: 'worked',
      title: 'A stable sort, step by step',
      goal: 'Sort by name first, then by length.',
      lab: 'stable',
      rows: [
        { do: 'Four words.', now: { ws: '[fig egg date kiwi]' } },
        { do: 'Sort them by the alphabet.', now: { ws: '[date egg fig kiwi]' } },
        { do: 'Now by length. Equal lengths keep their order: egg before fig, date before kiwi.', now: { ws: '[egg fig date kiwi]' } },
        { do: 'Print them.', now: { ws: '[egg fig date kiwi]' }, out: '[egg fig date kiwi]' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'The league table',
          ask: 'Delhi has 12 points and 3 goals, Goa 12 and 5, Pune 14 and 1. More is better. Who stands where?',
          work: ['Points first: Pune has 14 and leads.', 'Delhi and Goa both have 12. That decides nothing.', 'Goals next: 5 is more than 3, so Goa goes first.'],
          answer: 'Pune, Goa, Delhi. The single goal of Pune was never looked at.',
        },
        {
          title: 'Class, then name',
          ask: 'Om is in 7B, Asha in 7B, Ravi in 7A. Sort by class, then by name.',
          work: ['7A stands before 7B, so Ravi leads.', 'Asha and Om are in the same class.', 'The name decides: Asha before Om.'],
          answer: 'Ravi, Asha, Om.',
        },
        {
          title: 'No tie at all',
          ask: 'The points are now 9, 8 and 7. How often does the name decide?',
          algo: 'pl-go-so-ties',
          input: { p: '9, 8, 7' },
          answer: 'Never. The second question is there, but no answer needs it.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Score tables', 'Points, then goals, then the name.'],
        ['Counting words', 'The most common first, and the alphabet for the same count.'],
      ],
      avoid: ['The items can never be equal, as with ticket numbers. Then one comparison is enough.'],
    },
    { t: 'breakit', id: 'wrong-key', title: 'Winners first', say: 'Most points first. Only a tie is for the alphabet.' },
    {
      t: 'recap',
      mistakes: [
        ['Putting the name first.', 'The points no longer matter.', 'The most important question comes first.'],
        ['Hoping that SortFunc keeps the old order.', 'Equal items change places.', '`slices.SortStableFunc`, or a second question.'],
      ],
      points: [
        'The second question counts only for a tie.',
        'cmp.Or takes the first answer that is not 0.',
        'SortFunc is not stable; SortStableFunc is.',
        'With a last question that never ties, every run is the same.',
      ],
    },
    { t: 'arrange', id: 'oldest', title: 'Oldest first', goal: 'Oldest first. For the same age, by name.' },
    {
      t: 'make',
      id: 'most-common',
      title: 'The most common words',
      task: 'Read words. Print each word with its count: the **most common first**, and for the same count by the **alphabet**.',
      tests: [
        { input: 'to be or not to be\n', output: 'be 2\nto 2\nnot 1\nor 1\n' },
        { input: 'b a b\n', output: 'b 2\na 1\n' },
        { input: 'z y x\n', output: 'x 1\ny 1\nz 1\n' },
      ],
      slips: [
        { id: 'alphabet-only', out: ['be 2\nnot 1\nor 1\nto 2\n', 'a 1\nb 2\n', 'x 1\ny 1\nz 1\n'], say: 'This is only the alphabet. Compare the counts before the words.' },
        { id: 'rare-first', out: ['not 1\nor 1\nbe 2\nto 2\n', 'a 1\nb 2\n', 'x 1\ny 1\nz 1\n'], say: 'The rare words come first. For the largest count first, compare b with a.' },
      ],
      hints: ['Count with a map, then make a slice of its keys.', 'Sort the keys with a function that looks up both counts.', '`cmp.Or(cmp.Compare(n[b], n[a]), cmp.Compare(a, b))`'],
    },
    { t: 'check', ids: ['so-ti-or', 'so-ti-stable', 'so-ti-random'] },
    {
      t: 'deeper',
      title: 'Is SortFunc stable?',
      blocks: [
        {
          t: 'md',
          md: `No. \`slices.SortFunc\` may put equal items in any order. With 12 items or fewer it happens to keep them, so a small test looks fine and the real list does not. If the old order matters, use \`slices.SortStableFunc\`, or ask a second question.

\`cmp.Or\` came with Go 1.22. It works for any values: \`cmp.Or(name, "unknown")\` gives the first one that is not the zero value. All its arguments are computed first, even when the first one decides.

Read more: [slices.SortStableFunc](https://pkg.go.dev/slices#SortStableFunc) and [cmp.Or](https://pkg.go.dev/cmp#Or). Donovan and Kernighan, 7.6, which sorts a table by several columns. Bodner, *Learning Go*, chapter 5.`,
        },
      ],
    },
  ],
}

const searchPage: Page = {
  id: 'search',
  title: 'Search in a sorted slice',
  summary: 'Each look drops half of what is left.',
  blocks: [
    {
      t: 'start',
      title: 'Why order makes finding fast',
      scene: 'You look for Rao in a printed phone book. You open it in the middle, see M, and forget the whole front half.',
      before: 'Without order, you read name after name from page one.',
      trouble: 'With a million names, that is up to a million looks, for each question.',
      idea: 'In a sorted row, one look in the **middle** rules out half of it. A million items need only 20 looks.',
      like: [
        ['book', 'The phone book', 'a **sorted slice**'],
        ['eye', 'One look in the middle', 'one **comparison**'],
        ['scissors', 'The half you forget', 'what is **ruled out**'],
      ],
      terms: [
        ['Binary search', 'Look in the middle, drop one half, and repeat.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-so-story-book', caption: 'How many names does each look rule out?' },
    {
      t: 'reason',
      steps: [
        ['What does the middle tell me?', 'I see M and I want Rao. R comes after M, so Rao is not in the front half.'],
        ['Why can I be so sure?', 'Because the book is in order. Otherwise the middle would say nothing about the rest.'],
        ['What is left to do?', 'The back half. It is in order as well, so I ask the same question again.'],
        ['How often can I halve a million names?', 'After 10 looks about a thousand are left, after 20 only one.'],
        ['And if the name is not in the book?', 'In the end nothing is left. But then I know between which two it would stand.'],
        ['What is this called, and what does it give me?', '**Binary search**. It gives a place, and a yes or a no: `i, found := slices.BinarySearch(xs, x)`.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-so-search', caption: 'Look for 1, then for 99. Where would they go?' },
    { t: 'syntax', id: 'search', title: 'Two results' },
    {
      t: 'recipe',
      title: 'How to search',
      steps: [
        ['Make sure that the slice is sorted.', 'Otherwise the wrong half is dropped.'],
        ['Call `i, found := slices.BinarySearch(xs, x)`.', 'You get a place, and whether x is there.'],
        ['Found? Then xs[i] is x, the first one if there are several.', 'So you can also count equal ones.'],
        ['Not found? Then i is where it would go.', '`slices.Insert(xs, i, x)` keeps the order.'],
      ],
    },
    {
      t: 'lab',
      id: 'first-equal',
      title: 'Three times the same',
      ask: {
        q: 'xs is [2, 5, 5, 5, 9]. Which place does BinarySearch(xs, 5) give?',
        options: ['3', '2', '1'],
        miss: ['It gives the first of the equal ones, not the last.', 'The middle is looked at first, but the search goes on to the left.', ''],
        answer: 2,
        why: 'It returns the first place where 5 could stand.',
      },
    },
    {
      t: 'worked',
      title: 'Three equal ones, step by step',
      goal: 'See which 5 is found.',
      lab: 'first-equal',
      rows: [
        { do: 'A sorted slice with three fives.', now: { xs: '[2 5 5 5 9]' } },
        { do: 'The middle is a 5. But an earlier one may stand on the left, so it goes on there.', now: { xs: '[2 5 5 5 9]' } },
        { do: 'At place 0 stands a 2, which is too small. So the first 5 is at place 1.', now: { i: '1', found: 'true' } },
        { do: 'Print both answers.', now: { i: '1', found: 'true' }, out: '1 true' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Guess my number',
          ask: 'I think of a number from 1 to 100 and say “larger” or “smaller”. How many guesses do you need at most?',
          work: ['Always take the middle. After the first guess, at most 50 numbers are left.', 'Then at most 25, 12, 6, 3, and 1.', 'That one needs a last guess.'],
          answer: 'Seven.',
        },
        {
          title: 'How many passed?',
          ask: 'The marks are sorted: 28, 35, 40, 40, 71. How many have 40 or more?',
          work: ['Search for 40. You get place 2, the first of the two.', 'Everything from there on is 40 or more.', 'There are 5 marks, and 2 stand before that place.'],
          answer: '3, after a single search.',
        },
        {
          title: 'Smaller than all',
          ask: 'Search for 0 in the animation. Where does it end?',
          algo: 'pl-go-so-search',
          input: { x: '0' },
          answer: 'At place 0, and found is false. A 0 would have to stand in front of all others.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['How many lie between?', 'Two searches, one for each end, and the difference of the places.'],
        ['Large tables that rarely change', 'Sort once, then ask thousands of times.'],
      ],
      avoid: ['A few items, or data that changes all the time. `slices.Contains` or a map is simpler.'],
    },
    { t: 'breakit', id: 'unsorted', title: 'It is there!', say: '9 is in the slice. It should print true.' },
    {
      t: 'recap',
      mistakes: [
        ['Searching in an unsorted slice.', 'It says false, though the item is there.', 'Sort first, or use Contains.'],
        ['Using i without looking at found.', 'You take a neighbour for the right one.', 'Ask `if found` first.'],
      ],
      points: [
        'The slice must be sorted.',
        'Each look drops half: 20 looks for a million.',
        'You get the first equal one, or the place where it would go.',
        'Insert at that place keeps the order.',
      ],
    },
    { t: 'arrange', id: 'insert', title: 'Keep it sorted', goal: 'Put 7 and 5 into their places, but only if they are not there yet.' },
    {
      t: 'make',
      id: 'between',
      title: 'How many are between?',
      task: 'The input has two numbers, `lo` and `hi`, and then **sorted** numbers. Print how many are from lo to hi, **both included**. Do it with two binary searches.',
      tests: [
        { input: '3 8 1 3 5 8 8 9\n', output: '4\n' },
        { input: '4 4 1 2 9\n', output: '0\n' },
        { input: '0 9 0 9\n', output: '2\n' },
      ],
      slips: [
        { id: 'hi-out', out: ['2\n', '0\n', '1\n'], say: 'The numbers equal to hi are not counted. Where would hi+1 go?' },
        { id: 'one-more', out: ['5\n', '1\n', '3\n'], say: 'One too many. The second place is already the first one **outside**.' },
      ],
      hints: ['The first search gives the place of the first number that is not below lo.', 'For the end, search for `hi+1`: all numbers up to hi stand before it.', 'The answer is the difference of the two places.'],
    },
    { t: 'check', ids: ['so-se-place', 'so-se-looks', 'so-se-sorted'] },
    {
      t: 'deeper',
      title: 'Sorted slice or map?',
      blocks: [
        {
          t: 'md',
          md: `A map finds one key at once. A sorted slice needs about 20 looks for a million items, but it can also answer “what is the next larger one?” or “how many are between?”. It also takes less memory.

For records, use \`slices.BinarySearchFunc\`. For any yes-or-no question that turns from no to yes only once, use \`sort.Search(n, func(i int) bool { … })\`. It gives the first yes.

Read more: [slices.BinarySearch](https://pkg.go.dev/slices#BinarySearch) and [sort.Search](https://pkg.go.dev/sort#Search). Bentley, *Programming Pearls*, chapter 4, on getting binary search right. Donovan and Kernighan, 4.2, on inserting into a slice.`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [sortPage, comparePage, tiesPage, searchPage]
