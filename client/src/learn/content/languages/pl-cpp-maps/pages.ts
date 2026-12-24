import type { Page } from '@/learn/types'

/* map, set and the unordered ones: the shared words. The C++ is in in/cpp.ts. */

const map: Page = {
  id: 'map',
  title: 'map: look it up by key',
  summary: 'Keys with values, always in order.',
  blocks: [
    {
      t: 'start',
      title: 'Why look up by name',
      scene: 'You want one number out of a thick phone book. You open it in the middle, see whether the name comes before or after, and forget the other half.',
      before: 'Without a map, you keep names and numbers in two vectors and search from the front.',
      trouble: 'A million names mean up to a million looks, and the two vectors must never get out of step.',
      idea: 'Keep each **key** together with its **value**, always in order. Then every look throws half of the rest away.',
      like: [
        ['book', 'The phone book', 'the **map**'],
        ['person', 'A name in it', 'the **key**'],
        ['phone', 'The number beside the name', 'the **value**'],
        ['scissors', 'Forget the other half', 'go left or right in the **tree**'],
      ],
      but: 'Two people in a phone book may share a name. In a map, every key stands only once.',
      terms: [
        ['Key and value', 'You search for the key, and get the value that belongs to it.'],
        ['Tree', 'Items joined like branches. Smaller keys are to the left, larger ones to the right.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-map-find', caption: 'Seven keys, three looks at most. A million keys need about twenty.' },
    { t: 'syntax', id: 'map', title: 'Put in, look up, walk' },
    {
      t: 'recipe',
      title: 'How to use a map, and why each step is there',
      steps: [
        ['Name both types: `std::map<std::string, int>`.', 'The first is what you search for, the second is what you get.'],
        ['Put in with `m[key] = value`.', 'The key finds its place in the order by itself.'],
        ['Look up with `m.find(key)`.', 'It gives a place, so it can also say "not there".'],
        ['Compare the answer with `m.end()`.', 'Only then is there a value to read, as `it->second`.'],
        ['Walk with `for (const auto& [k, v] : m)`.', 'You get the pairs in the order of the keys.'],
      ],
    },
    {
      t: 'lab',
      id: 'order',
      title: 'In which order?',
      ask: {
        q: 'Zoya, Asha and Ravi go in, in this order. How do they come out?',
        options: ['Zoya Asha Ravi', 'Asha Ravi Zoya', 'Ravi Asha Zoya', 'In any order'],
        miss: ['A map does not remember who came first.', '', 'That is Z to A. A map starts at the smallest.', 'That is unordered_map. A map is always sorted.'],
        answer: 1,
        why: 'A map walks its tree from the smallest key to the largest.',
      },
    },
    {
      t: 'worked',
      title: 'The same program, step by step',
      goal: 'Put three people in, then walk through the map.',
      lab: 'order',
      rows: [
        { do: 'Zoya goes in first, with 21.' },
        { do: 'Asha is before Zoya in the alphabet, so this pair goes to the left.' },
        { do: 'Ravi goes between the two.' },
        { do: 'The walk starts at the smallest key and ends at the largest.', out: 'Asha Ravi Zoya' },
        { do: 'The brackets look up Asha and give the value.', out: '19' },
      ],
    },
    {
      t: 'use',
      good: [
        ['Anything you find by name', 'Prices by product, settings by name, marks by student.'],
        ['Lists that must come out sorted', 'A map is in order at every moment, not only after a sort.'],
        ['In other languages too', 'Java’s `TreeMap` is the same idea, a red-black tree.'],
      ],
      avoid: [
        'You never need the order. An `unordered_map`, two pages on, is usually faster.',
        'The keys are 0, 1, 2 and so on. That is a vector.',
      ],
    },
    { t: 'breakit', id: 'at-missing', title: 'How old is Meera?', say: 'It should print an age, or say that it knows none.' },
    {
      t: 'recap',
      mistakes: [
        ['Calling `m.insert({key, value})` to change a value.', 'The old value stays: insert does nothing if the key is there.', 'Write `m[key] = value;`.'],
        ['Using `it->second` before the test.', 'Undefined behaviour when the key is missing.', 'First `if (it != m.end())`.'],
      ],
      points: [
        'A map keeps pairs of key and value, each key once.',
        'It is always sorted by key.',
        'A look takes about 20 steps for a million keys.',
      ],
    },
    { t: 'arrange', id: 'walk', title: 'Walk the pairs', goal: 'Print each price as `name: price`, then the total.' },
    {
      t: 'make',
      id: 'phone',
      title: 'Phone book',
      task: 'Read `n`, then n lines with a name and a number. After that come names to look up. For each, print the number, or `unknown`.',
      tests: [
        { input: '2\nasha 981\nravi 734\nravi meera asha\n', output: '734\nunknown\n981\n' },
        { input: '1\nzoya 5\nzoya\n', output: '5\n' },
        { input: '0\nasha\n', output: 'unknown\n' },
      ],
      hints: ['A `std::map<std::string, int>` holds the pairs.', 'Look with `auto it = book.find(name);`.', 'If `it == book.end()`, print unknown. Otherwise the number is `it->second`.'],
      slips: [
        { id: 'brackets', out: ['734\n0\n981\n', '5\n', '0\n'], say: 'An unknown name gets the number 0. `book[name]` makes a missing entry; use `find`.' },
        { id: 'first', out: ['ravi\nunknown\nasha\n', 'zoya\n', 'unknown\n'], say: 'You printed the name. The key is `first`, the value is `second`.' },
      ],
    },
    { t: 'check', ids: ['map-map-looks', 'map-map-parts', 'map-map-insert'] },
    {
      t: 'deeper',
      title: 'How it stays balanced',
      blocks: [
        {
          t: 'md',
          md: `If keys arrive already sorted, a plain search tree becomes one long line, and a search looks at everything. A map repairs its tree after each insert and erase, usually as a **red-black tree**. No path is ever more than twice as long as another, so find, insert and erase all take about log₂ n steps.

The standard does not say "tree". It says how many steps each call may take, and a balanced tree is how libraries keep that promise: [eel.is/c++draft/associative](https://eel.is/c++draft/associative).

Read more: Josuttis, *The C++ Standard Library*, chapter 7, on sets and maps.`,
        },
      ],
    },
  ],
}

const brackets: Page = {
  id: 'brackets',
  title: 'What [] really does',
  summary: 'Gives the value, or makes a new one.',
  blocks: [
    {
      t: 'start',
      title: 'Why the brackets make new entries',
      scene: 'You count votes on paper. For a known name you add a stroke. For a new name you first write it down, and then add its first stroke.',
      before: 'Without this, every count needs a question first: is the name there? If not, put it in with 0.',
      trouble: 'That is two lookups and an `if` each time, and it is easy to forget one.',
      idea: 'Let the brackets do both. A missing key is **made**, with a starting value, and you go on as if it had been there.',
      like: [
        ['list', 'The sheet with names', 'the map'],
        ['question', 'Is the name there already?', 'the lookup inside `[]`'],
        ['plus', 'A new line for a new name', 'the entry made with 0'],
        ['tick', 'One more stroke', '`++`'],
      ],
      but: 'You decide whether to write a name down. The brackets always do, even if you only wanted to look.',
      terms: [
        ['Default value', 'What an entry gets when nobody gives it one: 0 for numbers, empty for strings and vectors.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-map-count', caption: 'Missing key: made with 0 first. That is why no `if` is needed.' },
    { t: 'syntax', id: 'count', title: 'Counting, line by line' },
    {
      t: 'recipe',
      title: 'How to count, and why it needs no if',
      steps: [
        ['Make a map from the thing to an `int`.', 'The thing is the key, its count is the value.'],
        ['For each word, write `count[word]++`.', 'A new word gets 0 first, and then the 1 is added.'],
        ['To collect, not count, use a vector as the value.', 'A new key gets an empty vector, ready for `push_back`.'],
        ['To ask without changing, use `contains` or `find`.', 'The brackets would put the key in.'],
      ],
    },
    {
      t: 'lab',
      id: 'group',
      title: 'A list under each key',
      ask: {
        q: 'Words are grouped by length. How many words are in groups[3]?',
        options: ['1', '2', '3'],
        miss: ['One is the fig. egg has three letters too.', '', 'The third word has another length, so it sits in another group.'],
        answer: 1,
        why: 'fig and egg. For a new length, the brackets make an empty vector, and push_back fills it.',
      },
    },
    {
      t: 'worked',
      title: 'The same program, step by step',
      goal: 'Put four words into groups by their length.',
      lab: 'group',
      rows: [
        { do: 'The map is empty. Four words are waiting.', now: { words: 'fig pear egg milk' } },
        { do: 'fig has 3 letters. There is no group 3, so an empty one is made, and fig goes in.', now: { w: 'fig' } },
        { do: 'pear has 4. Again a new group.', now: { w: 'pear' } },
        { do: 'egg has 3. The group is there already, so egg joins fig.', now: { w: 'egg' } },
        { do: 'milk joins pear.', now: { w: 'milk' } },
        { do: 'How many are in group 3? fig and egg.', out: '2' },
      ],
    },
    {
      t: 'use',
      good: [
        ['Counting', 'Words in a text, votes, errors by kind.'],
        ['Grouping', 'All students of a class, all files of a type.'],
        ['Remembering results', 'Work out something once, keep it under its input, and look it up next time.'],
      ],
      avoid: [
        'You only read. On a `const` map the brackets do not even compile: use `at` or `find`.',
        'A missing key is a mistake. `at` says so with an exception, the brackets hide it.',
      ],
    },
    { t: 'breakit', id: 'look-creates', title: 'Is there any rice?', say: 'One item is in stock. The program looks for another, then prints how many entries there are: 1.' },
    {
      t: 'recap',
      mistakes: [
        ['Using brackets in a test: `if (m[x] > 0)`.', 'The map grows with every question.', 'Write `if (m.contains(x))`.'],
        ['Asking for the size after some lookups with `[]`.', 'It is larger than the number of things you put in.', 'Look up with `find`.'],
      ],
      points: [
        '`m[key]` gives the value, and makes the entry if it is missing.',
        'The new value is 0, or empty.',
        'So `count[word]++` is a whole counter.',
        '`find` and `contains` never change the map.',
      ],
    },
    { t: 'arrange', id: 'letters', title: 'Count the letters', goal: 'Print each letter of banana with its count, in order.' },
    {
      t: 'make',
      id: 'votes',
      title: 'Count the votes',
      task: 'Read names, one per vote. Print the name with the **most votes**. If two have the same number, print the one that comes first in the alphabet.',
      tests: [
        { input: 'ravi asha ravi zoya\n', output: 'ravi\n' },
        { input: 'zoya asha zoya asha\n', output: 'asha\n' },
        { input: 'meera\n', output: 'meera\n' },
      ],
      hints: ['First count: `votes[name]++` for each name.', 'Then walk the map and keep the best name so far, with its count.', 'The map walks in alphabetical order. Change the best only when a count is **larger**, so the first of a tie stays.'],
      slips: [
        { id: 'tie', out: ['ravi\n', 'zoya\n', 'meera\n'], say: 'With `>=` a later name wins a tie. Use `>`, so that the earlier one stays.' },
        { id: 'last-name', out: ['zoya\n', 'zoya\n', 'meera\n'], say: 'This is the last name in the alphabet. Compare the counts, `second`, not the names.' },
      ],
    },
    { t: 'check', ids: ['map-br-size', 'map-br-const', 'map-br-pick'] },
  ],
}

const sets: Page = {
  id: 'sets',
  title: 'set: each one once',
  summary: 'Only keys, sorted, no repeats.',
  blocks: [
    {
      t: 'start',
      title: 'Why keep only the keys',
      scene: 'At the door of a party there is a list of guests, in alphabetical order. Two questions matter: is this name on it, and who comes next?',
      before: 'Without a set, you keep the names in a vector and look through all of it before you add one.',
      trouble: 'With each new name the search gets longer, and one forgotten check puts a guest on the list twice.',
      idea: 'Keep each thing **once**, always in order. Then "is it there?" and "what comes next?" are both quick.',
      like: [
        ['list', 'The guest list', 'the **set**'],
        ['plus', 'Write a name, unless it is there', '`insert`'],
        ['search', 'Is this name on it?', '`contains`'],
        ['skip', 'The first name at or after this one', '`lower_bound`'],
      ],
      but: 'You can correct a name on paper. A key in a set cannot be changed, only taken out.',
      terms: [
        ['Set', 'A collection in which nothing stands twice.'],
        ['Lower bound', 'The first item that is not smaller than the one you ask for.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-map-bound', caption: 'Set the clock to a bus time, then to 60.' },
    { t: 'syntax', id: 'set', title: 'Four questions to a set' },
    {
      t: 'recipe',
      title: 'How to use a set, and why each step is there',
      steps: [
        ['Put everything in with `insert`.', 'A repeat is refused, so you need no check of your own.'],
        ['Ask with `s.contains(x)`.', 'It answers yes or no in a few steps.'],
        ['For "the next one", call `s.lower_bound(x)`.', 'The order makes this as quick as a normal lookup.'],
        ['Compare the answer with `s.end()`.', 'Perhaps everything in the set is smaller.'],
      ],
    },
    {
      t: 'lab',
      id: 'twice',
      title: 'Put in twice',
      ask: {
        q: 'What do the two inserts of 5 report, and what is the size?',
        options: ['1 1 2', '1 0 1', '0 1 1'],
        miss: ['That is a multiset. A set keeps a value once.', '', 'The first 5 finds an empty set, so it goes in.'],
        answer: 1,
        why: 'insert says whether the item went in. The second 5 was there already.',
      },
    },
    {
      t: 'worked',
      title: 'The same program, step by step',
      goal: 'Put the same number in twice, and watch what insert answers.',
      lab: 'twice',
      rows: [
        { do: 'The set is empty.' },
        { do: '5 goes in. insert answers with a pair, and its second part says: yes, it is new. So 1 is printed.' },
        { do: '5 again. It is there already, so the answer is no, and nothing changes. That prints 0.' },
        { do: 'One item is in the set. The whole line now reads:', out: '1 0 1' },
      ],
    },
    {
      t: 'use',
      good: [
        ['Seen before?', 'A program that walks through a maze notes each place it has visited.'],
        ['The next free time', 'The first bus, room or date at or after a given one.'],
        ['Throwing out repeats', 'Put all of them in. What is left is each one once, sorted.'],
      ],
      avoid: [
        'You need to know how often something came. Take a map with counts.',
        'You need no order. An `unordered_set` is usually faster.',
      ],
    },
    { t: 'breakit', id: 'change-key', title: 'Make the first one 50', say: 'The set holds 10, 20, 30. It should end as 20, 30, 50.' },
    {
      t: 'recap',
      mistakes: [
        ['Calling `std::lower_bound(s.begin(), s.end(), x)`.', 'The answer is right, but it walks through the set step by step.', 'Call the set’s own `s.lower_bound(x)`.'],
        ['Asking for a position: `s[0]`.', 'It does not compile: a set has no positions.', 'The smallest is `*s.begin()`.'],
      ],
      points: [
        'A set keeps each key once, in order.',
        '`insert` tells you whether the key was new.',
        '`lower_bound` finds the first one that is not smaller.',
        'To change a key: take it out, put the new one in.',
      ],
    },
    {
      t: 'make',
      id: 'next-bus',
      title: 'The next bus',
      task: 'Read the time now, then the bus times in **any order**. Print the first bus at or after now, or `walk` if there is none.',
      tests: [
        { input: '25\n41 8 30 55\n', output: '30\n' },
        { input: '30\n41 8 30 55\n', output: '30\n' },
        { input: '60\n41 8\n', output: 'walk\n' },
        { input: '5\n9 7\n', output: '7\n' },
      ],
      hints: ['Put all times into a `std::set<int>`. It sorts them for you.', '`buses.lower_bound(now)` is the first time that is not below now.', 'It is end when every bus has left. Check that before you use `*it`.'],
      slips: [
        { id: 'upper', out: ['30\n', '41\n', 'walk\n', '7\n'], say: 'A bus that leaves right now is missed. `upper_bound` means after now; you want at or after.' },
        { id: 'smallest', out: ['8\n', '8\n', '8\n', '7\n'], say: 'That is the first bus of the day. It may have left already.' },
      ],
    },
    { t: 'check', ids: ['map-set-size', 'map-set-bounds', 'map-set-member'] },
    {
      t: 'deeper',
      title: 'When repeats matter',
      blocks: [
        {
          t: 'lab',
          id: 'multi',
          title: 'multiset',
          ask: { q: 'A multiset keeps repeats. What is left after erase(7)?', options: ['7 7', '9', '7 9'], answer: 1, miss: ['The 9 is not touched. Only 7 was asked for.', '', 'That is erase with one place. With a value, all of them go.'], why: 'erase(value) removes every 7. To remove just one, erase a place: `s.erase(s.find(7))`.' },
        },
      ],
    },
  ],
}

const unordered: Page = {
  id: 'unordered',
  title: 'The unordered pair',
  summary: 'Faster lookups, no order.',
  blocks: [
    {
      t: 'start',
      title: 'Why give up the order',
      scene: 'At a cloakroom your ticket has a number. The person at the desk doesn’t search all coats. The number says which hook, and they go straight there.',
      before: 'A `std::map` compares its way down a tree: about 20 steps for a million keys.',
      trouble: 'If nobody needs the order, those steps are paid for nothing.',
      idea: '**Work out** the place from the key itself. Then go straight there, however many keys there are.',
      like: [
        ['ticket', 'The number on the ticket', 'the **hash** of the key'],
        ['pin', 'The hook with that number', 'the **bucket**'],
        ['bag', 'The coat on it', 'the key and its value'],
      ],
      but: 'Every coat has its own hook. Several keys may share a bucket, and are then looked at one by one.',
      terms: [
        ['Hash', 'A number worked out from a key. The same key always gives the same number.'],
        ['Bucket', 'One of the numbered compartments. The hash says in which one a key belongs.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-map-hash', caption: 'Two keys in one bucket is normal. Long chains are not.' },
    { t: 'syntax', id: 'unordered', title: 'The same calls, another inside' },
    {
      t: 'recipe',
      title: 'How a lookup works, and why it is quick',
      steps: [
        ['Work out the hash of the key.', 'It takes the same time in a small and in a large table.'],
        ['Divide by the number of buckets and take the rest.', 'That turns any number into a bucket that exists.'],
        ['Look only into that bucket.', 'It holds one or two keys, not all of them.'],
        ['When there are too many keys, make more buckets.', 'The table does this by itself, so the buckets stay short.'],
      ],
    },
    {
      t: 'lab',
      id: 'pair-sum',
      title: 'Seen before',
      ask: {
        q: 'It looks for two numbers that add up to 10. What does it print?',
        options: ['3 + 7', '7 + 3', '4 + 6', 'none'],
        miss: ['', 'The small one was seen first, and it is printed first.', 'They add up to 10 too, but the loop has ended by then.', 'A pair is found before the vector ends.'],
        answer: 0,
        why: 'At 7 it asks: did I see a 3? Yes. It stops there, before the 6 is looked at.',
      },
    },
    {
      t: 'worked',
      title: 'The same program, step by step',
      goal: 'Find two numbers that add up to 10 in a single walk.',
      lab: 'pair-sum',
      rows: [
        { do: 'Nothing has been seen yet.', now: { v: '4 3 9 7 6', seen: 'empty' } },
        { do: '4 needs a 6. Not seen, so remember the 4.', now: { x: '4', seen: '4' } },
        { do: '3 needs a 7. Not seen. Remember the 3.', now: { x: '3', seen: '4 3' } },
        { do: '9 needs a 1. Not seen. Remember the 9.', now: { x: '9', seen: '4 3 9' } },
        { do: '7 needs a 3, and the 3 was seen. Print the pair and stop.', now: { x: '7' }, out: '3 + 7' },
      ],
    },
    {
      t: 'use',
      good: [
        ['The most used lookup of all', 'Python’s `dict` is a hash table too, and so is Java’s `HashMap`.'],
        ['Have I seen this one?', 'Repeats, visited pages, words already looked up.'],
        ['Large tables with single questions', 'One key in, one value out, and nobody asks for the order.'],
      ],
      avoid: [
        'You need the smallest, the next one or a sorted list. Take `map` or `set`.',
        'Every single answer must come quickly. Now and then all keys move to a larger table.',
      ],
    },
    { t: 'breakit', id: 'no-bound', title: 'The next one after 25', say: 'It should print 30.' },
    {
      t: 'recap',
      mistakes: [
        ['Counting on the order you see today.', 'After a few more inserts, or with another compiler, it is different.', 'Sort the keys, or use a map.'],
        ['Making a key of your own type without a hash.', 'It does not compile, with a long message.', 'Give it `==` and a hash. The next page shows how.'],
      ],
      points: [
        'The hash of the key says which bucket to look into.',
        'The time stays about the same, however many keys there are.',
        'There is no order, and none is promised.',
      ],
    },
    {
      t: 'make',
      id: 'first-repeat',
      title: 'The first repeat',
      task: 'Read numbers. Print the first one that **came before already**, or `none`.',
      tests: [
        { input: '4 9 2 9 4\n', output: '9\n' },
        { input: '1 2 3\n', output: 'none\n' },
        { input: '5 5\n', output: '5\n' },
        { input: '1 2 3 3 1\n', output: '3\n' },
      ],
      hints: ['Remember what you have seen in a `std::unordered_set<int>`.', 'For each number: is it in the set already?', '`if (!seen.insert(x).second)` means it was there. Print it and stop.'],
      slips: [
        { id: 'last', out: ['4\n', 'none\n', '5\n', '1\n'], say: 'This is the last repeat. Stop at the first one: print it and `return 0`.' },
        { id: 'neighbours', out: ['none\n', 'none\n', '5\n', '3\n'], say: 'You compared only with the number just before. A repeat may be far apart.' },
      ],
    },
    { t: 'check', ids: ['map-un-order', 'map-un-pick', 'map-un-worst'] },
    {
      t: 'deeper',
      title: 'Which one, and what it costs',
      blocks: [
        {
          t: 'complexity',
          title: 'With n keys',
          rows: [
            { op: 'map, set', time: 'log n for every call', note: 'sorted; lower_bound; the worst case is as good as the average' },
            { op: 'unordered_map, unordered_set', time: 'constant on average', note: 'no order; n steps if every key lands in one bucket' },
            { op: 'sorted vector', time: 'log n to look, n to insert', note: 'the smallest, and very fast when it rarely changes' },
          ],
        },
        {
          t: 'md',
          md: `In programming contests, someone can choose keys that all fall into one bucket and make your program crawl. A \`std::map\` has no such weak spot.

If you know the number of keys, \`m.reserve(n)\` saves the rebuilding on the way.

Read more: [eel.is/c++draft/unord](https://eel.is/c++draft/unord). Meyers, *Effective STL*, Item 23, on when a sorted vector beats them all.`,
        },
      ],
    },
  ],
}

const keys: Page = {
  id: 'keys',
  title: 'Your own keys',
  summary: 'Give an order, and any type can be a key.',
  blocks: [
    {
      t: 'start',
      title: 'Why a key needs an order',
      scene: 'Cinema tickets are to be sorted. By row, and in the same row by seat. Say this rule once, and anyone can put a thousand tickets in order.',
      before: 'Numbers and strings have an order from the start. A type of your own has none.',
      trouble: 'So a set of points does not compile: it can’t know which of two points goes to the left.',
      idea: 'Tell it **one thing**: does a come before b? Everything else follows from that answer.',
      like: [
        ['ticket', 'A ticket', 'your **key**'],
        ['ruler', 'First the row, then the seat', 'the **order**'],
        ['scale', 'Neither comes first', 'the two count as **the same**'],
      ],
      but: 'Two tickets for one seat are still two tickets. A set keeps only the first of them.',
      terms: [
        ['Order', 'A rule that says for any two items whether the first comes before the second.'],
        ['`operator<`', 'The function that runs when you write `a < b`.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-map-same', caption: 'The order decides what counts as the same. Choose it with care.' },
    { t: 'syntax', id: 'less', title: 'An order for points' },
    {
      t: 'recipe',
      title: 'How to write an order, and why like this',
      steps: [
        ['Compare the most important part first.', 'It alone decides whenever the two differ.'],
        ['If that part is equal, compare the next one.', 'This keeps items apart that differ only there.'],
        ['Use `<`, never `<=`.', 'Nothing may come before itself, or the tree breaks.'],
        ['Look at every part that makes two items different.', 'A part you leave out does not count, and items get lost.'],
      ],
    },
    {
      t: 'lab',
      id: 'descending',
      title: 'The other way round',
      ask: {
        q: 'The set is given std::greater. What does it print?',
        options: ['1 5 9', '9 5 1', '5 1 9'],
        miss: ['That is the usual order, std::less.', '', 'That is the order they went in. A set does not keep it.'],
        answer: 1,
        why: 'In this order, larger comes first. begin is the largest item.',
      },
    },
    {
      t: 'worked',
      title: 'The same program, step by step',
      goal: 'Fill a set that puts larger numbers first.',
      lab: 'descending',
      rows: [
        { do: 'The rule is `std::greater`: a comes before b if a is larger.' },
        { do: '5 goes in, then 1 behind it.', now: { s: '5 1' } },
        { do: '9 is larger than 5, so it goes to the front.', now: { s: '9 5 1' } },
        { do: '5 again. Neither 5 comes before the other, so they count as the same. It is refused.', now: { s: '9 5 1' } },
        { do: 'Walk through it.', out: '9 5 1' },
      ],
    },
    {
      t: 'use',
      good: [
        ['Dates', 'Year, then month, then day.'],
        ['Points on a map or a board', 'First x, then y: enough to use a point as a key.'],
        ['Names as people sort them', 'Without looking at capitals, or by the last name first.'],
      ],
      avoid: [
        'The parts are compared in the order you wrote them. C++20 writes that for you: `auto operator<=>(const Point&) const = default;`.',
      ],
    },
    { t: 'breakit', id: 'no-less', title: 'A set of points', say: 'It should print 2.' },
    {
      t: 'recap',
      mistakes: [
        ['Leaving out a part: only x is compared.', 'Points with the same x vanish: the second is refused.', 'Compare all parts that matter.'],
        ['Writing the order with `a.x < b.x && a.y < b.y`.', 'Some different points count as the same.', 'Compare y only when the x are equal.'],
      ],
      points: [
        'A map or set asks one question: does a come before b?',
        'If neither comes before the other, they are the same key.',
        'An unordered container asks for `==` and a hash instead.',
      ],
    },
    {
      t: 'make',
      id: 'by-length',
      title: 'Short words first',
      task: 'Read words. Print each different word once, **shorter ones first**, and words of the same length in alphabetical order. The order is yours to write, in `Shorter`.',
      tests: [
        { input: 'pear fig kiwi fig\n', output: 'fig\nkiwi\npear\n' },
        { input: 'banana egg\n', output: 'egg\nbanana\n' },
        { input: 'dad cat bed\n', output: 'bed\ncat\ndad\n' },
      ],
      hints: ['If the lengths differ, the shorter one comes first.', 'If they are equal, let the alphabet decide: `return a < b;`.', '`if (a.size() != b.size()) return a.size() < b.size();`, then `return a < b;`.'],
      slips: [
        { id: 'length-only', out: ['fig\npear\n', 'egg\nbanana\n', 'dad\n'], say: 'Some words are missing. Two words of the same length count as the same item here, so the order needs a second rule.' },
        { id: 'alphabet-only', out: ['fig\nkiwi\npear\n', 'banana\negg\n', 'bed\ncat\ndad\n'], say: 'The lengths play no part yet. Compare `size()` first.' },
      ],
    },
    { t: 'check', ids: ['map-key-twice', 'map-key-hash', 'map-key-strict'] },
    {
      t: 'deeper',
      title: 'A key for an unordered_map',
      blocks: [
        {
          t: 'lab',
          id: 'hash',
          title: 'Equal, and a hash',
          ask: { q: 'Point has == and a hash. What does it print?', options: ['0', '1', '2'], answer: 1, miss: ['It is another object, but == says they are equal.', '', 'Only one was put in, and a set never keeps two equal ones.'], why: 'The second point is equal to the first and lands in the same bucket, so it is found there.' },
        },
        { t: 'md', md: 'The rule: two keys that are equal must have the same hash. The other way round is not needed; it only makes chains longer.' },
      ],
    },
  ],
}

export const pages: Page[] = [map, brackets, sets, unordered, keys]
