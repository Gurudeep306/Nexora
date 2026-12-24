import type { Page } from '@/learn/types'

/* HashMap and BTreeMap: the shared words. The Rust is in in/rust.ts. */

const insert: Page = {
  id: 'insert',
  title: 'What do they hand back?',
  summary: 'insert and get answer with Some or None.',
  blocks: [
    {
      t: 'start',
      title: 'The cloakroom answers',
      scene: 'You hand in ticket 27 at a cloakroom. Either you get your coat, or you hear: nothing under this number. Both are clear answers.',
      before: 'Other languages return a special empty value, or quietly make an entry, when the name isn’t there.',
      trouble: 'You notice it much later, at a place that has nothing to do with it.',
      idea: 'Each question to a `HashMap` is answered with **`Some` or `None`**. You see at once whether something was there.',
      like: [
        ['ticket', 'The ticket', 'the **key**'],
        ['umbrella', 'What hangs under it', 'the **value**'],
        ['question', '“Was there something?”', '`Some(…)` or `None`'],
      ],
      terms: [
        ['Key', 'What you search by, such as a name.'],
        ['Value', 'What is stored under it, such as a mark.'],
        ['Hash', 'A number worked out from the key. It says where to look, so the search is quick.'],
      ],
    },
    { t: 'viz', algo: 'pl-rust-map-insert' },
    { t: 'syntax', id: 'ask', title: 'Putting in and asking' },
    {
      t: 'recipe',
      title: 'How to use a map',
      steps: [
        ['Bring it in: `use std::collections::HashMap;`.', 'It isn’t there by itself, unlike `Vec`.'],
        ['Put in with `insert(key, value)`.', 'The answer is the old value, if there was one.'],
        ['Ask with `get(&key)`.', 'You get `Some(&value)` or `None`, and never a crash.'],
        ['Say what to do for `None`: `unwrap_or(&0)`, or a `match`.', 'A missing name is normal, not a mistake.'],
      ],
    },
    {
      t: 'lab',
      id: 'twice',
      title: 'The same key twice',
      ask: {
        q: 'pen goes in with 5, then with 7. What are the old value and the number of keys?',
        options: ['None 2', 'Some(5) 1', 'Some(7) 1'],
        miss: ['pen was there already, and a key is there only once.', '', 'It hands back the value that had to go.'],
        answer: 1,
        why: 'The 7 took the place of the 5. If you do not look at what comes back, the 5 is lost without a word.',
      },
    },
    {
      t: 'worked',
      title: 'Another name, step by step',
      goal: 'zoya gets a mark, and then a new one. What does each call answer?',
      algo: 'pl-rust-map-insert',
      input: { k: 'zoya', m: '77' },
    },
    {
      t: 'use',
      good: [
        ['Looking up by name', 'A phone book, prices, settings.'],
        ['Remembering what you have seen', 'A `HashSet` is a map with keys only.'],
        ['Not computing twice', 'Store each result under its input, and look there first.'],
      ],
      avoid: [
        'Keys that run 0, 1, 2 and so on. A `Vec` is simpler and faster.',
        'You need the entries in order. The last page has the map for that.',
      ],
    },
    { t: 'breakit', id: 'missing', title: 'How many mangoes?', say: 'It should print 0.' },
    {
      t: 'recap',
      mistakes: [
        ['Expecting the order in which you put them in.', 'Another order in each run.', 'Use a `BTreeMap`, or sort the keys before printing.'],
        ['Overwriting without noticing: `insert` twice with the same key.', 'The first value is gone.', 'Look at the answer of `insert`, or use `entry`, on the next page.'],
      ],
      points: [
        '`insert` answers with the old value, if there was one.',
        '`get` answers `Some` or `None`. `m[key]` stops the program when it’s missing.',
        'One key, one value.',
      ],
    },
    {
      t: 'make',
      id: 'book',
      title: 'A small phone book',
      task: '`set k v` stores v, and prints `new`, or `was` and the old value. `get k` prints the value or `none`. `del k` takes k out.',
      tests: [
        { input: 'set a 1\nset a 2\nget a\ndel a\nget a\n', output: 'new\nwas 1\n2\nnone\n' },
        { input: 'get x\nset x 7\n', output: 'none\nnew\n' },
        { input: 'set a 1\nset b 2\nget b\n', output: 'new\nnew\n2\n' },
      ],
      hints: ['insert hands back all you need: `match book.insert(w[1], w[2])`.', '`Some(old) => println!("was {old}")` and `None => println!("new")`.', 'For get: `book.get(w[1]).unwrap_or(&"none")`.'],
      slips: [
        { id: 'kept', out: ['new\nwas 1\n1\nnone\n', 'none\nnew\n', 'new\nnew\n2\n'], say: 'The old value stayed in the map. After set, the new one should be there.' },
        { id: 'same', out: ['new\nwas 2\n2\nnone\n', 'none\nnew\n', 'new\nnew\n2\n'], say: 'You print the new value, not the one that was there before.' },
      ],
    },
    { t: 'check', ids: ['map-in-get', 'map-in-key', 'map-in-index'] },
    {
      t: 'deeper',
      title: 'What can be a key?',
      blocks: [
        {
          t: 'md',
          md: `A key needs \`Eq\` and \`Hash\`: two keys can be compared, and a number can be made from each. Your own types get both with \`#[derive(PartialEq, Eq, Hash)]\`. \`f64\` has neither, because NaN is not equal to itself.

The map owns its keys and values. With \`HashMap<String, i32>\` you still ask with a \`&str\`: \`m.get("om")\` makes no new text.

Rust's map uses SipHash with a secret that differs in every run. An attacker can then not send keys that all land in the same place. It also means that the order of a loop differs from run to run.

Read more: *The Rust Programming Language*, [Hash maps](https://doc.rust-lang.org/book/ch08-03-hash-maps.html). [HashMap](https://doc.rust-lang.org/std/collections/struct.HashMap.html). Blandy, Orendorff and Tindall, *Programming Rust* (2e), chapter 16. Klabnik and Nichols, chapter 8.`,
        },
      ],
    },
  ],
}

const entry: Page = {
  id: 'entry',
  title: 'Counting',
  summary: 'entry finds the place, or_insert fills it once.',
  blocks: [
    {
      t: 'start',
      title: 'The tally sheet',
      scene: 'You count which drinks were ordered. New drink: write its name, with zero strokes. Then add a stroke. Known drink: just the stroke.',
      before: 'You look whether the word is there. If not, you put in 0. Then you look it up again, to add one.',
      trouble: 'Three searches for a single stroke, and four lines in which something can be forgotten.',
      idea: '`entry` finds the **line on the sheet** once. `or_insert(0)` fills it if it’s new, and hands you the number to change.',
      like: [
        ['list', 'Find the line of this drink', '`entry(w)`'],
        ['pencil', 'New? Write a zero', '`.or_insert(0)`'],
        ['plus', 'Add a stroke', '`*… += 1`'],
      ],
      terms: [
        ['Entry', 'The place of a key in the map, whether filled or still empty.'],
        ['Dereference', 'The star `*`: go along the arrow, to the value itself.'],
      ],
    },
    { t: 'viz', algo: 'pl-rust-map-entry' },
    { t: 'syntax', id: 'line', title: 'One line for both cases' },
    {
      t: 'recipe',
      title: 'The counting line, piece by piece',
      steps: [
        ['`counts.entry(w)` finds the place.', 'One search, for both cases.'],
        ['`.or_insert(0)` fills it if it’s empty.', 'An existing number stays as it is.'],
        ['The answer is a `&mut` to the number.', 'It leads right into the map.'],
        ['`*… += 1` counts one up.', 'The star is needed to change the number, not the arrow.'],
      ],
    },
    {
      t: 'lab',
      id: 'fill',
      title: 'One is there, one is not',
      ask: {
        q: 'a is in the map with 5, b is not in it. What do the two entry lines leave?',
        options: ['5 1', '0 1', '5 0'],
        miss: ['', 'or_insert(0) never writes over a value that is there.', 'b was filled with 0, and then 1 was added.'],
        answer: 0,
        why: 'For a, nothing happens. For b a 0 goes in first, and += 1 works on it.',
      },
    },
    {
      t: 'worked',
      title: 'Four other words, step by step',
      goal: 'How often does each one come?',
      algo: 'pl-rust-map-entry',
      input: { w: 'tea om tea milk' },
    },
    {
      t: 'use',
      good: [
        ['Counting', 'Words in a text, votes, visits per page.'],
        ['Adding up', 'Expenses by month: `*sum.entry(month).or_insert(0) += price`.'],
        ['Starting values', 'A new player begins with 100 points, an old one keeps theirs.'],
      ],
      avoid: [
        'You only want to look. `entry` with `or_insert` puts a new key into the map; `get` doesn’t.',
      ],
    },
    { t: 'breakit', id: 'star', title: 'One visitor', say: 'It should print 1.' },
    {
      t: 'recap',
      mistakes: [
        ['Thinking `or_insert(0)` sets it back to 0.', 'You look for a mistake that isn’t there.', 'It writes only when the place is empty.'],
        ['Working out something costly: `or_insert(load())`.', '`load` runs each time, even when the entry exists.', '`or_insert_with(load)` runs it only when needed.'],
      ],
      points: [
        'One line counts: `*m.entry(k).or_insert(0) += 1;`',
        '`or_insert` never overwrites.',
        'You get a `&mut` into the map.',
      ],
    },
    { t: 'arrange', id: 'count', title: 'How often is each word there?', goal: 'count hands back a map from words to counts. It prints 2.' },
    {
      t: 'make',
      id: 'top',
      title: 'The most common word',
      task: 'Print the word that comes most often, and how often. If several do, print the one that is first in the **alphabet**.',
      tests: [
        { input: 'tea om tea om rice\n', output: 'om 2\n' },
        { input: 'b a\n', output: 'a 1\n' },
        { input: 'x x y\n', output: 'x 2\n' },
      ],
      hints: ['Count first: `*counts.entry(w).or_insert(0) += 1;`', 'Then go through the map and keep the best one so far.', 'Better means: a larger count, or an equal count and `word < best`.'],
      slips: [
        { id: 'late', out: ['tea 2\n', 'b 1\n', 'x 2\n'], say: 'With equal counts, the last in the alphabet wins here. Turn that comparison round.' },
        { id: 'from-one', out: ['om 3\n', 'a 2\n', 'x 3\n'], say: 'Every count is one too high. What should a new word begin with, before you add?' },
      ],
    },
    { t: 'check', ids: ['map-en-what', 'map-en-twice', 'map-en-fill'] },
    {
      t: 'deeper',
      title: 'The whole entry family',
      blocks: [
        {
          t: 'md',
          md: `\`m.entry(k)\` is an enum: \`Occupied\` or \`Vacant\`. Its methods save you the \`match\`:

- \`or_insert(v)\`: v, if it is empty.
- \`or_insert_with(|| …)\`: the same, but the value is made only if it is needed.
- \`or_default()\`: 0, an empty text, an empty list.
- \`and_modify(|n| *n += 1).or_insert(1)\`: change it, or begin with this.

With \`contains_key\` and then \`insert\`, the key is looked up two or three times. With \`get_mut\` and then \`insert\` in the None case, older compilers even refused. The entry avoids both.

Read more: [Entry](https://doc.rust-lang.org/std/collections/hash_map/enum.Entry.html). *Programming Rust* (2e), chapter 16, "Entries". Gjengset, *Rust for Rustaceans*, chapter 3.`,
        },
      ],
    },
  ],
}

const group: Page = {
  id: 'group',
  title: 'Grouping',
  summary: 'A map of lists, filled in one line.',
  blocks: [
    {
      t: 'start',
      title: 'Pigeonholes',
      scene: 'Letters are sorted into pigeonholes, one for each street. When a street comes up for the first time, you put up a new, empty hole.',
      before: 'Before each letter you ask: is there a hole already? If not, make one, then put the letter in.',
      trouble: 'The question stands in front of every push. Forget it once, and the program stops at the first new street.',
      idea: 'A map whose values are **lists**. `or_default` makes the empty list by itself.',
      like: [
        ['tag', 'The street on the hole', 'the key'],
        ['inbox', 'The hole', 'a `Vec`'],
        ['mail', 'Put the letter in', '`.push(w)`'],
      ],
      terms: [
        ['Group key', 'What the things in a group have in common, such as the first letter.'],
        ['Default', 'The usual empty value of a type: `[]`, `""` or 0.'],
      ],
    },
    { t: 'viz', algo: 'pl-rust-map-group' },
    { t: 'syntax', id: 'lists', title: 'A list for each key' },
    {
      t: 'recipe',
      title: 'How to group',
      steps: [
        ['Decide what a group has in common.', 'That is the key. Work it out from each item.'],
        ['Make a map from the key to a `Vec`.', 'Each key has one value, and that value is a whole list.'],
        ['Find the list: `entry(key).or_default()`.', 'A new key gets an empty list.'],
        ['Push the item into it.', 'You hold a `&mut` to the list, so it lands in the map.'],
      ],
    },
    {
      t: 'lab',
      id: 'default',
      title: 'Who makes the list?',
      ask: {
        q: 'Two words are pushed under t. How many keys are there, and what is under t?',
        options: ['2 ["tea", "tulsi"]', '1 ["tulsi"]', '1 ["tea", "tulsi"]'],
        miss: ['Both went under the same key.', 'or_default does not make a new list if one is there.', ''],
        answer: 2,
        why: 'The first line makes the list, the second finds it. Both add to the same one.',
      },
    },
    {
      t: 'worked',
      title: 'Other words, step by step',
      goal: 'Four words by their first letter. How many groups are there?',
      algo: 'pl-rust-map-group',
      input: { w: 'om oil rice red' },
    },
    {
      t: 'use',
      good: [
        ['Reports', 'Orders by city, marks by class.'],
        ['Words made of the same letters', 'tea and eat: sort the letters, and take that as the key.'],
        ['Finding doubles', 'Files with the same size could be the same file.'],
      ],
      avoid: [
        'You only need the number in each group. Count then; the lists cost memory.',
        'The data is already sorted by key. `chunk_by` cuts such a list into groups without a map.',
      ],
    },
    { t: 'breakit', id: 'reach', title: 'One more under t', say: 'It should print ["tulsi", "tea"].' },
    {
      t: 'recap',
      mistakes: [
        ['Using `insert(key, vec![w])` for each word.', 'In every group only the last word is left.', '`insert` replaces the list. Use `entry` and `push`.'],
        ['Printing the groups and expecting the same order each time.', 'The order differs from run to run.', 'Take a `BTreeMap`, or sort the keys.'],
      ],
      points: [
        'Key: what they share. Value: a list.',
        '`entry(k).or_default().push(x)` does it all.',
        'The order of the groups is open in a `HashMap`.',
      ],
    },
    {
      t: 'make',
      id: 'anagrams',
      title: 'The same letters',
      task: 'Words with the same letters belong together, as tea and eat do. Print each group on a line. The groups go in the order of their sorted letters.',
      tests: [
        { input: 'tea eat tan ate nat\n', output: 'tea eat ate\ntan nat\n' },
        { input: 'om mo a\n', output: 'a\nom mo\n' },
        { input: 'x\n', output: 'x\n' },
      ],
      hints: ['What do tea and eat have in common? The same letters in order: aet. That is the key.', 'Collect the letters into a `Vec<char>` and sort it. A Vec can be a key.', 'A `BTreeMap` goes through its keys in order by itself.'],
      slips: [
        { id: 'length', out: ['tea eat tan ate nat\n', 'a\nom mo\n', 'x\n'], say: 'These are grouped by length. tan and tea are equally long, but have other letters.' },
        { id: 'itself', out: ['ate\neat\nnat\ntan\ntea\n', 'a\nmo\nom\n', 'x\n'], say: 'Every word is a group of its own. The key has to be equal for tea and eat.' },
      ],
    },
    { t: 'check', ids: ['map-gr-default', 'map-gr-mut', 'map-gr-set'] },
    {
      t: 'deeper',
      title: 'Finding a good key',
      blocks: [
        {
          t: 'md',
          md: `Many puzzles are a map plus the right key. Same letters: the sorted letters. Same remainder: \`n % k\`. Points on one line: the slope as a reduced fraction. The question is always: what is equal for exactly those that belong together?

A key can be a pair or a list as well: \`HashMap<(i32, i32), Vec<Shop>>\` files shops by the square of the city they are in.

If you only want to know **whether** something was there, use a \`HashSet\`. Its \`insert\` hands back \`false\` if the value was in it already.

Read more: [HashSet](https://doc.rust-lang.org/std/collections/struct.HashSet.html). *Programming Rust* (2e), chapter 16, "HashSet and BTreeSet". Bentley, *Programming Pearls*, column 2, on anagrams.`,
        },
      ],
    },
  ],
}

const order: Page = {
  id: 'order',
  title: 'A map in order',
  summary: 'BTreeMap keeps keys sorted and answers ranges.',
  blocks: [
    {
      t: 'start',
      title: 'The next bus',
      scene: 'It’s 12 o’clock at the bus stop. You don’t ask for the bus at 12 exactly. You ask for the first one from now on.',
      before: 'A `HashMap` finds only exact keys. For the next time you would go through all of them.',
      trouble: 'With each question you look at the whole timetable, or sort it again.',
      idea: 'A `BTreeMap` keeps its keys **in order**. So it can answer: the first, the last, and everything from here on.',
      like: [
        ['ordered', 'The timetable, early to late', '`BTreeMap`'],
        ['clock', 'From now on', '`range(12..)`'],
        ['bus', 'The first one there', '`.next()`'],
      ],
      terms: [
        ['BTreeMap', 'A map with sorted keys. It keeps them in small sorted blocks.'],
        ['Range', 'All keys from one value to another, such as `9..12`.'],
      ],
    },
    { t: 'viz', algo: 'pl-rust-map-order' },
    { t: 'syntax', id: 'btree', title: 'What only this one can do' },
    {
      t: 'recipe',
      title: 'How to ask for the next one',
      steps: [
        ['Take `BTreeMap` and fill it with `insert`, as before.', 'It puts each key in its place.'],
        ['Ask for a part: `m.range(12..)`.', 'It begins at the first key that isn’t smaller.'],
        ['Take the first of it: `.next()`.', 'You get `Some((key, value))`, or `None` when nothing follows.'],
        ['For the last one before, use `m.range(..12).next_back()`.', 'The same part, read from its end.'],
      ],
    },
    {
      t: 'lab',
      id: 'keys',
      title: 'Which key comes first?',
      ask: {
        q: 'The keys 30, 10 and 20 go in, in this order. In which order does the loop see them?',
        options: ['30 10 20', '10 20 30', 'It differs from run to run'],
        miss: ['Neither map remembers in which order the keys came.', '', 'That is what a HashMap does.'],
        answer: 1,
        why: 'A BTreeMap keeps its keys sorted, so the output is the same every time.',
      },
    },
    {
      t: 'worked',
      title: 'Another day, step by step',
      goal: 'Buses at 16, 7 and 10. Now it is 9.',
      algo: 'pl-rust-map-order',
      input: { a: '16 7 10', x: '9' },
    },
    {
      t: 'use',
      good: [
        ['Timetables and calendars', 'Which appointment is next?'],
        ['Ranges', 'Which tax rate belongs to this income? The last limit that is not above it.'],
        ['Tidy output', '`for (k, v) in &m` goes from the smallest key to the largest.'],
      ],
      avoid: [
        'You only look up exact keys. A `HashMap` is usually faster there.',
      ],
    },
    { t: 'breakit', id: 'sold', title: 'What is still there?', say: 'It should print {"rice": 4, "tea": 2}.' },
    {
      t: 'recap',
      mistakes: [
        ['Writing `range(12)` instead of `range(12..)`.', '`the trait bound … RangeBounds … is not satisfied`', 'A part has a beginning and an end: `12..` or `9..12`.'],
        ['Expecting that times as text are in order: "9" and "10".', '"10" stands before "9".', 'Text is sorted letter by letter. Use numbers as keys.'],
      ],
      points: [
        '`HashMap`: exact and quick. `BTreeMap`: in order.',
        '`range(x..).next()` is the first key from x on.',
        'Going through it always starts at the smallest key.',
      ],
    },
    { t: 'arrange', id: 'next', title: 'The next bus', goal: 'next finds the first bus from now on. It prints 5B at 11.' },
    {
      t: 'make',
      id: 'buses',
      title: 'Many questions',
      task: 'The first line has bus times, the second has questions. For each question print the first time that is **not before** it, or `none`.',
      tests: [
        { input: '1200 900 1030\n1000 1030 1300\n', output: '1030 1030 none\n' },
        { input: '5\n5\n', output: '5\n' },
        { input: '20 10\n0 15 21\n', output: '10 20 none\n' },
      ],
      hints: ['Without values, a `BTreeSet<i32>` is enough. It has the same range.', '`times.range(q..).next()` gives `Some(&time)` or `None`.', 'Turn it into a text: `match … { Some(t) => t.to_string(), None => "none".to_string() }`.'],
      slips: [
        { id: 'later', out: ['1030 1200 none\n', 'none\n', '10 20 none\n'], say: 'At 1030 the bus of 1030 can still be caught. The time itself belongs to the range.' },
        { id: 'before', out: ['900 1030 1200\n', '5\n', 'none 10 20\n'], say: 'These are the last buses that have left. Look from the question onwards.' },
      ],
    },
    { t: 'check', ids: ['map-or-which', 'map-or-cost', 'map-or-hash'] },
    {
      t: 'deeper',
      title: 'Why a B-tree?',
      blocks: [
        {
          t: 'md',
          md: `A B-tree keeps up to 11 keys side by side in each node, not one. Reading neighbours from memory is cheap, following an arrow is not, so few and wide nodes win over many small ones.

| | HashMap | BTreeMap |
|---|---|---|
| look up | O(1) on average | O(log n) |
| order | none | by key |
| range, first, last | no | yes |
| key needs | Eq + Hash | Ord |

**Take a HashMap by default.** Take a BTreeMap if you print it, compare it, or ask for neighbours.

Read more: [BTreeMap](https://doc.rust-lang.org/std/collections/struct.BTreeMap.html). Cormen and others, *Introduction to Algorithms*, "B-trees". *Programming Rust* (2e), chapter 16.`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [insert, entry, group, order]
