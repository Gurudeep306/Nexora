import type { Page } from '@/learn/types'

/*
 * Variables, values and types, in the seven-beat format (../AUTHORING.md):
 * the shared words. Everything written in a language is in in/<language>.ts.
 */

const idea: Page = {
  id: 'idea',
  title: 'A name for a value',
  summary: 'Give a value a name, read it, change it. A copy does not follow.',
  blocks: [
    { t: 'viz', algo: 'pl-var-copy', caption: 'A variable is a name for a value. The value can change while the program runs.' },
    { t: 'syntax', id: 'make', title: 'Make a variable' },
    {
      t: 'lab',
      id: 'copy',
      title: 'Does the copy follow?',
      ask: {
        q: 'What does it print?',
        options: ['9 5', '9 9', '5 5', '5 9'],
        answer: 0, miss: ['', 'b took a copy of 5. The new 9 went only to a.', 'a did get the 9.', 'a is printed first, and a is 9.'],
        why: '`b = a` copies what a holds at that moment. When a changes later, b does not hear about it.',
      },
    },
    { t: 'breakit', id: 'quoted', title: 'How old is Asha?', say: 'It should print 19.' },
    {
      t: 'make',
      id: 'apples',
      title: 'Five more apples',
      task: 'Add 5 to `apples`, then print it again. 7 apples become 12.',
      tests: [
        { input: '7\n', output: '7\n12\n' },
        { input: '0\n', output: '0\n5\n' },
        { input: '95\n', output: '95\n100\n' },
      ],
      hints: ['You need two new lines: one to change, one to print.', 'The new value is the old one plus 5: `apples + 5`.', 'Store it back under the same name: `apples = apples + 5`.'],
      slips: [
        { id: 'replace', out: ['7\n5\n', '0\n5\n', '95\n5\n'], say: 'That puts 5 in place of the old number. The old number has to be in the sum.' },
        { id: 'early', out: ['12\n12\n', '5\n5\n', '100\n100\n'], say: 'Both lines show the new number. Print once before the change, and once after it.' },
        { id: 'lost', out: ['7\n7\n', '0\n0\n', '95\n95\n'], say: 'The sum was worked out and thrown away. Store it back in apples.', langs: ['c', 'cpp', 'python', 'js'] },
        { id: 'one-line', out: ['12\n', '5\n', '100\n'], say: 'Only the new number is there. Print the old one first, before you change it.' },
      ],
    },
    { t: 'bridge', id: 'idea', title: 'Variables in another language', rows: [{ id: 'make', name: 'Make it' }, { id: 'change', name: 'Change it' }, { id: 'show', name: 'Print it' }] },
    { t: 'check', ids: ['pv-idea-copy', 'pv-idea-order', 'pv-idea-later'] },
    {
      t: 'deeper',
      title: 'What the computer really keeps',
      blocks: [
        { t: 'only', langs: ['c', 'cpp', 'java', 'go', 'rust'], blocks: [{ t: 'md', md: 'A variable that holds a number is a small piece of memory of a fixed size, usually 4 bytes for a whole number (8 in Go). The name exists only in your source code: the compiled program uses the address.' }] },
        { t: 'only', langs: ['java'], blocks: [{ t: 'md', md: 'Numbers and booleans sit in the variable itself. Arrays and objects do not: the variable holds a *reference*, and copying it gives two names for one object. You see this in *Copies and references*.' }] },
        { t: 'only', langs: ['python'], blocks: [{ t: 'md', md: 'In Python every value is an object, and a variable is a name tied to one. `id(age)` shows which object. A number never changes, so `age = 30` ties the name to another object. A list *can* change, and then two names see the same change. You meet that in *Copies and references*.' }] },
        { t: 'only', langs: ['js'], blocks: [{ t: 'md', md: 'Numbers, text and booleans never change, so you can think of names tied to values, or of boxes: both give the right answer. Arrays and objects can change, and then two names see the same change. You meet that in *Copies and references*. Old code uses `var` in place of `let`; its rules are looser, so avoid it.' }] },
        { t: 'only', langs: ['rust'], blocks: [{ t: 'md', md: 'Simple values such as numbers are copied by `let b = a;`. Larger ones, such as a `String`, are *moved*: afterwards `a` can\'t be used. That is ownership, and it has its own chapter.' }] },
      ],
    },
  ],
}

const declare: Page = {
  id: 'declare',
  title: 'Changing a variable',
  summary: 'The right side first, then store. And how to swap two values.',
  blocks: [
    { t: 'viz', algo: 'pl-var-swap', caption: 'Storing a value replaces the old one. To swap two, keep one safe first.' },
    { t: 'md', md: '`*` means times. The right side is always worked out first. Only then is the result stored on the left.' },
    { t: 'syntax', id: 'update', title: 'A name on both sides' },
    {
      t: 'lab',
      id: 'trace',
      title: 'Follow x',
      ask: {
        q: 'What does it print?',
        options: ['11', '3', '14', '10'],
        answer: 2, miss: ['That is 3 + 4 * 2. The lines run one at a time: first 7, then 14.', 'x changed twice since then.', '', 'That is 3 + 4 + 3. The last line doubles.'],
        why: '3 + 4 is 7, stored in x. Then 7 * 2 is 14. Each line starts from what the line above left behind.',
      },
    },
    { t: 'breakit', id: 'lost', title: 'Trading places', say: 'It should print 9 5.' },
    { t: 'arrange', id: 'swap', title: 'Build the swap', goal: 'Swap a and b so that it prints 9 5.' },
    {
      t: 'make',
      id: 'rotate',
      title: 'Three in a circle',
      task: 'Move every value one place to the left. The first goes to the end: `1 2 3` becomes `2 3 1`. Change the variables, not the print.',
      tests: [
        { input: '1 2 3\n', output: '2 3 1\n' },
        { input: '7 8 9\n', output: '8 9 7\n' },
        { input: '5 0 2\n', output: '0 2 5\n' },
      ],
      hints: ['It is a swap with one more step. Which value would be lost first?', 'Save a in a new variable, `temp`.', 'Then a takes b, b takes c, and c takes temp.'],
      slips: [
        { id: 'lost', out: ['2 3 2\n', '8 9 8\n', '0 2 0\n'], say: 'The first value is lost: a was overwritten before you kept it. Save it first.' },
        { id: 'right', out: ['3 1 2\n', '9 7 8\n', '2 5 0\n'], say: 'They went round to the right. Move every value one place to the left.' },
        { id: 'ends', out: ['3 2 1\n', '9 8 7\n', '2 0 5\n'], say: 'The first and the last changed places. The middle one has to move too.' },
      ],
    },
    { t: 'bridge', id: 'declare', title: 'Short forms in another language', rows: [{ id: 'add', name: 'Add to it' }, { id: 'one', name: 'Add one' }, { id: 'empty', name: 'No value yet' }] },
    { t: 'check', ids: ['pv-dec-trace', 'pv-dec-equal', 'pv-dec-first'] },
    {
      t: 'deeper',
      title: 'Swapping without temp, and variables with no value',
      blocks: [
        { t: 'only', langs: ['python'], blocks: [{ t: 'md', md: '`a, b = b, a` swaps in one line. Python works out the whole right side first and then stores both values.' }] },
        { t: 'only', langs: ['go'], blocks: [{ t: 'md', md: '`a, b = b, a` swaps in one line. Go works out the whole right side first. A variable without a value gets its *zero value*: 0, "" or false.' }] },
        { t: 'only', langs: ['js'], blocks: [{ t: 'md', md: '`[a, b] = [b, a];` swaps in one line, by building a small array and taking it apart. End the line before it with a semicolon, or JavaScript joins the two lines.' }] },
        { t: 'only', langs: ['rust'], blocks: [{ t: 'md', md: '`std::mem::swap(&mut a, &mut b);` swaps two variables of any type. `(a, b) = (b, a);` works too.' }] },
        { t: 'only', langs: ['cpp'], blocks: [{ t: 'md', md: '`std::swap(a, b);` swaps two variables of any type; it needs `#include <utility>`. Reading a variable before storing something in it is *undefined behaviour*: anything may happen. Give it a value when you make it.' }] },
        { t: 'only', langs: ['c'], blocks: [{ t: 'md', md: 'Reading a variable before storing something in it gives an unpredictable value, and no error. Turn on warnings with `-Wall`, and give each variable a value when you make it.' }] },
        { t: 'only', langs: ['java'], blocks: [{ t: 'md', md: 'Java has no one-line swap: a method can\'t change its caller\'s variables. The compiler refuses to read a local variable that may have no value yet.' }] },
      ],
    },
  ],
}

const types: Page = {
  id: 'types',
  title: 'Every value has a type',
  summary: 'Numbers, text, and true or false.',
  blocks: [
    { t: 'viz', algo: 'pl-var-types', caption: 'A type says what kind of value it is, and so what you can do with it.' },
    { t: 'syntax', id: 'typed', title: 'A decimal number' },
    {
      t: 'lab',
      id: 'number-or-text',
      title: 'With and without quotes',
      ask: {
        q: 'What is printed?',
        options: ['2, then 2', '2, then 1 + 1', '1 + 1, twice', 'An error'],
        answer: 1, miss: ['The second one is in quotes, so nobody works it out.', '', 'The first one has no quotes, so it is worked out.', 'Both are fine: one prints a number, one a text.'],
        why: 'Without quotes it is a sum, so it is worked out. With quotes it is text, printed as it stands.',
      },
    },
    { t: 'breakit', id: 'wrong-type', title: 'Value and type', say: 'What does your language make of this?' },
    {
      t: 'make',
      id: 'half-rupee',
      title: 'Half a rupee more',
      task: 'The price goes up by half a rupee. Put the new price in a variable of the right type, and print it: 99 becomes `99.5`.',
      tests: [
        { input: '99\n', output: '99.5\n' },
        { input: '21\n', output: '21.5\n' },
        { input: '149\n', output: '149.5\n' },
      ],
      hints: ['Make a new variable, `higher`, for price + 0.5.', 'If your language names the type, a whole-number type won\'t do.', 'Look at the syntax card above for the decimal type. Then print `higher`.'],
      slips: [
        { id: 'half', out: ['49.5\n', '10.5\n', '74.5\n'], say: 'That is half of the price. It should go up by half a rupee.' },
        { id: 'alone', out: ['0.5\n', '0.5\n', '0.5\n'], say: 'That is only the half rupee. Add it to the price.', langs: ['c', 'cpp', 'java', 'python', 'js'] },
        { id: 'whole', out: ['99\n', '21\n', '149\n'], say: 'The half was cut off: higher has a type for whole numbers. Give it the decimal type.', langs: ['c', 'cpp', 'java'] },
      ],
    },
    {
      t: 'bridge',
      id: 'types',
      title: 'The same four types in another language',
      rows: [
        { id: 'whole', name: 'Whole number' },
        { id: 'decimal', name: 'Decimal' },
        { id: 'text', name: 'Text' },
        { id: 'truth', name: 'Yes or no' },
        { id: 'infer', name: 'Let the language decide' },
      ],
    },
    { t: 'check', ids: ['pv-types-kind', 'pv-types-static', 'pv-types-phone'] },
    {
      t: 'deeper',
      title: 'Fixed types and free types',
      blocks: [
        { t: 'md', md: '**Static typing** (C, C++, Java, Go, Rust): each variable has one type for its whole life, checked before the program runs. **Dynamic typing** (Python, JavaScript): the value has a type, the name doesn\'t, and mistakes appear while running.' },
        { t: 'only', langs: ['c'], blocks: [{ t: 'md', md: '`printf` can\'t see types. `%d` promises an int, `%f` a double and `%s` text. A wrong promise prints nonsense, but `-Wall` warns you.' }] },
        { t: 'only', langs: ['python'], blocks: [{ t: 'md', md: '`type(age)` tells you a value\'s type. You may write `age: int = 19` as a note for people and tools; Python itself doesn\'t check it.' }] },
        { t: 'only', langs: ['js'], blocks: [{ t: 'md', md: '`typeof age` tells you a value\'s type. JavaScript has one number type, a 64-bit decimal, plus `BigInt` for very large whole numbers. TypeScript adds types that are checked before running.' }] },
        { t: 'only', langs: ['java'], blocks: [{ t: 'md', md: 'Java has eight *primitive* types, among them `int`, `double`, `boolean` and `char`. Everything else, `String` included, is an object.' }] },
        { t: 'only', langs: ['go'], blocks: [{ t: 'md', md: 'Go never mixes number types by itself: adding an `int` to a `float64` is an error until you convert one, as in `float64(age)`.' }] },
        { t: 'only', langs: ['rust'], blocks: [{ t: 'md', md: 'Whole numbers are `i32` unless something says otherwise, decimals `f64`. Rust never mixes number types by itself: convert with `age as f64`.' }] },
        { t: 'only', langs: ['cpp'], blocks: [{ t: 'md', md: 'C++ quietly turns 99.5 into 99 when it is stored in an `int`. Braces forbid that: `int price{99.5};` does not compile.' }] },
      ],
    },
  ],
}

const constants: Page = {
  id: 'constants',
  title: 'Values that never change',
  summary: 'Name a fixed fact once, and use the name everywhere.',
  blocks: [
    { t: 'viz', algo: 'pl-var-locked', caption: 'A constant keeps its first value. Most languages guard it for you.' },
    { t: 'syntax', id: 'constant', title: 'Make a constant' },
    {
      t: 'lab',
      id: 'one-place',
      title: 'One fact, used twice',
      ask: {
        q: 'Yesterday the price was 40, and it printed 80 and 200. Today one number was changed. What does it print?',
        options: ['100, then 200', '100, then 250', '80, then 250', '80, then 200'],
        answer: 1, miss: ['The second sum uses the new price as well: 50 * 5.', '', 'The first sum uses the new price as well: 50 * 2.', 'Those were yesterday\'s: both sums follow the name.'],
        why: 'The number is written once. Both sums use its name, so both follow.',
      },
    },
    { t: 'md', md: 'Make it 60 yourself, and run it again.' },
    { t: 'breakit', id: 'change', title: 'Seats on the bus', say: 'It should print 72.' },
    { t: 'arrange', id: 'buses', title: 'One more bus', goal: 'Three buses, 40 seats in each. One more bus comes. Print all the seats: 160.' },
    {
      t: 'make',
      id: 'bigger-bus',
      title: 'A bigger bus',
      task: 'The new bus has 50 seats, not 40. Change **one** line, and all three answers follow.',
      tests: [
        { input: '7\n', output: '50\n100\n350\n' },
        { input: '3\n', output: '50\n100\n150\n' },
        { input: '10\n', output: '50\n100\n500\n' },
      ],
      hints: ['Leave the three print lines alone.', 'They all use the constant.', 'Change the value where the constant is made.'],
      slips: [
        { id: 'first', out: ['50\n80\n280\n', '50\n80\n120\n', '50\n80\n400\n'], say: 'Only the first line follows. Change the number where the constant is made.' },
        { id: 'last', out: ['40\n80\n350\n', '40\n80\n150\n', '40\n80\n500\n'], say: 'Only the last line follows. Change the number where the constant is made.' },
      ],
    },
    { t: 'bridge', id: 'constants', title: 'Constants in another language', rows: [{ id: 'make', name: 'Make it' }, { id: 'change', name: 'Try to change it' }] },
    { t: 'check', ids: ['pv-const-why', 'pv-const-which', 'pv-const-error'] },
    {
      t: 'deeper',
      title: 'How deep the lock goes',
      blocks: [
        { t: 'only', langs: ['js'], blocks: [{ t: 'md', md: '`const` locks the name, not what it names. `const marks = [70]; marks.push(90);` is allowed, because the array is still the same array. A good habit: use `const` by default, and `let` only when the value changes.' }] },
        { t: 'only', langs: ['java'], blocks: [{ t: 'md', md: '`final` locks the variable, not the object. A `final` list can still grow. Shared constants are usually written `static final` inside a class.' }] },
        { t: 'only', langs: ['python'], blocks: [{ t: 'md', md: 'You can write `SEATS: Final = 72` (from `typing`). Python still allows a change, but a checker such as mypy reports it.' }] },
        { t: 'only', langs: ['c'], blocks: [{ t: 'md', md: 'Older code uses `#define SEATS 72`, which pastes the text 72 wherever SEATS appears. With a sum such as `#define TOTAL 70 + 2`, `TOTAL * 2` becomes `70 + 2 * 2`. `const` has no such trap.' }] },
        { t: 'only', langs: ['cpp'], blocks: [{ t: 'md', md: '`const` means "I won\'t change it". `constexpr` means "it is known when the program is compiled", so it can size an array. Prefer both to `#define`.' }] },
        { t: 'only', langs: ['go'], blocks: [{ t: 'md', md: 'Only numbers, text and booleans can be constants in Go. A constant without a type, like this one, fits any number type it is used with.' }] },
        { t: 'only', langs: ['rust'], blocks: [{ t: 'md', md: 'A plain `let` can\'t change either. The difference: a `const` must be known when the program is compiled, needs a type, and can stand outside `main`.' }] },
      ],
    },
  ],
}

const names: Page = {
  id: 'names',
  title: 'Good names',
  summary: 'What the computer allows, and what people can read.',
  blocks: [
    { t: 'viz', algo: 'pl-var-names', caption: 'The computer has three rules for names. The rest is for people.' },
    { t: 'syntax', id: 'name', title: 'A name that explains itself' },
    {
      t: 'lab',
      id: 'capitals',
      title: 'score and SCORE',
      ask: {
        q: 'What is printed first?',
        options: ['100', 'Both on one line', 'An error: the name is used twice', '64'],
        answer: 3, miss: ['That is `SCORE`, printed second.', 'Each print ends its line.', 'S and s differ, so these are two names.', ''],
        why: 'Capitals count, so `score` and `SCORE` are two different names. The first print uses `score`.',
      },
    },
    { t: 'breakit', id: 'kept', title: 'There and back', say: 'A return ticket costs 90. For two people it should print 180.' },
    {
      t: 'make',
      id: 'room',
      title: 'Around the room',
      task: 'Under the area, print the distance around the room: twice the length plus the width. For 12 and 5 that is `34`.',
      tests: [
        { input: '12 5\n', output: '60\n34\n' },
        { input: '3 3\n', output: '9\n12\n' },
        { input: '10 1\n', output: '10\n22\n' },
      ],
      hints: ['You already have `length` and `width`.', 'Add them first, then double: brackets decide the order.', 'Print `2 * (length + width)`.'],
      slips: [
        { id: 'length', out: ['60\n29\n', '9\n9\n', '10\n21\n'], say: 'Only the length was doubled. The width needs it too.' },
        { id: 'two', out: ['60\n17\n', '9\n6\n', '10\n11\n'], say: 'That is two sides. A room has four, so double it.' },
      ],
    },
    { t: 'bridge', id: 'names', title: 'Naming style in another language', rows: [{ id: 'var', name: 'A variable' }, { id: 'const', name: 'A constant' }, { id: 'case', name: 'Capitals' }] },
    { t: 'check', ids: ['pv-names-valid', 'pv-names-best', 'pv-names-case'] },
    {
      t: 'deeper',
      title: 'House styles, and our sources',
      blocks: [
        {
          t: 'md',
          md: `**Words the language keeps for itself**, such as \`if\`, \`for\` and \`return\`, can't be names.

**How long?** As long as it needs. \`i\` is fine for a counter that lives for two lines. Something used across a file deserves words: \`totalMarks\`, not \`tm\`.`,
        },
        { t: 'only', langs: ['python'], blocks: [{ t: 'md', md: 'PEP 8 is the style guide. Don\'t name a variable `list`, `sum` or `max` in real programs: it hides the built-in function of that name.' }] },
        { t: 'only', langs: ['rust'], blocks: [{ t: 'md', md: 'You may use `let` again with the same name: `let age = age + 1;`. It makes a new variable that hides the old one, called *shadowing*.' }] },
        { t: 'only', langs: ['go'], blocks: [{ t: 'md', md: 'Go prefers short names close to where they are used. A capital first letter is not style but a rule: `Score` can be used by other packages, `score` can\'t.' }] },
        {
          t: 'md',
          md: `**Sources** for this topic, explained in our own words:

- Kernighan & Ritchie, *The C Programming Language* (2e), ch. 2.1–2.4. Stroustrup, *A Tour of C++* (3e), ch. 1.4–1.6. Horstmann, *Core Java* (12e), vol. I, ch. 3.3–3.4. Lutz, *Learning Python* (5e), ch. 6. Haverbeke, *Eloquent JavaScript* (4e), ch. 2. Donovan & Kernighan, *The Go Programming Language*, ch. 2.1–2.4. Klabnik & Nichols, *The Rust Programming Language*, ch. 3.1–3.2.
- Official: the Java Language Specification (§4.12), the Python Language Reference (§4.2, naming and binding), MDN (let, const), the Go specification (constants, zero value) and the Rust Reference.`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [idea, declare, types, constants, names]
