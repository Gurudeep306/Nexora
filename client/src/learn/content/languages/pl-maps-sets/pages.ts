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
      title: 'Going straight to a name',
      scene: 'A school office has a wall of small boxes for the pupils’ letters. Someone asks for asha’s. You don’t search the wall: the name tells you the box.',
      before: 'With lists, the names are in one and the marks in another. You walk along the names until yours comes.',
      trouble: 'In a list of a million names, that can be a million looks. And you do it again for every question.',
      idea: {
        any: 'A **map** works out from the key itself where its value lives. Then it goes straight there.',
        c: 'A **map** works out from the key where its value lives. C has none: you keep pairs and search.',
      },
      like: [
        ['person', 'The name on the letter', 'the **key** `"asha"`'],
        ['parcel', 'What lies in the box', 'the **value** 91'],
        ['route', 'Finding the box from the name', 'the **hash**'],
        ['inbox', 'One box, sometimes for two names', 'a **bucket**'],
      ],
      terms: [
        ['Key', 'What you look up. Each key is there once.'],
        ['Value', 'What is stored under it.'],
        ['Hash', 'A number worked out from the key. It says where to look.'],
        ['Collision', 'Two keys with the same place. The map then compares them.'],
      ],
    },
    { t: 'viz', algo: 'pl-map-story-office', caption: 'Then ask for bob. How do you know there is no letter?' },
    {
      t: 'reason',
      steps: [
        ['What do I know when I start looking?', 'A name. Not a number, so I can’t skip straight to a place as in a list.'],
        ['What makes the search slow?', 'I compare with names that can’t be right. If I knew the place, one look would do.'],
        ['Could the name itself tell me the place?', 'Yes, with a fixed rule, such as the first letter. The same rule when putting in and when looking.'],
        ['And if two names lead to the same place?', 'Then both lie there, and I compare the few in that place. Everything else stays shut.'],
        ['What makes a rule good?', 'It spreads the names evenly. With the first letter alone, a would be crowded and x empty. So real rules mix all the letters.'],
        ['What do I call the whole thing?', { any: 'Names lead to values through such a rule: a **map**. The rule is its **hash**.', c: 'Names lead to values through such a rule: a **map**. The rule is its **hash**. C has none ready, so you search.' }],
      ],
    },
    { t: 'viz', algo: 'pl-map-put', caption: 'Two names have four letters. Watch them meet.' },
    { t: 'syntax', id: 'maps', title: 'A key and its value' },
    {
      t: 'recipe',
      title: 'How to use a map, and why in this order',
      steps: [
        ['Ask what you will search by. That is the key.', 'Only the key leads anywhere. From a value there is no quick way back.'],
        ['Put each value in under its key.', 'If the key is new, a pair is added. If not, the value is replaced.'],
        [
          { any: 'Before you get, think of a missing key.', cpp: 'Get with `at` or ask with `contains`, not with `[ ]`.', c: 'After the search, ask whether you found anything.' },
          { any: 'It stops the program, or gives something that isn’t an answer.', python: 'The square brackets stop the program. `get` lets you say what you want instead.', java: '`get` gives `null`, and calculating with it stops the program.', js: '`get` gives `undefined`, and sums with it go wrong.', go: 'You get a 0, which looks like a real mark. `ok` tells you.', rust: '`get` gives `None`, and the compiler makes you think of it.', cpp: 'Square brackets quietly put a missing key in, with the value 0.', c: 'If nobody had that name, your position points past the last pair.' },
        ],
      ],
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
      t: 'worked',
      title: 'Marks for two pupils, step by step',
      goal: 'Put in three marks, two of them for ravi. Then take asha out.',
      lab: 'marks',
      rows: [
        { do: 'asha is new, so a pair is added: asha 91. Then ravi 78, also new.' },
        { do: 'ravi again, with 80. The key is there already, so only its value changes.' },
        { do: 'Count the keys. Three times something was put in, but there are two.', out: 'keys 2' },
        { do: 'Look up ravi. The 78 is gone.', out: 'ravi 80' },
        { do: 'Take asha out: the key goes, and its value with it. Ask whether asha is there.', out: 'asha no' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'The price at the till',
          ask: 'Code 4011 is bananas for 40, code 4065 peppers for 90. A customer has 4065, 4011 and 4011. What is the bill?',
          work: ['The code is the key, the price is the value.', '4065 leads to 90, 4011 to 40, and 4011 to 40 again.', '90 + 40 + 40.'],
          answer: '170. A key can be looked up as often as you like.',
        },
        {
          title: 'Turning it round',
          ask: 'A map leads from country to capital. You need the country for Paris. What do you do?',
          work: ['Paris is a value, and the map only leads from keys.', 'Once: walk through all the pairs, and compare the values.', 'Often: build a second map, from capital to country.'],
          answer: 'A second map. It works because no two countries share a capital.',
        },
        {
          title: 'The same key three times',
          ask: 'You put something in for tom three times. How many keys are there?',
          algo: 'pl-map-put',
          input: { ws: 'tom tom tom' },
          answer: 'One, with the last value.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Names of computers', 'The file `/etc/hosts` holds pairs: an address and the names that belong to it. You ask by name.'],
        ['Price lists', 'The code on the packet is the key, the price is the value.'],
      ],
      avoid: ['Your keys are 0, 1, 2 and so on. That is a list, and it is smaller and faster.', 'You need the pairs in order. The page “Keys in order” has the answer.'],
    },
    { t: 'breakit', id: 'missing', title: 'Looking up John', say: 'asha is in the map and john is not. It should say so.' },
    {
      t: 'recap',
      mistakes: [
        ['Searching by value: “who has 91?”', 'You have to walk through all the pairs again.', 'If you ask that often, make a second map from mark to name.'],
        ['Putting ravi in twice and expecting both marks.', 'Only the last one is left.', 'Add to the old value, or keep a list under each key.'],
      ],
      points: [
        'A map holds pairs, and each key only once.',
        { any: 'It goes straight to the place, however many pairs there are.', c: 'A hash map goes straight to the place. A row of pairs is searched.' },
        'Putting in an old key replaces its value.',
        'Always think of the key that isn’t there.',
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
      title: 'Has this one been here before?',
      scene: 'Five visitors write down their house number: 3, 1, 3, 2 and 1. How many different houses is that?',
      before: 'For every number, you go back through the list and look whether it stood there already.',
      trouble: 'For 100,000 different numbers, that is about 5 billion comparisons.',
      idea: {
        any: 'Use a **set**: it keeps each thing once, and tells you at once whether something is in it.',
        c: 'Use one **yes or no for each possible number**. The number itself leads to its place.',
        go: 'Use a **map to true**: each key is kept once, and it tells you at once whether something is in it.',
      },
      like: [
        ['stamp', 'A stamp in the guest book', { any: '**add**', c: '`seen[3] = true`', go: '`seen[3] = true`' }],
        ['question', '“Has house 3 been here?”', { any: '`contains`', python: '`3 in seen`', js: '`seen.has(3)`', c: '`seen[3]`', go: '`seen[3]`' }],
        ['number', 'How many different houses', { any: 'the size of the set', c: 'your own counter, `size`' }],
      ],
      terms: [['Set', 'A collection in which nothing is twice. It is a map with keys only.']],
    },
    { t: 'viz', algo: 'pl-set-story-guests', caption: 'Then let everyone come from house 4.' },
    {
      t: 'reason',
      steps: [
        ['What do I have to decide for each number?', 'Is it new, or was it here before? If it is new, there is one house more.'],
        ['How would I find out?', 'By looking back through all the earlier ones. That gets longer with every visitor.'],
        ['What do I look for, really?', 'Not who came when, and not how often. Only whether this one was there at all.'],
        ['Then what is enough to remember?', 'For each house, a yes or a no. One place for each, so that I go straight to it.'],
        ['Where have I seen “go straight to it”?', { any: 'In the map: the key leads to its place. Here the key alone is enough, without any value.', c: 'In the array: the number leads to its place. Here a yes or a no is enough in each.' }],
        ['What is it called?', 'Things that are each there once, and one quick question, “is it in there?”: a **set**.'],
      ],
    },
    { t: 'viz', algo: 'pl-set-add', caption: 'What happens to the second 3?' },
    { t: 'syntax', id: 'sets', title: 'Keys without values' },
    {
      t: 'recipe',
      title: 'How to find what is new, and why like this',
      steps: [
        [{ any: 'Start with an empty set.', c: 'Make an array of `bool`, all false, one place for each possible number.' }, 'Nobody has been here yet.'],
        ['For each thing, ask first: is it in there?', 'If you add it first, the answer is always yes.'],
        ['Not there? Then it is new. Do what you want with it, and add it.', 'So every thing gets its turn exactly once.'],
        [{ any: 'At the end, the size says how many different ones there were.', c: 'Count the new ones as you go.' }, { any: 'Repeats never made it larger.', c: 'An array doesn’t know how many of its places are true.' }],
      ],
    },
    {
      t: 'worked',
      title: 'Seven, two, and a nine',
      goal: 'Five numbers go in. How many are left?',
      algo: 'pl-set-add',
      input: { xs: '7, 2, 7, 2, 9' },
    },
    {
      t: 'lab',
      id: 'different',
      title: 'How many are different?',
      ask: { q: 'The numbers are 3, 1, 3, 2, 1. How many go into the set and stay?', options: ['5', '4', '3', '2'], answer: 2, miss: ['That counts every number, repeats too.', 'Two of the five are repeats, not one.', '', 'That is how many repeats there are.'], why: '1, 2 and 3. The second 3 and the second 1 change nothing.' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'What is still missing?',
          ask: 'You need rice, milk, eggs. In your bag are milk and bread. What do you still have to buy?',
          work: ['Put the bag into a set: milk, bread.', 'Rice: in there? No, so buy it. Milk: yes.', 'Eggs: no, so buy them.'],
          answer: 'Rice and eggs. The bread doesn’t matter.',
        },
        {
          title: 'Friends of both',
          ask: 'You know asha, ravi, tom. Your brother knows tom, meena, asha. Whom do you both know?',
          work: ['Put your friends into a set.', 'Go through your brother’s: tom is in it, meena is not, asha is.', 'Each question took one step.'],
          answer: 'tom and asha.',
        },
        {
          title: 'Always the same one',
          ask: 'The numbers are 4, 4, 4. How large is the set?',
          algo: 'pl-set-add',
          input: { xs: '4, 4, 4' },
          answer: '1. Adding what is there already changes nothing.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Reading websites by program', 'The tool Scrapy keeps a set of the pages it has asked for, so it doesn’t fetch one twice.'],
        ['Tickets at the door', 'Scan a number. If it is in the set already, someone has used that ticket.'],
        ['What two people share', 'Your friends, my friends: the names in both sets.'],
      ],
      avoid: ['You need to know **how often** something came. A set forgets that: take a map with counts.', { any: 'The repeats or the order matter, as in a shopping list. Keep a list.', c: 'The numbers can be huge or negative. Then there is no array with a place for each.' }],
    },
    { t: 'breakit', id: 'first-set', title: '3 and 3 again', say: 'It puts 3 in twice. The size should be 1.' },
    {
      t: 'recap',
      mistakes: [
        ['Adding first, and asking afterwards.', 'Everything looks as if it had been there before.', 'Ask, then add.'],
        [
          { any: 'Counting on the order you put things in.', c: 'Using a number that has no place, such as 100.' },
          { any: 'They may come out in another order.', js: 'It works here, but in most other languages it doesn’t.', c: 'You write outside the array, and nobody warns you.' },
          { any: 'Keep a list beside the set, or sort at the end.', c: 'Check the number first, or make the array larger.' },
        ],
      ],
      points: [
        'In a set, everything is there once.',
        'Adding it again changes nothing.',
        '“Is it there?” takes about one step, however many there are.',
        'Only whether: set. How often: map.',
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
      title: 'Counting many things at once',
      scene: 'You have a secret message. How often does each sign come? You write each new sign on a sheet, and put a mark beside it whenever it comes again.',
      before: 'With a variable for each sign, you need `countA`, `countB` and so on, and a long row of tests.',
      trouble: 'You must know all the signs beforehand. For words instead of letters, that is hopeless.',
      idea: { any: 'Take a **map**: the thing is the key, and how often it came is the value.', c: 'Take an **array with one counter for each letter**. The letter itself leads to its counter.' },
      like: [
        ['letters', 'A sign on your sheet', { any: 'the **key**', c: 'the **position**, `c - \'a\'`' }],
        ['pencil', 'One more mark beside it', 'the count, **plus 1**'],
        ['plus', 'A sign you see for the first time', { any: 'start it at 0, then add 1', c: 'its counter is 0 already' }],
      ],
    },
    { t: 'viz', algo: 'pl-map-story-signs', caption: 'The sheet begins empty. Then try a message of your own.' },
    {
      t: 'reason',
      steps: [
        ['How do I count one single sign?', 'A variable that starts at 0, and one more each time it comes. I know that from loops.'],
        ['And all the signs at once?', 'I need such a counter for every sign. But I don’t know yet which signs will come.'],
        ['Could I walk through the message once for each sign?', 'Yes, but that is the same walk over and over again. One walk sees everything already.'],
        ['Then what do I need at each sign?', 'The counter that belongs to exactly this sign, and at once. Something must lead from the sign to its counter.'],
        ['What leads from a thing to its value?', { any: 'A map: the sign is the key, its counter is the value.', c: 'For letters, a position does: a is 0, b is 1. So an array of counters is enough.' }],
        ['And the very first time?', { any: 'There is no counter yet, so I take 0 and add 1. This is a **counting map**, or a frequency table.', c: 'All counters start at 0, so nothing special happens. This is a **frequency table**.' }],
      ],
    },
    { t: 'viz', algo: 'pl-map-count', caption: 'Three a’s, but only one place for a.' },
    { t: 'syntax', id: 'count', title: 'One more, or the first one' },
    {
      t: 'recipe',
      title: 'How to count, and what each step is for',
      steps: [
        [{ any: 'Start with an empty map.', c: 'Make 26 counters, all 0.' }, { any: 'The keys turn up by themselves. You need no list of them.', c: 'There are 26 small letters, so you know the number beforehand.' }],
        ['Walk through the things once.', 'One pass is enough, because every counter is kept at the same time.'],
        [
          { any: 'Take the old count, or 0 if there is none.', c: 'Turn the letter into a position: `c - \'a\'`.' },
          { any: 'The first time, there is nothing to add to.', c: 'So a goes to 0, b to 1, and z to 25.' },
        ],
        ['Add 1, and store it in the same place.', 'The next one like it finds the new count there.'],
      ],
    },
    {
      t: 'worked',
      title: 'The letters of level',
      goal: 'Five letters, but how many places are needed?',
      algo: 'pl-map-count',
      input: { word: 'level' },
    },
    {
      t: 'lab',
      id: 'letters',
      title: 'Letters of a word',
      ask: { q: 'The word is mississippi. How often does s come?', options: ['2', '3', '4', '5'], answer: 2, miss: ['Two come in “miss”, but “issi” brings more.', 'There are two pairs of s.', '', 'Count again: mi-ss-i-ss-ippi.'], why: 'Two in “miss” and two in “issi”. The map counts 4 for s, 4 for i, 2 for p and 1 for m.' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Which size should the shop order?',
          ask: 'Shoes sold today: 8, 7, 8, 9, 8, 7. Which size comes most often?',
          work: ['8 is new: 1. 7 is new: 1. 8 again: 2.', '9 is new: 1. 8 again: 3. 7 again: 2.', 'Now look through the counts: 3, 2 and 1.'],
          answer: 'Size 8, three times. The counts add up to 6, the number of shoes.',
        },
        {
          title: 'The same letters?',
          ask: 'Do “listen” and “silent” have the same letters? You may only count.',
          work: ['Count listen: l, i, s, t, e, n, once each.', 'Walk through silent, and take one off each time.', 'Every counter ends at 0.'],
          answer: 'Yes. If one count were not 0, it would be no.',
        },
        {
          title: 'All different',
          ask: 'Count the letters of “abc”. What do the counts look like?',
          algo: 'pl-map-count',
          input: { word: 'abc' },
          answer: 'Three keys, and each has a 1. No letter comes most often.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Breaking a code', 'In “The Dancing Men”, Sherlock Holmes counts the little figures. The one that comes most often stands for E.'],
        ['Which line comes most often?', 'On Linux, `sort log.txt | uniq -c` puts the count before each different line.'],
        ['Votes', 'One name on each ballot, one counter for each name.'],
      ],
      avoid: ['You only want to know **whether** it came. A set is enough.', 'You count a single thing. One variable does it.'],
    },
    { t: 'breakit', id: 'first-time', title: 'Counting banana', say: 'It should count three a’s.' },
    {
      t: 'recap',
      mistakes: [
        ['Storing 1 each time, not the old count plus 1.', 'Every count is 1.', 'Read the old count, add 1, store it.'],
        ['Counting “The” and “the”.', { any: 'You get two keys with a count each.', c: '`\'T\' - \'a\'` is below 0: you write outside the array.' }, 'Turn everything into small letters first.'],
      ],
      points: [
        { any: 'The thing is the key, the count is the value.', c: 'The letter gives the position, the count stands there.' },
        'One pass counts everything.',
        'The counts add up to the number of things. That is a good test.',
        'For the most frequent one, look through the counts at the end.',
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
      title: 'When people have to read the list',
      scene: 'The marks hang on the classroom door. Everyone looks for their own name, so the names must go from a to z.',
      before: 'You print the map just as it comes.',
      trouble: {
        any: 'A hash map has mixed the names up. On the door, that is no use to anyone.',
        python: 'The names come in the order they were put in. On the door, that is no use to anyone.',
        js: 'The names come in the order they were put in. On the door, that is no use to anyone.',
        c: 'The pairs come in the order they were put in. On the door, that is no use to anyone.',
      },
      idea: {
        any: '**Sort the keys**, and walk along them. For each key, look up its value.',
        c: '**Sort the pairs** by their key with `qsort`. Then walk along them.',
        java: 'Use a map that **keeps its keys sorted** all the time: a `TreeMap`.',
        cpp: 'Use a map that **keeps its keys sorted** all the time: a `std::map`.',
        rust: 'Use a map that **keeps its keys sorted** all the time: a `BTreeMap`.',
      },
      like: [
        ['ordered', 'Names from a to z', { any: 'the **sorted keys**', c: 'the **sorted pairs**' }],
        ['hand', 'Run your finger down the list', 'the **loop** over them'],
        ['number', 'The mark beside your name', { any: 'the **value**: look it up by the key', java: 'the **value** that comes with the key', cpp: 'the **value** that comes with the key', rust: 'the **value** that comes with the key', c: 'the **value** in the same pair' }],
      ],
    },
    { t: 'viz', algo: 'pl-map-story-door', caption: 'Then type names in your own order. What comes out?' },
    {
      t: 'reason',
      steps: [
        ['Who needs the order here?', 'The people at the door. They look for a name, and in order they find it quickly.'],
        ['Does the map help with that?', { any: 'No. It puts each key where the hash says, and that has nothing to do with a to z.', python: 'No. It keeps the order in which the names came, and that has nothing to do with a to z.', js: 'No. It keeps the order in which the names came, and that has nothing to do with a to z.', c: 'No. The pairs lie as they came, and that has nothing to do with a to z.' }],
        ['What exactly must be in order?', 'Only the keys. Each value belongs to its key and simply comes along.'],
        ['When does the order cost least?', 'Once, at the end, if I print it once. If I need it all the time, it is better never to lose it.'],
        ['So what are my two ways?', 'Sort the keys when I need them. Or use a map that puts every new key into its right place.'],
        ['Which one does my language offer?', { any: 'Go has no sorted map, so I collect the **keys and sort them**.', python: 'Python has no sorted map of its own, so I write `sorted(marks)`: the **sorted keys**.', js: 'JavaScript has no sorted map, so I take the **keys and sort them**.', c: 'C has neither, so I **sort the pairs** themselves with `qsort`.', java: 'Both. For an order that is always there, Java has the **sorted map** `TreeMap`.', cpp: 'Both. For an order that is always there, C++ has the **sorted map** `std::map`.', rust: 'Both. For an order that is always there, Rust has the **sorted map** `BTreeMap`.' }],
      ],
    },
    { t: 'viz', algo: 'pl-map-tree', caption: 'In at random, out in order. Now look at another language.' },
    { t: 'syntax', id: 'ordered', title: 'Out in order' },
    {
      t: 'recipe',
      title: 'How to get the keys in order, and why so',
      steps: [
        ['Ask whether anyone needs the order.', 'It costs time. Without a reader, leave it.'],
        [
          { any: 'Collect the keys in a list.', c: 'Write a function that says which of two pairs goes first.', java: 'Choose the sorted map when you make it.', cpp: 'Choose the sorted map when you make it.', rust: 'Choose the sorted map when you make it.' },
          { any: 'The map itself can’t be sorted. A list can.', c: '`qsort` can sort anything, but only you know the rule.', java: 'It puts every new key into its right place at once.', cpp: 'It puts every new key into its right place at once.', rust: 'It puts every new key into its right place at once.' },
        ],
        [
          { any: 'Sort that list once.', c: 'Call `qsort` once, after the last pair is in.', java: 'Put the pairs in, in any order.', cpp: 'Put the pairs in, in any order.', rust: 'Put the pairs in, in any order.' },
          { any: 'Do it when all the keys are in. Sorting after each one is wasted.', java: 'You never have to sort anything yourself.', cpp: 'You never have to sort anything yourself.', rust: 'You never have to sort anything yourself.' },
        ],
        ['Walk along, and print each key with its value.', 'Now they come from the smallest key to the largest.'],
      ],
    },
    {
      t: 'lab',
      id: 'names',
      title: 'In order of name',
      ask: { q: 'It stores ravi 2, asha 5 and meena 1, then prints them in order of name. Which is first?', options: ['ravi, the first one stored', 'asha, the first in the alphabet', 'meena, the lowest value'], answer: 1, miss: ['The program sorts by name, so the order of storing is lost.', '', 'The order goes by the key. The value plays no part.'], why: 'The order goes by key: asha, meena, ravi. The values play no part.' },
    },
    {
      t: 'worked',
      title: 'Three names for the door',
      goal: 'ravi, asha and meena go in, in that order. Print them from a to z.',
      lab: 'names',
      rows: [
        { do: 'Three pairs go in: ravi 2, asha 5 and meena 1.' },
        { do: { any: 'Take the keys and sort them: asha, meena, ravi.', c: 'Sort the pairs by name: asha, meena, ravi.', java: 'Each key takes its place at once. Inside, it is asha, meena, ravi.', cpp: 'Each key takes its place at once. Inside, it is asha, meena, ravi.', rust: 'Each key takes its place at once. Inside, it is asha, meena, ravi.' } },
        { do: 'First comes asha, although ravi was put in first.', out: 'asha 5' },
        { do: 'Then meena. Her 1 is the smallest mark, but only the names count here.', out: 'meena 1' },
        { do: 'ravi is last.', out: 'ravi 2' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'The next train',
          ask: 'Trains leave at 9:10, 9:55, 8:30 and 10:20. It is 9:40. Which is the next one?',
          work: ['The times are the keys. Sort them: 8:30, 9:10, 9:55, 10:20.', 'Go along to the first one that isn’t before 9:40.', '8:30 and 9:10 are gone.'],
          answer: '9:55. In order, everything after it is later still, so you can stop.',
        },
        {
          title: 'Ten before two?',
          ask: 'The keys are the texts “2”, “10” and “1”. In which order are they sorted?',
          work: ['Texts are compared letter by letter, like words.', '“1” comes before “10”, because it is shorter.', '“10” comes before “2”, because 1 comes before 2.'],
          answer: '1, 10, 2. For 1, 2, 10 the keys must be numbers.',
        },
        {
          title: 'Three letters',
          ask: 'b, c and a go in. What is printed first?',
          algo: 'pl-map-tree',
          input: { ws: 'b c a' },
          answer: 'a, although it came last.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['A folder full of files', '`ls` shows the names sorted, so you can find yours.'],
        ['The next train', 'The times are the keys. In sorted keys, the first one after 9:40 is quick to find.'],
        ['Everything between two keys', 'All names from f to k stand side by side.'],
      ],
      avoid: ['You only look up single keys. The everyday map is enough.', 'You want the best **mark** first. That is sorting by value: the stop Iteration does it.'],
    },
    { t: 'breakit', id: 'ten-nine', title: 'Floors in order', say: 'It should print 9, then 10.' },
    {
      t: 'recap',
      mistakes: [
        ['Sorting the values without their keys.', 'You have 1, 2, 5, and no idea whose they are.', { any: 'Sort the keys, and look the values up.', c: 'Sort whole pairs.', java: 'Keep the pairs together.', cpp: 'Keep the pairs together.', rust: 'Keep the pairs together.' }],
        ['Mixing capital and small letters.', '“Zoe” comes before “anna”: all capitals come first.', 'Use small letters for the keys.'],
      ],
      points: [
        { any: 'The everyday map promises no sorted keys.', c: 'A row of pairs is only sorted if you sort it.' },
        { any: 'Sort the keys, walk along them, look up the values.', c: 'Sort the pairs, then walk along them.', java: 'A sorted map stays in order with every new key.', cpp: 'A sorted map stays in order with every new key.', rust: 'A sorted map stays in order with every new key.' },
        'Order costs a little time. Pay for it only when someone reads it.',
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
      title: 'When one number is not enough for a key',
      scene: 'A game board has one X, at row 0, column 1. What stands at row 1, column 0?',
      before: 'You add row and column and use the sum as the key. So the X goes to 0 + 1, which is 1.',
      trouble: 'Row 1, column 0 is 1 as well. Two places share one key, and the program sees an X that isn’t there.',
      idea: {
        any: 'Make **both numbers together** the key: the pair (0, 1). Then (1, 0) is another key.',
        js: 'Make **both numbers together** the key: the text `"0,1"`. Then `"1,0"` is another key.',
        c: 'Keep **both numbers** beside each piece, and compare both.',
      },
      like: [
        ['house', 'Street and house number: both, or the letter gets lost', { any: 'a **pair** as key', c: 'a `struct` with both' }],
        ['scale', 'Are these two the same place?', { any: '**equal**: both parts agree', js: '**equal**: the same characters' }],
        ['lock', 'A label that nobody changes', { any: 'a key **must not change** in the map', c: 'the numbers stay while you search' }],
      ],
    },
    { t: 'viz', algo: 'pl-map-story-board', caption: 'One label fits two places. Which one fits only one?' },
    {
      t: 'reason',
      steps: [
        ['What should the key tell me?', 'Exactly one place on the board. Two different places must never have the same key.'],
        ['Is the row alone enough?', 'No, each row has three places. The column alone isn’t enough either.'],
        ['Can I make one number out of both?', 'Adding loses something: 0 + 1 and 1 + 0 are both 1. From the 1, nobody can get back to the place.'],
        ['How do I notice that a key is bad?', 'I ask: can I tell from the key alone which thing was meant? If not, too little is in it.'],
        ['So what is the smallest key that works?', 'The row and the column, side by side, in this order.'],
        ['When are two such keys the same?', { any: 'When both parts are **equal**. That is what the map asks in the end, after the hash has found the place.', c: 'When both parts are **equal**. In C, I write that question myself.' }],
      ],
    },
    { t: 'viz', algo: 'pl-map-get', caption: 'Then look up john. He isn’t there.' },
    { t: 'syntax', id: 'keys', title: 'Two numbers, one key' },
    {
      t: 'recipe',
      title: 'How to choose a key, and why it matters',
      steps: [
        ['Ask what makes one thing different from all the others.', 'Exactly that belongs in the key: not less, or two things fall together.'],
        [
          { any: 'Is it two parts? Put them in a pair.', js: 'Is it two parts? Join them to a text, with a comma between.', java: 'Is it two parts? Make a `record` of them.', go: 'Is it two parts? Use an array of two, or a struct.', c: 'Is it two parts? Put both in a `struct`.' },
          { any: 'A pair is equal only if both parts are.', js: 'Two arrays with the same numbers are not equal. Two such texts are.', c: 'Write a function that compares both.', java: 'A `record` compares what is inside. An ordinary class doesn’t.' },
        ],
        ['Take something that never changes.', { any: 'The map puts it where its hash says. Changed later, it would be looked for elsewhere.', c: 'If it changes, your search looks for something else.', cpp: 'The map puts it in one place. Changed later, it would be looked for elsewhere.' }],
      ],
    },
    {
      t: 'worked',
      title: 'Same length, another word',
      goal: 'Is gold among these colours? Two others are just as long.',
      algo: 'pl-map-get',
      input: { ws: 'red blue green pink', q: 'gold' },
    },
    {
      t: 'lab',
      id: 'board',
      title: 'A board with few pieces',
      ask: { q: 'There is an X at row 0, column 1. The program asks for row 1, column 0. What does it say?', options: ['X', 'empty', 'an error'], answer: 1, miss: ['The X is at (0, 1). Row 1, column 0 is another place.', '', 'The program asks first whether the key is there.'], why: '(0, 1) and (1, 0) are two different keys. In a pair, the order counts.' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Two Ashas',
          ask: 'A school keeps marks by first name. Two pupils are called Asha. What goes wrong, and what is a better key?',
          work: ['The second Asha is put under the same key.', 'So the first one’s marks are replaced, without a word.', 'A key must belong to one pupil only.'],
          answer: 'The roll number. Name and class together may still not be enough.',
        },
        {
          title: 'A meeting room',
          ask: 'Bookings are stored in a map. Room 2 at 10 o’clock and room 2 at 11 are different. What is the key?',
          work: ['The room alone: the second booking replaces the first.', 'The hour alone: two rooms could not be used at once.', 'Both together tell any two bookings apart.'],
          answer: 'The pair (room, hour). On another day, the date belongs in it too.',
        },
        {
          title: 'Only one key in the map',
          ask: 'The map holds only tom, and you look up tom. How many keys are compared?',
          algo: 'pl-map-get',
          input: { ws: 'tom', q: 'tom' },
          answer: 'One. The hash finds the place, and “equal” still makes sure.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Versions of files', 'Git works out a key from the content of a file. The same content gets the same key.'],
        ['People', 'A roll number, because no two pupils share it.'],
        ['Places on a map or board', 'Row and column together, or both coordinates.'],
      ],
      avoid: ['Things that change, such as an age or a list that still grows.', 'Calculated fractions. 0.1 + 0.2 is not exactly 0.3, so you may not find it again.'],
    },
    { t: 'breakit', id: 'same-place', title: 'The same place, twice', say: 'One place goes in two times. There should be 1 in the set.' },
    {
      t: 'recap',
      mistakes: [
        ['Gluing two numbers together: 1 and 11 become 111.', '11 and 1 become 111 too.', 'Keep a comma between them, or use a real pair.'],
        ['Using the first name as the key for a person.', 'The second asha replaces the first.', 'Take something that only one person has.'],
      ],
      points: [
        { any: 'The hash finds the place, and “equal” makes sure.', c: '“Equal” is what your own comparison says.' },
        'Equal keys must be equal in every part that counts.',
        'A key stays as it is while it is in use.',
        'Two parts belong together as one key.',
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
