import type { Page } from '@/learn/types'

/* Sorting and searching: the shared words. The Go is in in/go.ts. */

const sortPage: Page = {
  id: 'sort',
  title: 'Sort a slice',
  summary: 'slices.Sort changes the slice you give it.',
  blocks: [
    { t: 'viz', algo: 'pl-go-so-sort', caption: 'Give it numbers that are sorted already. How many move?' },
    { t: 'syntax', id: 'sort', title: 'Sort, and look at the ends' },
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
    { t: 'breakit', id: 'no-result', title: 'Sort and keep', say: 'It should print the numbers from small to large.' },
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
    { t: 'viz', algo: 'pl-go-so-compare', caption: 'Try three words of the same length. What does it return?' },
    { t: 'syntax', id: 'func', title: 'The comparing function' },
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
    { t: 'breakit', id: 'yes-no', title: 'Shortest first', say: 'It should print the shortest word first.' },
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
    { t: 'viz', algo: 'pl-go-so-ties', caption: 'Give all three the same points. Who decides now?' },
    { t: 'syntax', id: 'or', title: 'Two keys' },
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
    { t: 'breakit', id: 'wrong-key', title: 'Winners first', say: 'Most points first. Only a tie is for the alphabet.' },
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
    { t: 'viz', algo: 'pl-go-so-search', caption: 'Look for 1, then for 99. Where would they go?' },
    { t: 'syntax', id: 'search', title: 'Two results' },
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
    { t: 'breakit', id: 'unsorted', title: 'It is there!', say: '9 is in the slice. It should print true.' },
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
