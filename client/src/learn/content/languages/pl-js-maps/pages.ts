import type { Page } from '@/learn/types'

/* Map, Set and WeakMap: the shared words. The JavaScript is in in/js.ts. */

const keys: Page = {
  id: 'keys',
  title: 'Map or object?',
  summary: 'Both hold keys and values. They treat the keys differently.',
  blocks: [
    {
      t: 'start',
      title: 'Look it up by its label',
      scene: 'A shop keeps small parts in drawers with labels. You read the label and open that drawer. You never look through all of them.',
      before: 'Traditionally, a plain object was used for this: a field for each label.',
      trouble: 'An object turns 7 into “7”, puts whole numbers first, and already knows a few names, such as `constructor`.',
      idea: 'A `Map` is made for looking up. It keeps **every key as it is**, in the order of arrival, and starts empty.',
      like: [
        ['tag', 'The label on a drawer', 'the **key**'],
        ['box', 'What lies in it', 'the **value**'],
        ['number', 'How many drawers are in use', '`map.size`'],
      ],
      but: 'In a shop, two drawers may have the same label. In a Map, a key exists only once.',
      terms: [
        ['Key', 'What you look something up by.'],
        ['Map', 'A collection of pairs: a key, and the value that belongs to it.'],
      ],
    },
    { t: 'viz', algo: 'pl-js-map-keys', caption: 'In the object, 7 and "7" are one key.' },
    { t: 'syntax', id: 'both', title: 'The same, twice' },
    {
      t: 'recipe',
      title: 'Map or object?',
      steps: [
        ['Ask when you know the keys.', 'Known while you write, such as name and age: an object. Only known when it runs: a Map.'],
        ['Make the Map empty.', 'It really is empty. No inherited name can be found by mistake.'],
        ['Read the old value with `get`, and give a reserve with `??`.', 'A key that is not there gives `undefined`.'],
        ['Write the new value with `set`.', 'The same key is replaced, never doubled.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'The same keys, two orders',
      goal: 'Put b, 2 and 1 into an object and into a Map.',
      lab: 'order',
      rows: [
        { do: 'Put in “b”.', now: { obj: 'b', map: 'b' } },
        { do: 'Put in “2”. In the object, a whole number moves to the front.', now: { obj: '2 b', map: 'b 2' } },
        { do: 'Put in “1”. In the object, the numbers go from small to large.', now: { obj: '1 2 b', map: 'b 2 1' } },
        { do: 'Print the keys of the object.', out: '1 2 b' },
        { do: 'Print the keys of the Map: in the order of arrival.', out: 'b 2 1' },
      ],
    },
    {
      t: 'use',
      good: [
        ['Counting', 'How often each word appears: the word is the key, the count is the value.'],
        ['Remembering answers', 'Keep a slow result under its question, and look there first.'],
      ],
      avoid: [
        'The fields are fixed, such as name and age. An object reads better.',
        'You want to send it as JSON. A Map becomes `{}` there.',
      ],
    },
    { t: 'breakit', id: 'inherited', title: 'Is this word in the list?', say: 'It should print new, because the list is empty.' },
    {
      t: 'recap',
      mistakes: [
        ['Writing `map[word] = 1`.', '`map.get(word)` finds nothing, and `size` stays 0.', 'A Map is filled with `set` and read with `get`.'],
        ['Looking for `"7"` when the key was `7`.', '`undefined`.', 'A Map keeps the kind of the key. Decide for one.'],
      ],
      points: [
        'Object: fields you know beforehand.',
        'Map: keys that come while it runs, of any kind.',
        'A Map keeps the order of arrival and knows its `size`.',
        '`get` gives `undefined` for a key that is not there.',
      ],
    },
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
    {
      t: 'start',
      title: 'Which Asha do you mean?',
      scene: 'Two girls in a class are called Asha. The teacher’s notes say “Asha: 9 points”. Which of them has the 9?',
      before: 'Without objects as keys, you invent a text for each person, such as the name.',
      trouble: 'Two people share a name, and their notes become one. As a key of a plain object, every person turns into the same text.',
      idea: 'In a Map, the **object itself** can be the key. The Map asks: is it this very object?',
      like: [
        ['person', 'The girl herself, not her name', 'the object as **key**'],
        ['note', 'The note that belongs to her', 'the **value**'],
        ['people', 'A second girl with the same name', 'another object, another key'],
      ],
      terms: [
        ['The same object', 'Two names lead to one object. Two objects that only look alike are not the same.'],
      ],
    },
    { t: 'viz', algo: 'pl-js-map-same', caption: 'Follow the arrows, then look for asha instead.' },
    { t: 'syntax', id: 'walk', title: 'Walking over a Map' },
    {
      t: 'recipe',
      title: 'How to use an object as a key',
      steps: [
        ['Keep the object you put in.', 'Only this one finds the value again.'],
        ['Ask with the same object, not with a new one that looks alike.', 'Each `{ }` or `[ ]` in the code makes a new object.'],
        ['If only the contents matter, make a text of them.', '`"2,5"` equals `"2,5"`, wherever it was made.'],
        ['Put a sign between the parts of that text.', 'Otherwise 1 and 12 give the same text as 11 and 2.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'What does the Set recognise?',
      goal: 'NaN and an array go into a Set. Which one is found again?',
      lab: 'nan',
      rows: [
        { do: 'The Set holds NaN and one array.', now: { s: 'NaN, [1]' } },
        { do: 'Ask for NaN. A Set treats NaN as equal to itself, so it is found.', now: { s: 'NaN, [1]' }, out: 'true' },
        { do: 'Ask for `[1]`. This is a second array that only looks like the first.', now: { s: 'NaN, [1]' }, out: 'false' },
      ],
    },
    {
      t: 'use',
      good: [
        ['Notes about parts of a page', 'Each button is an object. The Map holds how often it was clicked.'],
        ['Been there already', 'A Set of the objects you have visited stops you from walking in a circle.'],
      ],
      avoid: [
        'Equal contents should count as equal, such as places on a board. Use a text as the key.',
      ],
    },
    { t: 'breakit', id: 'points', title: 'Seen this point before?', say: 'It should print seen.' },
    {
      t: 'recap',
      mistakes: [
        ['Using objects as keys of a plain object.', 'All of them share one key: `[object Object]`.', 'Use a Map.'],
        ['Expecting a Map to notice that you changed a field of the key.', 'Nothing changes. It is still the same key.', 'The Map looks at which object it is, not at its fields.'],
      ],
      points: [
        'Any value can be a key of a Map, also an object.',
        'Objects are compared by who they are, not by what is in them.',
        'For contents, make a text as the key.',
        '`for (const [key, value] of map)` walks over the pairs.',
      ],
    },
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
    {
      t: 'start',
      title: 'Two guest lists',
      scene: 'Asha and Ravi give a party together. Who is on both lists? Who gets only one invitation? Who knows only Ravi?',
      before: 'Without these methods you walk through one list and look for each name in the other.',
      trouble: 'For each question you write another loop, and it is easy to look from the wrong side.',
      idea: 'Put each list into a `Set` and ask with **one word**: `union`, `intersection` or `difference`.',
      like: [
        ['people', 'Everybody who is invited', '`union`'],
        ['link', 'On both lists', '`intersection`'],
        ['minus', 'On Asha’s list only', '`a.difference(b)`'],
      ],
      terms: [
        ['Set', 'A collection in which each value exists only once.'],
      ],
    },
    { t: 'viz', algo: 'pl-js-map-sets', caption: 'Try union, then difference.' },
    { t: 'syntax', id: 'ops', title: 'Seven questions for two sets' },
    {
      t: 'recipe',
      title: 'How to ask two sets',
      steps: [
        ['Make a Set of each list.', 'Repeated names disappear, and looking up is quick.'],
        ['Say the question in words: both, any, only the first?', 'Each of these words has its own method.'],
        ['For `difference`, choose which one stands first.', 'It keeps what the first has. Turned round, the answer is another one.'],
        ['Turn the answer into an array if you need an order.', '`[...set].sort()` sorts it; a Set has no `sort`.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Only in one of them',
      goal: 'What is left of each set without the other?',
      lab: 'only-one',
      rows: [
        { do: 'Two sets.', now: { a: '1, 2, 3', b: '1, 2' } },
        { do: '`x` is a without b. Only the 3 is not in b.', now: { x: '3' } },
        { do: '`y` is b without a. Both are in a, so nothing is left.', now: { y: '(empty)' } },
        { do: 'Print the size of `x`.', now: { x: '3' }, out: '1' },
        { do: 'Print the size of `y`.', now: { y: '(empty)' }, out: '0' },
      ],
    },
    {
      t: 'use',
      good: [
        ['Permissions', 'Which of the needed rights does this person lack? `needed.difference(has)`.'],
        ['Tags', 'Articles that share a tag: is the intersection empty?'],
      ],
      avoid: [
        'You need the order by size, or how often something appears. A Set knows neither.',
        'Very old browsers: these methods came to all of them only in 2024.',
      ],
    },
    { t: 'breakit', id: 'array-set', title: 'Who is in both teams?', say: 'It should print 1.' },
    {
      t: 'recap',
      mistakes: [
        ['Expecting `a.union(b)` to change `a`.', '`a` is as before.', 'It gives a new Set. Keep it: `const all = a.union(b)`.'],
        ['Asking `set.length`.', '`undefined`.', 'A Set has a `size`.'],
      ],
      points: [
        '`union`: in one or both. `intersection`: in both.',
        '`a.difference(b)`: in a, but not in b.',
        '`symmetricDifference`: in exactly one.',
        'All give a new Set, and both sides must be sets.',
      ],
    },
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
    {
      t: 'start',
      title: 'A note that leaves with the parcel',
      scene: 'A clerk sticks a note on each parcel. When a parcel leaves, its note leaves, too. Notes in a separate book would pile up for years.',
      before: 'Without a `WeakMap` you keep the notes in a Map, with the object as key.',
      trouble: 'The Map holds on to every key. Objects that nobody needs any more stay in memory, and it fills up.',
      idea: 'A `WeakMap` keeps a note about an object, but **does not hold on** to that object.',
      like: [
        ['parcel', 'The parcel', 'the object as **key**'],
        ['note', 'The note stuck to it', 'the **value**'],
        ['truck', 'Parcel and note leave together', 'both may be cleared away'],
      ],
      terms: [
        ['Garbage collector', 'The part of JavaScript that clears away objects nobody can reach any more.'],
      ],
    },
    { t: 'viz', algo: 'pl-js-map-weak', caption: 'Type Map, and see who holds on.' },
    { t: 'syntax', id: 'weak', title: 'Four methods, and that is all' },
    {
      t: 'recipe',
      title: 'When and how',
      steps: [
        ['Ask: is this a note about an object that belongs to somebody else?', 'Then you cannot know when it is no longer needed.'],
        ['Make one `WeakMap` for this kind of note.', 'It stays, while the objects come and go.'],
        ['Use the object itself as key.', 'A number or an ordinary text is refused: nobody can say when it is gone.'],
        ['Read with `get` and a reserve: `?? 0`.', 'At the first visit there is no note yet.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Counting visits without a trace',
      goal: 'Three visits by the same user, counted outside of the object.',
      lab: 'private',
      rows: [
        { do: 'First visit: no note yet, so n is 0. Store 1.', now: { n: '0', visits: 'user → 1' } },
        { do: 'Second visit: n is 1. Store 2.', now: { n: '1', visits: 'user → 2' } },
        { do: 'Third visit: n is 2. Store 3.', now: { n: '2', visits: 'user → 3' } },
        { do: 'Print the user. No count is in it.', out: "{ name: 'Asha' }" },
        { do: 'Print the note.', out: '3' },
      ],
    },
    {
      t: 'use',
      good: [
        ['Vue', 'It keeps in a WeakMap which parts of a page depend on which object.'],
        ['A slow result for an object', 'Work it out once. The answer goes when the object goes.'],
      ],
      avoid: [
        'You want to count the notes or list them. A WeakMap has no `size` and no loop: use a Map.',
        'For private fields of your own class, `#name` is simpler.',
      ],
    },
    { t: 'breakit', id: 'text-key', title: 'A note for Asha', say: 'It should print hello.' },
    {
      t: 'recap',
      mistakes: [
        ['Asking a WeakMap for its `size`.', '`undefined`.', 'It cannot tell: entries may vanish at any time. Take a Map if you need it.'],
        ['Waiting for the moment when a note is cleared.', 'It comes sometime, or never.', 'Write programs that do not depend on it.'],
      ],
      points: [
        'The keys are objects, held only loosely.',
        'When nothing else leads to the object, its note may go, too.',
        'Only `get`, `set`, `has` and `delete`: no size, no list.',
        'Good for notes about objects that belong to others.',
      ],
    },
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
