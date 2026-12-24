import type { Page } from '@/learn/types'

/* Slices: the shared words. The Go is in in/go.ts. */

const windowPage: Page = {
  id: 'window',
  title: 'A window on an array',
  summary: 'A slice looks at items. It does not hold them.',
  blocks: [
    { t: 'viz', algo: 'pl-go-sl-window', caption: 'Move the start and watch cap. Then let s end at 5.' },
    { t: 'syntax', id: 'cut', title: 'Three ways to cut' },
    {
      t: 'lab',
      id: 'reslice',
      title: 'A longer look',
      ask: {
        q: 's sees 20 and 30. Its cap is 4. What does s[:4] give?',
        options: ['It stops with an error', '[20 30 0 0]', '[20 30 40 50]'],
        miss: ['Only going beyond **cap** is an error. 4 is still allowed.', 'The boxes behind s are not empty. They belong to the array.', ''],
        answer: 2,
        why: 'A slice can be cut longer, up to its cap. The 40 and the 50 were there all the time.',
      },
    },
    { t: 'breakit', id: 'own-count', title: 'Where the slice begins', say: 's begins at 30. It should print 30.' },
    { t: 'arrange', id: 'halves', title: 'Second half first', goal: 'Cut 1 2 3 4 5 in two. Print the second half, `[3 4 5]`, then the first.' },
    {
      t: 'make',
      id: 'windows',
      title: 'Every three days',
      task: 'Read `k`, then some numbers. Print every group of **k neighbours**, one on each line, as Go prints a slice.',
      tests: [
        { input: '3\n1 2 3 4 5\n', output: '[1 2 3]\n[2 3 4]\n[3 4 5]\n' },
        { input: '2\n7 8\n', output: '[7 8]\n' },
        { input: '1\n4 5 6\n', output: '[4]\n[5]\n[6]\n' },
      ],
      slips: [
        { id: 'one-less', out: ['[1 2 3]\n[2 3 4]\n', '', '[4]\n[5]\n'], say: 'The last group is not there. Its start, `len(xs)-k`, is still a good start.' },
        { id: 'beyond', out: ['[1 2 3]\n[2 3 4]\n[3 4 5]\n[4 5 0]\n[5 0 0]\n', { stops: 'slice bounds out of range' }, '[4]\n[5]\n[6]\n'], say: 'Zeros that nobody typed: the last groups reach beyond len, into spare room of the array. Where is the last good start?' },
        { id: 'grows', out: ['[1 2 3]\n[1 2 3 4]\n[1 2 3 4 5]\n', '[7 8]\n', '[4]\n[4 5]\n[4 5 6]\n'], say: 'Each group is longer than the one before. The start has to move along as well.' },
      ],
      hints: ['A group that starts at `i` is `xs[i:i+k]`.', 'The end, `i+k`, may be `len(xs)`, but not more.', '`for i := 0; i+k <= len(xs); i++`, and print the slice.'],
    },
    { t: 'check', ids: ['sl-wi-len', 'sl-wi-cap', 'sl-wi-same'] },
    {
      t: 'deeper',
      title: 'What a slice is made of',
      blocks: [
        {
          t: 'md',
          md: `A slice is a small record: a pointer to its first item, len and cap. On a 64-bit machine that is 24 bytes, for three items or for a million. So handing a slice around is always cheap.

\`var s []int\` makes a **nil** slice: no array, len 0, cap 0. append, len and range work on it as on any empty slice, so most Go code never tells the two apart. JSON does: nil becomes \`null\`, \`[]int{}\` becomes \`[]\`.

Read more: Donovan and Kernighan, *The Go Programming Language*, 4.2. Bodner, *Learning Go*, chapter 3. The Go blog, [Go Slices: usage and internals](https://go.dev/blog/slices-intro). The [specification](https://go.dev/ref/spec#Slice_types) on slice types.`,
        },
      ],
    },
  ],
}

const sharePage: Page = {
  id: 'share',
  title: 'Two slices, one array',
  summary: 'append may write over someone else’s items.',
  blocks: [
    { t: 'viz', algo: 'pl-go-sl-append', caption: 'Then let s see all 4. That changes everything.' },
    { t: 'syntax', id: 'own', title: 'Getting an array of your own' },
    {
      t: 'lab',
      id: 'full',
      title: 'No room left',
      ask: {
        q: 'a is full: len 3, cap 3. x is a with a 4 added, then x[0] = 9. What is a[0]?',
        options: ['9', '1', '4'],
        miss: ['They no longer share. For the 4, append had to make a new array.', '', 'The 4 went to the end of x.'],
        answer: 1,
        why: 'There was no room, so x moved to a new array. Its 9 never reaches a.',
      },
    },
    { t: 'breakit', id: 'two-plans', title: 'Two plans, one start', say: 'Both plans start with 7. It should print [7 1], then [7 2].' },
    {
      t: 'make',
      id: 'head-zero',
      title: 'Leave the rest alone',
      task: 'Read `k`, then numbers. Print the first **k** with a **0** after them. On the next line print **all** the numbers, unchanged.',
      tests: [
        { input: '2\n5 6 7 8\n', output: '[5 6 0]\n[5 6 7 8]\n' },
        { input: '1\n3 9\n', output: '[3 0]\n[3 9]\n' },
        { input: '3\n1 2 3\n', output: '[1 2 3 0]\n[1 2 3]\n' },
      ],
      slips: [
        { id: 'overwritten', out: ['[5 6 0]\n[5 6 0 8]\n', '[3 0]\n[3 0]\n', '[1 2 3 0]\n[1 2 3]\n'], say: 'A number in the second line became 0. append wrote it into the array of xs. Copy first.' },
        { id: 'one-more', out: ['[5 6 7 0]\n[5 6 7 8]\n', '[3 9 0]\n[3 9]\n', '[1 2 3 0 0]\n[1 2 3]\n'], say: 'The first line has one number too many. `xs[:k]` already stops before place k.' },
      ],
      hints: ['`xs[:k]` still shares the array of xs.', '`slices.Clone(xs[:k])` has an array of its own.', '`head := append(slices.Clone(xs[:k]), 0)`, then print head and xs.'],
    },
    { t: 'check', ids: ['sl-sh-room', 'sl-sh-bug', 'sl-sh-three'] },
    {
      t: 'deeper',
      title: 'A slice without spare room',
      blocks: [
        {
          t: 'md',
          md: `A cut can have a third number: \`a[low:high:max]\`. It sets cap to \`max-low\`. With \`a[:2:2]\`, len and cap are both 2, so the next append **must** move to a new array and cannot touch the rest of a. \`slices.Clip(s)\` does the same to a slice you already have.

This is how a careful function hands out a part of its own slice: the caller may append, and nothing breaks.

Read more: Donovan and Kernighan, 4.2.1, on append. Bodner, *Learning Go*, chapter 3, “Overlapping slices”. The Go blog, [Arrays, slices (and strings)](https://go.dev/blog/slices).`,
        },
      ],
    },
  ],
}

const callPage: Page = {
  id: 'function',
  title: 'A slice goes into a function',
  summary: 'Shared items, a length of its own.',
  blocks: [
    { t: 'viz', algo: 'pl-go-sl-call', caption: 'Look for the new number after the call. Where is it?' },
    { t: 'syntax', id: 'give-back', title: 'Take one, give one back' },
    {
      t: 'lab',
      id: 'sort-inside',
      title: 'Sorted, then longer',
      ask: {
        q: 'tidy sorts s, then appends 0 to it. main prints its s. What comes out?',
        options: ['[1 2 3]', '[1 2 3 0]', '[3 1 2]'],
        miss: ['', 'The longer slice stayed in tidy. Nobody handed it back.', 'Sorting moves the items inside the array, and main sees that array.'],
        answer: 0,
        why: 'Changes to items are seen outside. A new length is not.',
      },
    },
    { t: 'breakit', id: 'empty', title: 'An empty basket', say: 'After empty, it should print 0.' },
    {
      t: 'make',
      id: 'add-new',
      title: 'Only once each',
      task: 'Write `addNew`. It gives back `s` with `x` at the end. If `x` is **already in s**, it gives back `s` as it is.',
      tests: [
        { input: '3 1 3 2 1\n', output: '[3 1 2]\n' },
        { input: '5 5 5\n', output: '[5]\n' },
        { input: '4 7\n', output: '[4 7]\n' },
      ],
      slips: [
        { id: 'always', out: ['[3 1 3 2 1]\n', '[5 5 5]\n', '[4 7]\n'], say: 'Every number was added. Look first whether s contains x.' },
        { id: 'forgets', out: ['[2 1]\n', '[5]\n', '[4 7]\n'], say: 'Numbers disappear. When x is there already, hand back s, not an empty slice.' },
      ],
      hints: ['`slices.Contains(s, x)` tells whether x is in s.', 'If it is, `return s`.', 'Otherwise `return append(s, x)`.'],
    },
    { t: 'check', ids: ['sl-fn-seen', 'sl-fn-return', 'sl-fn-cost'] },
    {
      t: 'deeper',
      title: 'Why append gives back a slice',
      blocks: [
        {
          t: 'md',
          md: `append is a function like any other: it gets a copy of start, len and cap, and cannot change yours. That is why it is always \`s = append(s, x)\`. Your own functions should follow the same pattern: whoever changes the length returns the slice.

The other way is a pointer to the slice, \`func add(s *[]int, x int)\`. You will meet it in methods, where a type keeps a slice inside.

Read more: Donovan and Kernighan, 4.2.1 and 4.2.2. Bodner, *Learning Go*, chapter 6, on maps and slices as parameters. [Effective Go](https://go.dev/doc/effective_go#slices).`,
        },
      ],
    },
  ],
}

const removePage: Page = {
  id: 'remove',
  title: 'Taking items out',
  summary: 'Move the good ones forward.',
  blocks: [
    { t: 'viz', algo: 'pl-go-sl-filter', caption: 'Keep from 0, then from 99. What is left over each time?' },
    { t: 'syntax', id: 'delete', title: 'Four ways to make it shorter' },
    {
      t: 'lab',
      id: 'leftover',
      title: 'What happens to s?',
      ask: {
        q: 'Delete takes 2 and 3 out of s and returns t. What does s show?',
        options: ['[1 4 0 0]', '[1 4]', '[1 2 3 4]'],
        miss: ['', 'That is t. The length of s cannot change from outside.', 'Delete works inside the array of s. It makes no copy.'],
        answer: 0,
        why: 'The 4 moved forward, and Delete set the places left over to 0. s still looks at all four.',
      },
    },
    { t: 'breakit', id: 'skip-one', title: 'No zeros', say: 'It should take out every 0 and print [5 7].' },
    { t: 'arrange', id: 'pop', title: 'The top plate', goal: 'Take the last plate off 4 8 6, print it, then print the rest.' },
    {
      t: 'make',
      id: 'no-repeats',
      title: 'Sorted, without repeats',
      task: 'The numbers are sorted. Keep **one of each**, and print the slice.',
      tests: [
        { input: '1 1 2 3 3 3\n', output: '[1 2 3]\n' },
        { input: '7\n', output: '[7]\n' },
        { input: '4 4 4\n', output: '[4]\n' },
      ],
      slips: [
        { id: 'first-gone', out: ['[2 3]\n', '[]\n', '[]\n'], say: 'The smallest number is gone. The first one has nobody before it, so it always stays.' },
        { id: 'singles', out: ['[2]\n', '[7]\n', '[]\n'], say: 'Numbers that come twice vanish completely. One of each should stay.' },
      ],
      hints: ['Start with `kept := xs[:0]`.', 'Compare each x with the last one you kept, or with the one before it in xs.', 'Keep it when `len(kept) == 0 || x != kept[len(kept)-1]`.'],
    },
    { t: 'check', ids: ['sl-re-order', 'sl-re-fast', 'sl-re-left'] },
    {
      t: 'deeper',
      title: 'A small slice can hold a big array',
      blocks: [
        {
          t: 'md',
          md: `Keep 10 items of a slice with a million, \`top := big[:10]\`, and the whole array stays in memory as long as top lives. Nobody can reach the rest, but it is one array. \`slices.Clone(big[:10])\` lets the big one go.

That is also why \`slices.Delete\` clears the places left over: a pointer forgotten there would keep its object alive.

In a loop, one Delete for each item moves the rest again and again. \`slices.DeleteFunc(xs, bad)\` does it in one walk, like the picture above.

Read more: Bodner, *Learning Go*, chapter 3. Donovan and Kernighan, 4.2.2. The package [slices](https://pkg.go.dev/slices), and the Go blog on its [Delete and Clear](https://go.dev/blog/generic-slice-functions).`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [windowPage, sharePage, callPage, removePage]
