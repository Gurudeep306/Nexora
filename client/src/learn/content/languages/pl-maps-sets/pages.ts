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
    {
      t: 'start',
      title: 'Looking up by name',
      scene: 'You want Meena’s phone number. You don’t think “she is number 37 in my phone”. You think of her name, and the phone finds it.',
      before: 'You could keep two lists, one with names and one with numbers, and look through the names.',
      trouble: 'With 50,000 names you look at half of them each time, on average. And both lists must always stay in step.',
      idea: 'Store each value **under its key**. From the key itself the computer works out where to look.',
      like: [
        ['person', 'The name Meena', 'the **key**'],
        ['phone', 'Her number', 'the **value**'],
        ['inbox', 'Shelves with a letter on each', 'the **bucket** a key belongs in'],
      ],
      terms: [
        ['Key', 'What you look something up by.'],
        ['Bucket', 'One of the places where a map keeps its pairs.'],
      ],
    },
    { t: 'viz', algo: 'pl-map-put', caption: 'Two names have four letters. Watch them meet.' },
    { t: 'syntax', id: 'maps', title: 'A key and its value' },
    {
      t: 'recipe',
      title: 'How to use a map',
      steps: [
        ['Choose the key: what will you look it up by?', 'Each key exists once, so it must be clear. Two people can share a name.'],
        ['Store the value under the key.', 'Is the key there already? Then the new value replaces the old one.'],
        ['Before you read, think of a key that is missing.', { any: 'Asking for it can stop the program.', go: 'You get 0, and it looks like a real answer.', js: 'You get `undefined`, and the next sum is wrong.', cpp: 'Square brackets quietly add it.', java: 'You get `null`, and the next sum stops the program.', c: 'Your search runs to the end, and there is nothing to read.' }],
        ['Never count on the order.', { any: 'A map puts its keys where they are quickly found, not from a to z.', python: 'They come in the order you added them, not from a to z.', js: 'They come in the order you added them, not from a to z.' }],
      ],
    },
    {
      t: 'worked',
      title: 'Three names find their places',
      goal: 'The bucket is the number of letters.',
      algo: 'pl-map-put',
      input: { ws: 'tom asha ravi' },
    },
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
    {
      t: 'use',
      good: [
        ['Signing in', 'The user name is the key; everything about the account is the value.'],
        ['Words and their meanings', 'A dictionary: one word in, one text out.'],
      ],
      avoid: [
        'The keys would be 0, 1, 2, 3. That is a list, and a list is simpler.',
      ],
    },
    { t: 'breakit', id: 'missing', title: 'Looking up John', say: 'asha is in the map and john is not. It should say so.' },
    {
      t: 'recap',
      mistakes: [
        ['Storing two values under one key.', 'The first one is gone, without a word.', 'Make the value a list.'],
        ['Searching through all pairs for a key.', 'Right, but as slow as a list.', { any: 'Ask the map for the key.', c: 'For many keys, build buckets as in the drawing.' }],
      ],
      points: [
        'A key leads straight to its value.',
        'Each key exists once; storing again replaces.',
        'Always ask: what if it is missing?',
        { any: 'C has no map of its own.', python: 'Finding takes one step, on average, however many there are.', java: 'Finding takes one step, on average, however many there are.', js: 'Finding takes one step, on average, however many there are.', go: 'Finding takes one step, on average, however many there are.', rust: 'Finding takes one step, on average, however many there are.', cpp: 'Finding takes one step, on average, however many there are.' },
      ],
    },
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
    {
      t: 'start',
      title: 'Have I seen this before?',
      scene: 'At the door of a wedding hall you tick off the guests. Someone comes in again after a phone call. You don’t want to count them twice.',
      before: 'You could keep a list of all who came, and look through it for each new one.',
      trouble: 'The 1,000th guest is compared with 999 names. Everyone behind waits longer and longer.',
      idea: 'Keep a **set**. It holds each thing once and answers one question fast: is this in there?',
      like: [
        ['checklist', 'The list at the door', 'the **set**'],
        ['tick', 'A new guest: one more', '**add**'],
        ['people', 'Back from a phone call', 'adding again: **nothing changes**'],
      ],
      terms: [
        ['Set', 'Things without an order, each at most once.'],
      ],
    },
    { t: 'viz', algo: 'pl-set-add', caption: 'What happens to the second 3?' },
    { t: 'syntax', id: 'sets', title: 'Keys without values' },
    {
      t: 'recipe',
      title: 'How to use a set',
      steps: [
        ['Begin with an empty one.', 'So far you have seen nothing.'],
        ['For each thing, ask whether it is in there.', 'The answer comes at once, also with a million inside.'],
        ['If not, add it.', 'Adding something twice does no harm.'],
        ['In the end, the size says how many different ones there were.', 'Repeats were never counted.'],
      ],
    },
    {
      t: 'worked',
      title: 'The same number twice in a row',
      goal: 'What does the second 5 change?',
      algo: 'pl-set-add',
      input: { xs: '5 5 2' },
    },
    {
      t: 'lab',
      id: 'different',
      title: 'How many are different?',
      ask: { q: 'The numbers are 3, 1, 3, 2, 1. How many go into the set and stay?', options: ['5', '4', '3', '2'], answer: 2, miss: ['That counts every number, repeats too.', 'Two of the five are repeats, not one.', '', 'That is how many repeats there are.'], why: '1, 2 and 3. The second 3 and the second 1 change nothing.' },
    },
    {
      t: 'use',
      good: [
        ['Different visitors', '900 visits, but how many different people?'],
        ['Spelling', 'Is this word in the list of all words? A yes or no is enough.'],
      ],
      avoid: [
        'You need to know how often something came, or in which order. Count with a map, or keep a list.',
      ],
    },
    { t: 'breakit', id: 'first-set', title: '3 and 3 again', say: 'It puts 3 in twice. The size should be 1.' },
    {
      t: 'recap',
      mistakes: [
        ['Counting on the order.', { any: 'The things come out in another order than they went in.', js: 'Fine in JavaScript, but not in most other languages.', c: 'They come out by size, not in the order they came.' }, 'For an order, keep a list beside the set.'],
        ['Trying to fetch thing number 3.', 'A set has no positions.', 'Ask whether something is in it, or walk over all.'],
      ],
      points: [
        'Each thing at most once.',
        'Adding again changes nothing.',
        '“Is it in there?” is answered at once.',
        'No positions, no counts.',
      ],
    },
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
    {
      t: 'start',
      title: 'How often does each one come?',
      scene: 'The class votes for a trip: Goa, Pune, Goa, Goa, Agra, Pune. You write each name once and make a stroke behind it for every vote.',
      before: 'You could go through all the votes once for Goa, once for Pune, once for Agra.',
      trouble: 'Twenty places mean twenty walks. And you must know the places before you begin.',
      idea: 'One walk is enough. For each thing, add **one to its own count**. A new one begins at 0.',
      like: [
        ['note', 'The name on the sheet', 'the **key**'],
        ['pencil', 'The strokes behind it', 'the **count**'],
        ['plus', 'A name not there yet', 'a new key, starting at **0**'],
      ],
    },
    { t: 'viz', algo: 'pl-map-count', caption: 'Three a’s, but only one place for a.' },
    { t: 'syntax', id: 'count', title: 'One more, or the first one' },
    {
      t: 'recipe',
      title: 'How to count',
      steps: [
        ['Begin with an empty map.', { any: 'You needn’t know which keys will come.', c: 'In C, an array with a place for each letter does it.' }],
        ['Take the things one by one.', 'Each is looked at once, however many kinds there are.'],
        ['Get the old count, or 0 for a new key.', 'This is where beginners slip: at first there is no old count.'],
        ['Store the count plus 1.', 'The key stays the same, the value goes up.'],
      ],
    },
    {
      t: 'worked',
      title: 'Another word',
      goal: 'Count the letters of “noon”.',
      algo: 'pl-map-count',
      input: { word: 'noon' },
    },
    {
      t: 'lab',
      id: 'letters',
      title: 'Letters of a word',
      ask: { q: 'The word is mississippi. How often does s come?', options: ['2', '3', '4', '5'], answer: 2, miss: ['Two come in “miss”, but “issi” brings more.', 'There are two pairs of s.', '', 'Count again: mi-ss-i-ss-ippi.'], why: 'Two in “miss” and two in “issi”. The map counts 4 for s, 4 for i, 2 for p and 1 for m.' },
    },
    {
      t: 'use',
      good: [
        ['Words in a text', 'Which words come most often?'],
        ['Finding the odd one', 'Whose count is 1? Whose is above 100?'],
      ],
      avoid: [
        'The things are small whole numbers, 0 to 9. A list with ten counters does it, with the number as position.',
      ],
    },
    { t: 'breakit', id: 'first-time', title: 'Counting banana', say: 'It should count three a’s.' },
    {
      t: 'recap',
      mistakes: [
        ['Reading the old count without thinking of the first time.', { any: 'An error at the very first one.', js: 'Every count becomes `NaN`.', go: 'Fine here, because a new count is 0. In Python or Java it is an error.', cpp: 'Fine here, because a new count is 0. In Python or Java it is an error.', c: 'Fine here, because a new count is 0. In Python or Java it is an error.' }, 'Take 0 when there is none.'],
        ['Looking for the winner while still counting.', 'Whoever leads halfway may lose.', 'Count first, then look for the largest.'],
      ],
      points: [
        'One walk, whatever the number of kinds.',
        'The thing is the key, the count is the value.',
        'A new key starts at 0.',
        'All counts together make the number of things.',
      ],
    },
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
    {
      t: 'start',
      title: 'From a to z',
      scene: 'A phone finds a name at once. Yet when you scroll, you want the names from a to z. Finding and listing are two different jobs.',
      before: 'You could print the map just as it is.',
      trouble: { any: 'The names come in an order nobody can use, and it may differ next time.', python: 'The names come in the order they were added. For a reader that looks like chance.', js: 'The names come in the order they were added. For a reader that looks like chance.', c: 'The pairs come in the order they were added. For a reader that looks like chance.' },
      idea: { any: 'Take the keys out and **sort them**. Then look each one up.', java: 'Use a map that **keeps its keys sorted**. Adding costs a little more; walking gives them in order.', cpp: 'Use a map that **keeps its keys sorted**. Adding costs a little more; walking gives them in order.', rust: 'Use a map that **keeps its keys sorted**. Adding costs a little more; walking gives them in order.', c: '**Sort the pairs** by their key, then walk over them.' },
      like: [
        ['shuffle', 'Names on loose cards', 'the **hash map**'],
        ['ordered', 'The cards put in order', { any: 'the **sorted keys**', java: 'a `TreeMap`', cpp: 'a `std::map`', rust: 'a `BTreeMap`', c: 'the pairs after `qsort`' }],
        ['book', 'Reading them out', 'the **walk**, from a to z'],
      ],
    },
    { t: 'viz', algo: 'pl-map-tree', caption: 'In at random, out in order. Now look at another language.' },
    { t: 'syntax', id: 'ordered', title: 'Out in order' },
    {
      t: 'recipe',
      title: 'How to get an order',
      steps: [
        ['Do you need the order once, or all the time?', 'Once: sort at the end. All the time: keep it sorted.'],
        [{ any: 'Collect the keys in a list and sort it.', java: 'Choose the sorted kind of map from the start.', cpp: 'Choose the sorted kind of map from the start.', rust: 'Choose the sorted kind of map from the start.', c: 'Write a function that compares two keys, and sort the pairs.' }, { any: 'Only the keys have to be sorted. The map stays as it is.', java: 'It puts each new key in its place at once.', cpp: 'It puts each new key in its place at once.', rust: 'It puts each new key in its place at once.' }],
        ['Walk over them in that order.', 'Key and value stay together all the way.'],
        ['Are the keys numbers? Keep them as numbers.', 'As texts, “10” comes before “9”.'],
      ],
    },
    {
      t: 'worked',
      title: 'Three fruits',
      goal: 'They go in as pear, kiwi, fig.',
      algo: 'pl-map-tree',
      input: { ws: 'pear kiwi fig' },
    },
    {
      t: 'lab',
      id: 'names',
      title: 'In order of name',
      ask: { q: 'It stores ravi 2, asha 5 and meena 1, then prints them in order of name. Which is first?', options: ['ravi, the first one stored', 'asha, the first in the alphabet', 'meena, the lowest value'], answer: 1, miss: ['The program sorts by name, so the order of storing is lost.', '', 'The order goes by the key. The value plays no part.'], why: 'The order goes by key: asha, meena, ravi. The values play no part.' },
    },
    {
      t: 'use',
      good: [
        ['Lists for people', 'Contacts, countries, courses: a reader looks for a letter.'],
        ['“The next one after…”', 'Which bus comes after 14:30? Only sorted keys can answer that quickly.'],
      ],
      avoid: [
        'Nobody will ever see the order. Then a plain map is faster.',
      ],
    },
    { t: 'breakit', id: 'ten-nine', title: 'Floors in order', say: 'It should print 9, then 10.' },
    {
      t: 'recap',
      mistakes: [
        ['Expecting the values to be sorted.', 'asha 5, meena 1, ravi 2: the order goes by name.', 'To sort by value, sort the pairs.'],
        ['Trusting an order you saw once.', { any: 'Another day, or another version, it is different.', python: 'It holds in this language, and not in most others.', js: 'It holds in this language, and not in most others.' }, 'If you need an order, ask for it.'],
      ],
      points: [
        'A hash map finds, it doesn’t sort.',
        'The order goes by key.',
        { any: 'Sort the keys, then look up.', java: 'A sorted map costs a little more for each key.', cpp: 'A sorted map costs a little more for each key.', rust: 'A sorted map costs a little more for each key.', c: 'Sort the pairs with your own rule.' },
        'Numbers as keys: keep them numbers.',
      ],
    },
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
    {
      t: 'start',
      title: 'What can be a key?',
      scene: 'On a game board one square is “row 0, column 1”. One number is not enough to name it. Can two numbers together be a key?',
      before: 'You could keep a grid with a place for every square.',
      trouble: 'A board of a million by a million squares fits into no memory, even with three pieces on it.',
      idea: { any: 'Use the **pair** as one key. It has to stay the same, and equal pairs must count as the same key.', js: 'Make **one text** of the two numbers, such as `"0,1"`. Equal texts are the same key.', c: 'Say yourself when two pairs are **equal**, or make one number of them.' },
      like: [
        ['pin', '“Row 0, column 1”', 'the **key**: a pair'],
        ['stamp', 'A seal nobody may change', 'a key must **stay the same**'],
        ['people', 'Two tickets for the same seat', '**equal** keys find the same place'],
      ],
    },
    { t: 'viz', algo: 'pl-map-get', caption: 'Then look up john. He isn’t there.' },
    { t: 'syntax', id: 'keys', title: 'Two numbers, one key' },
    {
      t: 'recipe',
      title: 'How to choose a key',
      steps: [
        ['Take all that makes it one of a kind, and nothing more.', 'Row and column. Not the colour of the piece.'],
        ['Take something that doesn’t change.', 'A changed key lies in the wrong bucket, and is never found again.'],
        ['Make sure that equal keys count as equal.', { any: 'Pairs are compared by what is inside.', java: 'An array is not; a `record` compares what is inside.', js: 'Two arrays that look alike are not equal. Two texts are.', c: 'C doesn’t compare structs, so you write that function.', rust: 'A tuple can do it; for your own type, ask for `Eq` and `Hash`.' }],
        ['Keep the order inside the pair.', '(0, 1) and (1, 0) are two squares.'],
      ],
    },
    {
      t: 'worked',
      title: 'Someone who isn’t there',
      goal: 'Look up john among four names.',
      algo: 'pl-map-get',
      input: { q: 'john' },
    },
    {
      t: 'lab',
      id: 'board',
      title: 'A board with few pieces',
      ask: { q: 'There is an X at row 0, column 1. The program asks for row 1, column 0. What does it say?', options: ['X', 'empty', 'an error'], answer: 1, miss: ['The X is at (0, 1). Row 1, column 0 is another place.', '', 'The program asks first whether the key is there.'], why: '(0, 1) and (1, 0) are two different keys. In a pair, the order counts.' },
    },
    {
      t: 'use',
      good: [
        ['Boards and maps', 'Only the squares with something on them take up room.'],
        ['Results you worked out before', 'The inputs are the key, the result is the value.'],
      ],
      avoid: [
        'The place is a small whole number. Then a list with that position is simpler and faster.',
      ],
    },
    { t: 'breakit', id: 'same-place', title: 'The same place, twice', say: 'One place goes in two times. There should be 1 in the set.' },
    {
      t: 'recap',
      mistakes: [
        ['Gluing numbers together without a sign between them.', '1 and 11 give “111”, and so do 11 and 1.', 'Put a comma between them.'],
        ['Using something unsure as a key, such as a name.', 'Two people called Ravi share one entry.', 'Take an ID number.'],
      ],
      points: [
        'A key stays the same.',
        'Equal keys lead to the same place.',
        'First the bucket, then the comparison.',
        'In a pair, the order counts.',
      ],
    },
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
