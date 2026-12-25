import type { Page } from '@/learn/types'

/* Maps and sets in Java: the shared words. The Java is in in/java.ts. */

const buckets: Page = {
  id: 'hashmap',
  title: 'Straight to the bucket',
  summary: 'HashMap: the key itself says where it is.',
  blocks: [
    {
      t: 'start',
      title: 'The ticket says which hook',
      scene: 'At a cloakroom you get ticket 47. When you come back, nobody searches the coats. They go straight to hook 47.',
      before: 'To find a phone number in a plain list, you walk through it from the start.',
      trouble: 'Twice as many names take twice as long, for each single question.',
      idea: 'Don’t search for the place. **Work it out from the key**, and go straight there.',
      like: [
        ['ticket', 'Your ticket', 'the key'],
        ['bag', 'Your coat or bag', 'the value'],
        ['hand', 'The hook', 'the bucket'],
      ],
      but: 'Two keys may get the same hook. Then Java compares the few that hang there.',
      terms: [
        ['Hash', 'A number worked out from the key. Equal keys always give the same one.'],
        ['Bucket', 'One place in the map’s array. The hash says which.'],
        ['null', 'No object at all. `get` gives it for a missing key.'],
      ],
    },
    { t: 'viz', algo: 'pl-java-map-story-cloak', caption: 'Look at hook 0 and hook 4. Only the search depends on the place.' },
    {
      t: 'reason',
      steps: [
        ['What takes so long without a ticket?', 'Not taking the coat, but looking for it. Each hook I look at in vain costs time.'],
        ['Why does the ticket help?', 'It says the place. If I know the place, it doesn’t matter how many others there are.'],
        ['But a phone book has names, not numbers?', 'Then turn the name into a number. Any rule will do, as long as the same name always gives the same number.'],
        ['What if two names give the same number?', 'They share a hook. I look at the few things on it, and compare the names.'],
        ['What do I call this?', 'The number is the **hash**, the hook is the bucket. A map that works this way is a **HashMap**.'],
      ],
    },
    { t: 'viz', algo: 'pl-java-map-hash', caption: 'Ask for a word that is not there. How many buckets are opened?' },
    { t: 'syntax', id: 'map', title: 'Put, get, walk' },
    {
      t: 'recipe',
      title: 'How to use one, and why',
      steps: [
        ['Choose the key: what will you ask with?', 'A map is quick in one direction only, from key to value.'],
        ['Store with `put(key, value)`.', 'A second put with the same key replaces the first.'],
        ['Before you use what `get` gave you, think of null.', 'The key may be missing.'],
        ['Walk through the pairs with `entrySet()`.', 'You get key and value together, without asking again.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Three other words',
      goal: 'Store rice, dal and tea, then find dal.',
      algo: 'pl-java-map-hash',
      input: { s: 'rice dal tea', k: 'dal' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Prices in a shop',
          ask: 'You scan a code, and want the price. What is the key, and what is the value?',
          work: ['You have the code in your hand: you ask with it.', 'You want the price back.', 'Two things may cost the same. Two things never share a code.'],
          answer: 'The code is the key, the price is the value.',
        },
        {
          title: 'The other way round',
          ask: 'The same map: which things cost 20? How quick is that?',
          work: ['The hooks are ordered by code, not by price.', 'So no ticket leads to 20.', 'You have to look at every pair.'],
          answer: 'As slow as a list. A map is quick from key to value only.',
        },
        {
          title: 'Not there',
          ask: 'In the animation, ask for `jam`. How many buckets are opened?',
          algo: 'pl-java-map-hash',
          input: { k: 'jam' },
          answer: 'One. If it is not in its own bucket, it is nowhere. `get` gives null.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['The headers of a web answer', '`HttpHeaders.map()` leads from a header’s name to its values.'],
        ['The settings of your computer', '`System.getenv()` is a map: PATH leads to its folders.'],
      ],
      avoid: [
        'You need an order. HashMap promises none.',
        'You ask by value: `containsValue` walks through everything.',
      ],
    },
    { t: 'breakit', id: 'wrong-type', title: 'Who has roll number 7?', say: 'It should print Asha.' },
    {
      t: 'recap',
      mistakes: [
        ['You put a second phone number under the same name.', 'The first one is gone, without a word.', 'Let the value be a list, or ask `containsKey` first.'],
        ['You rely on the order you see today.', 'With one more key, or another Java, it may change.', 'Take a LinkedHashMap or a TreeMap.'],
      ],
      points: [
        'Key to hash, hash to bucket: no search.',
        'Each key once; put replaces.',
        'A missing key gives null.',
      ],
    },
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
    {
      t: 'start',
      title: 'The same seat, on two tickets',
      scene: 'Two cinema tickets both say row 3, seat 2. Two pieces of paper, but one seat. Somebody has sold it twice.',
      before: 'Every new object counts as different from all others, unless its class says otherwise.',
      trouble: 'So a set takes the same seat twice, and never finds it again with a new ticket.',
      idea: 'Your class has to say when two objects **mean the same**, and both methods have to agree on it.',
      like: [
        ['grid', 'Go to row 3', '`hashCode` picks the bucket'],
        ['number', 'Compare the seat numbers there', '`equals` decides inside it'],
        ['ticket', 'The paper itself', '`==`, the same object'],
      ],
      terms: [
        ['equals', 'Answers: do these two mean the same?'],
        ['hashCode', 'Gives the number that picks the bucket.'],
        ['Override', 'To write your own version of a method that every object has.'],
      ],
    },
    {
      t: 'reason',
      steps: [
        ['When are two tickets for the same seat?', 'When row and number are equal. The paper, the colour and the date of printing play no part.'],
        ['Does Java know that?', 'No. For my own class it compares only this: is it the very same object? Two papers are then two seats.'],
        ['So what must I tell it?', 'Which parts count. That is `equals`: same row and same number, so the same seat.'],
        ['Is that enough for a HashMap?', 'No. It goes to a bucket first, and compares only there. Two equal tickets in two buckets never meet.'],
        ['How do I make them meet?', 'Work out the bucket from the same parts. So the two always go together: **equals and hashCode**.'],
      ],
    },
    { t: 'viz', algo: 'pl-java-map-same', caption: 'Go through all four: only equals, only hashCode, both, neither.' },
    { t: 'syntax', id: 'both', title: 'Two methods, the same fields' },
    {
      t: 'recipe',
      title: 'How to make a class fit as a key',
      steps: [
        ['Choose the fields that count.', 'For a seat: row and number, not who sits there.'],
        ['Compare exactly those in `equals`.', 'They decide what “the same” means.'],
        ['Give the same fields to `Objects.hash`.', 'Equal objects must land in the same bucket, or they never meet.'],
        ['Better still: write a `record`.', 'It has both, made from all its parts.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'A class and a record',
      goal: 'Put the same seat into a set twice, once as a class and once as a record.',
      lab: 'record-key',
      rows: [
        { do: 'The set takes the first Seat.', now: { seats: '1' } },
        { do: 'Seat has no `equals` of its own, so the second one is a stranger. It goes in too.', now: { seats: '2' } },
        { do: 'The other set takes the first Place.', now: { seats: '2', places: '1' } },
        { do: 'A record compares its parts: 3 and 2, the same. The set refuses it.', now: { seats: '2', places: '1' } },
        { do: 'Print both sizes.', now: { seats: '2', places: '1' }, out: '2 1' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'The same book',
          ask: 'A library has three copies of one book. By which parts are two copies “the same book”?',
          work: ['The number on the back is different for each copy.', 'The ISBN, a number for the title, is the same on all three.', 'You ask about the book, not about the copy.'],
          answer: 'By the ISBN alone, in `equals` and in `hashCode`.',
        },
        {
          title: 'Everyone in one bucket',
          ask: 'Somebody writes `return 1` in `hashCode`. Is the answer still right?',
          work: ['Equal objects get equal numbers: that rule is kept.', 'But all others get 1 too, so all share one bucket.', 'Each search has to compare one after another.'],
          answer: 'Right, but slow: a cloakroom with a single hook.',
        },
        {
          title: 'Both methods',
          ask: 'In the animation, choose `both`. Is the seat found?',
          algo: 'pl-java-map-same',
          input: { s: 'both' },
          answer: 'Yes. The same bucket, and there the comparison says yes.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Your own keys', 'A cell of a game board, a date with a room, a seat in a cinema.'],
        ['Finding things in lists', '`contains`, `indexOf` and `remove` all ask `equals`.'],
      ],
      avoid: [
        'A key whose fields change later. It then sits in the wrong bucket, and can’t be found.',
      ],
    },
    { t: 'breakit', id: 'only-equals', title: 'Is this seat taken?', say: 'Seat (3, 2) is in the set. It should print true.' },
    {
      t: 'recap',
      mistakes: [
        ['You write `equals(Seat o)`.', 'The set never calls it: it calls `equals(Object o)`.', 'Write `Object`, and `@Override` above it.'],
        ['You use a field in `hashCode` that `equals` ignores.', 'Equal objects land in different buckets.', 'The same fields in both.'],
      ],
      points: [
        '`hashCode` finds the bucket, `equals` the object.',
        'Equal objects must have equal hash codes.',
        'A record gives you both.',
      ],
    },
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
    {
      t: 'start',
      title: 'Counting votes on a blackboard',
      scene: 'You count votes on a blackboard. Is it a new name? Write it down with one stroke. A known name just gets one more stroke.',
      before: 'By hand that is three steps: is it there? Then read, add and put. If not, put 1.',
      trouble: 'Four lines for one stroke, and one forgotten case makes the program stop.',
      idea: '“New: start. Known: **join them**.” One call does both.',
      like: [
        ['pencil', 'A new name with one stroke', 'the value to start with'],
        ['plus', 'One more stroke', '`Integer::sum`, how to join'],
        ['clipboard', 'The blackboard', 'the map'],
      ],
      terms: [
        ['Merge', 'To join the old value and the new one.'],
        ['Default', 'What you get when nothing is there.'],
        ['Lambda', 'A small function written on the spot, such as `k -> new ArrayList<>()`.'],
      ],
    },
    { t: 'viz', algo: 'pl-java-map-story-votes', caption: 'For each slip there are just two cases. Watch how the board tells them apart.' },
    {
      t: 'reason',
      steps: [
        ['What do I do with one vote?', 'I look for the name on the board. What I do next depends on whether it is there.'],
        ['What are the two cases?', 'New: write the name with one stroke. Known: add one stroke to those that are there.'],
        ['What goes wrong by hand?', 'I forget the first case. Then I try to add a stroke to a line that doesn’t exist.'],
        ['Is it different for amounts, or for lists?', 'The shape is the same: a value to begin with, and a way to join it with the old one.'],
        ['Can I hand over just these two?', 'Yes. `merge` takes the starting value and the way to join, and looks at the board itself: **update in one line**.'],
      ],
    },
    { t: 'viz', algo: 'pl-java-map-merge', caption: 'New key or known key: the same line does both.' },
    { t: 'syntax', id: 'one-line', title: 'Three lines that save an if' },
    {
      t: 'recipe',
      title: 'Which of the three calls?',
      steps: [
        ['A number per key: `merge(k, 1, Integer::sum)`.', 'It stores 1, or adds 1 to what is there.'],
        ['A list per key: `computeIfAbsent(k, x -> new ArrayList<>()).add(w)`.', 'It makes the list only when it is missing, and hands it to you.'],
        ['Only reading: `getOrDefault(k, 0)`.', 'It changes nothing, and spares you the null.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Words by their length',
      goal: 'Put each word into the list for its length.',
      lab: 'grouping',
      rows: [
        { do: 'An empty map.', now: { groups: '{}' } },
        { do: 'fig has 3 letters. There is no list for 3, so make one, and add fig.', now: { groups: '{3=[fig]}' } },
        { do: 'plum has 4. Again a new list.', now: { groups: '{3=[fig], 4=[plum]}' } },
        { do: 'egg has 3. The list is there already, so just add.', now: { groups: '{3=[fig, egg], 4=[plum]}' } },
        { do: 'Print the map.', now: { groups: '{3=[fig, egg], 4=[plum]}' }, out: '{3=[fig, egg], 4=[plum]}' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'The takings',
          ask: 'Sales come in: Agra 50, Pune 20, Agra 30. What does `merge(city, amount, Integer::sum)` leave?',
          work: ['Agra is new: it starts with 50.', 'Pune is new: 20.', 'Agra is known: 50 and 30 are joined to 80.'],
          answer: 'Agra 80, Pune 20.',
        },
        {
          title: 'The best score',
          ask: 'Each player should keep the highest score only. What changes in the line?',
          work: ['A new player starts with the score itself.', 'A known one: which of the two scores should stay?', 'The larger one. So the way to join is `Integer::max`.'],
          answer: '`best.merge(name, score, Integer::max)`.',
        },
        {
          title: 'Twice the same',
          ask: 'In the animation, take `tea tea`. Which cases do you see?',
          algo: 'pl-java-map-merge',
          input: { s: 'tea tea' },
          answer: 'Both, once each: first new, then known.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Counting', 'Votes, words of a text, visits per page.'],
        ['Adding up per something', '`merge(shop, amount, Integer::sum)`: the takings of each shop.'],
        ['Grouping', 'Orders by customer, or files by ending.'],
      ],
      avoid: [
        'The new value needs several steps or checks. Then an if is easier to read.',
      ],
    },
    { t: 'breakit', id: 'first-count', title: 'Count the letters', say: 'For the word aab, it should print {a=2, b=1}.' },
    {
      t: 'recap',
      mistakes: [
        ['You write `getOrDefault(k, new ArrayList<>()).add(w)`.', 'The map stays empty: the new list was never stored.', 'Use `computeIfAbsent`.'],
        ['You read `count.get(w)` into an int.', 'A NullPointerException at the first new word.', 'Read with `getOrDefault(w, 0)`.'],
      ],
      points: [
        '`merge` for numbers, `computeIfAbsent` for lists.',
        '`getOrDefault` only reads.',
        'No if, no null, no forgotten case.',
      ],
    },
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
    {
      t: 'start',
      title: 'Three ways to keep visiting cards',
      scene: 'You can keep visiting cards in a heap, in the order you got them, or by the alphabet. All three keep every card.',
      before: 'A plain map gives its pairs in no order you can count on.',
      trouble: 'A menu or a report comes out jumbled, and may look different tomorrow.',
      idea: 'Three maps, one set of calls. **One word** after `new` chooses the order.',
      like: [
        ['boxes', 'The heap', '`HashMap`: no order'],
        ['inbox', 'In the order they came', '`LinkedHashMap`'],
        ['letters', 'By the alphabet', '`TreeMap`: sorted by key'],
      ],
      terms: [
        ['Insertion order', 'The order in which the keys first came in.'],
        ['Sorted', 'From small to large, or by the alphabet.'],
      ],
    },
    { t: 'viz', algo: 'pl-java-map-story-cards', caption: 'The heap is missing here: in a heap, there is no order to show.' },
    {
      t: 'reason',
      steps: [
        ['Do all three boxes hold the same cards?', 'Yes. Nothing is lost in any of them. They differ only when I go through them.'],
        ['What does the heap give me?', 'It is the least work: I throw the card in. When I go through it, the cards come as they like.'],
        ['When do I need the order they came in?', 'When it means something: the menu as the cook wrote it, the steps of a recipe.'],
        ['And when the alphabet?', 'When people look for something in a long list, or when I ask for the first or the next.'],
        ['Do I have to sort it myself?', 'No. I pick the map that keeps it: **HashMap, LinkedHashMap or TreeMap**. All three take the same calls.'],
      ],
    },
    { t: 'viz', algo: 'pl-java-map-order', caption: 'Give it 1 2 3 4. The HashMap looks sorted now. It isn’t.' },
    { t: 'syntax', id: 'three', title: 'Choose with one word' },
    {
      t: 'recipe',
      title: 'How to choose',
      steps: [
        ['Does the order matter to anyone?', 'If not, HashMap is the fastest.'],
        ['As they came in? Take LinkedHashMap.', 'It costs a little memory for the links.'],
        ['Sorted by key? Take TreeMap.', 'It keeps the order at every put, so each put is a bit slower.'],
        ['Change only the word after `new`.', 'All three are a `Map`, so the rest stays.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'What if a key comes again?',
      goal: 'Put a, b, and a once more. Does a move to the end?',
      lab: 'again',
      rows: [
        { do: 'a comes first.', now: { m: '{a=1}' } },
        { do: 'b comes second.', now: { m: '{a=1, b=2}' } },
        { do: 'a again: its value is replaced, and its place stays.', now: { m: '{a=9, b=2}' } },
        { do: 'Print it. The first time counts.', now: { m: '{a=9, b=2}' }, out: '{a=9, b=2}' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'The menu',
          ask: 'A menu maps each dish to its price. Guests should see it as the cook wrote it.',
          work: ['The alphabet would put the dessert before the soup.', 'A HashMap gives any order.', 'The order of writing is the order of the puts.'],
          answer: '`LinkedHashMap`.',
        },
        {
          title: 'The timetable',
          ask: 'Trains are stored by their time, but they were typed in at random. The board shows them by time.',
          work: ['The order of typing is worth nothing.', 'The time is the key.', 'A map that sorts by key does all the work.'],
          answer: '`TreeMap`.',
        },
        {
          title: 'Looks sorted',
          ask: 'In the animation, take 1 2 3 4. Is a HashMap a sorted map?',
          algo: 'pl-java-map-order',
          input: { a: '1 2 3 4' },
          answer: 'No. Small numbers just happen to fall into their buckets in order.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['The most recent things', 'LinkedHashMap can keep the order of last use. The API recommends it for such a cache.'],
        ['Reports', 'A TreeMap prints months, names or prices in order, without sorting.'],
      ],
      avoid: [
        'Sorted by value: no map does that. Put the entries into a list, and sort it.',
      ],
    },
    { t: 'breakit', id: 'as-they-came', title: 'In the order of the queue', say: 'Asha, Ravi and Meera came in this order. It should print [Asha, Ravi, Meera].' },
    {
      t: 'recap',
      mistakes: [
        ['You sort once, and put the result into a HashMap.', 'The order is lost.', 'Take a LinkedHashMap for it.'],
        ['You use your own class as a TreeMap key.', 'A ClassCastException: it can’t tell which is smaller.', 'Give the map a Comparator.'],
      ],
      points: [
        'HashMap: none. LinkedHashMap: as they came. TreeMap: sorted.',
        'A second put keeps the first place.',
        'The sets have the same three kinds.',
      ],
    },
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
    {
      t: 'start',
      title: 'Which price step?',
      scene: 'Up to 5 kg a parcel costs one price, from 5 kg the next, from 10 kg the next. Yours weighs 7. Nobody wrote a price for 7.',
      before: 'With a plain map, a key is there or it isn’t. For the nearest, you walk through all keys.',
      trouble: 'Or you write a long chain of ifs, and touch it whenever a price changes.',
      idea: 'The keys are sorted, so the map can answer: **what comes just before or after this?**',
      like: [
        ['steps', 'The step you have reached', '`floorKey(7)`: the largest up to 7'],
        ['flag', 'The next step', '`ceilingKey(7)`'],
        ['tag', 'The price written on the step', 'the value'],
      ],
      terms: [
        ['Floor', 'The largest key that is not above yours.'],
        ['Ceiling', 'The smallest key that is not below yours.'],
        ['Entry', 'A key and its value together.'],
      ],
    },
    { t: 'viz', algo: 'pl-java-map-story-parcel', caption: 'Try 5 kg exactly, then 4. An edge belongs to the step that begins there.' },
    {
      t: 'reason',
      steps: [
        ['Is 7 on the price list?', 'No, and it never will be. Nobody writes down each weight. The list has only the weights where the price changes.'],
        ['Which line is mine, then?', 'The last one that I have reached: from 5 kg. From 10 kg is too far.'],
        ['Why can I see that so quickly?', 'Because the list is in order. As soon as one step is too high, so are all after it.'],
        ['Could a HashMap do it?', 'No. It can only tell me whether exactly 7 is there. Neighbours mean nothing to it.'],
        ['So what do I need?', 'A map that keeps its keys sorted, and can look to both sides: a **TreeMap**, with `floorKey` and `ceilingKey`.'],
      ],
    },
    { t: 'viz', algo: 'pl-java-map-floor', caption: 'Try a trip of exactly 10 km, then one of 9.' },
    { t: 'syntax', id: 'near', title: 'Below, above, first, last' },
    {
      t: 'recipe',
      title: 'How to ask for the nearest',
      steps: [
        ['Declare it as a `TreeMap`.', 'As a Map, it would not have these calls.'],
        ['Store only the edges: 0, 5, 10.', 'All values in between need no entry.'],
        ['Ask `floorEntry(x)` for the step x is on.', 'An exact hit counts too.'],
        ['Think of null.', 'Below the first key there is no floor, above the last no ceiling.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Three questions',
      goal: 'Ask at an edge, just below it, and past the end.',
      lab: 'four-questions',
      rows: [
        { do: 'Three keys, kept in order.', now: { keys: '10, 20, 30' } },
        { do: 'Floor of 20: the largest up to 20. 20 itself counts.', out: '20' },
        { do: 'Lower than 20 is stricter: 20 does not count.', out: '10' },
        { do: 'Ceiling of 35: nothing from 35 on.', out: 'null' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'The next bus',
          ask: 'Buses leave at 810, 830 and 900. It is 831. Which call, and what does it say?',
          work: ['You want the first one that is not before now.', 'That is the smallest key from 831 on: `ceilingKey(831)`.', '810 and 830 are gone, so it is 900.'],
          answer: '`ceilingKey(831)` gives 900.',
        },
        {
          title: 'Just in time',
          ask: 'It is exactly 830. What do `ceilingKey(830)` and `higherKey(830)` say?',
          work: ['Ceiling: 830 itself counts.', 'Higher: only what is really above.'],
          answer: '830, and 900. The one word decides if you can still catch that bus.',
        },
        {
          title: 'Exactly at an edge',
          ask: 'In the animation, make a trip of 10 km. Which price?',
          algo: 'pl-java-map-floor',
          input: { x: '10' },
          answer: 'The one from 10 km on. The floor of an exact hit is the key itself.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Steps and slabs', 'Postage by weight, tax by income, grades by points.'],
        ['Timetables', 'The next bus after 8:40 is `ceilingKey(8:40)`.'],
        ['A stretch', '`subMap(from, to)` shows all keys in between.'],
      ],
      avoid: [
        'Plain look-up by key: a HashMap is faster.',
      ],
    },
    { t: 'breakit', id: 'only-a-map', title: 'The grade for 78 points', say: 'It should print B.' },
    {
      t: 'recap',
      mistakes: [
        ['You use `lowerEntry` for the price step.', 'A parcel of exactly 5 kg pays the old price.', '`floorEntry` counts the edge itself.'],
        ['You call `getValue()` on the answer at once.', 'A NullPointerException below the first key.', 'Store a first edge that nothing is below, such as 0.'],
      ],
      points: [
        'Floor: at or before. Ceiling: at or after.',
        'Lower and higher leave the edge out.',
        'Null means: nothing there.',
      ],
    },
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
