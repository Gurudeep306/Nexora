import type { Page } from '@/learn/types'

/* Iterators: the shared words. The Rust is in in/rust.ts. */

const next: Page = {
  id: 'next',
  title: 'One at a time',
  summary: 'next gives Some, Some, Some, and then None.',
  blocks: [
    {
      t: 'start',
      title: 'Press the button, take a ticket',
      scene: 'A machine hands out numbered tickets. You press, you get one. You press again, you get the next. At some point it says: empty.',
      before: 'You count places yourself: `for (i = 0; i < n; i++)`, and then read `a[i]`.',
      trouble: 'One `<=` instead of `<`, and you read past the end. And a map has no places to count.',
      idea: 'An **iterator** answers one question: is there another one? `next` says `Some(item)`, and at the end `None`.',
      like: [
        ['ticket', 'One ticket each time', '`next()` gives `Some(4)`'],
        ['cross', '“Empty”', '`None`'],
        ['repeat', 'Press until empty', 'a `for` loop'],
      ],
      terms: [
        ['Iterator', 'A value that hands out items one by one and remembers how far it is.'],
        ['Item', 'One of the things it hands out.'],
      ],
    },
    { t: 'viz', algo: 'pl-rust-it-next' },
    { t: 'syntax', id: 'loop', title: 'What a for loop does' },
    {
      t: 'recipe',
      title: 'What a for loop does for you',
      steps: [
        ['It makes an iterator from the list.', 'It remembers the place, so you don’t have to count.'],
        ['It calls `next` before each pass.', 'So an empty list gives no pass at all.'],
        ['For `Some(n)` it runs the body with n.', 'You always get a real item, never a place outside.'],
        ['At `None` it stops.', 'You can’t go one step too far.'],
      ],
    },
    {
      t: 'lab',
      id: 'rest',
      title: 'What is left in it?',
      ask: {
        q: 'next was called twice on [1, 2, 3]. What did the second call give, and how many are left?',
        options: ['Some(1) 3', 'Some(2) 3', 'Some(2) 1'],
        miss: ['The iterator remembers how far it has come.', 'What was handed out does not come again.', ''],
        answer: 2,
        why: 'Each call moves it on by one. count then goes through what is left, which is only the 3.',
      },
    },
    {
      t: 'worked',
      title: 'Two numbers, step by step',
      goal: 'How often is next called for a list of two?',
      algo: 'pl-rust-it-next',
      input: { a: '6 1' },
    },
    {
      t: 'use',
      good: [
        ['Everything you can walk through', 'Lists, maps, lines, letters and ranges all give an iterator.'],
        ['Taking them two by two', 'Call `next` twice in each pass.'],
        ['Your own types', 'Write `next`, and `for` works with them.'],
      ],
      avoid: [
        'You need the place too. Don’t count by hand: `enumerate` gives place and item.',
      ],
    },
    { t: 'breakit', id: 'fixed', title: 'The first one', say: 'It should print Some(4).' },
    {
      t: 'recap',
      mistakes: [
        ['Expecting that the iterator starts again.', 'After the end, or after `count()`, it has nothing more to give.', 'Make a new one with `v.iter()`.'],
        ['Changing the list while walking through it.', '`cannot borrow \'v\' as mutable`', 'Collect the changes and make them afterwards.'],
      ],
      points: [
        '`next` gives `Some`, then `None`.',
        'A `for` loop is `next` in a loop.',
        'For n items, `next` is called n + 1 times.',
      ],
    },
    {
      t: 'make',
      id: 'pairs',
      title: 'Swap the neighbours',
      task: 'Print the words two by two in swapped order: `a b c d` becomes `b a d c`. If one is left over at the end, it stays where it is.',
      tests: [
        { input: '1 2 3 4 5\n', output: '2 1 4 3 5\n' },
        { input: '7\n', output: '7\n' },
        { input: '8 9\n', output: '9 8\n' },
      ],
      hints: ['Call next yourself: `while let Some(a) = it.next()`.', 'Inside, ask once more: `match it.next()`.', 'With `Some(b)`, b goes first and then a. With `None`, only a.'],
      slips: [
        { id: 'lost', out: ['2 1 4 3\n', '\n', '9 8\n'], say: 'The last one is lost. When the second next gives None, you still hold a.' },
        { id: 'plain', out: ['1 2 3 4 5\n', '7\n', '8 9\n'], say: 'Nothing is swapped yet. Of each pair, the second one goes first.' },
      ],
    },
    { t: 'check', ids: ['it-ne-end', 'it-ne-mut', 'it-ne-while'] },
    {
      t: 'deeper',
      title: 'One required method',
      blocks: [
        {
          t: 'md',
          md: `\`\`\`rust
trait Iterator {
    type Item;
    fn next(&mut self) -> Option<Self::Item>;
    // and about 75 more, all built on next
}
\`\`\`

Whoever writes \`next\` gets \`map\`, \`filter\`, \`sum\` and all the others for nothing. You will do that in the chapter on traits.

After None, most iterators keep on giving None, but it is not promised. \`fuse()\` makes sure of it. \`peekable()\` lets you look at the next one without taking it, which is what readers of text need all the time.

Read more: *The Rust Programming Language*, [Iterators](https://doc.rust-lang.org/book/ch13-02-iterators.html). [Iterator](https://doc.rust-lang.org/std/iter/trait.Iterator.html). Blandy, Orendorff and Tindall, *Programming Rust* (2e), chapter 15. Gjengset, *Rust for Rustaceans*, chapter 2.`,
        },
      ],
    },
  ],
}

const lazy: Page = {
  id: 'lazy',
  title: 'Nobody works ahead',
  summary: 'A chain runs only when someone asks for a result.',
  blocks: [
    {
      t: 'start',
      title: 'Cook only what is ordered',
      scene: 'A cook doesn’t prepare the whole menu in the morning. Someone orders two plates, so two plates are made, one after the other.',
      before: 'Square all numbers into a new list. Pick the large ones into another. Then take the first two.',
      trouble: 'A million squares are worked out for two results, and two lists are thrown away.',
      idea: 'A chain of steps is only a **plan**. Nothing runs until the end asks for a result, and then item by item.',
      like: [
        ['form', 'The order slip', '`.map(…).filter(…)`'],
        ['bell', '“Two plates, please”', '`.take(2).collect()`'],
        ['food', 'One plate at a time', 'one item goes through all steps'],
      ],
      terms: [
        ['Adapter', 'A step that turns one iterator into another: `map`, `filter`, `take`.'],
        ['Closure', 'A small function without a name: `|n| n * n`.'],
        ['Lazy', 'Working only when asked.'],
      ],
    },
    { t: 'viz', algo: 'pl-rust-it-lazy' },
    { t: 'syntax', id: 'links', title: 'Links, and one end' },
    {
      t: 'recipe',
      title: 'How to build a chain',
      steps: [
        ['Begin with a source, such as `v.iter()`.', 'It can hand out items.'],
        ['Add steps: `map` changes, `filter` chooses, `take` limits.', 'Each one only notes what to do.'],
        ['Put an end on it: `collect`, `sum` or `count`.', 'Only the end asks for items. Without it nothing happens.'],
        ['Read it aloud from top to bottom.', 'If you can’t, a plain loop is better.'],
      ],
    },
    {
      t: 'lab',
      id: 'when',
      title: 'When does it run?',
      ask: {
        q: 'map prints what it sees. Which line comes out first?',
        options: ['see 1', 'made', '6'],
        miss: ['map is only written down there. Nobody has asked for a number yet.', '', 'To add them up, all of them have to be seen first.'],
        answer: 1,
        why: 'The chain does nothing until sum asks for the first number.',
      },
    },
    {
      t: 'worked',
      title: 'Other numbers, step by step',
      goal: 'Two squares above 10 are wanted. Which numbers are never looked at?',
      algo: 'pl-rust-it-lazy',
      input: { a: '5 1 6 2 9' },
    },
    {
      t: 'use',
      good: [
        ['Endless rows', '`(1..)` never ends. With `take(10)` that is no problem.'],
        ['Large files', '`lines()` reads one line at a time, not the whole file.'],
        ['Stopping early', '`find` ends at the first hit.'],
      ],
      avoid: [
        'The steps print or change something outside. A `for` loop shows better when that happens.',
      ],
    },
    { t: 'breakit', id: 'collect', title: 'Twice as much', say: 'It should print [2, 4, 6].' },
    {
      t: 'recap',
      mistakes: [
        ['Writing only `v.iter().map(…);` and expecting that it runs.', 'A warning: `iterators are lazy and do nothing unless consumed`', 'Use a `for` loop, or `for_each`.'],
        ['Putting `take(2)` before `filter`.', 'You get fewer than two results.', 'First choose, then limit. The order of the steps counts.'],
      ],
      points: [
        'The steps are a plan, the end makes it run.',
        'One item goes through all steps before the next one starts.',
        'What nobody asks for is never worked out.',
      ],
    },
    { t: 'arrange', id: 'chain', title: 'The first large square', goal: 'Square the numbers, keep those above 5, take one, add up. It prints 9.' },
    {
      t: 'make',
      id: 'sevens',
      title: 'From an endless row',
      task: 'Read k and n. Print the first n multiples of k that **end in 7**. For every k here there are enough of them.',
      tests: [
        { input: '3 2\n', output: '27 57\n' },
        { input: '7 3\n', output: '7 77 147\n' },
        { input: '9 1\n', output: '27\n' },
      ],
      hints: ['`(1..)` counts for ever. That is fine, as long as someone stops asking.', '`.map(|i| i * k)` and `.filter(|x| x % 10 == 7)`', '`.take(n)` comes after the filter, so it counts only what has passed.'],
      slips: [
        { id: 'early', out: ['\n', '7\n', '\n'], say: 'You took n multiples first, and then looked which end in 7. Turn the two round.' },
        { id: 'one', out: ['27\n', '7\n', '27\n'], say: 'You stopped at the first one. n of them are wanted.' },
      ],
    },
    { t: 'check', ids: ['it-la-none', 'it-la-order', 'it-la-cost'] },
    {
      t: 'deeper',
      title: 'What does a chain cost?',
      blocks: [
        {
          t: 'md',
          md: `Every link is a small struct around the one before it. The compiler knows all their types, puts the calls to \`next\` into each other, and what comes out is a plain loop. The Book measures it: the loop and the chain are equally fast.

What does cost is \`collect\` in the middle of a chain: that makes a whole list. Leave it out unless you need the list.

The links are called **adapters** (\`map\`, \`filter\`, \`take\`, \`skip\`, \`zip\`, \`rev\`), the ends **consumers** (\`sum\`, \`count\`, \`collect\`, \`max\`, \`any\`, \`find\`). A chain without an end does nothing, and the compiler warns you.

Read more: *The Rust Programming Language*, [Performance in loops vs. iterators](https://doc.rust-lang.org/book/ch13-04-performance.html). *Programming Rust* (2e), chapter 15, "Iterator adapters". *Rust for Rustaceans*, chapter 2.`,
        },
      ],
    },
  ],
}

const ways: Page = {
  id: 'ways',
  title: 'Look, change, take',
  summary: 'iter, iter_mut and into_iter hand out different things.',
  blocks: [
    {
      t: 'start',
      title: 'Look, write on them, or give them away',
      scene: 'You have a stack of photos. You can show them round, write a date on each, or give them away. Only afterwards does it matter which.',
      before: 'In many languages every loop looks alike, whether it changes the list or not.',
      trouble: 'You must read the whole body to know what is left of the list afterwards.',
      idea: 'One sign at the loop says it: **`&v`** looks, **`&mut v`** changes, **`v`** uses it up.',
      like: [
        ['eye', 'Show them round', '`for x in &v`'],
        ['pencil', 'Write a date on each', '`for x in &mut v`'],
        ['gift', 'Give them away', '`for x in v`'],
      ],
      terms: [
        ['`iter()`', 'The same as `&v`: hands out `&T`, for looking.'],
        ['`iter_mut()`', 'The same as `&mut v`: hands out `&mut T`, with the pen.'],
        ['`into_iter()`', 'The same as `v`: hands out the items themselves.'],
      ],
    },
    { t: 'viz', algo: 'pl-rust-it-ways' },
    { t: 'syntax', id: 'three', title: 'Three loops, three types' },
    {
      t: 'recipe',
      title: 'Which of the three?',
      steps: [
        ['Do you need the list afterwards? If not, `for x in v`.', 'You get the items themselves and may keep them.'],
        ['Do you change the items? `for x in &mut v`.', 'x is an arrow to the place, so write `*x = …`.'],
        ['Otherwise take `for x in &v`.', 'It’s the usual case, and changes nothing.'],
      ],
    },
    {
      t: 'lab',
      id: 'marks',
      title: 'Is the list changed?',
      ask: {
        q: 'The loop goes over &mut words and pushes a ! to each. What is printed after it?',
        options: ['["hi!", "om!"]', '["hi", "om"]', 'The compiler refuses it'],
        miss: ['', 'w is a &mut to the word in the list, not a copy of it.', 'words is mut, and the loan ends with the loop.'],
        answer: 0,
        why: 'The loop hands out one &mut after another, each to a word in the list itself.',
      },
    },
    {
      t: 'worked',
      title: 'Another list, step by step',
      goal: 'Add up, double, use up. What is in v after each loop?',
      algo: 'pl-rust-it-ways',
      input: { a: '2 6' },
    },
    {
      t: 'use',
      good: [
        ['Adding up', 'Only look: `&v`.'],
        ['Raising all marks', 'Change in place: `&mut v`.'],
        ['Handing texts on', 'Move them into another list, without `clone`: `v`.'],
      ],
      avoid: [
        'Don’t clone the list to loop over it. A `&` in front is enough.',
      ],
    },
    { t: 'breakit', id: 'after', title: 'Print them, then count them', say: 'It should print tea, milk and 2.' },
    {
      t: 'recap',
      mistakes: [
        ['Writing `for x in v.iter() { x += 1; }`.', 'It is refused: x is a `&`, for looking only', 'Use `&mut v` and `*x += 1`.'],
        ['Changing a copy: `for mut x in v.clone()`.', 'The list is as it was.', 'The loop changed the items of the clone. Take `&mut v`.'],
      ],
      points: [
        '`&v` looks, `&mut v` changes, `v` uses up.',
        'Behind an arrow you write with a star: `*x`.',
        'After `for x in v`, the list is gone.',
      ],
    },
    {
      t: 'make',
      id: 'bonus',
      title: 'A bonus for everyone',
      task: 'The first line is a bonus, the second has marks. Raise every mark **in the list** by the bonus, but never above 100. main prints the list.',
      tests: [
        { input: '5\n60 97 100\n', output: '65 100 100\n' },
        { input: '10\n0 95\n', output: '10 100\n' },
        { input: '1\n50\n', output: '51\n' },
      ],
      hints: ['`for m in &mut marks` or `for m in marks.iter_mut()`.', 'm is a &mut, so the number itself is `*m`.', '`*m = (*m + bonus).min(100);`'],
      slips: [
        { id: 'above', out: ['65 102 105\n', '10 105\n', '51\n'], say: 'Some marks went above 100. Cut them off there.' },
        { id: 'copy', out: ['60 97 100\n', '0 95\n', '50\n'], say: 'The list is as before. You changed a copy, not the numbers in it.' },
      ],
    },
    { t: 'check', ids: ['it-wa-type', 'it-wa-same', 'it-wa-string'] },
    {
      t: 'deeper',
      title: 'Where the & comes from',
      blocks: [
        {
          t: 'md',
          md: `\`for x in e\` calls \`IntoIterator::into_iter(e)\`. A Vec has that three times: for \`Vec<T>\`, for \`&Vec<T>\` and for \`&mut Vec<T>\`. So the \`&\` before the list decides what x is.

| written | x is | the list after it |
|---|---|---|
| \`for x in &v\` | \`&T\` | as before |
| \`for x in &mut v\` | \`&mut T\` | changed in place |
| \`for x in v\` | \`T\` | gone |

In closures the & shows up again: \`v.iter().filter(|x| …)\` gets a \`&&T\`, because filter only looks at what iter lends. Write \`|x| **x > 5\` or \`|&&x| x > 5\`. \`.copied()\` takes one & away for numbers, \`.cloned()\` does it for everything else.

Read more: [std::iter, the three forms](https://doc.rust-lang.org/std/iter/index.html#the-three-forms-of-iteration). *Programming Rust* (2e), chapter 15, "IntoIterator implementations". *The Rust Programming Language*, chapter 13.`,
        },
      ],
    },
  ],
}

const fold: Page = {
  id: 'fold',
  title: 'What comes out at the end',
  summary: 'sum, max, collect and fold turn a row into a value.',
  blocks: [
    {
      t: 'start',
      title: 'The running total at the till',
      scene: 'At the till, each price is added to what is on the display. After the last item, the display shows what you pay.',
      before: 'You put a variable in front of the loop, change it inside, and use it after.',
      trouble: 'Three places for one thought. With a wrong starting value, all that follows is wrong.',
      idea: '`fold` carries **one value along**: a start, and a rule for how each item changes it. `sum` and `max` are ready-made ones.',
      like: [
        ['calculator', 'The display', 'the carried value, `acc`'],
        ['receipt', 'The next price', 'the item, `d`'],
        ['flag', 'It starts at 0', 'the first argument of `fold`'],
      ],
      terms: [
        ['Accumulator', 'The value that is carried along, often called `acc`.'],
        ['Collect', 'To gather all items into a list, a map or a text.'],
      ],
    },
    { t: 'viz', algo: 'pl-rust-it-fold' },
    { t: 'syntax', id: 'ends', title: 'Ends for a chain' },
    {
      t: 'recipe',
      title: 'How to end a chain',
      steps: [
        ['Look for a ready-made end: `sum`, `count`, `max`, `any`.', 'Its name says what it does.'],
        ['Do you want all the items? Use `collect`, and name the type.', 'It can build several, so it has to know which.'],
        ['Otherwise `fold(start, |acc, x| …)`.', 'The start is the answer for an empty list.'],
        ['Test it on paper with two items.', 'Then you see whether the rule and the start fit.'],
      ],
    },
    {
      t: 'lab',
      id: 'zip',
      title: 'Three names, two marks',
      ask: {
        q: 'zip goes through both lists together. What is printed?',
        options: ['asha 82 and om 91', 'All three, tara with 0', 'It panics at tara'],
        miss: ['', 'zip never makes up a value.', 'A None from the marks simply ends it.'],
        answer: 0,
        why: 'zip stops as soon as one of the two has nothing left. Nobody tells you about tara.',
      },
    },
    {
      t: 'worked',
      title: 'Three other digits, step by step',
      goal: 'From the digits 5, 1 and 9 to one number.',
      algo: 'pl-rust-it-fold',
      input: { a: '5 1 9' },
    },
    {
      t: 'use',
      good: [
        ['Totals', '`sum` for prices, `product` for chances.'],
        ['Questions to a list', '`any` and `all`: has everybody passed?'],
        ['Two lists side by side', '`zip` puts name and mark together.'],
      ],
      avoid: [
        'The rule needs several lines and an `if`. A loop with a name for the value is clearer.',
      ],
    },
    { t: 'breakit', id: 'which', title: 'Add them up', say: 'It should print 12.' },
    {
      t: 'recap',
      mistakes: [
        ['Using `max()` like a number.', '`mismatched types`: it is an `Option`', 'An empty list has no largest. Say what to do then.'],
        ['Starting a product with 0.', 'The result is always 0.', 'Start with the value that changes nothing: 0 for plus, 1 for times.'],
      ],
      points: [
        'An end turns a row into one value.',
        'The start of `fold` is the answer for nothing.',
        '`zip` stops at the shorter list.',
      ],
    },
    { t: 'arrange', id: 'join', title: 'Clean, choose, join', goal: 'Cut the spaces off, keep words of more than two letters, and join them. It prints tearice.' },
    {
      t: 'make',
      id: 'list',
      title: 'Who has passed?',
      task: 'The first line has names, the second their marks. For each mark of 40 or more print the **place in the full list** (from 1), the name and the mark.',
      tests: [
        { input: 'asha om ravi\n82 30 55\n', output: '1 asha 82\n3 ravi 55\n' },
        { input: 'a b\n10 40\n', output: '2 b 40\n' },
        { input: 'x\n99\n', output: '1 x 99\n' },
      ],
      hints: ['`names.iter().zip(&marks)` gives pairs.', '`.enumerate()` puts a number, from 0, before each of them.', 'The pattern is `(i, (name, mark))`. Number them first, choose afterwards.'],
      slips: [
        { id: 'renumbered', out: ['1 asha 82\n2 ravi 55\n', '1 b 40\n', '1 x 99\n'], say: 'You numbered only those who passed. Give out the numbers before you choose.' },
        { id: 'zero', out: ['0 asha 82\n2 ravi 55\n', '1 b 40\n', '0 x 99\n'], say: 'enumerate begins with 0. People count from 1.' },
      ],
    },
    { t: 'check', ids: ['it-fo-collect', 'it-fo-empty', 'it-fo-start'] },
    {
      t: 'deeper',
      title: 'collect can make many things',
      blocks: [
        {
          t: 'md',
          md: `\`collect\` makes whatever type you ask for, if it can be built from a row of items: a \`Vec\`, a \`String\` from letters, a \`HashMap\` from pairs, a \`BTreeSet\`.

The most useful one: a row of \`Result\`s becomes **one** \`Result\` with a list in it. \`words.map(|w| w.parse::<i32>()).collect::<Result<Vec<_>, _>>()\` gives all the numbers, or the first error.

\`max_by_key\` takes the **last** of several equal ones, \`min_by_key\` the first. \`max\` on an empty row is None, but \`sum\` is 0.

Read more: [Iterator::collect](https://doc.rust-lang.org/std/iter/trait.Iterator.html#method.collect) and [FromIterator](https://doc.rust-lang.org/std/iter/trait.FromIterator.html). *Programming Rust* (2e), chapter 15, "Consuming iterators". *The Rust Programming Language*, chapter 13.`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [next, lazy, ways, fold]
