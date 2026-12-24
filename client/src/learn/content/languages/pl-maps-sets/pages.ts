import type { Page } from '@/learn/types'

/*
 * Maps and sets, in the seven-beat format (../AUTHORING.md): the shared
 * words. Everything written in a language is in in/<language>.ts.
 */

const maps: Page = {
  id: 'maps',
  title: 'Finding by name',
  summary: 'A map finds a value by its key, in one step.',
  blocks: [
    { t: 'viz', algo: 'pl-map-put', caption: 'Two names have four letters. Watch them meet.' },
    { t: 'syntax', id: 'maps', title: 'A key and its value' },
    {
      t: 'lab',
      id: 'marks',
      title: 'Marks by name',
      ask: {
        q: 'It stores asha 91, ravi 78 and then ravi 80. How many keys are there?',
        options: ['1', '2', '3'],
        answer: 1, miss: ['asha and ravi are two different keys.', '', 'That counts the three stores. ravi is the same key both times.'],
        why: 'A key is kept only once. The second ravi replaces 78 with 80.',
      },
    },
    { t: 'breakit', id: 'missing', title: 'Looking up John', say: 'asha is in the map and john is not. It should say so.' },
    { t: 'arrange', id: 'stock', title: 'Three more apples', goal: 'There are 5 apples. Add 3 more, using the old number. Print 8.' },
    {
      t: 'make',
      id: 'phone-book',
      title: 'A phone book',
      task: 'The program has read `n`. Now read `n` lines, each with a name and a number, and then one more name. Print the number of that name, or `none`. If a name comes twice, the later number counts.',
      tests: [
        { input: '2\nasha 91\nravi 78\nravi\n', output: '78\n' },
        { input: '3\nasha 1\nravi 2\nasha 3\nasha\n', output: '3\n' },
        { input: '1\nasha 5\njohn\n', output: 'none\n' },
        { input: '0\nravi\n', output: 'none\n' },
      ],
      hints: ['For each line, put the number under its name. A second put replaces the first by itself.', 'Read the last name only after the loop.', 'Ask first whether the key is there. Reading a missing key does something different in every language.'],
      slips: [
        { id: 'first-stays', out: ['78\n', '1\n', 'none\n', 'none\n'], say: 'asha came twice, and the old number is still there. The later one counts.' },
        { id: 'prints-key', out: ['ravi\n', 'asha\n', 'none\n', 'none\n'], say: 'You found the right place, but printed the key. The value was asked for.' },
        { id: 'says-None', out: ['78\n', '3\n', 'None\n', 'None\n'], say: 'None is what get gives for a missing name. The task wants the word none.', langs: ['python'] },
        { id: 'says-undefined', out: ['78\n', '3\n', 'undefined\n', 'undefined\n'], say: 'undefined is what get gives for a missing name. Put none in its place.', langs: ['js'] },
        { id: 'says-null', out: ['78\n', '3\n', 'null\n', 'null\n'], say: 'null is what get gives for a missing name. Ask first whether it is there.', langs: ['java'] },
        { id: 'says-zero', out: ['78\n', '3\n', '0\n', '0\n'], say: 'A missing name gives 0 here, and nobody complains. Ask whether the key is there.', langs: ['cpp', 'go'] },
      ],
    },
    {
      t: 'bridge',
      id: 'maps',
      title: 'A map in another language',
      rows: [
        { id: 'empty', name: 'An empty map' },
        { id: 'put', name: 'Put or replace' },
        { id: 'get', name: 'Get' },
        { id: 'missing', name: 'Get a missing key' },
        { id: 'has', name: 'Is it there?' },
        { id: 'remove', name: 'Remove' },
      ],
    },
    { t: 'check', ids: ['ms-map-same', 'ms-map-none', 'ms-map-cost', 'ms-map-collide'] },
    {
      t: 'deeper',
      title: 'When the buckets fill up',
      blocks: [
        {
          t: 'md',
          md: `With many keys in few buckets, every visit would be a search again. So a map watches how full it is. Past a limit it makes more buckets, usually twice as many, and puts every key in its new place. It moves house, like a list.

A bad hash, or an attacker who picks keys that all collide, can still make one bucket long. That is why Python, Rust and Go start each run with a secret random number in the hash.`,
        },
        {
          t: 'only',
          langs: ['c'],
          blocks: [
            {
              t: 'lab',
              id: 'own-table',
              title: 'Your own hash table',
              ask: { q: 'Buckets are chosen by the number of letters. Which two names share one?', options: ['tom and ravi', 'ravi and asha', 'asha and meena'], answer: 1, miss: ['tom has three letters, ravi four.', '', 'asha has four letters, meena five.'], why: 'Both have four letters. The second one is linked in front of the first.' },
            },
          ],
        },
      ],
    },
  ],
}

const sets: Page = {
  id: 'sets',
  title: 'One of each',
  summary: 'A set answers one question fast: is it in there?',
  blocks: [
    { t: 'viz', algo: 'pl-set-add', caption: 'What happens to the second 3?' },
    { t: 'syntax', id: 'sets', title: 'Keys without values' },
    {
      t: 'lab',
      id: 'different',
      title: 'How many are different?',
      ask: { q: 'The numbers are 3, 1, 3, 2, 1. How many go into the set and stay?', options: ['5', '4', '3', '2'], answer: 2, miss: ['That counts every number, repeats too.', 'Two of the five are repeats, not one.', '', 'That is how many repeats there are.'], why: '1, 2 and 3. The second 3 and the second 1 change nothing.' },
    },
    { t: 'breakit', id: 'first-set', title: '3 and 3 again', say: 'It puts 3 in twice. The size should be 1.' },
    { t: 'arrange', id: 'first-repeat', title: 'Seen it before', goal: 'In 3, 1, 2, 1, 3, find the first number that has come before: 1.' },
    {
      t: 'make',
      id: 'no-repeats',
      title: 'No repeats',
      task: 'The program has read a list of numbers from 0 to 99. Print each different number once, one on each line, in the order they first come.',
      tests: [
        { input: '3 1 3 2 1\n', output: '3\n1\n2\n' },
        { input: '5 5 5\n', output: '5\n' },
        { input: '1 2 3\n', output: '1\n2\n3\n' },
        { input: '0 99 0\n', output: '0\n99\n' },
      ],
      hints: ['Keep a set of the numbers you have printed.', 'For each number, ask the set. If it is not in there, print it and add it.', 'Don’t print the set at the end: a set promises no order. Print while you walk.'],
      slips: [
        { id: 'neighbours', out: ['3\n1\n3\n2\n1\n', '5\n', '1\n2\n3\n', '0\n99\n0\n'], say: 'You only compare with the number just before. What about one that came long ago?' },
        { id: 'sorted', out: ['1\n2\n3\n', '5\n', '1\n2\n3\n', '0\n99\n'], say: 'Each comes once, but sorted. Print a number at the moment you first meet it.' },
        { id: 'only-single', out: ['2\n', '', '1\n2\n3\n', '99\n'], say: 'Only numbers that come exactly once are left. The others should be there too, once each.' },
        { id: 'only-repeats', out: ['3\n1\n', '5\n5\n', '', '0\n'], say: 'You print a number when it comes **again**. Turn your question to the set around.' },
      ],
    },
    {
      t: 'bridge',
      id: 'sets',
      title: 'A set in another language',
      rows: [
        { id: 'make', name: 'A set with 1, 2, 3' },
        { id: 'add', name: 'Add one' },
        { id: 'has', name: 'Is it there?' },
        { id: 'size', name: 'How many?' },
        { id: 'both', name: 'In both sets' },
      ],
    },
    { t: 'check', ids: ['ms-set-size', 'ms-set-ops', 'ms-set-again', 'ms-set-ask'] },
    {
      t: 'deeper',
      title: 'Two sets together',
      blocks: [
        {
          t: 'lab',
          id: 'groups',
          title: 'Who does both?',
          ask: { q: 'One group is 1, 2, 3 and the other 2, 3, 4. How many are in both, and how many in at least one?', options: ['2 and 4', '2 and 6', '3 and 4'], answer: 0, miss: ['', '6 counts 2 and 3 twice. A set keeps each once.', '3 is the size of one group. The 1 is not in the other.'], why: '2 and 3 are in both. 1, 2, 3, 4 are in at least one.' },
        },
      ],
    },
  ],
}

const counting: Page = {
  id: 'counting',
  title: 'Counting things',
  summary: 'One walk tells you how often each one comes.',
  blocks: [
    { t: 'viz', algo: 'pl-map-count', caption: 'Three a’s, but only one place for a.' },
    { t: 'syntax', id: 'count', title: 'One more, or the first one' },
    {
      t: 'lab',
      id: 'letters',
      title: 'Letters of a word',
      ask: { q: 'The word is mississippi. How often does s come?', options: ['2', '3', '4', '5'], answer: 2, miss: ['Two come in “miss”, but “issi” brings more.', 'There are two pairs of s.', '', 'Count again: mi-ss-i-ss-ippi.'], why: 'Two in “miss” and two in “issi”. The map counts 4 for s, 4 for i, 2 for p and 1 for m.' },
    },
    { t: 'breakit', id: 'first-time', title: 'Counting banana', say: 'It should count three a’s.' },
    { t: 'arrange', id: 'most', title: 'Which one leads?', goal: 'The counts of a, b and n in banana are ready. Find the letter with the biggest count: a.' },
    {
      t: 'make',
      id: 'anagram',
      title: 'The same letters',
      task: 'The program has read two words, `a` and `b`, in small letters. Print `yes` if both have the same letters, each one just as often. Otherwise print `no`.',
      tests: [
        { input: 'listen silent\n', output: 'yes\n' },
        { input: 'hello world\n', output: 'no\n' },
        { input: 'aab abb\n', output: 'no\n' },
        { input: 'a aa\n', output: 'no\n' },
      ],
      hints: ['Count the letters of the first word.', 'Go over the second word and count **down**.', 'If the lengths are equal and no count goes below 0, the words match.'],
      slips: [
        { id: 'only-looks', out: ['yes\n', 'no\n', 'yes\n', 'yes\n'], say: 'aab and abb have the same letters, but not equally often. Count them.' },
        { id: 'one-way', out: ['yes\n', 'no\n', 'no\n', 'yes\n'], say: 'In “a aa” the second word has one too many. Is a count below 0 fine?' },
        { id: 'letters-and-length', out: ['yes\n', 'no\n', 'yes\n', 'no\n'], say: 'aab and abb are equally long and use the same letters. But how often does a come in each?' },
      ],
    },
    {
      t: 'bridge',
      id: 'count',
      title: 'Counting in another language',
      rows: [
        { id: 'more', name: 'One more' },
        { id: 'each', name: 'Every key and value' },
        { id: 'order', name: 'In which order?' },
        { id: 'group', name: 'A list for each key' },
      ],
    },
    { t: 'check', ids: ['ms-cnt-result', 'ms-cnt-walk', 'ms-cnt-keys', 'ms-cnt-more'] },
    {
      t: 'deeper',
      title: 'Grouping: the value is a list',
      blocks: [
        {
          t: 'lab',
          id: 'group',
          title: 'Words by first letter',
          ask: { q: 'The words are ant, bee, ape, bat, cow. What is in the list for a?', options: ['ant', 'ant ape', 'ant bat cow'], answer: 1, miss: ['ape starts with an a as well, and it is added, not swapped in.', '', 'bat and cow go to lists of their own.'], why: 'Each word is added to the list of its first letter, in the order they come.' },
        },
      ],
    },
  ],
}

const orderedPage: Page = {
  id: 'ordered',
  title: 'Keys in order',
  summary: 'A hash map does not sort its keys. What if you want them from a to z?',
  blocks: [
    { t: 'viz', algo: 'pl-map-tree', caption: 'In at random, out in order. Now look at another language.' },
    { t: 'syntax', id: 'ordered', title: 'Out in order' },
    {
      t: 'lab',
      id: 'names',
      title: 'In order of name',
      ask: { q: 'It stores ravi 2, asha 5 and meena 1, then prints them in order of name. Which is first?', options: ['ravi, the first one stored', 'asha, the first in the alphabet', 'meena, the lowest value'], answer: 1, miss: ['The program sorts by name, so the order of storing is lost.', '', 'The order goes by the key. The value plays no part.'], why: 'The order goes by key: asha, meena, ravi. The values play no part.' },
    },
    { t: 'breakit', id: 'ten-nine', title: 'Floors in order', say: 'It should print 9, then 10.' },
    { t: 'arrange', id: 'in-order', title: 'From a to z', goal: 'Store pear 3, apple 7 and fig 5. Print the names in order: apple, fig, pear.' },
    {
      t: 'make',
      id: 'word-count',
      title: 'A word list',
      task: 'The program has read a list of words. Print each different word once, in order of the alphabet, with a space and how often it came.',
      tests: [
        { input: 'the cat and the dog\n', output: 'and 1\ncat 1\ndog 1\nthe 2\n' },
        { input: 'b a b a b\n', output: 'a 2\nb 3\n' },
        { input: 'one\n', output: 'one 1\n' },
      ],
      hints: ['Two jobs, one after the other: count first, then print in order.', 'Count as on the page before.', 'Then walk the keys in order: with a sorted map if you have one, or by sorting the keys.'],
      slips: [
        { id: 'as-they-came', out: ['the 2\ncat 1\nand 1\ndog 1\n', 'b 3\na 2\n', 'one 1\n'], say: 'The counts are right. Now bring the words into the order of the alphabet.', langs: ['java', 'python', 'js', 'go'] },
        { id: 'words-only', out: ['and\ncat\ndog\nthe\n', 'a\nb\n', 'one\n'], say: 'The words are right. How often each came is still missing.' },
        { id: 'one-short', out: ['and 0\ncat 0\ndog 0\nthe 1\n', 'a 1\nb 2\n', 'one 0\n'], say: 'Every count is one short. What is the count after a word has come once?' },
        { id: 'as-often', out: ['and 1\ncat 1\ndog 1\nthe 2\nthe 2\n', 'a 2\na 2\nb 3\nb 3\nb 3\n', 'one 1\n'], say: 'the 2 stands there twice. You walk the words, repeats too. Walk the keys of the map instead.', langs: ['python', 'js', 'go'] },
      ],
    },
    {
      t: 'bridge',
      id: 'ordered',
      title: 'Order in another language',
      rows: [
        { id: 'sorted', name: 'A map with sorted keys' },
        { id: 'walk', name: 'Walk the keys in order' },
        { id: 'smallest', name: 'The smallest key' },
        { id: 'plain', name: 'The everyday map' },
      ],
    },
    { t: 'check', ids: ['ms-ord-print', 'ms-ord-way', 'ms-ord-cost', 'ms-ord-when'] },
    {
      t: 'deeper',
      title: 'Which one should you take?',
      blocks: [
        {
          t: 'md',
          md: `- **Usually the hash map.** One step for each question.
- **Order once, at the end?** A hash map, and then sort the keys.
- **Order all the time?** A sorted map. Also for “the smallest”, “the largest” and “the next one after x”. Each question takes about log₂ n comparisons: 20 for a million keys.

*Introduction to Algorithms* has a chapter on each: hash tables, and the red-black trees that most sorted maps are made of. Rust’s \`BTreeMap\` is a B-tree instead.`,
        },
      ],
    },
  ],
}

const keys: Page = {
  id: 'keys',
  title: 'What makes a good key?',
  summary: 'A key stays the same, and equal keys meet.',
  blocks: [
    { t: 'viz', algo: 'pl-map-get', caption: 'Then look up john. He isn’t there.' },
    { t: 'syntax', id: 'keys', title: 'Two numbers, one key' },
    {
      t: 'lab',
      id: 'board',
      title: 'A board with few pieces',
      ask: { q: 'There is an X at row 0, column 1. The program asks for row 1, column 0. What does it say?', options: ['X', 'empty', 'an error'], answer: 1, miss: ['The X is at (0, 1). Row 1, column 0 is another place.', '', 'The program asks first whether the key is there.'], why: '(0, 1) and (1, 0) are two different keys. In a pair, the order counts.' },
    },
    { t: 'breakit', id: 'same-place', title: 'The same place, twice', say: 'One place goes in two times. There should be 1 in the set.' },
    { t: 'arrange', id: 'places', title: 'Different places', goal: 'The places are (1, 2), (2, 1) and (1, 2) again. Count the different ones: 2.' },
    {
      t: 'make',
      id: 'walk',
      title: 'Where has the robot been?',
      task: 'The program has read `moves`, a text of at most 50 letters. The robot starts at (0, 0); L, R, U and D each move it one place. Print how many different places it has been to, with the start.',
      tests: [
        { input: 'RURD\n', output: '5\n' },
        { input: 'RL\n', output: '2\n' },
        { input: 'RULD\n', output: '4\n' },
        { input: 'LLUURRDD\n', output: '8\n' },
        { input: 'UDUD\n', output: '2\n' },
        { input: 'RUUUUUUUUUUURRRRRRRRRRDDDDDDDDDD\n', output: '33\n' },
      ],
      hints: ['Keep x and y. Each letter changes one of them by 1.', 'Put the pair (x, y) into a set after every step.', 'The start counts too: put (0, 0) in before the first move.'],
      slips: [
        { id: 'no-start', out: ['4\n', '2\n', '4\n', '8\n', '2\n', '32\n'], say: 'The robot also stands somewhere before its first move. That place counts too.' },
        { id: 'counts-moves', out: ['5\n', '3\n', '5\n', '9\n', '5\n', '33\n'], say: 'R then L leads back to the start. Is that a new place?' },
        { id: 'moves-only', out: ['4\n', '2\n', '4\n', '8\n', '4\n', '32\n'], say: 'That is the number of moves. UDUD moves four times, but between two places only.' },
        { id: 'sum-as-key', out: ['4\n', '2\n', '3\n', '5\n', '2\n', '23\n'], say: 'Different places share one key, so some are lost. Do (0, 1) and (1, 0) look different to your set?' },
        { id: 'glued', out: ['5\n', '2\n', '4\n', '8\n', '2\n', '32\n'], say: '(1, 11) and (11, 1) are two places, but both become the text 111. What must stand between the two numbers?', langs: ['cpp', 'java', 'python', 'js', 'go', 'rust'] },
      ],
    },
    {
      t: 'bridge',
      id: 'keys',
      title: 'Keys in another language',
      rows: [
        { id: 'pair', name: 'A pair as key' },
        { id: 'list', name: 'A list as key' },
        { id: 'equal', name: 'Two equal lists' },
      ],
    },
    { t: 'check', ids: ['ms-key-rule', 'ms-key-twice', 'ms-key-changed', 'ms-key-sum'] },
    {
      t: 'deeper',
      title: 'Two rules for a key',
      blocks: [
        {
          t: 'md',
          md: `1. **Equal keys have equal hashes.** Otherwise they go to different buckets and never meet.
2. **A key does not change while it is in the map.** A changed key has a new hash, but still lies in its old bucket. Nobody will look for it there.

The other way round is fine: two different keys may share a hash. That is only a collision.`,
        },
        {
          t: 'only',
          langs: ['java'],
          blocks: [
            {
              t: 'callout',
              kind: 'pitfall',
              title: 'equals and hashCode go together',
              md: 'If your class has its own `equals` but no `hashCode`, two equal objects land in different buckets, and a `HashSet` keeps both. Write both, or use a `record`. *Effective Java*, item 11.',
            },
          ],
        },
        {
          t: 'only',
          langs: ['cpp'],
          blocks: [
            {
              t: 'callout',
              kind: 'note',
              title: 'Pairs and the hash',
              md: '`std::map` and `std::set` only need `<`, so a pair works at once. `std::unordered_map` needs a hash, and there is none ready for pairs: you write one, or use the sorted kind.',
            },
          ],
        },
      ],
    },
    {
      t: 'deeper',
      title: 'Our sources for maps and sets',
      blocks: [
        {
          t: 'md',
          md: `Explained in our own words, from:

- Robert Sedgewick and Kevin Wayne, *Algorithms*, 4th edition, sections 3.2 and 3.4: sorted maps, and hash tables.
- Brian Kernighan and Dennis Ritchie, *The C Programming Language*, 2nd edition, section 6.6: a table of your own, as in C.
- Joshua Bloch, *Effective Java*, 3rd edition, item 11: \`equals\` and \`hashCode\`.
- The official pages: [Python](https://docs.python.org/3/tutorial/datastructures.html), [Java](https://docs.oracle.com/javase/tutorial/collections/interfaces/map.html), [JavaScript](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Keyed_collections), [C++](https://en.cppreference.com/cpp/container/unordered_map), [Go](https://go.dev/blog/maps), [Rust](https://doc.rust-lang.org/book/ch08-03-hash-maps.html).`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [maps, sets, counting, orderedPage, keys]
