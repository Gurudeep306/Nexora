import type { Page } from '@/learn/types'

/* map, set and the unordered ones: the shared words. The C++ is in in/cpp.ts. */

const map: Page = {
  id: 'map',
  title: 'map: look it up by key',
  summary: 'Pairs of key and value, always in the order of the keys.',
  blocks: [
    { t: 'viz', algo: 'pl-cpp-map-find', caption: 'Seven keys, three looks at most. A million keys need about twenty.' },
    { t: 'syntax', id: 'map', title: 'Put in, look up, walk' },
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
    { t: 'breakit', id: 'at-missing', title: 'How old is Meera?', say: 'It should print an age, or say that it knows none.' },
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
  summary: 'It hands you the value, and makes one if there is none.',
  blocks: [
    { t: 'viz', algo: 'pl-cpp-map-count', caption: 'Missing key: made with 0 first. That is why no `if` is needed.' },
    { t: 'syntax', id: 'count', title: 'Counting, line by line' },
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
    { t: 'breakit', id: 'look-creates', title: 'Is there any rice?', say: 'One item is in stock. The program looks for another, then prints how many entries there are: 1.' },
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
  summary: 'Only keys, sorted, without repeats. Good at "the next one after x".',
  blocks: [
    { t: 'viz', algo: 'pl-cpp-map-bound', caption: 'Set the clock to a bus time, then to 60.' },
    { t: 'syntax', id: 'set', title: 'Four questions to a set' },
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
    { t: 'breakit', id: 'change-key', title: 'Make the first one 50', say: 'The set holds 10, 20, 30. It should end as 20, 30, 50.' },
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
  summary: 'unordered_map and unordered_set: faster lookups, no order.',
  blocks: [
    { t: 'viz', algo: 'pl-cpp-map-hash', caption: 'Two keys in one bucket is normal. Long chains are not.' },
    { t: 'syntax', id: 'unordered', title: 'The same calls, another inside' },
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
    { t: 'breakit', id: 'no-bound', title: 'The next one after 25', say: 'It should print 30.' },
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
    { t: 'viz', algo: 'pl-cpp-map-same', caption: 'The order decides what counts as the same. Choose it with care.' },
    { t: 'syntax', id: 'less', title: 'An order for points' },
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
    { t: 'breakit', id: 'no-less', title: 'A set of points', say: 'It should print 2.' },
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
