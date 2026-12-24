import type { Page } from '@/learn/types'

/* Maps and sets in Java: the shared words. The Java is in in/java.ts. */

const buckets: Page = {
  id: 'hashmap',
  title: 'Straight to the bucket',
  summary: 'HashMap: the key itself says where it is.',
  blocks: [
    { t: 'viz', algo: 'pl-java-map-hash', caption: 'Ask for a word that is not there. How many buckets are opened?' },
    { t: 'syntax', id: 'map', title: 'Put, get, walk' },
    {
      t: 'lab',
      id: 'put-returns',
      title: 'What put hands back',
      ask: {
        q: 'put runs twice with the same key, first with 1, then with 2. What does each put give back?',
        options: ['1 2', 'null 1', 'true false'],
        miss: ['Those are the new values. put hands back the one from before.', '', 'That is what the add of a Set does.'],
        answer: 1,
        why: 'put gives back the old value. The first time there was none, so it is null.',
      },
    },
    { t: 'breakit', id: 'wrong-type', title: 'Who has roll number 7?', say: 'It should print Asha.' },
    {
      t: 'make',
      id: 'translate',
      title: 'Word for word',
      task: 'Read `n`, then n pairs: a word and its translation. Then read words to the end of the input. Print each translated, or **as it is** if it is not in the map.',
      tests: [
        { input: '2\nwater pani\nmilk doodh\nmilk tea water\n', output: 'doodh\ntea\npani\n' },
        { input: '1\nsalt namak\nsalt\n', output: 'namak\n' },
        { input: '0\nrice\n', output: 'rice\n' },
      ],
      hints: ['get gives null for a word that is missing.', '`getOrDefault` takes a second value, for that case.', '`map.getOrDefault(word, word)` falls back to the word itself.'],
      slips: [
        { id: 'nulls', out: ['doodh\nnull\npani\n', 'namak\n', 'null\n'], say: 'null means: this key is not in the map. Then the word itself should be printed.' },
        { id: 'skipped', out: ['doodh\npani\n', 'namak\n', ''], say: 'Unknown words are left out. They should be printed as they are.' },
      ],
    },
    { t: 'check', ids: ['map-ha-null', 'map-ha-many', 'map-ha-put'] },
    {
      t: 'deeper',
      title: 'What it costs, and when it grows',
      blocks: [
        {
          t: 'complexity',
          title: 'With n keys',
          rows: [
            { op: 'HashMap, HashSet', time: '1 step on average', note: 'no order' },
            { op: 'TreeMap, TreeSet', time: 'about log₂ n steps', note: 'sorted; floorKey, ceilingKey' },
            { op: 'containsValue', time: 'n steps', note: 'only keys have buckets' },
          ],
        },
        {
          t: 'md',
          md: `A map starts with 16 buckets. When it is three quarters full, it takes twice as many and spreads the keys again. If you know there will be 1000 keys, \`HashMap.newHashMap(1000)\` (Java 19) makes room once.

If a bucket gets more than 8 keys in a table of 64 or more, OpenJDK turns its chain into a tree. So even bad hashes stay usable.

A \`HashSet\` is a \`HashMap\` that ignores the values.

Read more: Horstmann, *Core Java*, Volume I, the chapter on collections. The [HashMap API](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashMap.html).`,
        },
      ],
    },
  ],
}

const same: Page = {
  id: 'equals-hashcode',
  title: 'equals and hashCode',
  summary: 'Your own class as a key.',
  blocks: [
    { t: 'viz', algo: 'pl-java-map-same', caption: 'Go through all four: only equals, only hashCode, both, neither.' },
    { t: 'syntax', id: 'both', title: 'Two methods, the same fields' },
    {
      t: 'lab',
      id: 'record-key',
      title: 'A class and a record',
      ask: {
        q: 'Each set gets seat (3, 2) twice. Which sizes are printed?',
        options: ['1 1', '2 2', '2 1'],
        miss: ['Only the record knows when two seats are equal.', 'The record brings equals and hashCode along.', ''],
        answer: 2,
        why: 'The plain class compares objects, and they are two. A record compares its values.',
      },
    },
    { t: 'breakit', id: 'only-equals', title: 'Is this seat taken?', say: 'Seat (3, 2) is in the set. It should print true.' },
    {
      t: 'make',
      id: 'seats',
      title: 'Different seats',
      task: 'Each pair of numbers is a row and a seat. Print how many **different** seats there are. Give `Seat` what a HashSet needs; leave main as it is.',
      tests: [
        { input: '3 2 3 2 1 1\n', output: '2\n' },
        { input: '1 2 2 1\n', output: '2\n' },
        { input: '5 1 5 2 5 3 5 1\n', output: '3\n' },
      ],
      hints: ['The set compares objects as long as Seat says nothing else.', 'Override `equals(Object o)` and `hashCode()`, both with row and no.', '`return o instanceof Seat s && row == s.row && no == s.no;` and `return Objects.hash(row, no);`'],
      slips: [
        { id: 'all-count', out: ['3\n', '2\n', '4\n'], say: 'Every seat counts as new. Is one of the two methods missing, or does equals take a Seat instead of an Object?' },
        { id: 'row-only', out: ['2\n', '2\n', '1\n'], say: 'Seats in the same row count as one. Compare the number too.' },
      ],
    },
    { t: 'check', ids: ['map-eq-rule', 'map-eq-seven', 'map-eq-change'] },
    {
      t: 'deeper',
      title: 'The contract',
      blocks: [
        {
          t: 'md',
          md: `**Equal objects must have equal hashes.** The other way round is not required: two different seats may share a hash, and then share a bucket. \`Objects.hash(row, no)\` keeps the promise as long as you hash the same fields that equals compares.

Never change a field that is part of the hash while the object is in the set. It stays in its old bucket, and nobody will find it there.

For a class that only holds values, write a \`record\` and you get both methods for free.

Read more: Bloch, *Effective Java*, Items 10 and 11. The contract itself: [Object.hashCode](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Object.html#hashCode()).`,
        },
      ],
    },
  ],
}

const update: Page = {
  id: 'update',
  title: 'Update in one line',
  summary: 'merge, computeIfAbsent, getOrDefault.',
  blocks: [
    { t: 'viz', algo: 'pl-java-map-merge', caption: 'New key or known key: the same line does both.' },
    { t: 'syntax', id: 'one-line', title: 'Three lines that save an if' },
    {
      t: 'lab',
      id: 'grouping',
      title: 'A list under each key',
      ask: {
        q: 'fig, plum and egg are grouped by length. What is printed?',
        options: ['{3=[fig, egg], 4=[plum]}', '{3=[egg], 4=[plum]}', '{3=2, 4=1}'],
        miss: ['', 'computeIfAbsent makes a list only once. egg joins the one that is there.', 'That would be counting. Here the values are lists.'],
        answer: 0,
        why: 'For a new length, a list is made. In both cases the list comes back, and the word is added to it.',
      },
    },
    { t: 'breakit', id: 'first-count', title: 'Count the letters', say: 'For the word aab, it should print {a=2, b=1}.' },
    { t: 'arrange', id: 'votes', title: 'Count the votes', goal: 'Count each name, then print how many votes Asha has: 2.' },
    {
      t: 'make',
      id: 'spent',
      title: 'Who spent how much?',
      task: 'Read pairs: a name and an amount. Add up the amounts for each name. Print a line `name total` for each, in **alphabetical order**.',
      tests: [
        { input: 'ravi 50 asha 20 ravi 5\n', output: 'asha 20\nravi 55\n' },
        { input: 'zoya 1 zoya 1 zoya 1\n', output: 'zoya 3\n' },
        { input: 'meera 7 dev 9 asha 1\n', output: 'asha 1\ndev 9\nmeera 7\n' },
      ],
      hints: ['This is counting, only that you add the amount instead of 1.', '`total.merge(name, amount, Integer::sum);`', 'A `TreeMap` walks through its keys in order: `for (var e : total.entrySet())`.'],
      slips: [
        { id: 'last-amount', out: ['asha 20\nravi 5\n', 'zoya 1\n', 'asha 1\ndev 9\nmeera 7\n'], say: 'Only the last amount is kept: `put` replaces. Use a call that adds to the old value.' },
        { id: 'counted', out: ['asha 1\nravi 2\n', 'zoya 3\n', 'asha 1\ndev 1\nmeera 1\n'], say: 'This is how often each name came. Add the amounts instead.' },
        { id: 'hash-order', out: ['asha 20\nravi 55\n', 'zoya 3\n', 'meera 7\ndev 9\nasha 1\n'], say: 'The sums are right. The order came out right before only by luck: a HashMap promises none.' },
      ],
    },
    { t: 'check', ids: ['map-up-which', 'map-up-list', 'map-up-remove'] },
  ],
}

const order: Page = {
  id: 'order',
  title: 'Which one comes first?',
  summary: 'Hash, Linked, Tree: three kinds of order.',
  blocks: [
    { t: 'viz', algo: 'pl-java-map-order', caption: 'Give it 1 2 3 4. The HashMap looks sorted now. It isn’t.' },
    { t: 'syntax', id: 'three', title: 'Choose with one word' },
    {
      t: 'lab',
      id: 'again',
      title: 'Put in again',
      ask: {
        q: 'A LinkedHashMap gets a, b, and then a once more with a new value. What does it print?',
        options: ['{b=2, a=9}', '{a=9, b=2}', '{a=1, b=2, a=9}'],
        miss: ['a keeps its old place. Only the value is new.', '', 'A key is in a map only once.'],
        answer: 1,
        why: 'The place in the line is taken when a key first comes in. A later put changes the value only.',
      },
    },
    { t: 'breakit', id: 'as-they-came', title: 'In the order of the queue', say: 'Asha, Ravi and Meera came in this order. It should print [Asha, Ravi, Meera].' },
    {
      t: 'make',
      id: 'first-seen',
      title: 'Count, but keep the order',
      task: 'Read words. Print each different word with its count, in the order in which the words **first appeared**.',
      tests: [
        { input: 'tea milk tea egg milk tea\n', output: 'tea 3\nmilk 2\negg 1\n' },
        { input: 'b a b\n', output: 'b 2\na 1\n' },
        { input: 'z y x\n', output: 'z 1\ny 1\nx 1\n' },
      ],
      hints: ['Counting you know: `merge(word, 1, Integer::sum)`.', 'The class of the map decides in which order you walk it.', '`new LinkedHashMap<>()` remembers who came first.'],
      slips: [
        { id: 'alphabet', out: ['egg 1\nmilk 2\ntea 3\n', 'a 1\nb 2\n', 'x 1\ny 1\nz 1\n'], say: 'They come out in alphabetical order. Which map keeps the order they came in?' },
        { id: 'always-one', out: ['tea 1\nmilk 1\negg 1\n', 'b 1\na 1\n', 'z 1\ny 1\nx 1\n'], say: 'The order is right, but every count is 1. put replaces the old value; merge adds to it.' },
      ],
    },
    { t: 'check', ids: ['map-or-match', 'map-or-luck', 'map-or-set'] },
    {
      t: 'deeper',
      title: 'A cache in five lines',
      blocks: [
        {
          t: 'lab',
          id: 'lru',
          title: 'Forget the one not used for longest',
          ask: { q: 'It keeps two entries. a and b go in, a is read, c goes in. Who is left?', options: ['b and c', 'a and c', 'a and b'], answer: 1, miss: ['a was read just now, so b is the older one.', '', 'c is the newest. It always stays.'], why: 'With `true` as third argument, reading a key moves it to the end of the line. b is now first, and has to go.' },
        },
        { t: 'md', md: 'This is called an **LRU cache** (least recently used), and a favourite question in interviews. [LinkedHashMap API](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/LinkedHashMap.html), `removeEldestEntry`.' },
      ],
    },
  ],
}

const nearest: Page = {
  id: 'treemap',
  title: 'TreeMap: who is near?',
  summary: 'Questions only a sorted map can answer.',
  blocks: [
    { t: 'viz', algo: 'pl-java-map-floor', caption: 'Try a trip of exactly 10 km, then one of 9.' },
    { t: 'syntax', id: 'near', title: 'Below, above, first, last' },
    {
      t: 'lab',
      id: 'four-questions',
      title: 'Up and down',
      ask: {
        q: 'The keys are 10, 20 and 30. What do floorKey(20), lowerKey(20) and ceilingKey(35) give?',
        options: ['20 10 null', '10 10 30', '20 10 30'],
        miss: ['', 'floor may be the key itself: 20 is not above 20.', 'ceiling looks upwards, and there is nothing from 35 on.'],
        answer: 0,
        why: 'floor and ceiling accept the key itself, lower and higher do not. If there is none, the answer is null.',
      },
    },
    { t: 'breakit', id: 'only-a-map', title: 'The grade for 78 points', say: 'It should print B.' },
    { t: 'arrange', id: 'next-train', title: 'The next train', goal: 'Trains leave at 9, 12 and 17. It is 10. Print the hour of the next one: 12.' },
    {
      t: 'make',
      id: 'fare',
      title: 'What does the trip cost?',
      task: 'Read `n`, then n steps: from how many km, and the price. Then come trips in km. For each, print the price of the **last step reached**. The first step is always 0 km.',
      tests: [
        { input: '3\n0 40 5 70 10 100\n4 5 12\n', output: '40\n70\n100\n' },
        { input: '1\n0 25\n9 0\n', output: '25\n25\n' },
        { input: '2\n20 200 0 30\n19 21\n', output: '30\n200\n' },
      ],
      hints: ['Keep the steps in a `TreeMap<Integer, Integer>`, from km to price.', 'You want the largest key that is not above km.', '`fares.floorEntry(km).getValue()`'],
      slips: [
        { id: 'below', out: ['40\n40\n100\n', '25\n0\n', '30\n200\n'], say: 'A trip of exactly 5 km, or of 0 km, gets the wrong step. The step itself counts: floor, not lower.' },
        { id: 'first-price', out: ['40\n40\n40\n', '25\n25\n', '30\n30\n'], say: 'Every trip costs the same. Look up each one by its own km.' },
      ],
    },
    { t: 'check', ids: ['map-tr-hash', 'map-tr-names', 'map-tr-same'] },
    {
      t: 'deeper',
      title: 'Whole ranges',
      blocks: [
        {
          t: 'md',
          md: `\`m.headMap(20)\` shows all keys below 20, \`m.tailMap(20)\` all from 20 on, and \`m.subMap(10, 20)\` those in between. Like \`subList\`, these are windows onto the same map.

A TreeMap never calls \`equals\` or \`hashCode\` on its keys. It compares them, and if a comparison gives 0, they are the same key for it. The chapter on sorting shows what that can lead to.

Read more: the [TreeMap](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/TreeMap.html) and [NavigableMap](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/NavigableMap.html) API. It is a red-black tree, as in Cormen et al., *Introduction to Algorithms*.`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [buckets, same, update, order, nearest]
