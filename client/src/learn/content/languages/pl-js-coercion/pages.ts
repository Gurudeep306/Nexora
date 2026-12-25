import type { Page } from '@/learn/types'

/* == and ===: the shared words. The JavaScript is in in/js.ts. */

const plus: Page = {
  id: 'plus',
  title: 'Add or glue?',
  summary: 'One text is enough, and + no longer adds.',
  blocks: [
    {
      t: 'start',
      title: 'Four, or twenty-two?',
      scene: 'Two signs each show a 2. Are they numbers to add up, or signs to hang side by side? One person says 4, the other says 22.',
      before: 'Without converting, you take what a form or a file gives you, and calculate with it.',
      trouble: 'What people type arrives as **text**. `"5" + 2` is `"52"`, and no error warns you.',
      idea: '`+` has two jobs: it **adds numbers** and **glues texts**. One text is enough, and it glues. So make numbers **first**.',
      like: [
        ['calculator', 'Add them up', '`5 + 2` is 7'],
        ['link', 'Hang them side by side', '`"5" + 2` is `"52"`'],
        ['door', 'Check at the entrance', '`Number(text)`'],
      ],
      terms: [
        ['Coercion', 'JavaScript turns a value into another kind by itself.'],
        ['NaN', '“Not a number”: the result when a calculation makes no sense.'],
      ],
    },
    { t: 'viz', algo: 'pl-js-coe-story-signs', caption: 'Two people, the same signs. Try 1 and 5.' },
    {
      t: 'reason',
      steps: [
        ['Why do both people think they are right?', 'Each has a good way to read the signs. One counts, the other hangs them side by side. Nobody said which one is wanted.'],
        ['What would you have to ask them?', '“Is this an amount, or is it something written?” An amount can be added. Written things can only be put next to each other.'],
        ['Can you see it in the sign itself?', 'Not in the shape: a 2 looks the same in both cases. In a program you see it by the quotes: `2` or `"2"`.'],
        ['Who decides, if nobody asks?', 'JavaScript does, by a fixed rule. With one text next to `+`, it hangs them side by side. Both can be written, but not both can be added.'],
        ['So where should I decide?', 'At the entrance, once: what comes in is made an amount right there. This turning is called **conversion**, and `Number(text)` does it.'],
      ],
    },
    { t: 'viz', algo: 'pl-js-coe-plus', caption: 'Then put the text first.' },
    { t: 'syntax', id: 'convert', title: 'Convert it yourself' },
    {
      t: 'recipe',
      title: 'How to take in a number',
      steps: [
        ['Convert it where it comes in: `const n = Number(text)`.', 'Then all the rest of the program has real numbers.'],
        ['Treat an empty text on its own.', '`Number("")` is 0, and that is rarely what was meant.'],
        ['Check with `Number.isNaN(n)`.', 'NaN equals nothing, not even itself, so `===` can’t find it.'],
        ['Calculate, and glue only when you print.', 'By then it does not matter any more.'],
      ],
    },
    {
      t: 'lab',
      id: 'divide',
      title: 'Only the + is special',
      ask: {
        q: 'What is printed?',
        options: ['3 8', '3 62', '62 62'],
        miss: ['Both are texts, and + glues texts.', '', 'There is no way to glue with /.'],
        answer: 1,
        why: '- * and / know only numbers, so they convert. + knows texts as well, and texts win.',
      },
    },
    {
      t: 'worked',
      title: 'The same texts, two signs',
      goal: 'Six and two, both as texts.',
      lab: 'divide',
      rows: [
        { do: '`"6" / "2"`: division knows only numbers. Both are converted, and 6 / 2 is 3.' },
        { do: '`"6" + "2"`: plus knows texts, too. Both are texts, so they are glued: 62.' },
        { do: 'Print both.', out: '3 62' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Nothing, and then a text',
          ask: 'What becomes of `7 + null + "5"`? Go from left to right.',
          algo: 'pl-js-coe-plus',
          input: { e: '7 + null + "5"' },
          answer: '`"75"`. First two that can be added: 7 and null, which counts as 0. Then a text comes, and it glues.',
        },
        {
          title: 'The total of a form',
          ask: 'A form gives `"250"` for the price and `"40"` for the delivery. The page shows 25040. What went wrong, and where?',
          work: [
            'Both fields give text, although only digits were typed in.',
            'Text plus text is glued: `"25040"`.',
            'Turn both into numbers where they come in: 250 and 40.',
          ],
          answer: '`Number("250") + Number("40")` is 290.',
        },
        {
          title: 'Only one of the two is converted',
          ask: 'Somebody repairs it with `Number("250") + "40"`. Is it enough?',
          work: [
            'On the left stands the number 250 now.',
            'On the right there is still a text.',
            'One text is enough: glue.',
          ],
          answer: 'No, it is still `"25040"`. Both sides must be numbers.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Input fields on a page', '`input.value` is always a text, also when the field is for numbers.'],
        ['Settings of a server', 'In Node, `process.env.PORT` is a text.'],
      ],
      avoid: [
        'The digits are no amount, such as a phone number or a PIN. Leave it as text: `Number("007")` is 7.',
      ],
    },
    { t: 'breakit', id: 'sum', title: 'Three and four', say: 'It should print 7.' },
    {
      t: 'recap',
      mistakes: [
        ['Asking `n === NaN`.', 'Always false.', '`Number.isNaN(n)`.'],
        ['Using `parseInt` to check input.', '`parseInt("4x", 10)` is 4, as if all were fine.', '`Number("4x")` is NaN: it looks at the whole text.'],
      ],
      points: [
        'One text next to `+`, and it glues.',
        '`-`, `*` and `/` convert to numbers.',
        'Convert once, where the value comes in.',
        '`Number.isNaN` finds what is no number.',
      ],
    },
    {
      t: 'make',
      id: 'double',
      title: 'Is this really a number?',
      task: 'Print twice the number for each line. If the line is not a number from beginning to end, print `no`. An empty line is not a number either.',
      tests: [
        { input: '42\n4x\n\n-7.5\n', output: '84\nno\nno\n-15\n' },
        { input: 'abc\n0\n', output: 'no\n0\n' },
      ],
      hints: ['`Number("4x")` gives NaN, and `parseFloat("4x")` gives 4.', '`Number.isNaN(n)` asks for NaN.', 'An empty text becomes 0. Ask for it before you convert.'],
      slips: [
        { id: 'empty', out: ['84\nno\n0\n-15\n', 'no\n0\n'], say: 'The empty line became 0. Number("") is 0, so treat it first.' },
        { id: 'half', out: ['84\n8\nno\n-15\n', 'no\n0\n'], say: 'parseFloat stops at the x and is content with the 4. Number looks at the whole text.' },
        { id: 'zero', out: ['84\nno\nno\n-15\n', 'no\nno\n'], say: '0 is a good number, but it counts as false. Ask for NaN, not with !n.' },
      ],
    },
    { t: 'check', ids: ['jsco-pl-order', 'jsco-pl-minus', 'jsco-pl-pairs'] },
    {
      t: 'deeper',
      title: 'Where the texts come from',
      blocks: [
        {
          t: 'md',
          md: `Everything that comes from outside is a text: a form field, a line of input, a part of an address. Convert it **once**, where it comes in. From then on, every variable has the kind its name promises.

\`Number(x)\` is strict, \`parseInt(x, 10)\` takes the digits at the beginning: good for "42px". \`+x\` is short for \`Number(x)\`, and easy to overlook.

NaN means "not a number", and its kind is "number". It is the only value that does not equal itself, so ask with \`Number.isNaN(x)\`. It spreads: every sum with NaN in it is NaN.

Template texts, with \`\${n}\` in them, always make a text. There, nothing can go wrong with the +.

Read more: [Addition](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Addition) on MDN. Haverbeke, [*Eloquent JavaScript*](https://eloquentjavascript.net/01_values.html), chapter 1. Flanagan, *JavaScript: The Definitive Guide*, chapter 3. Simpson, *You Don't Know JS: Types & Grammar*, chapter 4.`,
        },
      ],
    },
  ],
}

const loose: Page = {
  id: 'loose',
  title: 'Two signs or three?',
  summary: '== converts first and compares then. === only compares.',
  blocks: [
    {
      t: 'start',
      title: 'Compared after an exchange',
      scene: 'Somebody says: my 90 are the same as your 90. But one means rupees and the other yen. To compare, you must first agree on one.',
      before: '`==` exchanges by itself. Some of these conversions were added early, because testers asked for them.',
      trouble: 'Its rules are long and surprising: `"" == 0` is true, `null == 0` is false. They led to many bugs.',
      idea: '**`===` exchanges nothing**: another kind means not equal. If you want to convert, do it **yourself**, where everybody sees it.',
      like: [
        ['scale', 'Same currency, same amount', '`a === b`'],
        ['swap', 'Exchanged without telling you', '`a == b`'],
        ['pencil', 'Exchange it yourself, then compare', '`Number(a) === b`'],
      ],
      terms: [
        ['Type', 'The kind of a value: text, number, boolean, object and so on.'],
        ['Strict', '`===` compares kind and value.'],
      ],
    },
    { t: 'viz', algo: 'pl-js-coe-story-money', caption: 'One friend changes the money without a word. Now ask the strict one.' },
    {
      t: 'reason',
      steps: [
        ['Can I say whether 90 and 180 are the same?', 'As numbers, no. As money, I can’t say yet. First I must know which money it is.'],
        ['What are the two ways to go on?', 'Say “different money, so not the same”, and stop. Or change one into the other, and then compare.'],
        ['What is bad about changing it silently?', 'You get a yes, and don’t see that something was changed. Next time the rate is another one, and nobody knows why the answer is.'],
        ['How would a careful person do it?', 'They say aloud: “I change your rupees into yen now.” Then they compare. Everybody can check both steps.'],
        ['How is this said in JavaScript?', '**`===`** never changes anything. **`==`** changes silently. The careful way is `Number(a) === b`.'],
      ],
    },
    { t: 'viz', algo: 'pl-js-coe-loose', caption: 'Then compare null with 0, and "" with 0.' },
    { t: 'syntax', id: 'equal', title: 'Ways to ask' },
    {
      t: 'recipe',
      title: 'How to compare',
      steps: [
        ['Write `===`, always.', 'One rule, and nothing to remember.'],
        ['If the kinds differ, convert one of them before.', 'The reader sees what is compared.'],
        ['To ask “null or undefined?”, `x == null` is fine.', 'This is the one short form that many teams allow.'],
        ['Found an old `==`? Look at both kinds before you change it.', 'Somebody may rely on the conversion.'],
      ],
    },
    {
      t: 'lab',
      id: 'chain',
      title: 'Equal, and equal, and not equal',
      ask: {
        q: 'What is printed?',
        options: ['true true true', 'true true false', 'false false false'],
        miss: ['The last one has a text on both sides. Texts are compared as texts.', '', '== turns each text into a number when it meets a 0.'],
        answer: 1,
        why: 'Both equal 0, but not each other. With == you cannot conclude anything from one step to the next.',
      },
    },
    {
      t: 'worked',
      title: 'Three comparisons in a circle',
      goal: 'If a equals b, and b equals c, does a equal c?',
      lab: 'chain',
      rows: [
        { do: '`"" == 0`: text and number. The empty text becomes 0, and 0 equals 0: true.' },
        { do: '`"0" == 0`: the text becomes the number 0: true.' },
        { do: '`"" == "0"`: both are texts, nothing is converted. They differ: false.' },
        { do: 'Print all three.', out: 'true true false' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Null and zero',
          ask: 'Nothing and zero look alike. Does `==` think so, too?',
          algo: 'pl-js-coe-loose',
          input: { a: 'null', b: '0' },
          answer: '`false` with both. For `==`, null is equal only to null and undefined.',
        },
        {
          title: 'The question of the ticket machine',
          ask: 'The age comes from a form as `"18"`. The program asks `age === 18`. What does it say to somebody who is 18?',
          work: [
            'On the left is a text, on the right a number.',
            '`===` changes nothing. Two kinds: not equal.',
            'The machine says no, although the age is right.',
          ],
          answer: '`false`. Convert first: `Number(age) === 18`.',
        },
        {
          title: 'Two carts with the same things',
          ask: '`{ tea: 2 } === { tea: 2 }`. And with two signs?',
          work: [
            'Each pair of braces makes a new object.',
            'For objects, both ways ask: is it the very same one?',
            'They are of the same kind already, so `==` changes nothing either.',
          ],
          answer: '`false`, both times. Compare the fields instead.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Every comparison you write', 'Checkers such as ESLint have a rule, `eqeqeq`, that asks for `===`.'],
        ['Reading old code', 'There you will meet `==`, and must know what it does.'],
      ],
      avoid: [
        'Two objects with the same contents. `===` and `==` both say false: compare their fields.',
      ],
    },
    { t: 'breakit', id: 'three', title: 'Is it three?', say: 'It should print yes.' },
    {
      t: 'recap',
      mistakes: [
        ['Writing one sign: `if (x = 3)`.', 'x is 3 now, and the answer is always yes.', 'Three signs to compare.'],
        ['Expecting `null == 0` to be true, because `null >= 0` is.', 'It is false: with `==`, null equals only null and undefined.', 'Ask for null first.'],
      ],
      points: [
        '`===`: same kind and same value.',
        '`==` converts first, by long rules.',
        '`x == null` asks for null or undefined.',
        'Convert yourself, then compare.',
      ],
    },
    {
      t: 'make',
      id: 'own',
      title: 'Your own ==',
      task: 'Write `loose(a, b)` without using `==`. Same kind, or both null: compare with `===`. Otherwise null equals nothing. In all other cases, turn both into numbers and compare those.',
      tests: [
        { input: '[1,"1"]\n[true,"1"]\n[null,0]\n["01","1"]\n', output: 'true\ntrue\nfalse\nfalse\n' },
        { input: '["",0]\n[null,null]\n[false,null]\n', output: 'true\ntrue\nfalse\n' },
      ],
      hints: ['`typeof a === typeof b` asks for the same kind.', '`typeof null` is "object". Here nothing else has that kind.', 'At the end: `return Number(a) === Number(b);`'],
      slips: [
        { id: 'null', out: ['true\ntrue\ntrue\nfalse\n', 'true\ntrue\ntrue\n'], say: 'null was turned into 0. Before you convert, treat null.' },
        { id: 'strict', out: ['false\nfalse\nfalse\nfalse\n', 'false\ntrue\nfalse\n'], say: 'That is ===. If the kinds differ, convert first.' },
        { id: 'always', out: ['true\ntrue\nfalse\ntrue\n', 'true\ntrue\nfalse\n'], say: '"01" and "1" are both texts, and different ones. Convert only when the kinds differ.' },
      ],
    },
    { t: 'check', ids: ['jsco-lo-null', 'jsco-lo-true', 'jsco-lo-pick'] },
    {
      t: 'deeper',
      title: 'The rules, in full',
      blocks: [
        {
          t: 'md',
          md: `\`a == b\`, from top to bottom:

1. Same kind? Compare as \`===\` does.
2. null and undefined? Equal to each other, to nothing else.
3. A boolean? It becomes a number. Start again.
4. A number and a text? The text becomes a number.
5. An object and something simple? The object is asked for a value. Start again.
6. Otherwise: false.

That is why \`"yes" == true\` is false: true becomes 1, and "yes" becomes NaN.

Use \`===\` everywhere. One exception is common and fine: \`x == null\` is true for null **and** undefined.

\`<\` and \`>\` convert as well, and there is no strict form of them. Two texts are compared letter by letter, so \`"10" < "9"\` is true.

Read more: [IsLooselyEqual](https://tc39.es/ecma262/#sec-islooselyequal) in the language standard, [Equality comparisons](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Equality_comparisons_and_sameness) on MDN. Simpson, *You Don't Know JS: Types & Grammar*, chapter 4. Flanagan, *JavaScript: The Definitive Guide*, chapter 4.`,
        },
      ],
    },
  ],
}

const truthy: Page = {
  id: 'truthy',
  title: 'Nothing, or a zero?',
  summary: 'Six values count as false. A reserve value should not replace a real 0.',
  blocks: [
    {
      t: 'start',
      title: '“No sugar” is an answer',
      scene: 'The waiter asks: “How much sugar?” You say: “Zero.” That is an answer. Bringing two spoons, “because nothing was said”, would be wrong.',
      before: 'Earlier, a reserve value was usually written with `||`: `size || 50`.',
      trouble: '`||` cannot tell zero from nothing. Somebody chooses 0, and gets 50.',
      idea: 'Ask the right question. **`??`** steps in only when **nothing is there**. `||` steps in for everything that **counts as false**.',
      like: [
        ['cup', '“Zero, please”', '`0`: a real value'],
        ['question', 'No answer at all', '`null` or `undefined`'],
        ['person', 'The waiter decides only then', '`sugar ?? 2`'],
      ],
      terms: [
        ['Falsy', 'Counts as false in a condition: false, 0, `""`, null, undefined, NaN.'],
        ['Truthy', 'Everything else, also `"0"`, `[]` and `{}`.'],
      ],
    },
    { t: 'viz', algo: 'pl-js-coe-story-sugar', caption: 'Watch the guest who says zero. Then send the other waiter.' },
    {
      t: 'reason',
      steps: [
        ['How many different answers can a guest give?', 'A number of spoons, also zero. Or no answer at all, because the guest did not hear the question.'],
        ['What do zero and no answer have in common?', 'In both cases you see no sugar on the paper. That is why a hurried waiter mixes them up.'],
        ['Why does it matter?', '“Zero” is a wish. Whoever brings two spoons ignores it. Silence is no wish, so the usual two are fine.'],
        ['What must the good waiter ask himself?', 'Not “is there any sugar on it?”, but “did the guest say something?” These are two questions.'],
        ['Which sign asks which question?', '**`||`** asks “does it count as something?”, and 0 does not. **`??`** asks “is anything there at all?”, and 0 is.'],
      ],
    },
    { t: 'viz', algo: 'pl-js-coe-or', caption: 'Then try "0", and null.' },
    { t: 'syntax', id: 'false-ones', title: 'What counts as false' },
    {
      t: 'recipe',
      title: 'Which reserve?',
      steps: [
        ['Ask: are 0, an empty text or false real answers here?', 'For amounts, texts and switches, they usually are.'],
        ['If yes, take `??`.', 'It looks only for null and undefined.'],
        ['If an empty text should count as missing, take `||`.', 'A name of no letters, for example.'],
        ['To fill in only what is missing: `x ??= 5`.', 'What is there stays.'],
      ],
    },
    {
      t: 'lab',
      id: 'boolean',
      title: 'Three candidates',
      ask: {
        q: 'What is printed?',
        options: ['false false false', 'true true false', 'true false false'],
        miss: ['Only the third one is on the list.', '', 'An empty array is an object, and every object counts as true.'],
        answer: 1,
        why: '"0" is a text with one character. [] is an object. Only the empty text counts as false.',
      },
    },
    {
      t: 'worked',
      title: 'Three values, one question',
      goal: 'Does it count as true or as false?',
      lab: 'boolean',
      rows: [
        { do: '`"0"` is a text with one character. Only the empty text is falsy: true.' },
        { do: '`[]` is an object, even with nothing in it: true.' },
        { do: '`""` is the empty text: false.' },
        { do: 'Print all three.', out: 'true true false' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A zero in quotes',
          ask: 'Now v is `"0"`, a text with one character. Who brings the 5?',
          algo: 'pl-js-coe-or',
          input: { v: '"0"' },
          answer: 'Nobody. A text that is not empty counts as true, so both keep the `"0"`.',
        },
        {
          title: 'The number of children',
          ask: 'A form stores `children: 0`. The page prints `user.children || "not said"`. What does it print, and what should it?',
          work: [
            '0 counts as false, so `||` goes on to the right.',
            'It prints “not said”, though the person did say it.',
            '`??` looks only for null and undefined. 0 is neither.',
          ],
          answer: 'It prints `not said`. With `??` it prints 0.',
        },
        {
          title: 'A name of no letters',
          ask: 'Somebody leaves the field for the name empty and sends `""`. Which sign gives `"guest"`?',
          work: [
            '`"" ?? "guest"`: something is there, a text. It stays empty.',
            '`"" || "guest"`: the empty text counts as false.',
            'Here an empty text means “missing”, so this is what we want.',
          ],
          answer: '`||` this time. First ask what an empty value means.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Settings', '`volume ?? 50` lets somebody choose 0.'],
        ['Short questions', '`if (name)` asks whether a name was typed in.'],
      ],
      avoid: [
        'You ask if a list is empty. `if (xs)` is always yes: write `xs.length === 0`.',
      ],
    },
    { t: 'breakit', id: 'volume', title: 'The sound is off', say: 'It should print 0.' },
    {
      t: 'recap',
      mistakes: [
        ['Mixing `??` and `||` without brackets.', 'A SyntaxError.', 'Say what you mean: `(a || b) ?? c`.'],
        ['Using `??` after a calculation: `Number(x) ?? 0`.', 'NaN stays: it is not null.', 'Check with `Number.isNaN`.'],
      ],
      points: [
        'Six values count as false, all others as true.',
        '`a || b`: b for all six.',
        '`a ?? b`: b only for null and undefined.',
        '`"0"`, `[]` and `{}` count as true.',
      ],
    },
    { t: 'arrange', id: 'clean', title: 'Throw out the empty ones', goal: 'Keep only the words: [ \'tea\', \'milk\' ].' },
    {
      t: 'make',
      id: 'settings',
      title: 'Fill in what is missing',
      task: 'Each line holds settings as JSON. Where a value is missing or `null`, use the default: size 14, name `guest`, dark `true`. A 0, an empty text and `false` are real choices and stay.',
      tests: [
        { input: '{"size":0,"name":"","dark":false}\n{"size":null}\n', output: 'size=0 name= dark=false\nsize=14 name=guest dark=true\n' },
        { input: '{"name":"Om","dark":null}\n', output: 'size=14 name=Om dark=true\n' },
      ],
      hints: ['Which sign takes the right side only for null and undefined?', '`const size = s.size ?? 14;`', 'The same for the other two.'],
      slips: [
        { id: 'or', out: ['size=14 name=guest dark=true\nsize=14 name=guest dark=true\n', 'size=14 name=Om dark=true\n'], say: 'In the first line, everything was chosen on purpose. || throws 0, "" and false away.' },
        { id: 'pattern', out: ['size=0 name= dark=false\nsize=null name=guest dark=true\n', 'size=14 name=Om dark=null\n'], say: 'null is still there. A default in the pattern jumps in for undefined only.' },
      ],
    },
    { t: 'check', ids: ['jsco-tr-list', 'jsco-tr-and', 'jsco-tr-if'] },
    {
      t: 'deeper',
      title: 'They give back values, not true or false',
      blocks: [
        {
          t: 'md',
          md: `In many languages \`a || b\` is true or false. In JavaScript it is **a or b themselves**: the first one that counts as true, or else the last one. \`a && b\` is the first one that counts as false, or else the last one.

Both stop as soon as the answer is known. So in \`user && user.name\` the right side runs only if there is a user. Today \`user?.name\` says it better.

\`count && <List />\` in React is a classic trap: if count is 0, a 0 appears on the page. Write \`count > 0 && …\`.

\`??=\` fills a variable only if there is nothing in it: \`cache[key] ??= work(key)\`.

\`a || b ?? c\` without brackets is a SyntaxError. JavaScript wants you to say what you mean.

Read more: [Falsy](https://developer.mozilla.org/en-US/docs/Glossary/Falsy) and [Nullish coalescing](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Nullish_coalescing) on MDN. Haverbeke, [*Eloquent JavaScript*](https://eloquentjavascript.net/01_values.html), chapter 1. Flanagan, *JavaScript: The Definitive Guide*, chapter 4.`,
        },
      ],
    },
  ],
}

const objects: Page = {
  id: 'objects',
  title: 'When an object must be a number',
  summary: 'valueOf and toString decide what an object turns into.',
  blocks: [
    {
      t: 'start',
      title: 'How much is a parcel?',
      scene: 'A clerk asks a parcel: “How much?” The parcel cannot answer, unless a label says 200 grams. Then you can compare and add up parcels.',
      before: 'Without `valueOf`, you write `a.n - b.n` and must know the field inside.',
      trouble: 'Glue such an object to a text, and all you see is `[object Object]`.',
      idea: 'An object can answer **as a number** (`valueOf`) and **as a text** (`toString`). JavaScript asks the one it needs.',
      like: [
        ['scale', '“How much?”', '`valueOf()`'],
        ['tag', '“What is written on it?”', '`toString()`'],
        ['parcel', 'No label at all', '`[object Object]`'],
      ],
      terms: [
        ['valueOf', 'A method that gives the object as a number.'],
        ['toString', 'A method that gives the object as a text.'],
      ],
    },
    { t: 'viz', algo: 'pl-js-coe-story-parcels', caption: 'One parcel has no label. What happens to the sum?' },
    {
      t: 'reason',
      steps: [
        ['What does the clerk need from each parcel?', 'One number that can be added. Not the colour, not what is in it.'],
        ['Does the clerk want to open each one?', 'No. Then the clerk would have to know how each kind is packed. The parcel should say it by itself.'],
        ['What does a label change?', 'The question “how much?” now has an answer, on the outside. The clerk reads it and goes on.'],
        ['And if there is no label?', 'All one can write down is “a parcel”. It is true, and of no use for a sum.'],
        ['And if somebody wants to know what it is?', 'Then the number does not help. It takes a second label with words on it.'],
        ['How does an object get these two labels?', 'With two methods: **`valueOf`** answers “how much?”, and **`toString`** answers “what is it?”'],
      ],
    },
    { t: 'viz', algo: 'pl-js-coe-object', caption: 'Then try String(price). Another method is asked.' },
    { t: 'syntax', id: 'speak', title: 'How an object answers' },
    {
      t: 'recipe',
      title: 'What is asked, and when',
      steps: [
        ['Look at the sign: does it want a number or a text?', '`-`, `*` and `<` ask `valueOf` first. `String()` and template texts ask `toString`.'],
        ['Write only what makes sense.', 'A price has a number. A person has none.'],
        ['Give both back in the right kind.', 'A `valueOf` that gives a text makes `<` compare by letters.'],
        ['For looking inside while you search a mistake, use `JSON.stringify`.', 'It shows the fields, without any method.'],
      ],
    },
    {
      t: 'lab',
      id: 'lists',
      title: 'Two lists and a plus',
      ask: {
        q: 'What is printed?',
        options: ['[ 1, 2, 3 ]', '1,23', '6'],
        miss: ['+ cannot join lists. [...a, ...b] can.', '', 'Lists do not turn into numbers here, but into texts.'],
        answer: 1,
        why: 'The lists become the texts "1,2" and "3". These are glued.',
      },
    },
    {
      t: 'worked',
      title: 'Two lists and a plus',
      goal: 'Lists have no number. What does `+` do?',
      lab: 'lists',
      rows: [
        { do: '`+` asks `[1, 2]` for a number. `valueOf` gives the list itself, so that does not help.' },
        { do: 'So it asks `toString`: the text `1,2`.', now: { left: '"1,2"' } },
        { do: 'The same for `[3]`.', now: { left: '"1,2"', right: '"3"' } },
        { do: 'Two texts are glued. No comma comes between them.', now: { left: '"1,2"', right: '"3"' }, out: '1,23' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'The price, twice',
          ask: 'The price holds 7. Which method is asked for `price * 2`?',
          algo: 'pl-js-coe-object',
          input: { e: 'price * 2', n: '7' },
          answer: '`valueOf`, because `*` wants a number. It says 7, so the result is 14.',
        },
        {
          title: 'How many days until the exam?',
          ask: '`today` and `exam` are two Dates. Why can you write `exam - today`?',
          work: [
            '`-` wants numbers, so each Date is asked for `valueOf`.',
            'It says the milliseconds since the start of 1970.',
            'The difference is in milliseconds, too.',
            'One day has 1000 · 60 · 60 · 24 of them.',
          ],
          answer: 'Divide by 86,400,000, and you have days.',
        },
        {
          title: 'A person on the screen',
          ask: '`const p = { name: "Ila" }`, and the page shows `"Hello " + p`. What stands there?',
          work: [
            '`+` asks for `valueOf`, and gets the object itself. That does not help.',
            'Then `toString`. A plain object has only the usual one.',
            'It says `[object Object]`.',
          ],
          answer: '`Hello [object Object]`. You meant the field: `"Hello " + p.name`.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Dates', '`b - a` works, because a Date answers with its milliseconds.'],
        ['Times and prices of your own', '`late > early` reads like a sentence.'],
      ],
      avoid: [
        'Hardly ever for your own classes. A method with a name, such as `minutes()`, tells the reader more.',
      ],
    },
    { t: 'breakit', id: 'cart', title: 'What is in the cart?', say: 'It should print Cart: {"tea":2}.' },
    {
      t: 'recap',
      mistakes: [
        ['Joining two lists with `+`.', 'A text such as `1,23`.', '`[...a, ...b]`.'],
        ['Comparing two dates with `===`.', 'False, also for the same day.', 'Compare the numbers: `a.getTime() === b.getTime()`.'],
      ],
      points: [
        '`valueOf` answers for calculating and `<`.',
        '`toString` answers for texts.',
        'A plain object says `[object Object]`.',
        '`===` never asks: it compares who they are.',
      ],
    },
    { t: 'arrange', id: 'money', title: 'Who has more?', goal: 'Compare 3.05 with 2.90, in the smallest unit. It prints true 15.' },
    {
      t: 'make',
      id: 'time',
      title: 'Times you can subtract',
      task: 'Give `Time` a `valueOf` that says the minutes since midnight, and a `toString` such as `9:05`. Then the lines at the end work with `-`, `<` and `String()`.',
      tests: [
        { input: '9:05 10:30\n', output: '9:05 to 10:30\n85\nin order\n' },
        { input: '12:00 8:15\n', output: '12:00 to 8:15\n-225\nwrong order\n' },
      ],
      hints: ['Minutes since midnight: `this.h * 60 + this.m`.', '`String(this.m).padStart(2, "0")` makes 05 out of 5.', 'valueOf returns a number, toString a text.'],
      slips: [
        { id: 'no-pad', out: ['9:5 to 10:30\n85\nin order\n', '12:0 to 8:15\n-225\nwrong order\n'], say: 'The minutes need two digits: 9:05.' },
        { id: 'texts', out: ['9:05 to 10:30\nNaN\nwrong order\n', '12:00 to 8:15\nNaN\nin order\n'], say: 'Without a number from valueOf, the texts are used. "9" comes after "1", and minus fails.' },
        { id: 'hundred', out: ['9:05 to 10:30\n125\nin order\n', '12:00 to 8:15\n-385\nwrong order\n'], say: 'An hour has 60 minutes, not 100.' },
      ],
    },
    { t: 'check', ids: ['jsco-ob-empty', 'jsco-ob-date', 'jsco-ob-same'] },
    {
      t: 'deeper',
      title: 'Famous riddles, explained',
      blocks: [
        {
          t: 'md',
          md: `A plain object has a \`valueOf\`, too, but it only gives back the object itself. That is of no use, so \`toString\` is asked next, and says "[object Object]".

With that you can solve the riddles: \`[] + []\` is an empty text. \`[] == 0\` is true: [] becomes "", and "" becomes 0. \`[5] * 2\` is 10.

Dates are the exception: with \`+\` they are asked for the text first, with \`-\` for the number.

If you want to decide yourself what happens in each case, write a method \`[Symbol.toPrimitive](hint)\`. The hint is "number", "string" or "default".

Use this rarely. \`a.minus(b)\` is longer, but nobody has to know what your objects turn into.

Read more: [Object coercion](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Data_structures#primitive_coercion) on MDN. Simpson, *You Don't Know JS: Types & Grammar*, chapter 4. Flanagan, *JavaScript: The Definitive Guide*, chapter 3.`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [plus, loose, truthy, objects]
