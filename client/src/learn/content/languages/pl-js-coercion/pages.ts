import type { Page } from '@/learn/types'

/* == and ===: the shared words. The JavaScript is in in/js.ts. */

const plus: Page = {
  id: 'plus',
  title: 'Add or glue?',
  summary: 'One text is enough, and + no longer adds.',
  blocks: [
    { t: 'viz', algo: 'pl-js-coe-plus', caption: 'Then put the text first.' },
    { t: 'syntax', id: 'convert', title: 'Convert it yourself' },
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
    { t: 'breakit', id: 'sum', title: 'Three and four', say: 'It should print 7.' },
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
    { t: 'viz', algo: 'pl-js-coe-loose', caption: 'Then compare null with 0, and "" with 0.' },
    { t: 'syntax', id: 'equal', title: 'Ways to ask' },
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
    { t: 'breakit', id: 'three', title: 'Is it three?', say: 'It should print yes.' },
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
    { t: 'viz', algo: 'pl-js-coe-or', caption: 'Then try "0", and null.' },
    { t: 'syntax', id: 'false-ones', title: 'What counts as false' },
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
    { t: 'breakit', id: 'volume', title: 'The sound is off', say: 'It should print 0.' },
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
    { t: 'viz', algo: 'pl-js-coe-object', caption: 'Then try String(price). Another method is asked.' },
    { t: 'syntax', id: 'speak', title: 'How an object answers' },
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
    { t: 'breakit', id: 'cart', title: 'What is in the cart?', say: 'It should print Cart: {"tea":2}.' },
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
