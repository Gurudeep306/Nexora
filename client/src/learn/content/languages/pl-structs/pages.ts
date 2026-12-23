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
    { t: 'viz', algo: 'pl-rec-snap', caption: 'A record has **fields**. Each field has a name, and the dot reaches it.' },
    { t: 'syntax', id: 'record', title: 'Describe it, then make one' },
    {
      t: 'lab',
      id: 'record',
      title: 'Two students',
      ask: { q: 'Asha gets 5 more marks. What does the second line print?', options: ['Ravi 79', 'Asha 87', 'Ravi 74', 'Asha 82'], answer: 2, miss: ['Only the mark of Asha was changed.', 'That is the first line.', '', 'That is Asha before the change, and Asha is on line one.'], why: 'Each record has a mark of its own. Changing the one of Asha leaves the one of Ravi alone.' },
    },
    { t: 'breakit', id: 'record', title: 'The mark of Asha', say: 'Asha has 82 marks, and the program prints them.' },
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
    { t: 'check', ids: ['rec-why', 'rec-field', 'rec-count', 'rec-out'] },
  ],
}

export const copies: Page = {
  id: 'copies',
  title: 'Copied or shared?',
  summary: 'What happens to a record when you give it a second name.',
  blocks: [
    { t: 'viz', algo: 'pl-rec-copy', caption: 'In C, C++ and Go the fields are copied. In Java, Python and JavaScript only the arrow is.' },
    { t: 'syntax', id: 'copies', title: 'A second student on purpose' },
    {
      t: 'lab',
      id: 'copies',
      title: 'A better mark for t',
      ask: { q: 's has 82. Then t = s, and t.mark becomes 95. What does the first line, s.mark, print?', options: ['82', '95', '0', '177'], answer: 1, miss: ['That would need a second record.', '', 'Nobody wrote a 0.', 'Nothing is added. 95 replaces the old mark.'], why: 't and s are two names for one record, so there is only one mark.' },
    },
    { t: 'breakit', id: 'copies', title: 'A change to one student', say: 'The change should reach one student, and no other.' },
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
    { t: 'check', ids: ['rec-cp-out', 'rec-cp-who', 'rec-cp-fn', 'rec-cp-safe'] },
  ],
}

export const lists: Page = {
  id: 'lists',
  title: 'Lists of records',
  summary: 'Many things, each with the same fields.',
  blocks: [
    { t: 'viz', algo: 'pl-rec-scan', caption: 'One row, one record. The loop looks at a field but remembers the whole record.' },
    { t: 'syntax', id: 'lists', title: 'A list of students' },
    {
      t: 'lab',
      id: 'lists',
      title: 'Only the good ones',
      ask: { q: 'The marks are 82, 74 and 91. Everyone with at least 80 is printed. What is the second line?', options: ['Ravi', 'Asha', '91', 'Meena'], answer: 3, miss: ['74 is less than 80.', 'Asha is the first line.', 'The name is printed, not the mark.', ''], why: 'Asha has 82, Ravi is left out with 74, and Meena has 91. The name is printed, not the mark.' },
    },
    { t: 'breakit', id: 'lists', title: 'Five marks for everyone', say: 'Asha has 82 and Ravi 74. It should print 87 and 79.' },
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
    { t: 'check', ids: ['rec-ls-get', 'rec-ls-two', 'rec-ls-count', 'rec-ls-best'] },
  ],
}

export const enums: Page = {
  id: 'enums',
  title: 'A fixed set of choices',
  summary: 'Name every value there can be.',
  blocks: [
    { t: 'viz', algo: 'pl-enum-light', caption: 'An **enum** lists every value there is. The arrows say which one follows.' },
    { t: 'syntax', id: 'enums', title: 'Naming the choices' },
    {
      t: 'lab',
      id: 'enums',
      title: 'Four changes',
      ask: { q: 'red goes to green, green to yellow, yellow to red. The light starts at red and changes four times. What is printed?', options: ['red', 'yellow', 'green', 'nothing'], answer: 2, miss: ['That is after three changes.', 'That is after two changes.', '', 'The light always has a value.'], why: 'green, yellow, red, green. After three changes it is back at red, so the fourth is green.' },
    },
    { t: 'breakit', id: 'enums', title: 'What does the light say?', say: 'The light changes, and the program says what to do.' },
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
    { t: 'check', ids: ['enm-when', 'enm-steps', 'enm-typo', 'enm-cover'] },
  ],
}
