import type { Page } from '@/learn/types'

/*
 * Records and enums: the beats and the words every language shares. Behaviour
 * (methods, inheritance) belongs to the language tracks, so none is taught here.
 */

export const record: Page = {
  id: 'record',
  title: 'One name, many values',
  summary: 'A record keeps related values together.',
  blocks: [
    {
      t: 'start',
      title: 'Why values travel together',
      scene: 'Which of two posters covers more wall? You wrote down four numbers: two widths and two heights. Mix up two of them, and the answer is wrong.',
      before: 'With loose variables you need four names: `w1`, `h1`, `w2` and `h2`.',
      trouble: 'Nothing says which ones belong together, and ten posters need twenty names.',
      idea: 'Put the values of one thing into **one record**, each under its own name.',
      like: [
        ['tag', 'The label on one poster', 'one **record**'],
        ['ruler', 'The line “width” on it', 'a **field**'],
        ['form', 'The blank label in the shop', { any: 'the **type**: which fields there are', js: 'your own rule: every poster gets the same fields' }],
      ],
      terms: [
        ['Record', { any: 'Several values under one name. Its real name here is a **struct**.', java: 'Several values under one name. Java has the word `record` for it.', python: 'Several values under one name. In Python it is an object of a **class**.', js: 'Several values under one name. JavaScript calls it an **object**.' }],
        ['Field', 'One of those values. It has a name of its own.'],
      ],
    },
    { t: 'viz', algo: 'pl-rec-story-poster', caption: 'Four numbers, first loose and then on cards.' },
    {
      t: 'reason',
      steps: [
        ['What do I have?', 'Four numbers. But they are not four things: they are **two** posters.'],
        ['How would the program know which number belongs to which poster?', 'With loose variables it can’t. Only I know, and only as long as I remember.'],
        ['What if I use a list, `[90, 60]`?', 'Then they stay together. But is the first one the width or the height? Nothing says so.'],
        ['So what would be best?', 'Keep them together **and** give each part a name: a card with “width” and “height” printed on it.'],
        ['And for ten posters?', 'I draw the empty card once and fill it in ten times.'],
        ['What do I call this?', { any: 'The filled card is a **record**, here a struct. Each named line on it is a **field**.', java: 'The filled card is a **record**. Each named line on it is a **field**.', python: 'The filled card is a **record**, an object of a class. Each named line on it is a **field**.', js: 'The filled card is a **record**, an object. Each named line on it is a **field**.' }],
      ],
    },
    { t: 'viz', algo: 'pl-rec-snap', caption: 'A record has **fields**. Each field has a name, and the dot reaches it.' },
    { t: 'syntax', id: 'record', title: 'Describe it, then make one' },
    {
      t: 'recipe',
      title: 'How to build a record, and why',
      steps: [
        ['Say what the thing is: a student, a box.', 'One record stands for one thing.'],
        ['List its fields, each with a name that says what it holds.', 'Later you read `box.width`, not “the second of four numbers”.'],
        ['Give every field a value when you make one.', 'Then nobody ever meets a half-filled record.'],
        ['Pass the whole record on, not its parts.', 'The values can’t get separated on the way.'],
      ],
    },
    {
      t: 'lab',
      id: 'record',
      title: 'Two students',
      ask: { q: 'Asha gets 5 more marks. What does the second line print?', options: ['Ravi 79', 'Asha 87', 'Ravi 74', 'Asha 82'], answer: 2, miss: ['Only the mark of Asha was changed.', 'That is the first line.', '', 'That is Asha before the change, and Asha is on line one.'], why: 'Each record has a mark of its own. Changing the one of Asha leaves the one of Ravi alone.' },
    },
    {
      t: 'worked',
      title: 'The same program, step by step',
      goal: 'Two records with the same fields. Follow whose mark changes.',
      lab: 'record',
      rows: [
        { do: 'Make a record for Asha: a name and a mark.', now: { 'asha.mark': '82' } },
        { do: 'Make one for Ravi. The fields are the same, the values are its own.', now: { 'asha.mark': '82', 'ravi.mark': '74' } },
        { do: { any: 'Add 5 to the mark of Asha. The word before the dot says in which record.', java: 'A Java record never changes. So `asha` gets a new one: the same name, 5 marks more.' }, now: { 'asha.mark': '87', 'ravi.mark': '74' } },
        { do: 'Print both fields of Asha.', out: 'Asha 87' },
        { do: 'Print both fields of Ravi. Nobody touched them.', out: 'Ravi 74' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A bus ticket',
          ask: 'What goes on a ticket from Pune to Mumbai? Which fields, and what type is each?',
          work: ['Who reads it? The driver: from where, to where, which day, which seat.', '`from` and `to` are texts, and `seat` is a number.', '`price` is a number too.', 'The colour of the paper matters to nobody, so it is no field.'],
          answer: 'Five fields: `from`, `to`, `day`, `seat`, `price`. A field is what someone will ask for.',
        },
        {
          title: 'A record inside a record',
          ask: 'A customer has a name and an address: street, city, PIN code. One record or two?',
          work: ['Street, city and PIN code belong together: an address.', 'A shop has an address too, and so does a parcel.', 'So make a record `Address`. A customer has a `name` and an `address`.'],
          answer: 'Two. You read `customer.address.city` from left to right.',
        },
        {
          title: 'The lowest mark',
          ask: 'In the animation the mark starts at 82, and 5 is added. What if it starts at 0?',
          algo: 'pl-rec-snap',
          input: { mark: '0' },
          answer: 'The mark becomes 5. 0 is a mark like any other, and the name is not touched.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Every file on Linux', 'The system keeps a record for each one: its size, its owner, when it was last changed.'],
        ['Numbers that need each other', 'A place on a map is a latitude and a longitude. One alone says nothing.'],
        ['Saved versions in Git', 'Each one is a record: who made it, when, a message, and which version came before.'],
      ],
      avoid: ['Many values of the same kind, such as 30 marks: use a list.', 'Names you only learn while running, such as the words of a text: use a map.'],
    },
    { t: 'breakit', id: 'record', title: 'The mark of Asha', say: 'Asha has 82 marks, and the program prints them.' },
    {
      t: 'recap',
      mistakes: [
        [
          { any: 'Giving the values in the wrong order when you make one.', js: 'Leaving out a field when you make one.', rust: 'Leaving out a field when you make one.' },
          { any: 'Width and height are swapped, and no error says so.', js: 'Much later it is `undefined`, far from the mistake.', rust: 'The compiler refuses and names the missing field.' },
          { any: 'Compare with the order in the description.', c: 'Name them: `{.width = 4, .height = 3}`.', go: 'Name them: `Box{width: 4, height: 3}`.', python: 'Name them: `Box(width=4, height=3)`.', js: 'Make all of them in one function, which asks for every field.', rust: 'Give every field a value.' },
        ],
        ['Using one record for all students, one after another.', 'Only the last student is left.', 'Make a new record for each one.'],
      ],
      points: [
        'A record keeps the values of one thing together.',
        'Each field has a name, and the dot reaches it.',
        'Two records can have the same fields, each with its own values.',
        'You pass on one name instead of many.',
      ],
    },
    { t: 'arrange', id: 'box', title: 'Build a box', goal: 'Make a box of 4 by 3, make it one wider and print 5 x 3.' },
    {
      t: 'make',
      id: 'bigger',
      title: 'The bigger rectangle',
      task: 'Finish `bigger` so it hands back the rectangle with the larger area. If both are equal, hand back the first.',
      tests: [
        { input: '2 3\n4 5\n', output: '4 5\n' },
        { input: '6 2\n3 3\n', output: '6 2\n' },
        { input: '2 6\n3 4\n', output: '2 6\n' },
        { input: '1 9\n5 2\n', output: '5 2\n' },
      ],
      hints: ['The area is width times height. You need it for both.', 'Hand back a whole record, not a number.', 'Hand back the second only when its area is strictly larger; otherwise the first.'],
      slips: [
        { id: 'ties', out: ['4 5\n', '6 2\n', '3 4\n', '5 2\n'], say: 'With 2 by 6 and 3 by 4 both areas are 12. Which one should win a tie?' },
        { id: 'adds', out: ['4 5\n', '6 2\n', '2 6\n', '1 9\n'], say: '1 by 9 is long but thin. How do you work out an area from the two sides?' },
      ],
    },
    {
      t: 'bridge',
      id: 'record',
      title: 'The same record elsewhere',
      rows: [
        { id: 'define', name: 'Describing it' },
        { id: 'make', name: 'Making one' },
        { id: 'read', name: 'Reading a field' },
        { id: 'change', name: 'Changing a field' },
      ],
    },
    { t: 'check', ids: ['rec-why', 'rec-field', 'rec-count', 'rec-out'] },
    {
      t: 'deeper',
      title: 'What your language calls it',
      blocks: [
        { t: 'only', langs: ['c', 'cpp', 'go', 'rust'], blocks: [{ t: 'md', md: 'It is a **struct**. The fields sit next to each other in memory, inside the variable itself. The compiler may leave small gaps so that each field starts at a convenient address, which is why a struct can be a little larger than its parts.' }] },
        { t: 'only', langs: ['c'], blocks: [{ t: 'md', md: 'The type is called `struct student`, both words. Many programs shorten it: `typedef struct { … } Student;`. Fields left out of `{ … }` become 0.' }] },
        { t: 'only', langs: ['java'], blocks: [{ t: 'md', md: '`record` (Java 16 and later) is made for this: fields, a way to make one, and a readable printout in one line. Its fields never change. When they must, write a small **class** with plain fields; the next page does.' }] },
        { t: 'only', langs: ['python'], blocks: [{ t: 'md', md: '`@dataclass` writes the making, comparing and printing for you. A plain dictionary, `{"name": "Asha"}`, also works for a quick job, but a misspelt key is only found when that line runs, and nobody can look up which keys exist.' }] },
        { t: 'only', langs: ['js'], blocks: [{ t: 'md', md: 'An object needs no description first: you just write one. The price is on this page, a misspelt field is `undefined` instead of an error. TypeScript adds the description and catches it.' }] },
        { t: 'only', langs: ['rust'], blocks: [{ t: 'md', md: '`#[derive(Clone, Debug, PartialEq)]` above the struct writes cloning, printing with `{:?}` and `==` for you.' }] },
        { t: 'md', md: '**Sources.** Kernighan & Ritchie, *The C Programming Language*, ch. 6; Bloch, *Effective Java*, items 16 and 17; Python\'s dataclasses docs; Klabnik & Nichols, *The Rust Programming Language*, ch. 5; Donovan & Kernighan, *The Go Programming Language*, §4.4.' },
      ],
    },
  ],
}

export const copies: Page = {
  id: 'copies',
  title: 'Copied or shared?',
  summary: 'What happens to a record when you give it a second name.',
  blocks: [
    {
      t: 'start',
      title: 'One student or two?',
      scene: 'What would Ravi have with 5 marks more? The teacher only wants to try it. The real result must stay as it is.',
      before: { any: 'Without thinking, you write `t = s` and add 5 to `t.mark`.', go: 'Without thinking, you write `t := s` and add 5 to `t.mark`.' },
      trouble: {
        any: 'Here that works. In Java, Python and JavaScript the same lines change the real result.',
        java: 'The real result has changed too, because there is only one student.',
        python: 'The real result has changed too, because there is only one student.',
        js: 'The real result has changed too, because there is only one student.',
        rust: 'After that line, `s` can’t be read any more.',
      },
      idea: {
        any: 'Here the line copies every field. `t` is a **second record**, and you may change it freely.',
        java: '`t = s` is only a **second name**. To try something, make a new record first.',
        python: '`t = s` is only a **second name**. To try something, make a new record first.',
        js: '`t = s` is only a **second name**. To try something, make a new record first.',
        rust: '`t = s` **moves** the record. Do you want both? Then ask for a `clone`.',
      },
      like: [
        ['card', 'The real report card', 'the **record** in `s`'],
        ['copy', 'A photocopy to write on', 'a **copy**: a record of its own'],
        ['hand', 'Two people holding one card', 'two names that **share** it'],
      ],
      terms: [
        ['Copy', 'A second record with the same values.'],
        ['Share', 'Two names lead to one record.'],
      ],
    },
    { t: 'viz', algo: 'pl-rec-story-whatif', caption: 'A try-out in the register, and a try-out on a slip.' },
    {
      t: 'reason',
      steps: [
        ['What do I want to change?', 'Nothing that is real. I want to see what would be, and then forget it.'],
        ['So how many students are there?', 'For a moment, two: the real Ravi, and a Ravi I may play with.'],
        ['Does `t = s` give me a second one?', { any: 'Here it does. Every field is copied into a record of its own.', java: 'No. A variable holds the arrow to the record, and only the arrow is copied.', python: 'No. A variable holds the arrow to the record, and only the arrow is copied.', js: 'No. A variable holds the arrow to the record, and only the arrow is copied.', rust: 'No. It moves the one record to `t`, and `s` has nothing left.' }],
        ['How can I find out if I forget?', 'Change one and look at the other. If both changed, there is only one.'],
        ['When do I want just one?', 'When the change is real: a corrected mark must show wherever Ravi’s record is used.'],
        ['What are the two called?', 'A second record is a **copy**. A second way to the same one is **sharing**.'],
      ],
    },
    { t: 'viz', algo: 'pl-rec-copy', caption: 'In C, C++ and Go the fields are copied. In Java, Python and JavaScript only the arrow is.' },
    { t: 'syntax', id: 'copies', title: 'A second student on purpose' },
    {
      t: 'recipe',
      title: 'How to decide, and why',
      steps: [
        ['Ask: is this one thing or two?', 'A new mark for the same student is one. Trying something out needs two.'],
        [
          { any: 'Two: `t = s` is enough.', go: 'Two: `t := s` is enough.', java: 'Two: make a new one and fill in its fields.', python: 'Two: use `replace(s, …)`.', js: 'Two: write `{ ...s }`.', rust: 'Two: write `s.clone()`.' },
          'Then a change to the new one can’t surprise anybody who uses the old one.',
        ],
        [
          { any: 'One: use the same record under both names.', c: 'One: use its address, `p = &s`.', cpp: 'One: write `Student& r = s;`.', go: 'One: use its address, `p := &s`.', rust: 'One: borrow it with `&mut s`.' },
          'Then a change through one name shows under the other.',
        ],
        ['Check the first record after changing the second.', 'It shows at once which of the two you have.'],
      ],
    },
    {
      t: 'worked',
      title: 'The same lines, a lower mark',
      goal: 'This time `t.mark` becomes 60. What does `s` say in the end?',
      algo: 'pl-rec-copy',
      input: { mark: '60' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A game with a second player',
          ask: 'Player 2 should start like player 1: 3 lives, 0 points. Then player 1 loses a life.',
          work: ['May player 2 lose that life too? No.', 'So player 2 needs a record of their own.', 'Copy player 1 **before** the game starts, while it still says 3 lives.'],
          answer: 'Copy. If they shared one record, both would die together.',
        },
        {
          title: 'A new phone number',
          ask: 'Asha is in the list “family” and in the list “work”. She gets a new number.',
          work: ['Should both lists show it? Yes, it is the same Asha.', 'So both lists must lead to one record.', 'With two copies, one of them would keep the old number.'],
          answer: 'Share. One person, one record.',
        },
        {
          title: 'Another what-if',
          ask: 'The animation tried 95. Try a lower mark, 40. What does the first record say?',
          algo: 'pl-rec-copy',
          input: { mark: '40' },
          answer: { any: 'Its old mark, not 40. The copy may hold anything, and the first record keeps its own.', rust: 'There is no first one any more: the record moved to `t`. A `clone` would have kept both.', java: '40, where it is shared: the change shows under both names. Only a new record leaves the first one alone.', python: '40, where it is shared: the change shows under both names. Only a new record leaves the first one alone.', js: '40, where it is shared: the change shows under both names. Only a new record leaves the first one alone.' },
        },
      ],
    },
    {
      t: 'lab',
      id: 'copies',
      title: 'A better mark for t',
      ask: { q: 's has 82. Then t = s, and t.mark becomes 95. What does the first line, s.mark, print?', options: ['82', '95', '0', '177'], answer: 1, miss: ['That would need a second record.', '', 'Nobody wrote a 0.', 'Nothing is added. 95 replaces the old mark.'], why: 't and s are two names for one record, so there is only one mark.' },
    },
    {
      t: 'use',
      good: [
        ['Copy: “what if”', 'A price with a discount, a mark with a bonus: the real values stay.'],
        ['Copy: web pages', 'React asks you to hand it a new record and to leave the old one as it was.'],
        ['Share: two names for one file', 'On Linux, `ln` gives a file a second name. A change through one name shows under the other.'],
      ],
      avoid: ['Copying a record when the real one should change. The copy gets the new value, and it is thrown away.'],
    },
    { t: 'breakit', id: 'copies', title: 'A change to one student', say: { any: 'There should be two students. It should print `Asha Ravi`.', c: 'Asha gets 5 marks more. It should print `87`.', cpp: 'Asha gets 5 marks more. It should print `87`.', go: 'Asha gets 5 marks more. It should print `87`.', rust: 'Only the copy gets 95. It should print `Asha 82`, and under it `Asha 95`.' } },
    {
      t: 'recap',
      mistakes: [
        ['Calling `raised(s)` on a line of its own.', 'Nothing seems to happen: the new student is lost.', 'Keep what comes back in a variable.'],
        ['Changing the record first and copying it afterwards.', 'Both have the new mark, and the old one is gone.', 'Copy first, then change.'],
      ],
      points: [
        { any: '`t = s` copies every field.', go: '`t := s` copies every field.', java: '`t = s` copies only the arrow.', python: '`t = s` copies only the arrow.', js: '`t = s` copies only the arrow.', rust: '`t = s` moves the record, `clone` copies it.' },
        'Two records: a change to one leaves the other alone.',
        'One record with two names: a change shows under both.',
        'The same line does different things in different languages.',
      ],
    },
    {
      t: 'make',
      id: 'raised',
      title: 'Five marks more',
      task: 'Finish `raised` so it hands back a **new** student with 5 marks more, but never above 100. The old one must not change.',
      tests: [
        { input: 'Asha 82\n', output: 'Asha 82\nAsha 87\n' },
        { input: 'Ravi 98\n', output: 'Ravi 98\nRavi 100\n' },
        { input: 'Meena 95\n', output: 'Meena 95\nMeena 100\n' },
        { input: 'Tara 0\n', output: 'Tara 0\nTara 5\n' },
      ],
      hints: ['The first line printed is the old student. It has to stay as it was.', 'Make a second record with the same name.', 'Its mark is mark + 5, or 100 if that is more.'],
      slips: [
        { id: 'no-limit', out: ['Asha 82\nAsha 87\n', 'Ravi 98\nRavi 103\n', 'Meena 95\nMeena 100\n', 'Tara 0\nTara 5\n'], say: 'Ravi now has 103. What is the highest mark there is?' },
        { id: 'always-full', out: ['Asha 82\nAsha 100\n', 'Ravi 98\nRavi 103\n', 'Meena 95\nMeena 100\n', 'Tara 0\nTara 100\n'], say: 'Tara goes from 0 to 100. Did you take the larger of the two where you need the smaller?' },
        { id: 'old-too', out: ['Asha 87\nAsha 87\n', 'Ravi 100\nRavi 100\n', 'Meena 100\nMeena 100\n', 'Tara 5\nTara 5\n'], say: 'The first line changed as well. How many students are there really?', langs: ['python', 'js', 'java'] },
        { id: 'all-or-nothing', out: ['Asha 82\nAsha 87\n', 'Ravi 98\nRavi 98\n', 'Meena 95\nMeena 100\n', 'Tara 0\nTara 5\n'], say: 'Ravi got nothing, though there was room for 2 more marks. What should happen when 5 is too many?' },
      ],
    },
    {
      t: 'bridge',
      id: 'copies',
      title: 't = s elsewhere',
      rows: [
        { id: 'assign', name: 't = s' },
        { id: 'copy', name: 'A separate record' },
        { id: 'equal', name: 'Are the fields equal?' },
      ],
    },
    { t: 'check', ids: ['rec-cp-out', 'rec-cp-who', 'rec-cp-fn', 'rec-cp-safe'] },
    {
      t: 'deeper',
      title: 'Records that hold lists',
      blocks: [
        { t: 'only', langs: ['go'], blocks: [{ t: 'md', md: 'Copying a struct copies its fields, and a slice field is only an arrow. After `t := s` the two structs share the numbers of `s.marks`. Use `slices.Clone` for such fields.' }] },
        { t: 'only', langs: ['c'], blocks: [{ t: 'md', md: 'An array inside the struct, `char name[20];`, is copied with it. A pointer field, `char *name;`, is only an address: both structs then lead to the same text.' }] },
        { t: 'only', langs: ['cpp'], blocks: [{ t: 'md', md: 'Fields copy the way their own type does. A string or vector field copies all its contents. To avoid copying a large record, pass it as `const Student&`.' }] },
        { t: 'only', langs: ['python', 'js', 'java'], blocks: [{ t: 'md', md: '`replace(s, mark=95)`, `{ ...s, mark: 95 }` and a new record made field by field all go one level deep. A list inside is still shared by both.' }] },
        { t: 'only', langs: ['rust'], blocks: [{ t: 'md', md: 'If every field is Copy (numbers, booleans), you may add `#[derive(Clone, Copy)]`, and `let t = s;` then copies instead of moving. A String field rules that out.' }] },
        { t: 'md', md: 'Records that never change cannot surprise anyone: hand out new ones instead of editing old ones, and it no longer matters who shares them.\n\n**Sources.** Bloch, *Effective Java*, item 17; Ramalho, *Fluent Python*, ch. 5 and 6; Stroustrup, *A Tour of C++*, ch. 2.' },
      ],
    },
  ],
}

export const lists: Page = {
  id: 'lists',
  title: 'Lists of records',
  summary: 'Many things, each with the same fields.',
  blocks: [
    {
      t: 'start',
      title: 'Why the name must stay with the mark',
      scene: 'Who is the best of the class? You compare the marks, but the answer is a name.',
      before: 'With two lists, one of names and one of marks, place 2 has to mean the same student in both.',
      trouble: 'Sort one of them, and every mark belongs to somebody else.',
      idea: 'Keep **one list of records**. Each item is a whole student, so name and mark always move together.',
      like: [
        ['table', 'The class list on the wall', 'the **list**'],
        ['person', 'One line of it', 'one **record**'],
        ['number', 'The column “mark”', 'a **field** that every record has'],
      ],
      terms: [
        ['Item', 'One thing in a list. Here it is a whole record.'],
        ['Best so far', 'A variable that holds the best record you have seen up to now.'],
      ],
    },
    { t: 'viz', algo: 'pl-rec-story-best', caption: 'Watch the names when only the marks are sorted.' },
    {
      t: 'reason',
      steps: [
        ['What do I compare, and what do I want to know?', 'I compare marks. But I want a **name**.'],
        ['Can I find the highest mark and look for its name afterwards?', 'Only if I still know its place, and only if both lists are in the same order.'],
        ['Why make it so fragile?', 'The name and the mark are two sides of one student. They should never have been apart.'],
        ['What does the list hold, then?', 'Whole students. An item is a record, with a name and a mark.'],
        ['How do I find the best of them?', 'As with plain numbers: keep the best so far, and look at each of the others once.'],
        ['What do I keep, the mark or the student?', 'The whole **record**. The comparison reads its mark, and at the end its name is there.'],
      ],
    },
    { t: 'viz', algo: 'pl-rec-scan', caption: 'One row, one record. The loop looks at a field but remembers the whole record.' },
    { t: 'syntax', id: 'lists', title: 'A list of students' },
    {
      t: 'recipe',
      title: 'How to find one record, and why',
      steps: [
        ['Take the first record as the best so far.', 'It is a real one. A made-up start could win by mistake.'],
        ['Go through the others, one whole record at a time.', 'The name comes along by itself.'],
        ['Compare the field, but keep the record.', 'You need the mark to decide, and the name to answer.'],
        ['Decide what happens when two are equal.', '“More than” keeps the first one. “At least” takes the last.'],
      ],
    },
    {
      t: 'worked',
      title: 'Two students share the best mark',
      goal: 'The marks are 88, 61, 88 and 70. Who is the best in the end, and why?',
      algo: 'pl-rec-scan',
      input: { marks: '88 61 88 70' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'The cheapest flight',
          ask: 'Flights at 4200, 3900 and 5100 rupees leave at 9:00, 5:30 and 14:00. When does the cheapest one leave?',
          work: ['Keep the first: 4200, at 9:00.', '3900 is less: keep that whole flight, with its 5:30.', '5100 is not less, so nothing changes.', 'Read the time of the flight you kept.'],
          answer: '5:30. You compared prices, and the answer is a time.',
        },
        {
          title: 'Only those who passed',
          ask: 'Asha 74, Ravi 35, Meena 82. Print the names of all with 40 or more.',
          work: ['Asha: 74 is enough, print her record’s name.', 'Ravi: 35 is not enough. Go on.', 'Meena: 82 is enough, print.'],
          answer: 'Asha and Meena. The test reads one field, and the line you print reads another.',
        },
        {
          title: 'The best comes first',
          ask: 'Marks 95, 60 and 70. How often does the best so far change?',
          algo: 'pl-rec-scan',
          input: { marks: '95 60 70' },
          answer: 'Never. The first record was the best already, and the others are still looked at.',
        },
      ],
    },
    {
      t: 'lab',
      id: 'lists',
      title: 'Only the good ones',
      ask: { q: 'The marks are 82, 74 and 91. Everyone with at least 80 is printed. What is the second line?', options: ['Ravi', 'Asha', '91', 'Meena'], answer: 3, miss: ['74 is less than 80.', 'Asha is the first line.', 'The name is printed, not the mark.', ''], why: 'Asha has 82, Ravi is left out with 74, and Meena has 91. The name is printed, not the mark.' },
    },
    {
      t: 'use',
      good: [
        ['Databases', 'A table in PostgreSQL is made of rows, and every row has the same named columns.'],
        ['A shopping basket', 'Every item has a name, a price and how many you want.'],
        ['The history of a project', '`git log` walks through a list of saved versions and prints the fields of each.'],
      ],
      avoid: ['You always look up by name, such as a phone number. A map finds it without a walk through the list.'],
    },
    { t: 'breakit', id: 'lists', title: 'Five marks for everyone', say: 'Asha has 82 and Ravi 74. It should print 87 and 79.' },
    {
      t: 'recap',
      mistakes: [
        ['Keeping only the best mark.', 'You know that it is 91, but not whose.', 'Keep the whole record.'],
        ['Starting with a best mark of 0.', 'It works for marks. For temperatures below 0, nobody ever wins.', 'Start with the first record of the list.'],
      ],
      points: [
        'One item of the list is one whole record.',
        'The loop compares a field and keeps the record.',
        'Name and mark can’t fall out of step.',
        'With “more than”, the first of two equal ones wins.',
      ],
    },
    { t: 'arrange', id: 'good', title: 'Who has 80 or more?', goal: 'Print the names of everyone with at least 80. Here that is Asha and Meena.' },
    {
      t: 'make',
      id: 'top',
      title: 'Find the best student',
      task: 'Finish `top` so it hands back the student with the highest mark, the first one if several share it.',
      tests: [
        { input: '3\nAsha 82\nRavi 91\nMeena 74\n', output: 'Ravi 91\n' },
        { input: '1\nTara 40\n', output: 'Tara 40\n' },
        { input: '4\nAsha 70\nRavi 88\nMeena 88\nTara 61\n', output: 'Ravi 88\n' },
        { input: '2\nAsha 12\nRavi 99\n', output: 'Ravi 99\n' },
        { input: '3\nAsha 50\nRavi 60\nMeena 90\n', output: 'Meena 90\n' },
      ],
      hints: ['Start with the first student as the best.', 'Go through the others and compare marks.', 'Replace the best only when the mark is strictly higher, so the first one wins a tie.'],
      slips: [
        { id: 'last-tie', out: ['Ravi 91\n', 'Tara 40\n', 'Meena 88\n', 'Ravi 99\n', 'Meena 90\n'], say: 'Ravi and Meena both have 88, and Ravi came first. When may a new best replace the old one?' },
        { id: 'lowest', out: ['Meena 74\n', 'Tara 40\n', 'Tara 61\n', 'Asha 12\n', 'Asha 50\n'], say: 'That is the lowest mark. Which way does your comparison point?' },
        { id: 'too-early', out: ['Asha 82\n', 'Tara 40\n', 'Asha 70\n', 'Asha 12\n', 'Asha 50\n'], say: 'It hands back a student before everyone was compared. Where in the function does return stand?' },
      ],
    },
    {
      t: 'bridge',
      id: 'lists',
      title: 'The same list elsewhere',
      rows: [
        { id: 'type', name: 'The list' },
        { id: 'add', name: 'Adding one' },
        { id: 'each', name: 'Going through it' },
      ],
    },
    { t: 'check', ids: ['rec-ls-get', 'rec-ls-two', 'rec-ls-count', 'rec-ls-best'] },
    {
      t: 'deeper',
      title: 'One list of records, or many lists?',
      blocks: [
        { t: 'md', md: 'You could keep two lists, one of names and one of marks, and trust that position 2 means the same student in both. Sort one of them and that trust is gone. A list of records cannot fall out of step.' },
        { t: 'only', langs: ['c', 'cpp', 'go', 'rust'], blocks: [{ t: 'md', md: 'The records lie one after another in a single block. Going through them is fast, because the next one is already in the processor\'s cache.' }] },
        { t: 'only', langs: ['java', 'python', 'js'], blocks: [{ t: 'md', md: 'The list holds arrows, and the records may lie anywhere on the heap. Sorting moves only the arrows, so it does not matter how large a record is.' }] },
        { t: 'md', md: '**Sources.** Fowler, *Refactoring*, "Data Clumps"; Bryant & O\'Hallaron, *Computer Systems*, ch. 6 on locality; Hunt & Thomas, *The Pragmatic Programmer*, on keeping one source of truth.' },
      ],
    },
  ],
}

export const enums: Page = {
  id: 'enums',
  title: 'A fixed set of choices',
  summary: 'Name every value there can be.',
  blocks: [
    {
      t: 'start',
      title: 'When there are only a few choices',
      scene: 'A traffic light is red, green or yellow, and nothing else. Each colour lasts its own time. How long do three lights take together?',
      before: 'With plain text, you write the colour as `"green"` wherever you need it.',
      trouble: 'One day someone types `"gren"`, and the program goes on as if that were a colour.',
      idea: 'Write down **every choice there is**, once, each with a name. From then on, use only those names.',
      like: [
        ['list', 'The three lamps', 'the **choices**'],
        ['bulb', 'The lamp that is on', 'the **value** the variable has now'],
        ['ordered', 'Green comes after red', 'a **function** with a case for each choice'],
      ],
      but: {
        any: 'A broken lamp shows nothing. In the program, the light always has one of the three values.',
        c: 'A real light has no fourth lamp. C lets you store a 7 all the same.',
        go: 'A real light has no fourth lamp. Go lets you store a 7 all the same.',
        java: 'A broken lamp shows nothing. In Java a light without a value is `null`.',
        js: 'A real light has no fourth lamp. JavaScript lets you store anything all the same.',
      },
      terms: [
        ['Enum', { any: 'A type with a fixed set of named values.', go: 'A fixed set of named values. Go has no word for it and numbers the names instead.', js: 'A fixed set of named values. JavaScript has no word for it, so we freeze an object.' }],
        ['Case', 'What to do for one of the choices.'],
      ],
    },
    { t: 'viz', algo: 'pl-enum-story-lamps', caption: 'Three notes by hand, then three buttons.' },
    {
      t: 'reason',
      steps: [
        ['How many values can a light have?', 'Three. I can write them all down now, and tomorrow there won’t be a fourth.'],
        ['How many values can a text have?', 'Any number. `"green"`, `"Green"` and `"gren"` are all fine as texts.'],
        ['So who would notice a wrong one?', 'Nobody. The text goes through the program until something odd comes out at the end.'],
        ['Could I use the numbers 0, 1 and 2?', 'That works, but what was 2 again? In a month I won’t know, and 7 would be a number too.'],
        ['What do I really want?', 'A type that has these three values and no others, each with a name I can read.'],
        ['What do I call this?', { any: 'An **enum**, from “enumerate”: to list one by one.', go: 'An **enum**, from “enumerate”: to list one by one. Go does it with numbered constants.', js: 'An **enum**, from “enumerate”: to list one by one. JavaScript does it with a frozen object.' }],
      ],
    },
    { t: 'viz', algo: 'pl-enum-light', caption: 'An **enum** lists every value there is. The arrows say which one follows.' },
    { t: 'syntax', id: 'enums', title: 'Naming the choices' },
    {
      t: 'recipe',
      title: 'How to use a fixed set, and why',
      steps: [
        ['Write down all the choices.', 'If you can’t, it is not a fixed set.'],
        ['Give the variable one of the names.', { any: 'A misspelt name is an error. A misspelt text is not.', js: 'A misspelt name gives `undefined`, which is easier to find than a wrong text.' }],
        ['Write a case for every choice.', { any: 'The program goes wrong exactly where one is missing.', java: 'The compiler counts with you, and names the one you forgot.', rust: 'The compiler counts with you, and names the one you forgot.' }],
      ],
    },
    {
      t: 'worked',
      title: 'Five changes',
      goal: 'Start at red and change five times. Which colour is it?',
      algo: 'pl-enum-light',
      input: { n: '5' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'An order in a shop',
          ask: 'An order is new, paid, sent or delivered. When may the customer still cancel it?',
          work: ['Four choices, and no others: a fixed set.', 'New and paid: yes, nothing has left the shop.', 'Sent and delivered: no.', 'One case for each, so none is forgotten.'],
          answer: 'New and paid. And when “returned” is added one day, every place with cases must be looked at.',
        },
        {
          title: 'A city',
          ask: 'A form asks for the city. Should the city be an enum?',
          work: ['Can you write down every choice? India alone has thousands of towns.', 'New ones get added while the program runs.', 'So the set is not fixed.'],
          answer: 'No. A text, checked against a list in a file, fits better.',
        },
        {
          title: 'One whole round',
          ask: 'The animation started at red and changed four times. Where is the light after three changes?',
          algo: 'pl-enum-light',
          input: { n: '3' },
          answer: 'At red again. There are three choices, so three changes are one whole round.',
        },
      ],
    },
    {
      t: 'lab',
      id: 'enums',
      title: 'Four changes',
      ask: { q: 'red goes to green, green to yellow, yellow to red. The light starts at red and changes four times. What is printed?', options: ['red', 'yellow', 'green', 'nothing'], answer: 2, miss: ['That is after three changes.', 'That is after two changes.', '', 'The light always has a value.'], why: 'green, yellow, red, green. After three changes it is back at red, so the fourth is green.' },
    },
    {
      t: 'use',
      good: [
        ['Where an order is', 'Placed, paid, sent or delivered: always exactly one of them.'],
        ['Databases', 'PostgreSQL has enums too. It refuses a value that is not on the list, with an error.'],
        ['A game', 'Playing, paused or over: each one needs its own screen.'],
      ],
      avoid: ['New choices appear while the program runs, such as cities or customers: use text.', 'There are only yes and no: a true-or-false value is enough.'],
    },
    { t: 'breakit', id: 'enums', title: 'What does the light say?', say: { any: 'After yellow comes red. It should print `stop`.', java: 'The light is yellow. It should print `slow down`.', python: 'The light is green. It should print its name, `GREEN`.', js: 'The light is green. It should print `go`.', rust: 'Three lights, three lines. It should print `stop`, `go` and `slow down`.' } },
    {
      t: 'recap',
      mistakes: [
        ['Adding a choice, and forgetting a place that uses the enum.', { any: 'The new one is treated like the last case.', java: 'A `switch` that hands back a value no longer compiles. An `if` says nothing.', rust: 'A `match` no longer compiles. An `if` says nothing.' }, 'Search for the name of the enum and look at every place.'],
        [
          { any: 'Counting on the number behind a name, such as 2 for yellow.', python: 'Comparing the light with the text `"red"`.', js: 'Writing `"green"` in one place and `Light.GREEN` in another.' },
          { any: 'Add a choice in the middle, and the numbers mean something else.', python: 'It is never true, and there is no error.', js: 'It works until one of them is misspelt.' },
          { any: 'Use the names only.', python: 'Compare with `Light.RED`.', js: 'Use the names only.' },
        ],
      ],
      points: [
        'An enum names every value there can be.',
        'The variable always holds one of them.',
        'Every choice needs a case.',
        'If the set isn’t fixed, an enum is the wrong tool.',
      ],
    },
    {
      t: 'make',
      id: 'seconds',
      title: 'How long does it last?',
      task: 'Finish `seconds`: red lasts 30 seconds, green 25 and yellow 5. The program starts at red and adds up as many lights as the input says.',
      tests: [
        { input: '1\n', output: '30\n' },
        { input: '0\n', output: '0\n' },
        { input: '2\n', output: '55\n' },
        { input: '3\n', output: '60\n' },
        { input: '7\n', output: '150\n' },
      ],
      hints: ['There are three cases, one for each colour.', 'Compare with the names of the enum, not with text or numbers.', 'Hand back 30 for red, 25 for green and 5 for yellow. The loop already does the adding.'],
      slips: [
        { id: 'swapped', out: ['30\n', '0\n', '35\n', '60\n', '150\n'], say: 'Two lights should last 55 seconds. Red is right; look at the second one.' },
        { id: 'no-yellow', out: ['30\n', '0\n', '55\n', '80\n', '190\n'], say: 'Right up to two lights, wrong from the third. How long is yellow?' },
        { id: 'never-equal', out: ['5\n', '0\n', '10\n', '15\n', '35\n'], say: 'Every light lasts 5. The comparison is never true: a value of the enum is not the same as its name in quotes.', langs: ['python', 'js'] },
      ],
    },
    {
      t: 'bridge',
      id: 'enums',
      title: 'The same light elsewhere',
      rows: [
        { id: 'define', name: 'Naming the choices' },
        { id: 'use', name: 'Using one' },
        { id: 'under', name: 'What it is underneath' },
      ],
    },
    { t: 'check', ids: ['enm-when', 'enm-steps', 'enm-typo', 'enm-cover'] },
    {
      t: 'deeper',
      title: 'Why not just use text or numbers?',
      blocks: [
        { t: 'md', md: 'With text, `"gren"` is as good as `"green"` until the program misbehaves. With numbers, nobody remembers what 2 meant. An enum gives each choice a name, and the tools can check that you use only those and forget none.' },
        { t: 'only', langs: ['rust'], blocks: [{ t: 'md', md: 'A Rust choice can carry data: `enum Shape { Circle(f64), Rect(f64, f64) }`. `Option` and `Result` are built exactly like that.' }] },
        { t: 'only', langs: ['go'], blocks: [{ t: 'md', md: 'Go has no enum of its own. `iota` counts 0, 1, 2 inside a const block, and a type of its own keeps it apart from other numbers. Any whole number can still be converted to it, so add a default case.' }] },
        { t: 'only', langs: ['c'], blocks: [{ t: 'md', md: 'A C enum is a set of names for whole numbers, counted from 0. C does not stop you from storing 7 in it. With `-Wall`, gcc warns when a switch over an enum forgets one.' }] },
        { t: 'only', langs: ['cpp'], blocks: [{ t: 'md', md: 'Prefer `enum class` to the old `enum`: its names stay inside `Light::`, and it never turns into a number by accident.' }] },
        { t: 'only', langs: ['java'], blocks: [{ t: 'md', md: 'A Java enum is a full class with one object per choice. `values()` gives them all in order, and a `switch` that hands back a value must cover every one.' }] },
        { t: 'only', langs: ['python'], blocks: [{ t: 'md', md: '`for light in Light:` goes through all choices in order. Each has a `.name` and a `.value`.' }] },
        { t: 'only', langs: ['js'], blocks: [{ t: 'md', md: 'JavaScript has no enum. An object of constants, frozen so nobody changes it, is the usual stand-in. TypeScript goes further: `type Light = "red" | "green" | "yellow"` refuses anything else.' }] },
        { t: 'md', md: '**Sources.** Bloch, *Effective Java*, item 34; Klabnik & Nichols, *The Rust Programming Language*, ch. 6; the Go specification on iota; Python\'s enum docs; Stroustrup, *A Tour of C++*, ch. 2.' },
      ],
    },
  ],
}
