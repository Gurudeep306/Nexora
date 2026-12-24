import type { Page } from '@/learn/types'

/* Map, Set and WeakMap: the shared words. The JavaScript is in in/js.ts. */

const keys: Page = {
  id: 'keys',
  title: 'Map or object?',
  summary: 'Both hold keys and values. They treat the keys differently.',
  blocks: [
    { t: 'viz', algo: 'pl-js-map-keys', caption: 'In the object, 7 and "7" are one key.' },
    { t: 'syntax', id: 'both', title: 'The same, twice' },
    {
      t: 'lab',
      id: 'order',
      title: 'In which order?',
      ask: {
        q: 'What is printed?',
        options: ['b 2 1, then b 2 1', '1 2 b, then b 2 1', '1 2 b, then 1 2 b'],
        miss: ['An object puts keys that look like whole numbers first.', '', 'A Map always keeps the order in which the keys came.'],
        answer: 1,
        why: 'In an object, whole numbers come first, from small to large. A Map keeps the order of arrival.',
      },
    },
    { t: 'breakit', id: 'inherited', title: 'Is this word in the list?', say: 'It should print new, because the list is empty.' },
    {
      t: 'make',
      id: 'recent',
      title: 'The last three',
      task: 'A page shows the last **three** different words someone looked for, the oldest first. If a word comes again, it moves to the end. Print the list after all words.',
      tests: [
        { input: 'tea milk rice dal\n', output: 'milk rice dal\n' },
        { input: 'tea milk rice tea\n', output: 'milk rice tea\n' },
        { input: 'a b c d d a\n', output: 'c d a\n' },
      ],
      hints: ['A Set keeps the order in which its items came.', '`add` of an item that is there changes nothing, not even its place. So `delete` it first.', 'The oldest one is the first: `const [oldest] = recent`.'],
      slips: [
        { id: 'no-move', out: ['milk rice dal\n', 'tea milk rice\n', 'c d a\n'], say: 'A word that comes again keeps its old place. Take it out before you put it in.' },
        { id: 'first-three', out: ['tea milk rice\n', 'tea milk rice\n', 'a b c\n'], say: 'You keep the first three words. The oldest one has to go when a fourth comes.' },
        { id: 'doubles', out: ['milk rice dal\n', 'milk rice tea\n', 'd d a\n'], say: 'A word stands there twice. A Set would keep it once.' },
      ],
    },
    { t: 'check', ids: ['jsmp-ke-type', 'jsmp-ke-size', 'jsmp-ke-choose'] },
    {
      t: 'deeper',
      title: 'When is an object better?',
      blocks: [
        {
          t: 'md',
          md: `Take an **object** when you know the names of the fields as you write the program: \`user.name\`, \`user.age\`. It is a record. It also turns into JSON at once.

Take a **Map** when the keys come from outside: words, ids, user names. No key can clash with something that is there already, as \`constructor\` does. It knows its \`size\`, and it is built for adding and deleting often.

If it has to be an object, \`Object.create(null)\` makes one without a parent, and \`Object.hasOwn(obj, key)\` asks only the object itself.

From one to the other: \`new Map(Object.entries(obj))\` and \`Object.fromEntries(map)\`.

Read more: [Objects vs. Maps](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map#objects_vs._maps) on MDN. Flanagan, *JavaScript: The Definitive Guide*, chapter 11. Haverbeke, [*Eloquent JavaScript*](https://eloquentjavascript.net/06_object.html), chapter 6.`,
        },
      ],
    },
  ],
}

const objects: Page = {
  id: 'objects',
  title: 'Objects as keys',
  summary: 'A Map can remember something about an object. But which object?',
  blocks: [
    { t: 'viz', algo: 'pl-js-map-same', caption: 'Follow the arrows, then look for asha instead.' },
    { t: 'syntax', id: 'walk', title: 'Walking over a Map' },
    {
      t: 'lab',
      id: 'nan',
      title: 'Is it in there?',
      ask: {
        q: 'What is printed?',
        options: ['true true', 'false false', 'true false'],
        miss: ['The second [1] is a new array.', 'A Set does find NaN, though NaN === NaN is false.', ''],
        answer: 2,
        why: 'NaN is found: here a Set is kinder than ===. Each [1] in the code makes a new array.',
      },
    },
    { t: 'breakit', id: 'points', title: 'Seen this point before?', say: 'It should print seen.' },
    { t: 'arrange', id: 'by-size', title: 'Most votes first', goal: 'Sort the lines of the Map by votes, and make a new Map. It prints ravi asha.' },
    {
      t: 'make',
      id: 'squares',
      title: 'How many different squares?',
      task: 'Each line is a move on a board: a column and a row. Print how many **different** squares were visited, then the square that was visited most often.',
      tests: [
        { input: '1 2\n3 4\n1 2\n', output: '2\n1 2\n' },
        { input: '1 12\n11 2\n11 2\n', output: '2\n11 2\n' },
      ],
      hints: ['An array `[1, 2]` is a new object each time. Make a **text** of it for the key.', 'The line itself is such a text.', 'If you join the numbers, put something between them.'],
      slips: [
        { id: 'arrays', out: ['3\n1 2\n', '3\n1 12\n'], say: 'The same square is counted again and again. Each array is a new object, so it is a new key.' },
        { id: 'glued', out: ['2\n12\n', '1\n112\n'], say: '1 12 and 11 2 became the same key, 112. Put something between the two numbers.' },
      ],
    },
    { t: 'check', ids: ['jsmp-ob-get', 'jsmp-ob-text', 'jsmp-ob-walk'] },
    {
      t: 'deeper',
      title: 'How a Map compares',
      blocks: [
        {
          t: 'md',
          md: `Map and Set compare as === does, except that NaN is equal to itself. The standard calls this *SameValueZero*. There is no way to give them a rule of your own, as \`equals\` in Java or \`__eq__\` in Python do.

So for "equal contents" you make a key that is a plain value: \`\${x},\${y}\`, or \`JSON.stringify(point)\`. With JSON, watch the order of the fields: \`{a: 1, b: 2}\` and \`{b: 2, a: 1}\` give different texts.

The standard asks that looking something up takes, on average, less than a walk through all items. Engines use hash tables.

You may delete from a Map while you walk over it with \`for…of\`. That is well defined, and so is adding: new lines are visited, too.

Read more: [Map](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map) on MDN, [Keyed collections](https://tc39.es/ecma262/#sec-keyed-collections) in the standard. Flanagan, *JavaScript: The Definitive Guide*, chapter 11.`,
        },
      ],
    },
  ],
}

const sets: Page = {
  id: 'sets',
  title: 'Two sets together',
  summary: 'In both, in one of them, or only in the first.',
  blocks: [
    { t: 'viz', algo: 'pl-js-map-sets', caption: 'Try union, then difference.' },
    { t: 'syntax', id: 'ops', title: 'Seven questions for two sets' },
    {
      t: 'lab',
      id: 'only-one',
      title: 'Not the same both ways',
      ask: {
        q: 'What is printed?',
        options: ['1 0', '1 1', '0 1'],
        miss: ['', 'b has nothing that a does not have.', 'It is the other way round: 3 is in a and not in b.'],
        answer: 0,
        why: 'a without b leaves the 3. b without a leaves nothing.',
      },
    },
    { t: 'breakit', id: 'array-set', title: 'Who is in both teams?', say: 'It should print 1.' },
    {
      t: 'make',
      id: 'friends',
      title: 'Friends in common',
      task: 'The first line has the friends of Asha, the second the friends of Ravi. Print who is a friend of **both**, then who is a friend of **exactly one**. Both lists by alphabet; print `-` for an empty one.',
      tests: [
        { input: 'om zoya mira\nzoya dev om\n', output: 'om zoya\ndev mira\n' },
        { input: 'ila ila\nila\n', output: 'ila\n-\n' },
        { input: 'a\nb\n', output: '-\na b\n' },
      ],
      hints: ['Make a Set of each line. Then doubles are gone as well.', '`intersection` for both, `symmetricDifference` for exactly one.', 'A set has no sort. `[...set].sort()` makes an array first.'],
      slips: [
        { id: 'only-first', out: ['om zoya\nmira\n', 'ila\n-\n', '-\na\n'], say: 'The friends that only Ravi has are missing. difference looks from one side.' },
        { id: 'blank', out: ['om zoya\ndev mira\n', 'ila\n\n', '\na b\n'], say: 'Right, except for the empty lists: they should show a -.' },
      ],
    },
    { t: 'check', ids: ['jsmp-se-match', 'jsmp-se-sub', 'jsmp-se-dup'] },
    {
      t: 'deeper',
      title: 'New since 2024',
      blocks: [
        {
          t: 'md',
          md: `The seven methods work in browsers since the middle of 2024, and in Node.js since version 22. Before that, people wrote \`new Set([...a].filter((x) => b.has(x)))\`. You will still see that a lot.

They want a set on the right side, too, or something like a set: with \`size\`, \`has\` and \`keys\`. A Map has all three, so \`names.intersection(ages)\` with a Map works, by its keys. An array does not.

A search in a set does not get slower as the set grows. \`array.includes\` does: with two lists of 10,000 names, that is the difference between a moment and a hundred million comparisons.

Read more: [Set composition](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Set#set_composition) on MDN. Flanagan, *JavaScript: The Definitive Guide*, chapter 11. Haverbeke, [*Eloquent JavaScript*](https://eloquentjavascript.net/06_object.html), chapter 6.`,
        },
      ],
    },
  ],
}

const weak: Page = {
  id: 'weak',
  title: 'WeakMap: notes that let go',
  summary: 'Remember something about an object without keeping it alive.',
  blocks: [
    { t: 'viz', algo: 'pl-js-map-weak', caption: 'Type Map, and see who holds on.' },
    { t: 'syntax', id: 'weak', title: 'Four methods, and that is all' },
    {
      t: 'lab',
      id: 'private',
      title: 'A note nobody sees',
      ask: {
        q: 'What is printed?',
        options: ['{ name: \'Asha\' } 3', '{ name: \'Asha\', visits: 3 } 3', '{ name: \'Asha\' } undefined'],
        miss: ['', 'Nothing was written into the user itself.', 'The WeakMap was asked with the same object.'],
        answer: 0,
        why: 'The number is in the WeakMap, not in the user. The user object is not touched.',
      },
    },
    { t: 'breakit', id: 'text-key', title: 'A note for Asha', say: 'It should print hello.' },
    { t: 'arrange', id: 'once', title: 'Greet each one once', goal: 'Say hello to a user only the first time. It prints hello Asha, once.' },
    {
      t: 'make',
      id: 'memo',
      title: 'Work it out only once',
      task: '`total(cart)` is slow. Write `quick(cart)`: it calls total only the **first** time it sees a cart, and keeps the answer in a WeakMap. The program asks for the carts by number, and prints each answer, then how often total ran.',
      tests: [
        { input: '0 1 0 0\n', output: '30\n0\n30\n30\ntotal ran 2 times\n' },
        { input: '2 2 0\n', output: '30\n30\n30\ntotal ran 2 times\n' },
      ],
      hints: ['`known.has(cart)`: is there an answer already?', 'If not, work it out and keep it: `known.set(cart, …)`.', 'An answer can be 0. So ask with `has`, not with the value itself.'],
      slips: [
        { id: 'every-time', out: ['30\n0\n30\n30\ntotal ran 4 times\n', '30\n30\n30\ntotal ran 3 times\n'], say: 'total ran for each question. Did you keep the answer, and look there first?' },
        { id: 'one-answer', out: ['30\n30\n30\n30\ntotal ran 1 times\n', '30\n30\n30\ntotal ran 1 times\n'], say: 'Every cart gets the same answer. Keep one for each cart.' },
      ],
    },
    { t: 'check', ids: ['jsmp-we-when', 'jsmp-we-list', 'jsmp-we-keys'] },
    {
      t: 'deeper',
      title: 'Why you cannot look inside',
      blocks: [
        {
          t: 'md',
          md: `A WeakMap has no \`size\`, and you cannot walk over it. If you could, you would see which objects the garbage collector has already taken, and your program would behave differently from one run to the next.

What it is good for: answers you have worked out for an object, notes about parts of a web page, or data that a library keeps about *your* objects. When you drop the object, the note goes with it.

\`WeakSet\` is the same without values: "have I seen this object?".

\`WeakRef\` holds a single object weakly and lets you ask whether it is still there. The people who wrote the standard advise you to avoid it if you can.

Read more: [WeakMap](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/WeakMap) and [Memory management](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Memory_management) on MDN. Flanagan, *JavaScript: The Definitive Guide*, chapter 11. Simpson, *You Don't Know JS Yet: Objects & Classes*.`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [keys, objects, sets, weak]
