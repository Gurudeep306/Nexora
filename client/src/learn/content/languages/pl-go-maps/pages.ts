import type { Page } from '@/learn/types'

/* Maps: the shared words. The Go is in in/go.ts. */

const okPage: Page = {
  id: 'ok',
  title: 'There, or not there?',
  summary: 'A lookup gives the value, and tells whether there was one.',
  blocks: [
    {
      t: 'start',
      title: 'Why a lookup has two answers',
      scene: 'At a shop you ask for the price of water. “Nothing” can mean that it is free, or that it is not sold here.',
      before: 'Without a second answer, you look at the value alone and take 0 for “not there”.',
      trouble: 'Then free water counts as not sold. A real 0 and a missing one look the same.',
      idea: 'Ask for two things at once: **the value**, and **whether the key was there**.',
      like: [
        ['list', 'The price list', 'the **map**'],
        ['tag', 'The name of the thing', 'the **key**'],
        ['rupee', 'Its price', 'the **value**'],
        ['question', 'Is it on the list at all?', '`ok`'],
      ],
      terms: [
        ['Map', 'A table that finds a value by its key, such as a price by a name.'],
        ['Zero value', 'What a type has when nobody has set it: 0, an empty text, false.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-mp-story-price', caption: 'Ask for jam, then for egg. The number alone is the same.' },
    {
      t: 'reason',
      steps: [
        ['What do I want to know?', 'The price of water. I hope for a number.'],
        ['What can a 0 tell me?', 'Two things: it costs nothing, or it is not on the list. One number can’t say both.'],
        ['Could a special number stand for “not here”?', '−1, for example. Then everyone must know the rule. And for a temperature or a balance, −1 is a real value.'],
        ['What is missing, then?', 'A second answer beside the number: a yes or a no.'],
        ['Who knows that answer?', 'Whoever looked. The search has found the name or not, so it can tell me both at once.'],
        ['How do I take both?', 'With two names on the left: `p, ok := price[k]`.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-mp-ok', caption: 'Look up cake. It gives 0 as well. What is different?' },
    { t: 'syntax', id: 'ok', title: 'One lookup, two results' },
    {
      t: 'recipe',
      title: 'How to ask safely',
      steps: [
        ['Write two names: `p, ok := price[k]`.', 'Go fills the second one with true or false.'],
        ['Ask `ok`, not the value.', 'Only ok can tell a real 0 from a missing key.'],
        ['Put both into the if: `if p, ok := price[k]; ok {`.', 'The names live only where you need them.'],
        ['Handle the other case, too.', 'A missing key is not an error in Go, so nobody else will tell you.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'A map that was never made, step by step',
      goal: 'Read from a map that is nil.',
      lab: 'nil-map',
      rows: [
        { do: 'm has a type, but no table: it is nil.', now: { m: 'nil' } },
        { do: 'Look up "x". It is not there, so v gets the zero value.', now: { v: '0', ok: 'false' } },
        { do: 'Print both, and the number of keys. Reading a nil map is allowed.', now: { v: '0', ok: 'false' }, out: '0 false 0' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Winter',
          ask: '`temp` holds Leh with 0 and Delhi with 14. What do `temp["Leh"]` and `temp["Pune"]` give?',
          work: ['Leh is a key, and its value is 0.', 'Pune is not a key. The map gives the zero value of int, which is 0.', 'With a second name you get true for Leh and false for Pune.'],
          answer: '0 for both. Only `ok` tells the cold city from the missing one.',
        },
        {
          title: 'The guest list',
          ask: '`invited` is a map from names to bool and holds only asha, with true. What does `invited["om"]` give?',
          work: ['om is not a key.', 'The zero value of bool is false.', '“Not on the list” and “not invited” mean the same here.'],
          answer: 'false, and that is right. Here one answer is enough.',
        },
        {
          title: 'Something nobody sells',
          ask: 'Ask the price list of the animation for cake. What are v and ok?',
          algo: 'pl-go-mp-ok',
          input: { k: 'cake' },
          answer: 'v is 0 again, as for water. But ok is false: cake is not sold.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Settings', 'Not set, and set to 0, are different things.'],
        ['Seen before?', 'A map from a name to bool answers with false for everyone new.'],
      ],
      avoid: ['With two or three fixed names, a switch or a record with fields is clearer.'],
    },
    { t: 'breakit', id: 'free', title: 'Is water sold?', say: 'Water is on the list, and it is free. It should print `water costs 0`.' },
    {
      t: 'recap',
      mistakes: [
        ['Writing `if price[k] != 0`.', 'Free things vanish.', 'Ask with `ok`.'],
        ['Expecting an error for a wrong name.', 'The program goes on with 0.', 'Look at `ok` right after the lookup.'],
      ],
      points: [
        'A missing key gives the zero value.',
        '`v, ok := m[k]` also says whether it was there.',
        'delete is fine for a missing key.',
        'Reading a nil map is fine as well.',
      ],
    },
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
    {
      t: 'start',
      title: 'Why the zero is useful',
      scene: 'You sort words into boxes by their length. When a word of a new length comes, there is no box for it yet.',
      before: 'Without this idea, you ask each time: is there a box? If not, make one, then put the word in.',
      trouble: 'These four lines stand everywhere. Forget them once, and the first word of each group is lost.',
      idea: 'A missing box counts as an **empty** one. So put the word in, and store the box again.',
      like: [
        ['boxes', 'The boxes on the shelf', 'the **map**'],
        ['number', 'The number on a box', 'the **key**, a length'],
        ['box', 'What is in it', 'the **value**, a slice'],
      ],
      terms: [
        ['nil slice', 'A slice without an array. Its len is 0, and append works on it.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-mp-story-boxes', caption: 'A box appears when the first word needs it.' },
    {
      t: 'reason',
      steps: [
        ['What happens to every word?', 'It goes into the box for its length. The first word and the tenth are treated alike.'],
        ['Why is the first one a problem, then?', 'Its box is not there yet. Nothing else is different.'],
        ['What do I get when I ask for a missing box?', 'No error. The map gives the zero value of its type, and for a slice that is an empty one.'],
        ['Can I put a word into an empty slice?', 'Yes. append takes it and gives back a slice with one word.'],
        ['Is the box on the shelf now?', 'Not yet. I only hold it in my hand, so I store it under its length.'],
        ['Must I still ask whether it is new?', 'No. Read, add and store are one line for every word: `groups[n] = append(groups[n], w)`.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-mp-group', caption: 'Type words of the same length, then words that all differ.' },
    { t: 'syntax', id: 'group', title: 'The line that groups' },
    {
      t: 'recipe',
      title: 'How to build groups',
      steps: [
        ['Make the map with `map[int][]string{}` or make.', 'Writing needs a real table.'],
        ['Work out the key: `n := len(w)`.', 'It says which box.'],
        ['Write `groups[n] = append(groups[n], w)`.', 'A missing key gives an empty slice, and append works on that.'],
        ['Count in the same way: `count[w]++`.', 'It reads 0 and stores 1.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Reading makes nothing, step by step',
      goal: 'See which keys are in the map at the end.',
      lab: 'reading',
      rows: [
        { do: 'Make an empty map.', now: { keys: '0' } },
        { do: 'm["a"] += 2 reads 0 for the missing key, adds 2, and stores it.', now: { keys: '1' } },
        { do: 'Print m["b"]. It is not there, so you get 0.', now: { keys: '1' }, out: '0' },
        { do: 'Print the number of keys. Looking for "b" did not put it in.', now: { keys: '1' }, out: '1 key' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Counting votes',
          ask: 'The votes are red, blue, red. The map is empty, and each vote does `count[v]++`. What is in it?',
          work: ['red is missing and reads as 0. It becomes 1.', 'blue is missing and reads as 0. It becomes 1.', 'red is 1 already. It becomes 2.'],
          answer: 'red 2 and blue 1, without a line for the first vote.',
        },
        {
          title: 'Buses by the hour',
          ask: 'Buses leave at 8:10, 8:40 and 9:05. Group the minutes by the hour.',
          work: ['The key is the hour.', '8 is missing: an empty slice, then `[10]`.', '8 is there: `[10]` becomes `[10 40]`.', '9 is missing: an empty slice, then `[5]`.'],
          answer: 'Under 8 stands `[10 40]`, under 9 stands `[5]`.',
        },
        {
          title: 'All of one length',
          ask: 'The words are now tea, egg and oil. How many keys does the map get?',
          algo: 'pl-go-mp-group',
          input: { w: 'tea egg oil' },
          answer: 'One, the 3. Its slice holds all three words.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Counting votes or words', '`count[w]++` needs no line for the first time.'],
        ['Groups by day, by city, by length', 'One line with append, and the groups make themselves.'],
      ],
      avoid: ['Zero has its own meaning, as with prices or marks. Then ask with ok.'],
    },
    { t: 'breakit', id: 'nil-write', title: 'The first visitor', say: 'It should print 1.' },
    {
      t: 'recap',
      mistakes: [
        ['Appending without storing: `append(groups[n], w)`.', 'Go refuses the line.', '`groups[n] = append(groups[n], w)`'],
        ['Thinking that a lookup creates the key.', 'You look for keys that never were there.', 'Only an assignment puts a key in.'],
      ],
      points: [
        'A missing number counts as 0, a missing slice as empty.',
        'So `++` and append need no first time.',
        'Store the longer slice again.',
        'The map itself must be made before you write.',
      ],
    },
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
    {
      t: 'start',
      title: 'Why a map has no order',
      scene: 'A teacher keeps points on cards in a box. Whoever pulls them out gets them in any order. For the list on the wall they must be sorted.',
      before: 'Without knowing this, you print the map as it comes and hope for the order in which you put things in.',
      trouble: 'Today it looks right, and tomorrow it does not. A test passes once and fails the next time.',
      idea: 'Let the map be good at finding. For the output, take out the **keys, sort them**, and walk along those.',
      like: [
        ['inbox', 'Cards in a box', 'the **map**'],
        ['shuffle', 'Pulled out in any order', '`range` over it'],
        ['ordered', 'The list on the wall', 'the **sorted keys**'],
      ],
      terms: [
        ['range', 'Walks through all entries, one after another.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-mp-story-cards', caption: 'Another start, another order. The wall stays the same.' },
    {
      t: 'reason',
      steps: [
        ['What is the box of cards good at?', 'Finding the card of one name at once. Nobody arranged it for reading from front to back.'],
        ['Which order do I want on the wall?', 'The names from a to z. The box does not know that, so I have to say it.'],
        ['Can I put the box itself in order?', 'No. But a row of names can be put in order. And with a name, I find its card.'],
        ['So what do I take out?', 'Only the names. Then I put them in order, once.'],
        ['And the points?', 'I walk along the names, and the box gives me the card for each.'],
        ['How is that written?', 'The names in order are `slices.Sorted(maps.Keys(m))`. Inside the loop, `m[k]` is the card.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-mp-order', caption: 'Change what chance says. Which part of the output changes?' },
    { t: 'syntax', id: 'sorted', title: 'From a map to a sorted walk' },
    {
      t: 'recipe',
      title: 'How to print a map in order',
      steps: [
        ['Collect the keys: `maps.Keys(m)`.', 'They are what we want to sort by.'],
        ['Sort them: `slices.Sorted(maps.Keys(m))`.', 'It gives a slice, and a slice has an order.'],
        ['Walk through that slice.', 'Now every run is the same.'],
        ['Look up each value: `m[k]`.', 'A lookup is quick, so the second step costs little.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Println sorts, step by step',
      goal: 'See the order in which the keys come out.',
      lab: 'println',
      rows: [
        { do: 'Make an empty map.', now: { keys: 'none' } },
        { do: 'Put in c, then a, then b.', now: { keys: 'c, a, b' } },
        { do: 'Println sorts the keys for you before it prints. range does not do that.', now: { keys: 'c, a, b' }, out: 'map[a:1 b:2 c:3]' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'The timetable',
          ask: 'A map holds 9: maths, 11: art, 10: music. Print the lessons in the order of the day.',
          work: ['The keys come out in any order, say 11, 9, 10.', 'Sorted, they are 9, 10, 11.', 'Look up each of them in the map.'],
          answer: 'maths, music, art.',
        },
        {
          title: 'The bill',
          ask: 'A map holds what three friends owe: 40, 25 and 60. Must you sort the names to add it up?',
          work: ['range may give 60 first, then 40, then 25. The sum is 125.', 'Any other order gives 125, too.'],
          answer: 'No. A sum is the same in any order, so range alone is right.',
        },
        {
          title: 'Another first name',
          ask: 'In the animation, range begins somewhere else. What changes in the sorted output?',
          algo: 'pl-go-mp-order',
          input: { s: '0' },
          answer: 'Nothing. Only the walk over the map itself looks different.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Reports and bills', 'Sort the keys, and two runs can be compared line by line.'],
        ['Adding up all values', 'Here the order does not matter, so range alone is right.'],
      ],
      avoid: ['You need the order in which things came. Then keep a slice of the keys beside the map.'],
    },
    { t: 'breakit', id: 'empty-names', title: 'Two names, sorted', say: 'It should print ["asha" "ravi"].' },
    {
      t: 'recap',
      mistakes: [
        ['Trusting the order that you saw once.', 'Another one in the next run.', 'Sort the keys.'],
        ['Sorting inside the walk over the map.', 'The lines still come in any order.', 'First sort, then walk.'],
      ],
      points: [
        'range over a map starts anywhere, on purpose.',
        'Collect the keys, sort them, then print.',
        '`slices.Sorted(maps.Keys(m))` does both.',
        'Println sorts maps, but only for printing.',
      ],
    },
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
    {
      t: 'start',
      title: 'Why a change gets lost',
      scene: 'A shop keeps a card for each customer. You get a photocopy, put a stamp on it, and take it home. The card in the shop is still the same.',
      before: 'Without this idea, you take a record out of the map, change it, and think that you are done.',
      trouble: 'The change was made on a copy. The map keeps the old record, and there is no error.',
      idea: 'Three steps: **take out, change, put back**.',
      like: [
        ['copy', 'The photocopy', 'the record you read: `c := cards[k]`'],
        ['stamp', 'A new stamp', '`c.stamps++`'],
        ['archive', 'Back into the drawer', '`cards[k] = c`'],
      ],
      terms: [
        ['Record', 'Several values under one name, each in its own field. In Go: a struct.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-mp-story-copy', caption: 'Watch the card in the drawer, not the one in the hand.' },
    {
      t: 'reason',
      steps: [
        ['What do I get when I take a record out of the map?', 'A copy, as with every `=` in Go.'],
        ['If I change it, who sees that?', 'Only I do. The map still has its own one.'],
        ['Can I change the one in the map directly?', 'Go refuses `cards["asha"].stamps++`. A map may move its values when it grows, so none of them has a fixed place.'],
        ['What does a map let me do, then?', 'Read a whole value, and store a whole value under a key. Nothing in between.'],
        ['Is that enough?', 'Yes. Three steps: take out with `c := cards[k]`, change c, and put it back with `cards[k] = c`.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-mp-copy', caption: 'Watch the map while c changes.' },
    { t: 'syntax', id: 'back', title: 'Change a record in a map' },
    {
      t: 'recipe',
      title: 'How to change a record in a map',
      steps: [
        ['Read it: `c := cards[k]`.', 'You get a copy, or an empty record for a new key.'],
        ['Change the copy.', 'It has a name now, so its fields can be set.'],
        ['Put it back: `cards[k] = c`.', 'Only this line changes the map.'],
        ['Do it often? Keep pointers in the map.', 'Then all who look go to the same record.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'One map, two names, step by step',
      goal: 'See that a map itself is not copied.',
      lab: 'second-name',
      rows: [
        { do: 'Make a map with the key x.', now: { 'len(a)': '1' } },
        { do: 'b := a copies no entries. Both names stand for one map.', now: { 'len(a)': '1', 'len(b)': '1' } },
        { do: 'Put y in through b.', now: { 'len(a)': '2', 'len(b)': '2' } },
        { do: 'Print the length through a. It sees the new key.', now: { 'len(a)': '2', 'len(b)': '2' }, out: '2' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Two pens sold',
          ask: '`stock["pen"]` is a record with count 5 and price 10. You sell two. What are the steps?',
          work: ['`p := stock["pen"]` gives a copy with 5 and 10.', '`p.count -= 2` makes it 3 in the copy.', '`stock["pen"] = p` stores the whole record.'],
          answer: 'The map says 3 now. The price is still 10, because it travelled along.',
        },
        {
          title: 'A new customer',
          ask: 'There is no card for om. You take the same three steps for om. What happens?',
          work: ['Reading gives the zero value: a card with 0 stamps.', 'The copy gets one stamp.', 'Storing it creates the key om.'],
          answer: 'om has a card with 1 stamp. A new name needs no extra line.',
        },
        {
          title: 'Pointers in the map',
          ask: 'Now the map holds pointers to cards. May you write `cards["asha"].stamps++`?',
          work: ['The map gives a copy of the pointer.', 'The copy leads to the same card.', 'So the stamp lands on the real one.'],
          answer: 'Yes, and nothing has to go back. But for a missing name the pointer is nil, and the line panics.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['A balance for each name', 'Read the record, add the amount, put it back.'],
        ['Small settings', 'A copy that nobody else can change is often what you want.'],
      ],
      avoid: ['Large records that change all the time. A map of pointers saves the way there and back.'],
    },
    { t: 'breakit', id: 'in-place', title: 'One more stamp', say: 'asha has 3 stamps and gets another. It should print 4.' },
    {
      t: 'recap',
      mistakes: [
        ['Changing the copy and forgetting to put it back.', 'The map shows the old value.', '`cards[k] = c`'],
        ['Thinking that `b := a` copies the map.', 'A change in b shows in a.', '`maps.Clone(a)`'],
      ],
      points: [
        'A lookup gives a copy of the value.',
        'Take out, change, put back.',
        'The map itself is shared by all its names.',
        '`maps.Clone` makes a second one.',
      ],
    },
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
