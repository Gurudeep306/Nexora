import type { Page } from '@/learn/types'

/* Destructuring, spread and rest: the shared words. The JavaScript is in in/js.ts. */

const arrays: Page = {
  id: 'arrays',
  title: 'Apart, by place',
  summary: 'Square brackets on the left of the = hand out the items.',
  blocks: [
    {
      t: 'start',
      title: 'Hand them out by place',
      scene: 'The runners of a race come in one after the other. Gold for the first, a certificate for everybody after the third. You hand it all out in one go.',
      before: 'Without destructuring, each name needs a line of its own: `const a = xs[0]`, `const b = xs[1]`.',
      trouble: 'Many lines say almost the same, and one wrong number between the brackets is easy to miss.',
      idea: 'Write the names on the left in the **same shape** as the array on the right. Each name gets the item at **its place**.',
      like: [
        ['trophy', 'Gold for the first', '`[a, …]`'],
        ['skip', 'A place you pass over', 'an empty place: `[a, , c]`'],
        ['people', 'A certificate for all others', '`...others`'],
      ],
      terms: [
        ['Destructuring', 'Taking a value apart into several variables in one line.'],
        ['Rest', 'Three dots on the left: an array with all that is left.'],
      ],
    },
    { t: 'viz', algo: 'pl-js-des-story-race', caption: 'Only the place counts. Try it with one runner.' },
    {
      t: 'reason',
      steps: [
        ['What do I have, and what do I want?', 'A row of runners in the order they came in. One is for gold, one for bronze, the others for a certificate.'],
        ['How do I find the one for gold?', 'By the place in the row. I don’t need to know any name for that.'],
        ['What do I write for that without help?', 'One line per place: `xs[0]`, `xs[2]`, and so on. The number in each line is easy to get wrong.'],
        ['Could the places show themselves?', 'Yes, if I lay my names in a row as well: the first name under the first runner, and so on.'],
        ['What about those I don’t need, and those I can’t count?', 'An empty place skips one. And one name at the end can take everybody who is left.'],
        ['How do I write such a row of names?', 'In square brackets, on the left of the `=`. Handing a value out like this is called **destructuring**.'],
      ],
    },
    { t: 'viz', algo: 'pl-js-des-array', caption: 'Try it with a single number.' },
    { t: 'syntax', id: 'places', title: 'Skip, default, rest' },
    {
      t: 'recipe',
      title: 'How to take an array apart',
      steps: [
        ['Write square brackets on the left of the `=`.', 'They say: hand out by place.'],
        ['Put a name at each place you need, and leave the others empty.', 'The commas count the places.'],
        ['Add a default where an item may be missing: `c = 0`.', 'Without one, the name gets `undefined`.'],
        ['End with `...others` if you want the rest.', 'It must be the last one, because it takes everything that is left.'],
      ],
    },
    {
      t: 'lab',
      id: 'swap',
      title: 'Two in one go',
      ask: {
        q: 'What is printed?',
        options: ['8 8', '8 3', '3 8'],
        miss: ['The right side is read completely before anything is written.', '', 'The names on the left are the other way round.'],
        answer: 1,
        why: 'First [b, a] is made from the old values: [8, 3]. Then a gets 8 and b gets 3.',
      },
    },
    {
      t: 'worked',
      title: 'Two values change places',
      goal: 'Follow the swap. Why is no third variable needed?',
      lab: 'swap',
      rows: [
        { do: 'Two variables.', now: { a: '3', b: '8' } },
        { do: 'The right side goes first. It makes a new array of the old values: `[8, 3]`.', now: { a: '3', b: '8' } },
        { do: 'The left side hands it out: `a` gets the first item, `b` the second.', now: { a: '8', b: '3' } },
        { do: 'Print both.', now: { a: '8', b: '3' }, out: '8 3' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Only two came',
          ask: 'xs is 3 and 8. What do `first`, `second` and `rest` get?',
          algo: 'pl-js-des-array',
          input: { xs: '3 8' },
          answer: '3, 8 and `[]`. `rest` is an array even when nobody is left.',
        },
        {
          title: 'Hours and seconds',
          ask: 'A clock says `"09:45:30"`. You want the hours and the seconds, not the minutes. What do you write?',
          work: [
            '`"09:45:30".split(":")` gives three texts: 09, 45, 30.',
            'The hours stand at place 0, the seconds at place 2.',
            'Leave the place between them empty: `[h, , s]`.',
          ],
          answer: '`const [h, , s] = time.split(":")`. `h` is `"09"` and `s` is `"30"`.',
        },
        {
          title: 'Three change seats',
          ask: 'a is 1, b is 2 and c is 3. What are they after `[a, b, c] = [b, c, a]`?',
          work: [
            'The right side goes first, with the old values: `[2, 3, 1]`.',
            'Then it is handed out: a gets 2, b gets 3, c gets 1.',
          ],
          answer: '2, 3 and 1. Nothing is lost, because the new array holds all three.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['React’s `useState`', 'It gives back a pair: the value, and the function that changes it. `const [count, setCount] = useState(0)`.'],
        ['Pairs in a loop', '`for (const [i, x] of xs.entries())` gives place and item.'],
      ],
      avoid: [
        'You need the fifth item. `xs[4]` is clearer than counting commas.',
        'The parts have names. Take an object apart instead.',
      ],
    },
    { t: 'breakit', id: 'no-semicolon', title: 'Swap in a program without semicolons', say: 'It should print 2 1.' },
    {
      t: 'recap',
      mistakes: [
        ['Forgetting a comma: `[a, c]` for `[a, , c]`.', '`c` is the second item, not the third.', 'Leave an empty place for each item you skip.'],
        ['Writing `const [a] = undefined`.', 'A TypeError: undefined is not iterable.', 'Give a reserve: `const [a] = xs ?? []`.'],
      ],
      points: [
        'Square brackets hand out by place.',
        'An empty place skips an item. `= 0` helps when one is missing.',
        '`...others` comes last and is always an array.',
        '`[a, b] = [b, a]` swaps two values.',
      ],
    },
    {
      t: 'make',
      id: 'route',
      title: 'From, to, and over',
      task: 'A line names the stops of a bus. Print the first stop, the last one, and all in between, joined by `, `. If there is none in between, print `direct`.',
      tests: [
        { input: 'Pune Thane Nashik Dhule\n', output: 'Pune\nDhule\nThane, Nashik\n' },
        { input: 'Pune Mumbai\n', output: 'Pune\nMumbai\ndirect\n' },
      ],
      hints: ['`const [from, ...others] = stops` takes the first one off.', '...rest can only stand last. The last item needs another way: `others.pop()`.', 'What is left in others is what lies between.'],
      slips: [
        { id: 'last-too', out: ['Pune\nDhule\nThane, Nashik, Dhule\n', 'Pune\nMumbai\nMumbai\n'], say: 'The last stop is in the middle part as well. Take it off first.' },
        { id: 'second', out: ['Pune\nThane\nNashik, Dhule\n', 'Pune\nMumbai\ndirect\n'], say: 'Thane is only the second stop, not the last one.' },
        { id: 'no-direct', out: ['Pune\nDhule\nThane, Nashik\n', 'Pune\nMumbai\n\n'], say: 'Right for a long route. With two stops, the last line should say direct.' },
      ],
    },
    { t: 'check', ids: ['jsds-ar-skip', 'jsds-ar-default', 'jsds-ar-rest'] },
    {
      t: 'deeper',
      title: 'It works with more than arrays',
      blocks: [
        {
          t: 'md',
          md: `Square brackets on the left take anything you can walk over with \`for…of\`: \`const [c] = "Om"\` gives the first character, \`const [first] = set\` the first item of a set. JavaScript asks for only as many items as there are names, so it even works with an endless generator.

Skipping with empty commas is allowed, but hard to read. With more than one gap, take \`xs[3]\`.

You meet this most often with functions that give back a pair, and in \`for (const [key, value] of map)\`.

A line that begins with \`[\` or \`(\` is glued to the line before when that has no semicolon. That is why this course writes them all.

Read more: [Destructuring](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Destructuring) on MDN. Flanagan, *JavaScript: The Definitive Guide*, chapter 3. Haverbeke, [*Eloquent JavaScript*](https://eloquentjavascript.net/04_data.html), chapter 4.`,
        },
      ],
    },
  ],
}

const objects: Page = {
  id: 'objects',
  title: 'Apart, by name',
  summary: 'Curly brackets pick fields, whatever their order.',
  blocks: [
    {
      t: 'start',
      title: 'Take only what you need',
      scene: 'Your bag is full, and at the door you need two things: the key and the ticket. You ask for them by name. Where they lie does not matter.',
      before: 'Without it, you write `user.name`, `user.age` and `user.address.zip` again and again.',
      trouble: 'The lines get long, and the reader does not see at a glance which fields are used.',
      idea: 'Name the fields you want in **curly brackets**. Each one becomes a variable. The **name** decides, not the order.',
      like: [
        ['backpack', 'The bag', 'the object on the right'],
        ['key', '“The key, please”', '`{ name }`'],
        ['tag', 'You call it something else', '`{ age: years }`'],
      ],
      terms: [
        ['Field', 'One named part of an object, such as `age`.'],
        ['Pattern', 'The left side: it has the same shape as the object.'],
      ],
    },
    { t: 'viz', algo: 'pl-js-des-story-bag', caption: 'Take things by their place, and tomorrow it goes wrong. Then type name.' },
    {
      t: 'reason',
      steps: [
        ['What do I want from the bag?', 'Two things of many: the key and the ticket.'],
        ['Can I say “the second from the top”?', 'Today, yes. Tomorrow the bag is packed in another way, and I pull out the cup.'],
        ['What stays the same every day?', 'What the things are called. The key is the key, wherever it lies.'],
        ['So how should I ask?', 'By name. Then nobody has to know the order, and I don’t have to look at the rest.'],
        ['What if one of them isn’t in the bag?', 'Then I want to say beforehand what to take instead.'],
        ['How do I write that?', 'With the names in curly brackets, on the left of the `=`. This is **destructuring by name**.'],
      ],
    },
    { t: 'viz', algo: 'pl-js-des-object', caption: 'Then type null for the city. The default stays out.' },
    { t: 'syntax', id: 'names', title: 'Field, new name, default' },
    {
      t: 'recipe',
      title: 'How to take an object apart',
      steps: [
        ['Write curly brackets with the names of the fields.', 'The names must match. The order is free.'],
        ['Want another name? Write `age: years`.', 'Left of the colon is the field, right of it your variable.'],
        ['Give a default to what may be missing: `city = "Pune"`.', 'It is used only for `undefined`, not for `null`.'],
        ['Go one level down with `address: { zip }`.', 'This makes `zip`, but no variable `address`.'],
      ],
    },
    {
      t: 'lab',
      id: 'without',
      title: 'All but one',
      ask: {
        q: 'What is printed?',
        options: ['{ name: \'Om\', pin: 42 }', '{ name: \'Om\', age: 30 }', '{ pin: 42 }'],
        miss: ['pin has been taken out by name, and nobody took age.', '', 'That is the field taken out. rest has the others.'],
        answer: 1,
        why: 'rest gathers all fields that have not been named. This is the usual way to leave one out.',
      },
    },
    {
      t: 'worked',
      title: 'All fields but one',
      goal: 'The pin must not be shown. Take it out, and keep the rest.',
      lab: 'without',
      rows: [
        { do: 'The object has three fields.', now: { user: 'name, pin, age' } },
        { do: '`{ pin }` takes the pin out into a variable.', now: { user: 'name, pin, age', pin: '42' } },
        { do: '`...rest` makes a new object of all fields not named. The user is as before.', now: { user: 'name, pin, age', pin: '42', rest: 'name, age' } },
        { do: 'Print the rest.', now: { pin: '42', rest: 'name, age' }, out: "{ name: 'Om', age: 30 }" },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'The weather, please',
          ask: 'A server answers `{ temp: 31, wind: 12, city: "Pune" }`. What does `const { wind, temp } = answer` give?',
          work: [
            '`wind` looks for the field wind: 12.',
            '`temp` looks for the field temp: 31.',
            'The order in the brackets is another one. That does not matter.',
          ],
          answer: '`wind` is 12 and `temp` is 31. The city is left alone.',
        },
        {
          title: 'A city that is there',
          ask: 'Now the city is `"Goa"` and the age 30. Is the default “Pune” used?',
          algo: 'pl-js-des-object',
          input: { c: '"Goa"', a: '30' },
          answer: 'No. A default steps in only when the field is `undefined`.',
        },
        {
          title: 'One wrong letter',
          ask: 'The object has the field `temp`. You write `const { Temp } = answer`. What do you get?',
          work: [
            '`Temp` looks for a field with a capital T.',
            'There is none. Capital and small letters are different.',
            'A missing field is no error in JavaScript.',
          ],
          answer: '`undefined`, with no warning. If a name comes out empty, look at its spelling first.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['React components', 'They get one object with everything in it, and take it apart at once: `function Avatar({ person, size })`.'],
        ['Answers from a server', 'Pick the two fields you need out of twenty.'],
      ],
      avoid: [
        'The pattern goes three levels deep. Two short lines are easier to read.',
      ],
    },
    { t: 'breakit', id: 'renamed', title: 'The price of tea', say: 'It should print 20.' },
    {
      t: 'recap',
      mistakes: [
        ['Taking something out of `null` or `undefined`.', 'A TypeError: cannot destructure.', 'Give the whole a reserve: `const { name } = user ?? {}`.'],
        ['Starting a line with `{ a } = o`, without `const`.', 'A SyntaxError: the bracket opens a block.', 'Put round brackets around it: `({ a } = o);`'],
      ],
      points: [
        'Curly brackets pick by name.',
        '`age: years` reads the field age into the variable years.',
        'A default is taken for `undefined` only.',
        '`...rest` is a new object with all the other fields.',
      ],
    },
    { t: 'arrange', id: 'deep', title: 'Two levels down', goal: 'Take the name and the city out of the user, and print Asha Pune.' },
    {
      t: 'make',
      id: 'label',
      title: 'A label for a parcel',
      task: 'Each line is a parcel as JSON. Print `name, city` for each. The city lies inside `address`. No `city` there: print `Pune`. No `address` at all: `Pune`, too.',
      tests: [
        { input: '{"name":"Asha","address":{"city":"Goa"}}\n{"name":"Om","address":{}}\n{"name":"Ila"}\n', output: 'Asha, Goa\nOm, Pune\nIla, Pune\n' },
        { input: '{"address":{"zip":1,"city":"Agra"},"name":"Dev"}\n', output: 'Dev, Agra\n' },
      ],
      hints: ['`const { name, address } = parcel` gives the outer fields.', 'A default can be an empty object: `address = {}`.', 'All in one: `{ name, address: { city = "Pune" } = {} }`.'],
      slips: [
        { id: 'crash', out: [{ stops: 'undefined' }, 'Dev, Agra\n'], say: 'It stops at Ila: there is no address, so nothing can be taken out of it. Give address a default, too.' },
        { id: 'undefined', out: ['Asha, Goa\nOm, undefined\nIla, undefined\n', 'Dev, Agra\n'], say: 'Where there is no city, it says undefined. Write a default after the name city.' },
      ],
    },
    { t: 'check', ids: ['jsds-ob-null', 'jsds-ob-rename', 'jsds-ob-block'] },
    {
      t: 'deeper',
      title: 'Why age: years looks backwards',
      blocks: [
        {
          t: 'md',
          md: `The pattern mirrors an object. In \`{ age: 21 }\` the value stands right of the colon. In the pattern, too, the right side is **where the value goes**: \`{ age: years }\`. And \`{ age }\` is short for \`{ age: age }\`.

Defaults jump in for \`undefined\` only. Data from a server often says \`null\` for "nothing". For that, write \`city ?? "Pune"\` afterwards.

If the names exist already, put brackets around the whole line: \`({ a, b } = pair);\`. Otherwise the \`{\` would begin a block.

One or two levels are pleasant to read. For more, take it apart in two lines.

Read more: [Destructuring](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Destructuring#object_destructuring) on MDN. Flanagan, *JavaScript: The Definitive Guide*, chapter 3. Simpson, *You Don't Know JS Yet: Get Started*.`,
        },
      ],
    },
  ],
}

const spread: Page = {
  id: 'spread',
  title: 'Together with three dots',
  summary: 'Copy, add and replace, without touching the original.',
  blocks: [
    {
      t: 'start',
      title: 'The house rules, then your own',
      scene: 'A hostel gives every guest the same sheet of rules. You copy the sheet and write your own changes at the bottom. What stands lower counts.',
      before: 'Without the dots, you make an empty object and copy field after field in a loop.',
      trouble: 'It is long, one field is soon forgotten, and changing the original instead is tempting.',
      idea: 'Three dots **pour everything out** into a new object or array. What comes **later wins**.',
      like: [
        ['page', 'The sheet for everybody', '`...defaults`'],
        ['pencil', 'Your changes below it', '`...mine`'],
        ['copy', 'A sheet of your own', 'the new object'],
      ],
      terms: [
        ['Spread', 'Three dots on the right side: all items or fields, one after the other.'],
        ['Shallow copy', 'A copy of the first level only. What lies deeper is shared.'],
      ],
    },
    { t: 'viz', algo: 'pl-js-des-story-rules', caption: 'The house’s own sheet stays clean. Change something that is not on it: pool.' },
    {
      t: 'reason',
      steps: [
        ['What does each guest need?', 'All the rules of the house, with one or two changes of their own.'],
        ['Why not write on the house’s sheet?', 'The next guest would read my changes. That sheet belongs to everybody.'],
        ['Must I write all the rules out again?', 'By hand, yes, and one is soon forgotten. I would rather have the whole sheet copied at once.'],
        ['Where do I put my changes?', 'Below the copied rules. Whoever reads from top to bottom takes the last word on each point.'],
        ['What if I put them on top?', 'Then the house’s rule comes later and wins, and my change is gone.'],
        ['How do I say “copy it all in here”?', 'With three dots in a new object: `{ ...rules, quiet: 23 }`. The dots are called **spread**.'],
      ],
    },
    { t: 'viz', algo: 'pl-js-des-spread', caption: 'Then let base come last. My size is gone.' },
    { t: 'syntax', id: 'dots', title: 'A new one from old ones' },
    {
      t: 'recipe',
      title: 'How to change a copy',
      steps: [
        ['Open a new `{ }` or `[ ]`.', 'This is the new object. The old one is not touched.'],
        ['Pour the old one in first: `...user`.', 'All its fields are there now.'],
        ['Then write what is different: `age: 31`.', 'The later one wins, so this replaces the old age.'],
        ['For a field one level down, do the same there.', 'The dots copy one level. Deeper objects are shared by both.'],
      ],
    },
    {
      t: 'lab',
      id: 'one-level',
      title: 'How deep does it copy?',
      ask: {
        q: 'What is printed?',
        options: ['tea 1', 'tea 2', 'cake 2'],
        miss: ['The tags are shared: they lie one level deeper.', '', 'The name lies in the outer object, and b has its own one.'],
        answer: 1,
        why: 'The dots copy one level. name is separate, but both objects point to the same tags.',
      },
    },
    {
      t: 'worked',
      title: 'What is copied, and what is shared?',
      goal: 'Change the name and the tags of the copy, then look at the original.',
      lab: 'one-level',
      rows: [
        { do: 'One object, with a list inside.', now: { 'a.name': 'tea', 'a.tags': "['hot']" } },
        { do: 'The dots copy both fields. The field `tags` is only an arrow to the list.', now: { 'a.name': 'tea', 'a.tags': "['hot']", 'b.name': 'tea', 'b.tags': 'the same list' } },
        { do: 'The copy gets a new name. That is a field of its own.', now: { 'a.name': 'tea', 'a.tags': "['hot']", 'b.name': 'cake', 'b.tags': 'the same list' } },
        { do: 'Push into the list. There is one list, so both see it.', now: { 'a.name': 'tea', 'a.tags': "['hot', 'sweet']", 'b.name': 'cake', 'b.tags': 'the same list' } },
        { do: 'Print the name of `a`.', out: 'tea' },
        { do: 'Print how many tags `a` has.', out: '2' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Who works today?',
          ask: 'In the morning Om and Ila, in the evening Raj, and Eva between them. Make one list.',
          work: [
            'Open a new array and pour the morning in: Om, Ila.',
            'Then write Eva.',
            'Then pour the evening in: Raj.',
          ],
          answer: '`[...morning, "Eva", ...evening]`: Om, Ila, Eva, Raj. The two old lists are untouched.',
        },
        {
          title: 'The wrong one last',
          ask: 'My size is 20, and base has 14. Now base is poured in last. Which size counts?',
          algo: 'pl-js-des-spread',
          input: { o: 'base', s: '20' },
          answer: '14. The font stays, because base has none to replace it.',
        },
        {
          title: 'Nothing to pour',
          ask: 'A new user has no settings yet: `saved` is `null`. What do `{ ...saved, size: 14 }` and `[...saved]` do?',
          work: [
            'In curly brackets, `null` is treated as having no fields.',
            'So the new object has only the size.',
            'In square brackets, something is needed that can be walked over. `null` can’t be.',
          ],
          answer: '`{ size: 14 }`, but a TypeError for the array.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['React', 'The state of a page is replaced, never changed: `{ ...person, name: "Om" }`.'],
        ['Settings', 'Defaults first, then what this user has chosen.'],
      ],
      avoid: [
        'The data is several levels deep and all of it must be separate. Use `structuredClone`.',
        'Adding one item in a long loop. Each copy walks through everything: `push` does not.',
      ],
    },
    { t: 'breakit', id: 'order', title: 'One year older', say: 'It should print { name: \'Om\', age: 31 }.' },
    {
      t: 'recap',
      mistakes: [
        ['Pouring an array into an object: `{ ...xs }`.', 'An object with the fields 0, 1, 2.', 'Use square brackets for arrays: `[...xs]`.'],
        ['Writing `[xs, 4]` without the dots.', 'An array with an array inside.', 'Write `[...xs, 4]`.'],
      ],
      points: [
        '`[...a, ...b]` joins, `{ ...a }` copies.',
        'The later field wins, so write changes last.',
        'The copy is one level deep.',
        'The original stays as it was.',
      ],
    },
    {
      t: 'make',
      id: 'cart',
      title: 'A cart that is never changed',
      task: 'Write `add(cart, name)`: a **new** array in which this item has one more in `qty`. If it is not there, it comes at the end with 1. Neither the old array nor the objects in it may change.',
      tests: [
        { input: 'tea\n', output: 'tea 2, milk 1\nbefore: tea 1, milk 1\n' },
        { input: 'rice\n', output: 'tea 1, milk 1, rice 1\nbefore: tea 1, milk 1\n' },
      ],
      hints: ['Is it there? `cart.some((x) => x.name === name)`.', 'New item: `[...cart, { name, qty: 1 }]`.', 'One more: `map`, and for the right one `{ ...item, qty: item.qty + 1 }`.'],
      slips: [
        { id: 'shared', out: ['tea 2, milk 1\nbefore: tea 2, milk 1\n', 'tea 1, milk 1, rice 1\nbefore: tea 1, milk 1\n'], say: 'The old cart says 2 as well. A new array still points to the old objects: copy the item, too.' },
        { id: 'twice', out: ['tea 1, milk 1, tea 1\nbefore: tea 1, milk 1\n', 'tea 1, milk 1, rice 1\nbefore: tea 1, milk 1\n'], say: 'Tea stands there twice. If the item is there already, raise its number.' },
        { id: 'order', out: ['tea 1, milk 1\nbefore: tea 1, milk 1\n', 'tea 1, milk 1, rice 1\nbefore: tea 1, milk 1\n'], say: 'The number of tea has not changed. Is the new qty written before the old one is poured in?' },
      ],
    },
    { t: 'check', ids: ['jsds-sp-last', 'jsds-sp-string', 'jsds-sp-deep'] },
    {
      t: 'deeper',
      title: 'Why not simply change it?',
      blocks: [
        {
          t: 'md',
          md: `React and similar libraries ask "is it the same object as before?" to find out whether something must be drawn again. If you change the old object, the answer is yes, and nothing happens. A new object says: look here.

It also makes "undo" easy, because the old state is still there.

The price: each \`...\` copies all fields or items. Inside a loop over a large list, that adds up. There, change an object that is all your own.

\`{ ...null }\` is \`{}\`, without an error. \`[...null]\` is an error, because null cannot be walked over. So \`{ ...(vip && { gift: true }) }\` adds a field only when vip is true.

Read more: [Spread syntax](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Spread_syntax) on MDN, [Updating objects in state](https://react.dev/learn/updating-objects-in-state) in the React docs. Flanagan, *JavaScript: The Definitive Guide*, chapter 6.`,
        },
      ],
    },
  ],
}

const functions: Page = {
  id: 'functions',
  title: 'In the brackets of a function',
  summary: 'Any number of arguments, or named ones with defaults.',
  blocks: [
    {
      t: 'start',
      title: 'Say only what is special',
      scene: 'You order tea. Small and hot is usual, so you say nothing about it. You speak up only when you want it cold.',
      before: 'Without it, a function takes all its settings in a fixed order: `tea("chai", "small", false, true)`.',
      trouble: 'Nobody can read what the `false` means, and to change the last one you must write all before it.',
      idea: 'Give the settings **by name**, in one object. Each has a **default**, so the caller says only what is different.',
      like: [
        ['cup', 'Chai, please', 'the first argument'],
        ['form', '“But cold”', '`{ hot: false }`'],
        ['checked', 'Small, as usual', 'the default `size = "small"`'],
      ],
      terms: [
        ['Argument', 'A value you give to a function when you call it.'],
        ['Default', 'The value taken when the caller gives none.'],
      ],
    },
    { t: 'viz', algo: 'pl-js-des-story-tea', caption: 'Say nothing at all, and you still get a tea. Then ask for a big one.' },
    {
      t: 'reason',
      steps: [
        ['What does the tea seller need to know?', 'Which tea, how large, and hot or cold.'],
        ['What do most people say?', 'Only which tea. Everything else is as usual, and the seller knows what is usual.'],
        ['What if I had to say it all, in a fixed order?', '“Chai, small, no, yes.” Nobody understands the “no”, and to change the last word I must say all the others.'],
        ['How do I speak up in a café?', 'I name what is different: “but cold”. The name says what I mean, so the order does not matter.'],
        ['Who keeps what is usual?', 'The seller, once, for all customers. Not every customer again and again.'],
        ['How does a function do that?', 'It takes **one object with named options** and takes it apart at once, each with a **default**.'],
      ],
    },
    { t: 'viz', algo: 'pl-js-des-rest', caption: 'One array goes out, and another one arrives.' },
    { t: 'syntax', id: 'options', title: 'Arguments with names' },
    {
      t: 'recipe',
      title: 'How to write a function with options',
      steps: [
        ['Put what is always needed first, as normal parameters.', '`tea("chai")` should read by itself.'],
        ['Take the rest apart in curly brackets.', 'The caller writes the names, in any order.'],
        ['Give each option a default.', 'What the caller leaves out has a sensible value.'],
        ['Write `= {}` after the pattern.', 'When no object comes at all, there is still something to take apart.'],
      ],
    },
    {
      t: 'lab',
      id: 'defaults',
      title: 'What did the caller leave out?',
      ask: {
        q: 'What is printed first?',
        options: ['tea small true', 'tea undefined true', 'tea small false'],
        miss: ['', 'size has a default, and the caller did not give it.', 'hot is true unless the caller says otherwise.'],
        answer: 0,
        why: 'Both have a default, so an empty object is enough. The second call names only what is different.',
      },
    },
    {
      t: 'worked',
      title: 'Three orders',
      goal: 'Which defaults are used in each call?',
      lab: 'defaults',
      rows: [
        { do: 'Tea with an empty object. Neither field is there, so both defaults are used.', now: { what: 'tea', size: 'small', hot: 'true' }, out: 'tea small true' },
        { do: 'Milk with `hot: false`. Only the size comes from the default.', now: { what: 'milk', size: 'small', hot: 'false' }, out: 'milk small false' },
        { do: 'Soup without any object. `= {}` steps in, and then both defaults.', now: { what: 'soup', size: 'small', hot: 'true' }, out: 'soup small true' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A single price',
          ask: '`bill("Om", ...[5])`: what does `prices` hold in the function?',
          algo: 'pl-js-des-rest',
          input: { xs: '5' },
          answer: '`[ 5 ]`. Also a single value comes in an array.',
        },
        {
          title: 'Setting an alarm',
          ask: '`alarm(time, { days = 1, sound = "bell" } = {})` is called as `alarm("6:30", { sound: "bird" })`. What does each name hold?',
          work: [
            '`time` is the first argument: 6:30.',
            '`days` was not named, so it takes its default: 1.',
            '`sound` was named: bird.',
          ],
          answer: '6:30, 1 and bird. The caller said only what is different.',
        },
        {
          title: 'The largest of nothing',
          ask: 'What does `Math.max(...[])` give?',
          work: [
            'The dots spread an empty array, so no argument arrives.',
            '`Math.max()` starts from the smallest there is and meets nothing larger.',
          ],
          answer: '`-Infinity`. Ask for `xs.length` first if the array may be empty.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['`fetch`', '`fetch(url, { method: "POST" })`: the address first, then an object with only what you need.'],
        ['Any number of values', '`Math.max(...xs)` gives an array to a function that wants single numbers.'],
      ],
      avoid: [
        'There are one or two clear arguments, such as `add(a, b)`. An object only makes that longer.',
      ],
    },
    { t: 'breakit', id: 'largest', title: 'The largest number', say: 'It should print 9.' },
    {
      t: 'recap',
      mistakes: [
        ['Giving `null` instead of nothing.', 'A TypeError: the default `= {}` helps only for `undefined`.', 'Leave the argument out, or pass `{}`.'],
        ['Mistyping an option: `{ hott: false }`.', 'No error. The default is used.', 'Look at the spelling first when an option seems to do nothing.'],
      ],
      points: [
        '`...names` in a function gathers all arguments into an array.',
        '`f(...xs)` spreads an array into single arguments.',
        'Options go into one object, each with a default.',
        '`= {}` at the end makes the object itself optional.',
      ],
    },
    { t: 'arrange', id: 'tagged', title: 'First one, then the others', goal: 'Print the title, then how many tags came with it: Holi 3.' },
    {
      t: 'make',
      id: 'line',
      title: 'Draw a line',
      task: 'Write `line(length, { char, ends })`, which gives a line of `char`, with `ends` once on each side. Without them: `-` for char, and nothing for ends. `line(5)` alone must work, too.',
      tests: [
        { input: '5\n', output: '-----\n=====\n|-----|\n+*****+\n' },
        { input: '2\n', output: '--\n==\n|--|\n+**+\n' },
      ],
      hints: ['Defaults stand inside the pattern: `{ char = "-", ends = "" }`.', 'For a call without options, the whole pattern needs one: `= {}`.', '`char.repeat(length)` draws the middle.'],
      slips: [
        { id: 'no-empty', out: [{ stops: 'undefined' }, { stops: 'undefined' }], say: 'line(5) stops with an error: no options came, and there is nothing to take apart. Give the whole pattern = {}.' },
        { id: 'inside', out: ['-----\n=====\n|---|\n+***+\n', '--\n==\n||\n++\n'], say: 'With ends, the middle is too short. length counts only the middle part.' },
      ],
    },
    { t: 'check', ids: ['jsds-fu-dots', 'jsds-fu-last', 'jsds-fu-named'] },
    {
      t: 'deeper',
      title: 'What stood there before: arguments',
      blocks: [
        {
          t: 'md',
          md: `Older code uses \`arguments\`, which every function has except arrow functions. It looks like an array, but has no \`map\` and no \`filter\`. \`...rest\` is a real array, and it stands in the first line, where a reader sees it.

An object as last parameter pays off from about three arguments on, and always for true and false: \`draw(5, true, false)\` says nothing to the reader, \`draw(5, { filled: true })\` does.

Defaults are worked out at **each call**, not once. So \`(list = [])\` gives every call its own new array. In Python the same line shares one list.

Spreading a very long array into a call can fail: each item becomes an argument, and there is a limit. For the largest of a million numbers, use a loop or reduce.

Read more: [Rest parameters](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/rest_parameters) and [Default parameters](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/Default_parameters) on MDN. Flanagan, *JavaScript: The Definitive Guide*, chapter 8. Haverbeke, [*Eloquent JavaScript*](https://eloquentjavascript.net/04_data.html), chapter 4.`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [arrays, objects, spread, functions]
