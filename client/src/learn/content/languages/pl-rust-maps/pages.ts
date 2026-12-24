import type { Page } from '@/learn/types'

/* HashMap and BTreeMap: the shared words. The Rust is in in/rust.ts. */

const insert: Page = {
  id: 'insert',
  title: 'What do they hand back?',
  summary: 'insert and get answer with Some or None.',
  blocks: [
    { t: 'viz', algo: 'pl-rust-map-insert' },
    { t: 'syntax', id: 'ask', title: 'Putting in and asking' },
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
    { t: 'breakit', id: 'missing', title: 'How many mangoes?', say: 'It should print 0.' },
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
    { t: 'viz', algo: 'pl-rust-map-entry' },
    { t: 'syntax', id: 'line', title: 'One line for both cases' },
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
    { t: 'breakit', id: 'star', title: 'One visitor', say: 'It should print 1.' },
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
    { t: 'viz', algo: 'pl-rust-map-group' },
    { t: 'syntax', id: 'lists', title: 'A list for each key' },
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
    { t: 'breakit', id: 'reach', title: 'One more under t', say: 'It should print ["tulsi", "tea"].' },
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
    { t: 'viz', algo: 'pl-rust-map-order' },
    { t: 'syntax', id: 'btree', title: 'What only this one can do' },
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
    { t: 'breakit', id: 'sold', title: 'What is still there?', say: 'It should print {"rice": 4, "tea": 2}.' },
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
