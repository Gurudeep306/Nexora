import type { Page } from '@/learn/types'

/* Maps: the shared words. The Go is in in/go.ts. */

const okPage: Page = {
  id: 'ok',
  title: 'There, or not there?',
  summary: 'A lookup gives the value, and tells whether there was one.',
  blocks: [
    { t: 'viz', algo: 'pl-go-mp-ok', caption: 'Look up cake. It gives 0 as well. What is different?' },
    { t: 'syntax', id: 'ok', title: 'One lookup, two results' },
    {
      t: 'lab',
      id: 'nil-map',
      title: 'A map that was never made',
      ask: {
        q: 'm is declared, but never made. What does it print?',
        options: ['nil false 0', 'It stops with a panic', '0 false 0'],
        miss: ['The value is an int, and an int is never nil.', 'Reading is allowed. Only **writing** into a nil map panics.', ''],
        answer: 2,
        why: 'A nil map can be read like an empty one: the zero, false, and len 0.',
      },
    },
    { t: 'breakit', id: 'free', title: 'Is water sold?', say: 'Water is on the list, and it is free. It should print `water costs 0`.' },
    {
      t: 'make',
      id: 'prices',
      title: 'The price list',
      task: 'Read `n`, then n goods with their prices, then the goods that people ask for. For each one print its price, or `not sold`. Something **free** is sold too.',
      tests: [
        { input: '2\ntea 20\nwater 0\ntea cake water\n', output: '20\nnot sold\n0\n' },
        { input: '1\npen 5\npen ink\n', output: '5\nnot sold\n' },
        { input: '1\nbag 0\nbag\n', output: '0\n' },
      ],
      slips: [
        { id: 'zero-is-missing', out: ['20\nnot sold\nnot sold\n', '5\nnot sold\n', 'not sold\n'], say: 'Something free is called “not sold”. A price of 0 is a price: ask with `ok`.' },
        { id: 'no-question', out: ['20\n0\n0\n', '5\n0\n', '0\n'], say: 'Goods that nobody sells got the price 0. That is only the zero of a missing key.' },
      ],
      hints: ['Fill the map first: `price[name] = p`.', '`p, ok := price[want]` gives both answers.', '`if ok`, print p. Otherwise print `not sold`.'],
    },
    { t: 'check', ids: ['mp-ok-zero', 'mp-ok-add', 'mp-ok-nil'] },
    {
      t: 'deeper',
      title: 'What a map can use as a key',
      blocks: [
        {
          t: 'md',
          md: `A key must be comparable with \`==\`: numbers, texts, booleans, arrays, and structs made of such things. A slice, a map or a function cannot be a key. The compiler refuses it.

The same two results come back in other places of Go: from a channel, and from a type assertion. People call it the **comma ok** idiom.

Read more: Donovan and Kernighan, *The Go Programming Language*, 4.3. Bodner, *Learning Go*, chapter 3, “The comma ok Idiom”. The Go blog, [Go maps in action](https://go.dev/blog/maps).`,
        },
      ],
    },
  ],
}

const zeroPage: Page = {
  id: 'zero',
  title: 'Start from nothing',
  summary: 'The zero of a missing key does useful work.',
  blocks: [
    { t: 'viz', algo: 'pl-go-mp-group', caption: 'Type words of the same length, then words that all differ.' },
    { t: 'syntax', id: 'group', title: 'The line that groups' },
    {
      t: 'lab',
      id: 'reading',
      title: 'Does looking leave a trace?',
      ask: {
        q: 'It adds 2 to a, and then only reads b. How many keys does the map have?',
        options: ['2', '1', '0'],
        miss: ['Reading b gives 0, but it adds no key.', '', '`+=` reads the zero and writes back. That makes the key a.'],
        answer: 1,
        why: 'Writing makes a key, reading never does.',
      },
    },
    { t: 'breakit', id: 'nil-write', title: 'The first visitor', say: 'It should print 1.' },
    { t: 'arrange', id: 'by-letter', title: 'By first letter', goal: 'Group tea, egg and tin by their first letter. It prints `map[e:[egg] t:[tea tin]]`.' },
    {
      t: 'make',
      id: 'by-length',
      title: 'Words by length',
      task: 'Read words. For each length from 1 to 9 that **comes up**, print the length and its words, in the order they came.',
      tests: [
        { input: 'tea milk egg rice\n', output: '3 [tea egg]\n4 [milk rice]\n' },
        { input: 'a bb a\n', output: '1 [a a]\n2 [bb]\n' },
        { input: 'orange\n', output: '6 [orange]\n' },
      ],
      slips: [
        { id: 'only-last', out: ['3 [egg]\n4 [rice]\n', '1 [a]\n2 [bb]\n', '6 [orange]\n'], say: 'Each length keeps only its last word. The old slice is replaced, not made longer.' },
        { id: 'all-lengths', out: ['1 []\n2 []\n3 [tea egg]\n4 [milk rice]\n5 []\n6 []\n7 []\n8 []\n9 []\n', '1 [a a]\n2 [bb]\n3 []\n4 []\n5 []\n6 []\n7 []\n8 []\n9 []\n', '1 []\n2 []\n3 []\n4 []\n5 []\n6 [orange]\n7 []\n8 []\n9 []\n'], say: 'Lengths that never came up are printed too. Ask with `ok` before you print.' },
      ],
      hints: ['`groups := map[int][]string{}`: a length leads to a slice of words.', '`groups[len(w)] = append(groups[len(w)], w)` in the loop.', 'Then count n from 1 to 9: `if ws, ok := groups[n]; ok`, print n and ws.'],
    },
    { t: 'check', ids: ['mp-ze-count', 'mp-ze-slice', 'mp-ze-panic'] },
    {
      t: 'deeper',
      title: 'Useful zeros everywhere',
      blocks: [
        {
          t: 'md',
          md: `Go gives every variable a value from the start: 0, \`""\`, false, nil. Good Go code is written so that this first value is already useful. A count begins at 0, a group begins empty, and nobody writes an if for the first time.

For a set, \`map[string]bool\` reads nicely: a missing key is false. \`map[string]struct{}\` says the same and stores no byte per value, but you have to ask with \`ok\`.

Read more: Donovan and Kernighan, 4.3. Bodner, *Learning Go*, chapter 3. [Effective Go](https://go.dev/doc/effective_go#maps).`,
        },
      ],
    },
  ],
}

const orderPage: Page = {
  id: 'order',
  title: 'No order at all',
  summary: 'range over a map starts where it likes.',
  blocks: [
    { t: 'viz', algo: 'pl-go-mp-order', caption: 'Change what chance says. Which part of the output changes?' },
    { t: 'syntax', id: 'sorted', title: 'From a map to a sorted walk' },
    {
      t: 'lab',
      id: 'println',
      title: 'And if I print the map?',
      ask: {
        q: 'The keys go in as c, a, b. What does fmt.Println(m) show?',
        options: ['map[a:1 b:2 c:3]', 'map[c:3 a:1 b:2]', 'something else each time'],
        miss: ['', 'A map does not remember in which order the keys came.', 'That is true for range. fmt sorts the keys first.'],
        answer: 0,
        why: 'fmt sorts the keys, so that tests and logs stay the same. range does not.',
      },
    },
    { t: 'breakit', id: 'empty-names', title: 'Two names, sorted', say: 'It should print ["asha" "ravi"].' },
    { t: 'arrange', id: 'sorted-walk', title: 'Always the same', goal: 'Print `ink 3`, then `pen 5`, in every run.' },
    {
      t: 'make',
      id: 'totals',
      title: 'Points by name',
      task: 'Read pairs of a name and points. A name can come more than once. Print each name with its **total**, sorted by name.',
      tests: [
        { input: 'ravi 5\nasha 3\nravi 2\n', output: 'asha 3\nravi 7\n' },
        { input: 'zoe 1\nmina 2\nabu 4\n', output: 'abu 4\nmina 2\nzoe 1\n' },
        { input: 'li 1\nli 1\nli 1\n', output: 'li 3\n' },
      ],
      slips: [
        { id: 'last-points', out: ['asha 3\nravi 2\n', 'abu 4\nmina 2\nzoe 1\n', 'li 1\n'], say: 'Only the newest points count. Add them to what is there: `+=`, not `=`.' },
        { id: 'as-they-came', out: ['ravi 7\nasha 3\n', 'zoe 1\nmina 2\nabu 4\n', 'li 3\n'], say: 'The totals are right, but the names stand in the order they came. Sort them before you print.' },
      ],
      hints: ['`total[name] += points` works for new names too.', 'Collect the keys in a slice, then `slices.Sort(names)`.', 'Walk over the sorted names and print `name, total[name]`.'],
    },
    { t: 'check', ids: ['mp-or-first', 'mp-or-delete', 'mp-or-sort'] },
    {
      t: 'deeper',
      title: 'Why chance, on purpose?',
      blocks: [
        {
          t: 'md',
          md: `The language never promised an order. In early versions small maps happened to keep one, and programs began to depend on it. So since Go 1 the start is picked by chance: a program that needs an order fails on your desk, not at a customer’s.

Two lines can become one: \`names := slices.Sorted(maps.Keys(m))\`.

You may delete keys while you walk over the map. A key that is added during the walk may come up, or may not.

Read more: Donovan and Kernighan, 4.3. The [Go 1 release notes](https://go.dev/doc/go1#iteration) on iterating in maps. Bodner, *Learning Go*, chapter 4, on for-range.`,
        },
      ],
    },
  ],
}

const valuesPage: Page = {
  id: 'values',
  title: 'What comes out is a copy',
  summary: 'The map is shared. Its values are not.',
  blocks: [
    { t: 'viz', algo: 'pl-go-mp-copy', caption: 'Watch the map while c changes.' },
    { t: 'syntax', id: 'back', title: 'Change a record in a map' },
    {
      t: 'lab',
      id: 'second-name',
      title: 'b := a',
      ask: {
        q: 'a has one key. b := a, then b gets a second key. How many keys has a?',
        options: ['2', '1', '0'],
        miss: ['', 'That would be so if `:=` copied the map. It copies only the way to it.', 'Nothing is taken away.'],
        answer: 0,
        why: 'a and b are two names for one map. `maps.Clone(a)` would make a second one.',
      },
    },
    { t: 'breakit', id: 'in-place', title: 'One more stamp', say: 'asha has 3 stamps and gets another. It should print 4.' },
    {
      t: 'make',
      id: 'accounts',
      title: 'Balance and moves',
      task: 'Read pairs of a name and an amount, which may be below 0. For each name keep the **balance** and the **number of moves**. The program prints them.',
      tests: [
        { input: 'asha 50\nravi 20\nasha -30\n', output: 'asha 20 in 2\nravi 20 in 1\n' },
        { input: 'li 5\nli 5\nli 5\n', output: 'li 15 in 3\n' },
        { input: 'bo -4\n', output: 'bo -4 in 1\n' },
      ],
      slips: [
        { id: 'not-back', out: ['', '', ''], say: 'Nothing is printed: the map is empty. You changed the copy, but never put it into the map.' },
        { id: 'fresh', out: ['asha -30 in 1\nravi 20 in 1\n', 'li 5 in 1\n', 'bo -4 in 1\n'], say: 'Each move starts from an empty account. Take the old one out of the map first.' },
      ],
      hints: ['`a := accounts[name]` gives the account, or an empty one.', 'Then change `a.balance` and `a.moves`.', 'And put it back: `accounts[name] = a`.'],
    },
    { t: 'check', ids: ['mp-va-back', 'mp-va-func', 'mp-va-pointer'] },
    {
      t: 'deeper',
      title: 'Why the compiler refuses',
      blocks: [
        {
          t: 'md',
          md: `A map moves its values around when it grows. If you could hold the address of a value inside, it would soon point to an old place. So \`&m[k]\` is not allowed, and \`m[k].field = x\` would need exactly that.

The other way out is a map of pointers, \`map[string]*card\`. Then \`cards["asha"].stamps++\` works, because the pointer is copied and the card is not. But a missing key gives a nil pointer, and using that panics.

A map is not safe for two goroutines at once if one of them writes. The chapter on select, sync and context shows the lock for it.

Read more: Donovan and Kernighan, 4.3 and 4.4. Bodner, *Learning Go*, chapter 6, on maps as parameters. The [FAQ](https://go.dev/doc/faq#references) on why maps are references.`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [okPage, zeroPage, orderPage, valuesPage]
