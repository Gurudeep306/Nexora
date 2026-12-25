import type { Page } from '@/learn/types'

/* Slices: the shared words. The Go is in in/go.ts. */

const windowPage: Page = {
  id: 'window',
  title: 'A window on an array',
  summary: 'A slice looks at items. It does not hold them.',
  blocks: [
    {
      t: 'opening',
      title: 'What Go is, and where this part leads',
      points: [
        ['bulb', 'Why it was made', 'In 2007, a language could build fast, run fast or be easy to write. Three people at Google wanted all of it in one.'],
        ['calendar', 'Who and when', 'Robert Griesemer, Rob Pike and Ken Thompson. Everyone could use it from November 2009.'],
        ['send', 'What it is good at', 'Servers and cloud services, command line tools, websites: programs that do many things at the same time.'],
        ['scissors', 'What it leaves out', 'No classes, no inheritance, no exceptions for ordinary failures. Fewer ways to say a thing, so other people’s code is easy to read.'],
        ['people', 'What it adds', 'Work that runs side by side is part of the language: goroutines and channels.'],
        ['steps', 'What you bring along', 'The shared lessons: loops, functions, records, errors. Here you learn what is Go’s own.'],
      ],
      stops: [
        ['Slices', 'You know when two slices share their items, and when they don’t.'],
        ['Maps', 'You can look things up, count and group.'],
        ['strings, strconv and fmt', 'You can cut, convert and print text in any script.'],
        ['Sorting', 'You can put anything in your own order, and search it fast.'],
        ['io, time and JSON', 'You can read files and orders, and answer in a form that others understand.'],
        ['Methods', 'You can give a type its own work.'],
        ['Interfaces', 'You can write code that takes anything that fits.'],
        ['Embedding', 'You can build large types from small ones.'],
        ['Generics', 'You can write a function once, for many types.'],
        ['defer, panic and recover', 'You can clean up on every way out.'],
        ['Goroutines', 'You can do many things at once, without lost numbers.'],
        ['Channels', 'You can hand work from one goroutine to another.'],
        ['select, sync and context', 'You can wait for several things, lock, and stop in time.'],
        ['Escape analysis and garbage collection', 'You know where values live, and what keeps memory full.'],
      ],
    },
    {
      t: 'start',
      title: 'Why slices exist',
      scene: 'You have the rain of five days on one strip of paper. A friend wants to see any three days in a row.',
      before: 'Without slices, you copy the three numbers onto a new strip each time.',
      trouble: 'For every group you copy again. With a million numbers, copying takes longer than the work itself.',
      idea: 'Leave the strip as it is. Lay a **frame** on it that shows where to start and how many to see.',
      like: [
        ['list', 'The strip of paper', 'the **array**'],
        ['square', 'The frame on it', 'the **slice**'],
        ['swap', 'Moving the frame', 'a new cut, `a[1:3]`'],
      ],
      but: 'A frame only shows. Through a slice you can also **change** the numbers.',
      terms: [
        ['Array', 'A row of items of one type. Its length never changes.'],
        ['Slice', 'A view of part of an array: where it starts, and how many items it sees.'],
        ['len, cap', 'How many items the slice sees, and how many there are from its start to the end of the array.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-sl-story-strip', caption: 'The frame moves. The strip never does.' },
    {
      t: 'reason',
      steps: [
        ['What does my friend ask for?', 'Three days in a row, and then perhaps three others. The numbers themselves stay as they are.'],
        ['Do I need these numbers a second time?', 'No. They stand on the strip already. Only which ones to look at is new each time.'],
        ['How do I say which ones, with as little as possible?', 'Where to begin, and how many. Two small numbers, for three days or for a million.'],
        ['What if I want to see further later?', 'The strip goes on behind the last day I see. So I also keep how many there are up to its end.'],
        ['What are these three together?', 'A start, a len and a cap, and no items at all. In Go, that is a **slice**.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-sl-window', caption: 'Move the start and watch cap. Then let s end at 5.' },
    { t: 'syntax', id: 'cut', title: 'Three ways to cut' },
    {
      t: 'recipe',
      title: 'How to cut a slice',
      steps: [
        ['Write the first place you want: `a[1:`.', 'Places are counted from 0, so 1 is the second item.'],
        ['Write the place where you stop: `a[1:3]`.', 'The end is not included. So 3 minus 1 is the length, 2.'],
        ['Count from 0 again inside the slice.', '`s[0]` is the first item that s sees, not the first of a.'],
        ['Leave out an end to go all the way.', '`a[2:]` and `a[:2]` meet without a gap and without an overlap.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'The longer look, step by step',
      goal: 'See how a slice of two items can show four.',
      lab: 'reslice',
      rows: [
        { do: 'Make the array 10, 20, 30, 40, 50.', now: { a: '[10 20 30 40 50]' } },
        { do: 'Cut from place 1 up to 3. s sees 20 and 30.', now: { s: '[20 30]' } },
        { do: 'Print len and cap: two seen, and four places to the end of the array.', now: { s: '[20 30]' }, out: '2 4' },
        { do: 'Cut s again, up to 4. Its cap allows that, so 40 and 50 come into view.', now: { s: '[20 30]' }, out: '[20 30 40 50]' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'The last overs',
          ask: 'The runs of six overs are 4, 8, 1, 12, 6, 9. Which cut shows the last three?',
          work: ['Six numbers, at places 0 to 5.', 'The last three begin at place 3.', 'They go on to the very end, so no end is written.'],
          answer: '`runs[3:]`. It sees 12, 6 and 9.',
        },
        {
          title: 'Two teams',
          ask: 'Eight children stand in a row. The first four are team A, the others team B. Where do you cut?',
          work: ['Team A starts at 0 and stops before 4: `row[:4]`.', 'Team B begins where A stopped: `row[4:]`.', 'The 4 stands in both. As an end it is left out, as a start it counts.'],
          answer: 'Both cuts are at 4, and every child is in exactly one team.',
        },
        {
          title: 'Only the last one',
          ask: 'The window of the animation goes from 4 to 5. What are len and cap?',
          algo: 'pl-go-sl-window',
          input: { i: '4', j: '5' },
          answer: 'Both are 1. Behind the last item there is no more room.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Reading a file in pieces', 'A buffer is filled, and `buf[:n]` is the part that was really read.'],
        ['Halving a sorted row', 'Binary search goes on with one half, and copies nothing.'],
      ],
      avoid: ['You keep three items of a very large array for a long time. Then copy them, or the whole array stays.'],
    },
    { t: 'breakit', id: 'own-count', title: 'Where the slice begins', say: 's begins at 30. It should print 30.' },
    {
      t: 'recap',
      mistakes: [
        ['Counting the end in.', 'One item fewer than you expected.', 'The length of `a[i:j]` is `j-i`.'],
        ['Thinking a cut makes a copy.', 'A change in s also shows in a.', 'Use `slices.Clone` when you need your own.'],
      ],
      points: [
        'A slice is a start, a len and a cap. The items lie in the array.',
        '`a[i:j]` begins at i and stops before j.',
        'Several slices can look at the same item.',
        'You can cut longer, up to cap, but never beyond.',
      ],
    },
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
    {
      t: 'start',
      title: 'Why append can surprise you',
      scene: 'Two people take notes in one notebook. Each believes that the next empty line is theirs, and one writes over the other.',
      before: 'Without care, you add to a part of a list as if nobody else used the rest.',
      trouble: 'It works in small tests. One day a number is wrong, far away from the line that changed it.',
      idea: 'If there is room behind your part, append writes **into the shared array**. For a place of your own, copy first.',
      like: [
        ['book', 'One notebook for two', 'the shared **array**'],
        ['pencil', 'Writing on the next line', '**append**'],
        ['copy', 'A notebook of your own', '`slices.Clone`'],
      ],
      but: 'In a notebook you see that a line is taken. append does not look.',
      terms: [
        ['append', 'Adds items at the end and gives back the slice, which may lie in a new array.'],
        ['Clone', 'A copy of the slice with its own array.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-sl-story-notes', caption: 'Then let Ravi copy the notebook first: type 1.' },
    {
      t: 'reason',
      steps: [
        ['What do I want to do?', 'Add one item behind the part that I see.'],
        ['Where would it go?', 'Right behind my last one. If the array goes on there, that place is in the same array.'],
        ['Is that place free?', 'My part can’t tell me. It ends before that place, so whatever stands there may belong to somebody else.'],
        ['And if the array ends with my part?', 'Then there is no such place. My items move to a larger array, and nobody is disturbed.'],
        ['So when is it dangerous?', 'When there is room, and somebody else is using it.'],
        ['How do I make it safe?', 'I get an array of my own before I add: first `slices.Clone`, then `append`.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-sl-append', caption: 'Then let s see all 4. That changes everything.' },
    { t: 'syntax', id: 'own', title: 'Getting an array of your own' },
    {
      t: 'recipe',
      title: 'How to add without harm',
      steps: [
        ['Ask who else looks at this array.', 'Only then can anything be written over.'],
        ['Nobody else? Write `s = append(s, x)`.', 'It uses the free room, which is fast.'],
        ['Somebody else? Clone the part first, then append.', 'The copy has its own array, so the other one is safe.'],
        ['Always keep what append gives back.', 'The slice may have moved, and only the result knows where to.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'A full array, step by step',
      goal: 'See why the 9 never reaches a.',
      lab: 'full',
      rows: [
        { do: 'a sees 1, 2, 3. There is no free place behind them.', now: { a: '[1 2 3]' } },
        { do: 'append needs a fourth place. It makes a new array, copies the three and adds 4.', now: { a: '[1 2 3]', x: '[1 2 3 4]' } },
        { do: 'x[0] = 9 writes into the new array.', now: { a: '[1 2 3]', x: '[9 2 3 4]' } },
        { do: 'Print a[0]. The old array was not touched.', now: { a: '[1 2 3]', x: '[9 2 3 4]' }, out: '1' },
        { do: 'Print x, which lives on its own now.', now: { a: '[1 2 3]', x: '[9 2 3 4]' }, out: '[9 2 3 4]' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'The shopping list',
          ask: 'The list is milk, rice, soap. You take `list[:1]` and append tea. What does the list say now?',
          work: ['Your part sees milk. Its cap is 3, so there is room behind it.', 'append writes tea at place 1, where rice stood.', 'The list still has three items.'],
          answer: 'milk, tea, soap. The rice is gone, and nobody was told.',
        },
        {
          title: 'Two weeks from one plan',
          ask: 'A plan has two days and no spare room. Week A appends Sat, week B appends Sun. Do they disturb each other?',
          work: ['The plan is full, so appending Sat makes a new array for week A.', 'The plan itself has not changed. It is still full.', 'Appending Sun makes another new array, for week B.'],
          answer: 'No. Without room, each of them got an array of its own.',
        },
        {
          title: 'All but one',
          ask: 'In the animation, s sees the first 3 of 4 items. What does a show after the append?',
          algo: 'pl-go-sl-append',
          input: { n: '3' },
          answer: '`[1 2 3 99]`. There was one place behind s, and the 4 of a stood in it.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Building a list of results', 'You start with an empty slice that nobody else has, and append to it.'],
        ['Several versions of one start', 'Clone the common start for each version, as in a search that tries many ways.'],
      ],
      avoid: ['Don’t clone in every round of a loop just to be safe. If the slice is yours alone, append is enough.'],
    },
    { t: 'breakit', id: 'two-plans', title: 'Two plans, one start', say: 'Both plans start with 7. It should print [7 1], then [7 2].' },
    {
      t: 'recap',
      mistakes: [
        ['Appending to `a[:2]` and going on with a.', 'The third item of a has changed.', 'Append to `slices.Clone(a[:2])`.'],
        ['Writing `append(s, x)` without `s =`.', 'Go refuses the line, because the result is not used.', '`s = append(s, x)`'],
      ],
      points: [
        'Room behind the slice: append writes there, whoever owns it.',
        'No room: append moves to a new, larger array.',
        'Clone gives you an array of your own.',
        'Keep the result of append, every time.',
      ],
    },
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
    {
      t: 'start',
      title: 'What a function gets',
      scene: 'You give a helper the address of your shop. They can move the shelves. But a new shop next door does not change your address.',
      before: 'Without knowing this, you call a function that adds an item and go on with your old slice.',
      trouble: 'The item was added, and your slice does not show it. There is no error that tells you.',
      idea: 'A function gets a **copy of the frame**, on the same items. If the length may change, it hands a slice back.',
      like: [
        ['place', 'The address on a card', '**start, len, cap**, copied'],
        ['hammer', 'Moving the shelves', 'changing an **item**'],
        ['undo', 'Bringing back a new address', '`return s`'],
      ],
      terms: [
        ['Parameter', 'The name under which a function gets a value.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-sl-story-address', caption: 'Two cards, one street. Which changes reach you?' },
    {
      t: 'reason',
      steps: [
        ['What goes over when I call?', 'Three small values: where it starts, how many it sees, how much room there is. The items stay where they are.'],
        ['Who sees it when an item changes?', 'Both of us. There is one array, and we both look at it.'],
        ['And when the function adds an item?', 'Then its own length grows. That is a number on its card, not on mine.'],
        ['Can it reach my number?', 'No. It got a copy of what stood on my card, not the card.'],
        ['How does the new length get to me?', 'It is handed back, and I keep it: `return s` in the function, `s = add(s, 7)` where I call.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-sl-call', caption: 'Look for the new number after the call. Where is it?' },
    { t: 'syntax', id: 'give-back', title: 'Take one, give one back' },
    {
      t: 'recipe',
      title: 'How to write such a function',
      steps: [
        ['Take the slice as it is: `func add(s []int, x int) []int`.', 'It copies three small values, not the items.'],
        ['Change items if you want to.', 'The caller looks at the same array and sees it.'],
        ['Return the slice if its length changes.', 'The length of the caller’s slice can’t be changed from inside.'],
        ['Call it with `s = add(s, 7)`.', 'Now the caller has the new length, too.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Sorted, then longer, step by step',
      goal: 'Follow the slices of main and of tidy.',
      lab: 'sort-inside',
      rows: [
        { do: 'main has a slice of three.', now: { 's in main': '[3 1 2]' } },
        { do: 'tidy gets a copy of start, len and cap. The items are the same ones.', now: { 's in main': '[3 1 2]', 's in tidy': '[3 1 2]' } },
        { do: 'Sort moves the items in the array, so both see it.', now: { 's in main': '[1 2 3]', 's in tidy': '[1 2 3]' } },
        { do: 'append makes the slice of tidy longer, and only that one. tidy prints it.', now: { 's in main': '[1 2 3]', 's in tidy': '[1 2 3 0]' }, out: 'tidy: [1 2 3 0]' },
        { do: 'Back in main, the length is still 3.', now: { 's in main': '[1 2 3]' }, out: '[1 2 3]' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Prices go up',
          ask: 'A function adds 5 to each price in `[20 40]` and returns nothing. What does the caller see?',
          work: ['The function looks at the same two items.', 'It writes 25 and 45 into them.', 'The length is still 2, on both sides.'],
          answer: '`[25 45]`. Only items changed, so nothing had to come back.',
        },
        {
          title: 'A name too few',
          ask: '`join(names, "Om")` returns the longer slice. The caller writes the call and nothing else. Is Om on the list?',
          work: ['join makes a slice with one more name and hands it back.', 'Nobody keeps it.', 'The length of names is the old one.'],
          answer: 'No. And Go says nothing: the result of your own function may be ignored.',
        },
        {
          title: 'Adding a zero',
          ask: 'Add 0 instead of 7 in the animation. What does main print?',
          algo: 'pl-go-sl-call',
          input: { x: '0' },
          answer: '`[9 2]` again. The new item lies behind the end that main sees, whatever its value.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Sorting and filling', '`slices.Sort(s)` returns nothing. The items change where they are.'],
        ['Adding and removing', '`slices.Insert` and `slices.Delete` return the new slice.'],
      ],
      avoid: ['Don’t return the slice if only items change. The reader would look for a new length.'],
    },
    { t: 'breakit', id: 'empty', title: 'An empty basket', say: 'After empty, it should print 0.' },
    {
      t: 'recap',
      mistakes: [
        ['Forgetting to use what comes back.', 'The new item is missing.', '`s = add(s, x)`'],
        ['Changing items of a slice that you were only lent.', 'The caller’s data is in another order.', 'Clone it at the top, or say it in the comment.'],
      ],
      points: [
        'The function gets its own start, len and cap.',
        'Changed items are seen outside.',
        'A changed length is not. Return the slice.',
        'Handing over a slice is cheap, however long it is.',
      ],
    },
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
    {
      t: 'start',
      title: 'Why taking out needs a method',
      scene: 'People stand in a line, and some have no ticket. They leave, and the others move up. Nobody builds a second line.',
      before: 'Without this idea, you make a new list and copy the good ones into it.',
      trouble: 'That needs room for a second list. And if you take out while you walk, you step over the next one.',
      idea: 'Walk once. Put each one who may stay at the **next free place in front**. Then cut off the rest.',
      like: [
        ['people', 'The line of people', '`xs`'],
        ['ticket', 'Has a ticket?', 'the question in the `if`'],
        ['steps', 'Moving up', '`append` to `kept`'],
      ],
      terms: [
        ['In place', 'In the array that is there already, without a second one.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-sl-story-line', caption: '1 has a ticket, 0 has none. Try five zeros.' },
    {
      t: 'reason',
      steps: [
        ['What should be there at the end?', 'Everyone with a ticket, in the old order, with no gaps between them.'],
        ['Can I send people away one by one?', 'Then all behind move up, each time. And whoever moves into the gap is easily passed over.'],
        ['Can I turn the question round?', 'Yes. Not “who has to go?”, but “who may stay, and where?”'],
        ['Where does the next one who stays go?', 'Right behind those who stay already. That is the first free place in front.'],
        ['Could I write over someone I have not looked at?', 'No. Never have more people stayed than I have looked at. So that place was read before.'],
        ['What is the result, then?', 'The front part. It begins empty, as `kept := xs[:0]`, and grows with `append` by each one who stays.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-sl-filter', caption: 'Keep from 0, then from 99. What is left over each time?' },
    { t: 'syntax', id: 'delete', title: 'Four ways to make it shorter' },
    {
      t: 'recipe',
      title: 'How to keep only the good ones',
      steps: [
        ['Start with `kept := xs[:0]`.', 'It has no items yet, but all the room of xs.'],
        ['Walk through xs with range.', 'Each item is looked at once.'],
        ['Append the good ones to kept.', 'kept is never ahead of the walk, so nothing unread is lost.'],
        ['From now on, use kept.', 'Behind it, xs still has old leftovers.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Delete, step by step',
      goal: 'See where the two zeros come from.',
      lab: 'leftover',
      rows: [
        { do: 's has four items.', now: { s: '[1 2 3 4]' } },
        { do: 'Delete takes out places 1 and 2. The 4 moves forward, and the places left over become 0.', now: { s: '[1 4 0 0]', t: '[1 4]' } },
        { do: 'Print t: the slice with the right length.', now: { s: '[1 4 0 0]', t: '[1 4]' }, out: '[1 4]' },
        { do: 'Print s: it still looks at four places.', now: { s: '[1 4 0 0]', t: '[1 4]' }, out: '[1 4 0 0]' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Empty egg boxes',
          ask: 'The boxes hold 3, 0, 5, 0, 8 eggs. Keep those that are not empty. What stands in the whole array afterwards?',
          work: ['3 stays, at place 0.', '0 goes. 5 stays, and is written to place 1.', '0 goes. 8 stays, and is written to place 2.', 'Nobody wrote to places 3 and 4. They still say 0 and 8.'],
          answer: 'kept is `[3 5 8]`. The array behind it reads 3, 5, 8, 0, 8.',
        },
        {
          title: 'One leaves by number',
          ask: 'The seats hold A, B, C, D, E. What does `slices.Delete(s, 1, 2)` return?',
          work: ['It takes out the places from 1 up to 2, without 2: only B.', 'C, D and E each move one place forward.', 'The place left over at the end is cleared.'],
          answer: '`[A C D E]`. Three had to move because one left.',
        },
        {
          title: 'Nobody may stay',
          ask: 'Keep everything from 9 up, out of 1, 2 and 3. What is in kept?',
          algo: 'pl-go-sl-filter',
          input: { xs: '1 2 3', m: '9' },
          answer: 'Nothing: `[]`. The loop needs no extra case for that.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Cleaning a list', 'Empty lines, sold goods, players who have left.'],
        ['A pile of plates', 'Taking off the last one is only a cut: `s[:len(s)-1]`.'],
      ],
      avoid: ['Somebody still needs the old list. Then build a new one, because this way writes over it.'],
    },
    { t: 'breakit', id: 'skip-one', title: 'No zeros', say: 'It should take out every 0 and print [5 7].' },
    {
      t: 'recap',
      mistakes: [
        ['Going on with the old slice after Delete.', 'Zeros at the end.', '`s = slices.Delete(s, i, j)`'],
        ['Calling Delete for each bad item.', 'Slow with long lists: the rest moves each time.', '`slices.DeleteFunc` does it in one walk.'],
      ],
      points: [
        'Keep the good ones instead of removing the bad ones.',
        '`xs[:0]` uses the same array again.',
        'Delete returns the shorter slice. Use that one.',
        'It writes over the old order.',
      ],
    },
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
