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
    {
      t: 'opening',
      title: 'What this part is for',
      points: [
        ['list', 'What you can do already', 'Print lines in a fixed order. The program says the same thing every day.'],
        ['question', 'What is missing', 'A shop’s program has to know **today’s** price and **this** customer’s name. It must be able to keep something.'],
        ['tag', 'Keeping', 'Give a value a name, and use it later.'],
        ['calculator', 'Working', 'Calculate with numbers, and put texts together.'],
        ['keyboard', 'Listening', 'Take in what a person types, and answer them.'],
      ],
      stops: [
        ['Variables, values and types', 'You can keep a value under a name and change it.'],
        ['Numbers and arithmetic', 'You can calculate, and you know where computers calculate differently from people.'],
        ['Bits and bitwise operators', 'You can see how a number is really kept, and work with its switches.'],
        ['Characters and strings', 'You can take texts apart and put them together, in any language of the world.'],
        ['Reading input and printing output', 'You can write one program that answers everybody.'],
      ],
    },
    {
      t: 'start',
      title: 'Why values need names',
      scene: 'You have 7 apples and buy 5 more. To answer “how many now?”, someone must remember the 7. A program forgets every value it doesn’t keep.',
      before: 'Without names, you would write the number itself everywhere: 7 here, 7 there, and 12 where you worked it out by hand.',
      trouble: 'When the number changes, you must find every copy. And a value typed in by a user can’t be written down beforehand.',
      idea: 'Give the value a **name**. Use the name wherever you need the value, and change it in one place.',
      like: [
        ['tag', 'The label “apples”', 'the **name**'],
        ['number', 'The 7 behind the label', 'the **value**'],
        ['pencil', 'Writing 12 in its place', 'storing a **new value**'],
      ],
      terms: [
        ['Variable', 'A name together with the value it has now.'],
        ['Value', 'One piece of data, such as 7 or a word.'],
        ['Assign', 'Store a value under a name. The sign for it is `=`.'],
      ],
    },
    { t: 'viz', algo: 'pl-var-story-apples', caption: 'Watch the label, and watch the note. Only one of them is kept up to date.' },
    {
      t: 'reason',
      steps: [
        ['What do I need for the answer?', 'The number from before. If nobody kept it, there is nothing to add 5 to.'],
        ['Where should I keep it?', 'In one place where everybody finds it. With two copies, one would soon be wrong.'],
        ['How do I find that place again?', 'By a word written on it. “Apples” tells me which number this is.'],
        ['The number will change. Does the word?', 'No. It is still about apples, whether there are 7 or 12. So I ask for the word, and get the number of now.'],
        ['What do I call a word with a number behind it?', 'A **variable**: a name, and the value it has at this moment.'],
      ],
    },
    { t: 'viz', algo: 'pl-var-copy', caption: 'A variable is a name for a value. The value can change while the program runs.' },
    { t: 'syntax', id: 'make', title: 'Make a variable' },
    {
      t: 'recipe',
      title: 'How to use a variable, and why',
      steps: [
        ['Choose a name that says what it holds.', '`apples` explains itself. `x` does not.'],
        ['Store the first value.', 'There is nothing to read before you have stored something.'],
        ['Read it by writing its name, without quotes.', 'In quotes the name would be only letters.'],
        ['Change it by storing again.', 'The old value is gone, so keep a copy if you still need it.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Does the copy follow?',
      goal: 'Two names, and one of them changes.',
      lab: 'copy',
      rows: [
        { do: 'Store 5 under the name a.', now: { a: '5' } },
        { do: 'Give b the value a has at this moment.', now: { a: '5', b: '5' } },
        { do: 'Store 9 under a. Nobody tells b.', now: { a: '9', b: '5' } },
        { do: 'Print both.', now: { a: '9', b: '5' }, out: '9 5' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'The score of a game',
          ask: 'The score starts at 0. You win 10 points, then 5 more. What does the name `score` hold after each?',
          work: ['At the start: 0.', 'After the first win: 0 + 10, so 10. The 0 is gone.', 'After the second: 10 + 5, so 15.'],
          answer: '0, then 10, then 15. One name all the time, and only the last value is there.',
        },
        {
          title: 'Yesterday’s temperature',
          ask: 'Today is 31. You store `yesterday = today`. Tomorrow you store 28 under `today`. What does `yesterday` say?',
          work: ['`yesterday` took the value that `today` had at that moment: 31.', 'Later 28 goes into `today`. Nothing touches `yesterday`.'],
          answer: '31. That is exactly what you want here: the copy stays behind on purpose.',
        },
        {
          title: 'The name in quotes',
          ask: '`apples` holds 7. What is printed for `apples`, and what for `"apples"`?',
          work: ['Without quotes it is a name, so its value is looked up.', 'In quotes it is a text of six letters, and nobody looks anything up.'],
          answer: '7, and then the word apples. Two small signs decide.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Everything that is remembered', 'The score of a game, your name after you sign in, the total of a bill.'],
        ['Answers from a user', 'You don’t know the value while writing, so you write its name.'],
      ],
      avoid: [
        'The value is used once and explains itself. To print 3 + 4 you need no name.',
      ],
    },
    { t: 'breakit', id: 'quoted', title: 'How old is Asha?', say: 'It should print 19.' },
    {
      t: 'recap',
      mistakes: [
        ['Expecting a copy to follow the original.', 'The copy still shows the old value.', 'Copy again after the change.'],
        ['Reading a variable before anything is stored in it.', { any: 'The compiler refuses.', python: 'NameError', js: 'An error, or `undefined`.', c: 'A number from nowhere, and no error.', cpp: 'A number from nowhere, and no error.', go: '0, the value Go gives it.' }, 'Store a first value when you make it.'],
      ],
      points: [
        'A variable is a name with a value.',
        '`=` stores: from the right side to the left.',
        'Storing again replaces the old value.',
        '`b = a` copies the value of this moment.',
      ],
    },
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
    {
      t: 'start',
      title: 'Changing without losing',
      scene: 'Two glasses: tea in one, juice in the other. They should change places. Pour the tea into the juice glass first, and both are spoiled.',
      before: 'You could pour straight across: `a = b`, then `b = a`.',
      trouble: 'After the first line the old a is gone. Both names now hold the same value.',
      idea: 'Storing a value **replaces** what was there. So work out the right side first, and keep a copy of anything you still need.',
      like: [
        ['cup', 'A glass', 'a **variable**'],
        ['water', 'Pouring something in', '`=`, storing'],
        ['plus', 'A third, empty glass', 'the helper `temp`'],
      ],
      but: 'Pouring empties the first glass. Storing only copies: the first variable keeps its value.',
    },
    { t: 'viz', algo: 'pl-var-story-glasses', caption: 'Try it without the third glass first: put 0.' },
    {
      t: 'reason',
      steps: [
        ['What do I want at the end?', 'The juice on the left, the tea on the right. Nothing lost.'],
        ['What stops me from pouring straight across?', 'The other glass is full. What I pour in takes the place of what was there.'],
        ['Which of the two am I about to lose?', 'The one in the glass I pour into. So that one has to be somewhere else before I begin.'],
        ['Is one empty glass enough?', 'Yes. As soon as one drink is safe, its glass is free for the other. Then the free glass takes the first one back.'],
        ['What does that tell me about `=`?', 'Storing **replaces**. To swap two variables, save one of them in a third: `temp`.'],
      ],
    },
    { t: 'viz', algo: 'pl-var-swap', caption: 'Storing a value replaces the old one. To swap two, keep one safe first.' },
    { t: 'md', md: '`*` means times. The right side is always worked out first. Only then is the result stored on the left.' },
    { t: 'syntax', id: 'update', title: 'A name on both sides' },
    {
      t: 'recipe',
      title: 'How a line with = works',
      steps: [
        ['Read the right side with the values of now.', '`x + 4` needs the old x.'],
        ['Work it out.', 'There is one result, however long the right side is.'],
        ['Store the result on the left.', 'Only now does the old value disappear.'],
        ['Go to the next line with the new value.', 'Each line sees what the line above left behind.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Follow x',
      goal: 'Three lines change the same variable. Say the right side first each time.',
      lab: 'trace',
      rows: [
        { do: 'x starts at 3.', now: { x: '3' } },
        { do: 'The right side is 3 + 4. Store 7.', now: { x: '7' } },
        { do: 'The right side is 7 × 2. Store 14.', now: { x: '14' } },
        { do: 'Print the last value.', now: { x: '14' }, out: '14' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'The same line, three times',
          ask: 'x starts at 2. The line `x = x * 3` runs three times. What is x after each?',
          work: ['The right side is 2 × 3. Store 6.', 'Now the right side is 6 × 3. Store 18.', 'Then 18 × 3. Store 54.'],
          answer: '6, 18, 54. The line never changes. The x it reads does.',
        },
        {
          title: 'Swapping two equal values',
          ask: 'What does the swap from the animation do when both are 4?',
          algo: 'pl-var-swap',
          input: { a: '4', b: '4' },
          answer: '4 and 4, as before. Every step was still done, and nothing special had to be written for it.',
        },
        {
          title: 'Two lines, two orders',
          ask: 'x is 10. Is “add 2, then double” the same as “double, then add 2”?',
          work: ['Add first: 12. Then double: 24.', 'Double first: 20. Then add: 22.'],
          answer: 'No: 24 and 22. Each line starts from what the line above left behind.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Counting and adding up', '`count = count + 1` stands in almost every program.'],
        ['Sorting', 'Many ways to sort a list do it by swapping two items again and again.'],
      ],
      avoid: [
        'Old and new value are both needed later. Give the new one its own name: `new_price`, not `price` again.',
      ],
    },
    { t: 'breakit', id: 'lost', title: 'Trading places', say: 'It should print 9 5.' },
    {
      t: 'recap',
      mistakes: [
        ['Reading `=` as “is equal to”.', '`x = x + 4` looks impossible.', 'Read it as “becomes”: x becomes x plus 4.'],
        ['Swapping with two lines.', 'Both variables hold the same value.', 'Save one value first: three lines and a helper.'],
      ],
      points: [
        'Right side first, then store.',
        'The same name may stand on both sides.',
        'Storing replaces; the old value is gone.',
        'A swap needs a third place.',
      ],
    },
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
    {
      t: 'start',
      title: 'What kind of value is it?',
      scene: 'A shop lists the price 99.5, the pieces 3, the name “Pen”, and in stock: yes. Prices can be added up. What would two names add up to?',
      before: 'You could keep everything as text, just as it stands on the price tag.',
      trouble: 'Then you can’t multiply 99.5 by 3, and 10 is sorted before 9.',
      idea: 'Every value has a **type**. It says what the value is, how it is kept, and what you can do with it.',
      like: [
        ['coins', 'A price', 'a **decimal** number'],
        ['number', 'A number of pieces', 'a **whole** number'],
        ['letters', 'A name', '**text**, called a string'],
        ['switch', 'In stock: yes or no', 'a **boolean**: true or false'],
      ],
    },
    { t: 'viz', algo: 'pl-var-story-card', caption: 'The same question fits one line of the card and makes no sense for another. Some languages give such a line a meaning of their own.' },
    {
      t: 'reason',
      steps: [
        ['What do I want to do with these four lines?', 'Work out what three pens cost, find a name, and say whether there are any left.'],
        ['Can I do the same with all of them?', 'No. The price can be multiplied. The name can’t, though it can be spelled.'],
        ['How do I know what is allowed?', 'I look at what kind of thing it is. A person sees that at once. A computer sees only a row of switches in both cases.'],
        ['So what must be kept along with the value?', 'Its kind. Then the computer knows how to read the switches, and which work makes sense.'],
        ['What is the kind of a value called?', 'Its **type**: whole number, decimal number, text, or true and false.'],
      ],
    },
    { t: 'viz', algo: 'pl-var-types', caption: 'A type says what kind of value it is, and so what you can do with it.' },
    { t: 'syntax', id: 'typed', title: 'A decimal number' },
    {
      t: 'recipe',
      title: 'How to choose a type',
      steps: [
        ['Will you calculate with it? If not, use text.', 'A phone number is never added up, and its first 0 must stay.'],
        ['Do you count whole things? Use a whole number.', 'It is exact.'],
        ['Can there be a fraction? Use a decimal type.', 'A whole number has no room for the half.'],
        ['Only yes or no? Use a boolean.', 'Nothing else can get in by mistake.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'The same signs, two types',
      goal: '`1 + 1`, once as a sum and once as text.',
      lab: 'number-or-text',
      rows: [
        { do: 'No quotes: two whole numbers and a plus. Work it out.', out: '2' },
        { do: 'Quotes: five characters of text. Print them as they are.', out: '1 + 1' },
        { do: 'Same signs on the page. The type decided what happened.' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A bus and its ticket',
          ask: 'Choose a type: the number of seats, the price 12.50, the bus number `47B`, and “is it full?”.',
          work: ['Seats are counted, and there are no half seats: a whole number.', '12.50 has a fraction: a decimal.', '`47B` has a letter in it, and nobody adds bus numbers: text.', '“Is it full?” is yes or no: true or false.'],
          answer: 'Whole, decimal, text, true or false. The question is always: what will I do with it?',
        },
        {
          title: 'A phone number',
          ask: 'A number starts with 0: 0441234567. Why is it a text, although it has only digits?',
          work: ['Kept as a number, it would be 441234567. A 0 in front means nothing to a number.', 'Would you ever add two phone numbers? No.'],
          answer: 'Text keeps every character, the 0 too. Digits alone don’t make it a number.',
        },
        {
          title: 'Nothing, in three types',
          ask: 'Is `0` the same as `"0"`, and the same as an empty text `""`?',
          work: ['`0` is a number. You can add 5 to it.', '`"0"` is a text with one character in it.', '`""` is a text with no character at all.'],
          answer: 'Three different values. They look alike to us, and their types keep them apart.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Forms and databases', 'Every column has a type, so nobody can enter “abc” as an age.'],
        ['Finding mistakes early', { any: 'The compiler refuses a sum of a text and a number before the program runs.', java: 'Put a text where a whole number belongs, and the compiler refuses before the program runs.', cpp: 'Put a text where a whole number belongs, and the compiler refuses before the program runs.', c: 'Put a text where a whole number belongs, and the compiler complains before the program runs.', python: 'Editors read type hints and warn you while you type.', js: 'Editors read type hints and warn you while you type.' }],
      ],
      avoid: [
        'Numbers that are names: a phone number, a PIN code, a roll number. Keep them as text.',
      ],
    },
    { t: 'breakit', id: 'wrong-type', title: 'Value and type', say: 'What does your language make of this?' },
    {
      t: 'recap',
      mistakes: [
        ['Keeping a phone number as a number.', 'The 0 in front is gone.', 'Keep it as text.'],
        ['Putting a price in a whole-number type.', { any: 'The paise disappear, or the compiler refuses.', python: 'No problem here: these languages switch to decimals by themselves.', js: 'No problem here: these languages switch to decimals by themselves.' }, 'Use a decimal type, or count in paise.'],
      ],
      points: [
        'Whole number, decimal, text, true or false.',
        'The type decides what `+` does.',
        'Quotes make text, even around digits.',
        'Calculate with it? Number. Otherwise text.',
      ],
    },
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
    {
      t: 'start',
      title: 'One fact, one place',
      scene: 'A bus has 40 seats. The number stands in the timetable, the ticket machine and the price list. The new bus has 50. Did you change all three?',
      before: 'You could write 40 wherever you need the number of seats.',
      trouble: 'One of the three places is forgotten. And another 40 may be a price, not the seats.',
      idea: 'Name the fact **once** and lock it. Everything else uses the name.',
      like: [
        ['note', 'One notice at the depot', 'the **constant**'],
        ['eye', 'Everyone looks there', 'using its **name**'],
        ['lock', 'Behind glass, nobody writes on it', { any: 'the language **refuses** a change', python: 'CAPITALS, a promise to leave it alone' }],
      ],
      terms: [
        ['Constant', 'A name whose value stays the same for the whole run.'],
      ],
    },
    { t: 'viz', algo: 'pl-var-story-seats', caption: 'One of three places is always the one you forget. Choose which.' },
    {
      t: 'reason',
      steps: [
        ['How many times is this number written?', 'Three times. But there is only one fact behind it: how many seats the bus has.'],
        ['What happens on the day the fact changes?', 'I have to find every copy. The two I change are right, and the third one lies.'],
        ['Could I search for every 40 and change it?', 'No. Another 40 may be a price or a number of minutes. A bare number doesn’t say what it means.'],
        ['What if there were only one copy?', 'Then nothing could be forgotten. The other places would have to point to it, by a name that says what it is.'],
        ['And if someone changes it by mistake?', 'The program should never do that while it runs, so I lock it. A locked name for a fixed value is a **constant**.'],
      ],
    },
    { t: 'viz', algo: 'pl-var-locked', caption: 'A constant keeps its first value. Most languages guard it for you.' },
    { t: 'syntax', id: 'constant', title: 'Make a constant' },
    {
      t: 'recipe',
      title: 'When you meet a bare number',
      steps: [
        ['Ask what the number means.', '`40` could be seats, minutes or a price.'],
        ['Give it a name near the top.', 'Readers find all the fixed facts in one place.'],
        ['Use the name everywhere.', 'A change is then one line.'],
        ['Lock it, the way your language does.', { any: 'A change by mistake is then found at once.', python: 'Capitals tell every reader to keep their hands off.' }],
      ],
    },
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
    {
      t: 'worked',
      title: 'One price, two sums',
      goal: 'The ticket costs 50. Two people pay, then five.',
      lab: 'one-place',
      rows: [
        { do: 'The price is stored once.', now: { PRICE: '50' } },
        { do: '50 × 2.', now: { PRICE: '50' }, out: '100' },
        { do: '50 × 5, from the same name.', now: { PRICE: '50' }, out: '250' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Days in a week',
          ask: '`7` stands in five places: three times for days, twice for the price of a pen. The pen now costs 8. What helps?',
          work: ['With bare numbers you read all five and decide each time.', 'With `DAYS_IN_WEEK` and `PEN_PRICE` nobody has to decide.', 'You change the line with the pen.'],
          answer: 'Two names for the two meanings. The same number is not the same fact.',
        },
        {
          title: 'What stays, and what doesn’t?',
          ask: 'Which should be a constant: the pass mark, the marks of a student, the number of minutes in an hour?',
          work: ['The pass mark is set before the program runs and stays: yes.', 'The marks are different for each student: no.', 'Minutes in an hour never change: yes.'],
          answer: 'The first and the last. Ask: could this change while the program runs?',
        },
        {
          title: 'A constant made from another',
          ask: 'A bus has 40 seats, and 10 people may stand. Should you write `MAX_PEOPLE = 50`?',
          work: ['50 is a second copy of the 40, only hidden.', 'With 52 seats, `MAX_PEOPLE` would still say 50.', 'Write `SEATS + STANDING` instead.'],
          answer: 'Better work it out from the two. Then one change is enough here as well.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Limits and rates', 'A tax rate, the number of tries, the size of a page.'],
        ['Facts of nature', { any: 'π is ready to use in the maths part of the language.', c: 'Standard C has no π. A program writes it down once, as a constant.' }],
      ],
      avoid: [
        'The value changes while the program runs: a score, a total, a counter. That is an ordinary variable.',
      ],
    },
    { t: 'md', md: 'Make it 60 yourself, and run it again.' },
    { t: 'breakit', id: 'change', title: 'Seats on the bus', say: 'It should print 72.' },
    {
      t: 'recap',
      mistakes: [
        ['Naming the number instead of its meaning: `FORTY = 40`.', 'One day it says `FORTY = 50`.', 'Name the meaning: `SEATS`.'],
        ['Using the name in one sum and the bare number in another.', 'After a change, one answer is still the old one.', 'Use the name everywhere.'],
      ],
      points: [
        'A fixed fact is written once.',
        'The name says what the number means.',
        'One line to change, and everything follows.',
        { any: 'The language guards it for you.', python: 'Capitals are a promise, not a lock.' },
      ],
    },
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
    {
      t: 'start',
      title: 'Names are for people',
      scene: 'Three boxes in a cupboard are marked A, B and C. A year later, where are the winter clothes? The boxes were never the problem.',
      before: 'You could call everything a, b and c. It is quick to type.',
      trouble: 'A month later you read the whole program again, only to find out what b is.',
      idea: 'The computer accepts almost any name. The **reader** needs one that says what is inside.',
      like: [
        ['tag', '“Winter clothes”', '`best_score`'],
        ['question', '“C”', '`x`'],
        ['cross', 'A label the shelf does not allow', 'a name with a **space** or a digit in front'],
      ],
    },
    { t: 'viz', algo: 'pl-var-story-boxes', caption: 'The coats are in box C, so A and B are opened for nothing. Put them in box 1.' },
    {
      t: 'reason',
      steps: [
        ['What was wrong with A, B and C?', 'Nothing, for the boxes. They kept everything safe. But the letters didn’t answer my question.'],
        ['What was my question?', '“What is inside?” If the label doesn’t say it, I have to open the box.'],
        ['When does that hurt?', 'Not on the day I pack. A year later, or when someone else looks, every label costs time.'],
        ['Does the same happen in a program?', 'Yes. A program is written once and read many times. Each `x` sends the reader off to look what it holds.'],
        ['So what is a good name?', 'One that answers “what is inside?” by itself: `best_score`, not `b`. A **clear name** is for the reader; the computer takes both.'],
      ],
    },
    { t: 'viz', algo: 'pl-var-names', caption: 'The computer has three rules for names. The rest is for people.' },
    { t: 'syntax', id: 'name', title: 'A name that explains itself' },
    {
      t: 'recipe',
      title: 'How to find a good name',
      steps: [
        ['Say in words what the value is.', '“The best score so far” is already the name.'],
        ['Keep the two or three words that matter.', 'Long names are slow to read, short ones say nothing.'],
        ['Join them the way your language does.', 'Other people’s code then looks like yours.'],
        ['Check the three rules: letters, digits and `_`; no digit in front; not a word of the language.', 'Otherwise the program doesn’t even start.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Two names, not one',
      goal: 'Capitals make a different name.',
      lab: 'capitals',
      rows: [
        { do: 'Store 100 under the name in capitals.', now: { SCORE: '100' } },
        { do: 'Store 64 under the small one. The first is not touched.', now: { SCORE: '100', score: '64' } },
        { do: 'Print the small one.', now: { SCORE: '100', score: '64' }, out: '64' },
        { do: 'Print the capital one.', now: { SCORE: '100', score: '64' }, out: '100' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Guess the meaning',
          ask: 'You read `t = p * n`. Then you read `total = price * count`. What do you know after each?',
          work: ['The first says: two things are multiplied. Which things?', 'The second says the same, and also what for.'],
          answer: 'The same sum for the computer. Only the second one can be checked by a reader.',
        },
        {
          title: 'Allowed or not?',
          ask: 'Which names does the computer accept: `row2`, `2row`, `last_name`, `last name`?',
          work: ['`row2`: letters, then a digit. Fine.', '`2row` starts with a digit. No.', '`last_name`: the line `_` is allowed.', '`last name` has a space, so it is two words. No.'],
          answer: 'The first and the third. The two others stop the program before it begins.',
        },
        {
          title: 'When a short name is right',
          ask: 'A program works with the point (3, 5) on a map. Are `x` and `y` bad names here?',
          work: ['Everybody knows what x and y mean for a point.', '`horizontal_position` says no more, and takes longer to read.'],
          answer: 'No, they are good ones. A name is too short only when the reader has to ask.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Code that lives for years', 'It is read far more often than it is written.'],
        ['Working with others', 'A shared style means nobody has to guess.'],
      ],
      avoid: [
        'A counter in a loop of three lines. `i` is short, and everyone knows it.',
      ],
    },
    { t: 'breakit', id: 'kept', title: 'There and back', say: 'A return ticket costs 90. For two people it should print 180.' },
    {
      t: 'recap',
      mistakes: [
        ['Two names that differ only in capitals.', 'You change one and print the other.', 'Give them different words.'],
        ['A name that no longer fits: `total` holds an average.', 'Readers trust the name and get it wrong.', 'Rename it when its meaning changes.'],
      ],
      points: [
        'Letters, digits and `_`, with no digit in front.',
        'Capitals count.',
        'The name says what the value means.',
        'Follow the style of your language.',
      ],
    },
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
