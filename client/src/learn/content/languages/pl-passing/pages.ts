import type { Page } from '@/learn/types'

/*
 * Copies and references: the words every language shares. The code is in
 * in/<language>.ts.
 */

export const valuesPage: Page = {
  id: 'values',
  title: 'A number goes in as a copy',
  summary: 'What a function does to its copy stays in the function.',
  blocks: [
    { t: 'viz', algo: 'pl-pass-copy', caption: 'A parameter is a new box. The call fills it with a copy of the value.' },
    { t: 'syntax', id: 'values', title: 'Where the new value lands' },
    {
      t: 'lab',
      id: 'values',
      title: 'Called twice, stored once',
      ask: { q: 'x starts at 5 and grow adds 10. What are the two printed numbers?', options: ['5, then 15', '15, then 25', '5, then 5', '15, then 15'], answer: 0, miss: ['', 'The first call changed only a copy, so x was still 5.', 'The second result was stored in x.', 'The first result was thrown away.'], why: 'The first result is dropped. The second one is stored in x.' },
    },
    { t: 'only', langs: ['c', 'cpp', 'java', 'python', 'js', 'go'], blocks: [{ t: 'breakit', id: 'values', title: 'Half price', say: 'The price is 80, and today everything costs half. The last line should say 40.' }] },
    { t: 'only', langs: ['rust'], blocks: [{ t: 'breakit', id: 'fixed', title: 'Ten more', say: 'grow adds 10 to 5. It should print 15.' }] },
    {
      t: 'make',
      id: 'thrice',
      title: 'Three times up',
      task: 'The number should grow by 10 three times. It never grows. Repair the calls, not `grow`.',
      tests: [
        { input: '5\n', output: '35\n' },
        { input: '0\n', output: '30\n' },
        { input: '-30\n', output: '0\n' },
      ],
      hints: ['grow works on a copy of x.', 'grow hands the new value back, and nobody stores it.', 'Write x = grow(x), three times.'],
      slips: [
        { id: 'dropped', out: ['5\n', '0\n', '-30\n'], say: 'x never changed. Each call handed a new number back. Who kept it?' },
        { id: 'once', out: ['15\n', '10\n', '-20\n'], say: 'Only one of the three results was stored.' },
        { id: 'twice', out: ['25\n', '20\n', '-10\n'], say: 'It grew by 20, so two results were stored. What happened to the third?' },
      ],
    },
    {
      t: 'bridge',
      id: 'values',
      title: 'Passing a number elsewhere',
      rows: [
        { id: 'call', name: 'The call' },
        { id: 'change', name: 'Changing the parameter' },
        { id: 'back', name: 'Keeping the result' },
      ],
    },
    {
      t: 'deeper',
      title: 'Pass by value',
      blocks: [
        { t: 'md', md: 'The proper name for this is **pass by value**. It keeps functions apart: reading a call, you know your own numbers are safe.' },
        { t: 'only', langs: ['c', 'cpp', 'go', 'rust'], blocks: [{ t: 'md', md: 'The same goes for a `struct` of numbers: every field is copied.' }] },
        { t: 'only', langs: ['java'], blocks: [{ t: 'md', md: 'Java passes **everything** by value. For arrays and objects the value is a reference, which the page on lists shows.' }] },
        { t: 'only', langs: ['python', 'js'], blocks: [{ t: 'md', md: 'Strictly, the new name first leads to the same number. Numbers can never change, so `n = n + 10` always makes another one. The effect is that of a copy.' }] },
        { t: 'only', langs: ['rust'], blocks: [{ t: 'md', md: 'A parameter is fixed unless it says `mut n`. That `mut` concerns the copy only, so callers never notice it.' }] },
        { t: 'md', md: '**Sources.** Kernighan & Ritchie, *The C Programming Language*, §1.8; the Java Language Specification, §8.4.1; the Go FAQ, "When are function parameters passed by value?"' },
      ],
    },
    { t: 'check', ids: ['pa-val-out', 'pa-val-store', 'pa-val-struct', 'pa-val-mut'] },
  ],
}

export const referencesPage: Page = {
  id: 'references',
  title: 'Changing the original',
  summary: 'Hand over the way to a box, not its value.',
  blocks: [
    { t: 'viz', algo: 'pl-pass-swap', caption: 'A copy cannot swap for you. Your language does this.' },
    { t: 'syntax', id: 'references', title: 'The parts of a swap' },
    {
      t: 'lab',
      id: 'references',
      title: 'A total that grows',
      ask: { q: 'total starts at 5. Then 3 and 4 are added. What is printed?', options: ['5', '8', '9', '12'], answer: 3, miss: ['Then the function would have changed nothing.', 'Only the 3 has been added here.', 'That is 5 + 4. The 3 was added before.', ''], why: 'Both calls work on the same total: 5 + 3 + 4 = 12.' },
    },
    { t: 'breakit', id: 'references', title: 'Two numbers, one swap', say: 'The last line should say outside: 2 1.' },
    { t: 'arrange', id: 'swap', title: 'Build the swap', goal: 'Put the lines in order so the program prints 2 1.' },
    {
      t: 'make',
      id: 'swap',
      title: 'Repair the swap',
      task: 'The program should print the two numbers the other way round. One of them gets lost.',
      tests: [
        { input: '1 2\n', output: '2 1\n' },
        { input: '7 -3\n', output: '-3 7\n' },
        { input: '4 4\n', output: '4 4\n' },
      ],
      hints: ['After the first line both hold the same number.', 'Something has to remember the first number before it is overwritten.', 'Keep the first in a third variable, or move both at once.'],
      slips: [
        { id: 'second-twice', out: ['2 2\n', '-3 -3\n', '4 4\n'], say: 'The second number is there twice. The first was overwritten before anyone kept it.' },
        { id: 'first-twice', out: ['1 1\n', '7 7\n', '4 4\n'], say: 'The first number is there twice. Now the second one was overwritten too early.' },
        { id: 'unchanged', out: ['1 2\n', '7 -3\n', '4 4\n'], say: "They come out as they went in. Did the change ever reach the caller's own two numbers?" },
      ],
    },
    {
      t: 'bridge',
      id: 'references',
      title: 'A swap elsewhere',
      rows: [
        { id: 'takes', name: 'What the function takes' },
        { id: 'call', name: 'What the call says' },
        { id: 'touch', name: 'Writing the first number' },
      ],
    },
    {
      t: 'deeper',
      title: 'When to reach for it',
      blocks: [
        { t: 'md', md: 'Handing a result back is easier to read than changing something from afar. Change the caller\'s variable when that is the whole job of the function, and let its name say so.' },
        { t: 'only', langs: ['c'], blocks: [{ t: 'md', md: 'That is why `scanf("%d", &n)` needs the `&`: scanf fills your box, so it must know where the box is.' }] },
        { t: 'only', langs: ['cpp'], blocks: [{ t: 'md', md: 'A reference is another name for a variable. It always has one and never changes to another. A pointer may lead nowhere (`nullptr`) and can be moved. Prefer the reference, and `std::swap` for swapping.' }] },
        { t: 'only', langs: ['go'], blocks: [{ t: 'md', md: 'Go can also swap without a function: `a, b = b, a`. Pointers show up mostly for large structs and for methods that change them.' }] },
        { t: 'only', langs: ['rust'], blocks: [{ t: 'md', md: 'While a `&mut` is in use, nobody else may read or write that value. The compiler checks it. Two hands on one box is how hard bugs begin. `std::mem::swap` is the ready-made swap.' }] },
        { t: 'only', langs: ['java'], blocks: [{ t: 'md', md: 'A one-item array works, but reads badly. Usually the function returns a small `record`, and the caller takes it apart.' }] },
        { t: 'only', langs: ['python'], blocks: [{ t: 'md', md: 'Inside one function you need no helper: `a, b = b, a`. The right side is worked out completely before anything is stored.' }] },
        { t: 'only', langs: ['js'], blocks: [{ t: 'md', md: 'Inside one function you need no helper: `[a, b] = [b, a]`. The line before it must end with a semicolon.' }] },
        { t: 'md', md: '**Sources.** Kernighan & Ritchie, *The C Programming Language*, §5.2; Stroustrup, *A Tour of C++*, ch. 1.7; Klabnik & Nichols, *The Rust Programming Language*, ch. 4.2.' },
      ],
    },
    { t: 'check', ids: ['pa-ref-swap', 'pa-ref-which', 'pa-ref-fill', 'pa-ref-cpp'] },
  ],
}

export const sharingPage: Page = {
  id: 'sharing',
  title: 'What a list does',
  summary: 'Copied, shared or given away: here languages part.',
  blocks: [
    { t: 'viz', algo: 'pl-pass-share', caption: 'The same call, and three answers: C++ copies the list, Rust gives it away, the others share it.' },
    { t: 'syntax', id: 'sharing', title: 'Change the list, or change the name' },
    {
      t: 'lab',
      id: 'sharing',
      title: 'A 9, then a new list',
      ask: { q: 'change writes 9 into the first place, then sets xs to a new list. What does the caller print?', options: ['9 2 3', '1 2 3', '0'], answer: 0, miss: ['In your language the last assignment reaches the caller too.', 'The 9 was written into the shared list, so the caller sees it.', 'Only the name inside the function moved to the new list.'], why: 'The 9 went into the shared list. After that only the name xs moved on.' },
    },
    { t: 'only', langs: ['c', 'python'], blocks: [{ t: 'breakit', id: 'double', title: 'What if prices doubled?', say: 'Twice the sum is 60. The first price should still be 10.' }] },
    { t: 'only', langs: ['cpp', 'go'], blocks: [{ t: 'breakit', id: 'guest', title: 'One more guest', say: 'Three guests are on the list and one more comes. The last line should show 4.' }] },
    { t: 'only', langs: ['java', 'js'], blocks: [{ t: 'breakit', id: 'queue', title: 'First in line', say: 'The smallest number is 10. The first in line should still be 30.' }] },
    { t: 'only', langs: ['rust'], blocks: [{ t: 'breakit', id: 'count', title: 'Count, then look', say: 'It should print how many there are, then the first: 3 and 1.' }] },
    {
      t: 'make',
      id: 'raise',
      title: 'Raise every number',
      task: 'Finish the function so it adds k to every number of the caller\'s list.',
      tests: [
        { input: '10\n1 2 3\n', output: '11 12 13\n' },
        { input: '-1\n5 5\n', output: '4 4\n' },
        { input: '7\n0 1 2 3\n', output: '7 8 9 10\n' },
      ],
      hints: ['Print the list after the call: which items changed?', 'The items must change in the list itself, not in a copy of them.', 'The function must reach the caller\'s own list and write number + k back into every place.'],
      slips: [
        { id: 'first', langs: ['c', 'rust'], out: ['11 2 3\n', '4 5\n', '7 1 2 3\n'], say: 'Only the first number was raised.' },
        { id: 'copies', langs: ['cpp', 'java', 'python', 'js', 'go'], out: ['1 2 3\n', '5 5\n', '0 1 2 3\n'], say: "The caller's list is as before. Something was raised, but only a copy of it." },
        { id: 'sets', out: ['10 10 10\n', '-1 -1\n', '7 7 7 7\n'], say: 'Every place now holds k itself. The old number should be in the sum.' },
        { id: 'at-the-end', langs: ['cpp', 'python', 'js', 'rust'], out: ['1 2 3 10\n', '5 5 -1\n', '0 1 2 3 7\n'], say: 'The list has one more number, and the others are as before. k should go into each of them.' },
        { id: 'not-last', out: ['11 12 3\n', '4 5\n', '7 8 9 3\n'], say: 'The last number was missed. How far does your loop go?' },
      ],
    },
    {
      t: 'bridge',
      id: 'sharing',
      title: 'A list goes in elsewhere',
      rows: [
        { id: 'what', name: 'What a plain call does' },
        { id: 'item', name: 'Writing one item' },
        { id: 'copy', name: 'Asking for a copy' },
      ],
    },
    {
      t: 'deeper',
      title: 'Is that pass by reference?',
      blocks: [
        { t: 'only', langs: ['java', 'python', 'js'], blocks: [{ t: 'md', md: 'Not quite. The arrow is copied, so it is still a copy that goes in. Many call it **pass by sharing**. The test: can a function make your variable lead somewhere else? Here it cannot.' }] },
        { t: 'only', langs: ['go'], blocks: [{ t: 'md', md: 'A slice is three small values: where the items are, how many, and how much room. Those three are copied. That is why `append` in a function may or may not be seen, and why you write `xs = append(xs, 4)` and hand xs back.' }] },
        { t: 'only', langs: ['c'], blocks: [{ t: 'md', md: 'The name of an array becomes a pointer to its first item. The length is not passed along, so a function needs it as a second argument.' }] },
        { t: 'only', langs: ['cpp'], blocks: [{ t: 'md', md: 'The copy goes all the way down: a vector of strings copies each string. A built-in array is the exception. It turns into a pointer, as in C.' }] },
        { t: 'only', langs: ['rust'], blocks: [{ t: 'md', md: 'Giving away is called a **move**. Numbers and other small values are copied instead. When you need both, `nums.clone()` makes a second list, and the cost is there for all to see.' }, { t: 'door', topic: 'pl-rust-ownership', langs: ['rust'], say: 'Who owns what, and for how long:' }] },
        { t: 'md', md: '**Sources.** Ramalho, *Fluent Python*, ch. 6; Bloch, *Effective Java*, item 50; Donovan & Kernighan, *The Go Programming Language*, §4.2; Klabnik & Nichols, *The Rust Programming Language*, ch. 4.' },
      ],
    },
    { t: 'check', ids: ['pa-sh-after', 'pa-sh-rebind', 'pa-sh-cpp', 'pa-sh-append'] },
  ],
}

export const readonlyPage: Page = {
  id: 'readonly',
  title: 'Look, but do not change',
  summary: 'Sharing without copying, and without surprises.',
  blocks: [
    { t: 'viz', algo: 'pl-pass-lend', caption: 'A list of a million numbers costs one arrow to share. The question is who may write.' },
    { t: 'syntax', id: 'readonly', title: 'How a function says it only reads' },
    {
      t: 'lab',
      id: 'readonly',
      title: 'Sort without a trace',
      ask: { q: 'smallest sorts a copy of its own. What does the last line print?', options: ['3 1 2', '1 2 3', '1'], answer: 0, miss: ['', 'That is the copy. The caller never sees it.', 'That is what the function hands back, not the list.'], why: 'Only the copy was sorted. The caller\'s list keeps its order.' },
    },
    { t: 'only', langs: ['c', 'cpp', 'java', 'python', 'js', 'rust'], blocks: [{ t: 'breakit', id: 'readonly', title: 'The first number', say: 'It should print the first number of the list: 3.' }] },
    { t: 'only', langs: ['go'], blocks: [{ t: 'breakit', id: 'fresh', title: 'Back to zero', say: 'The first number should be 0 afterwards, outside as well.' }] },
    {
      t: 'make',
      id: 'middle',
      title: 'The middle number',
      task: 'Print the middle number by size, then the list in its **own** order. The program spoils that order.',
      tests: [
        { input: '30 10 20\n', output: '20\n30 10 20\n' },
        { input: '5\n', output: '5\n5\n' },
        { input: '9 -4 7 0 7\n', output: '7\n9 -4 7 0 7\n' },
      ],
      hints: ['middle sorts. Whose list does it sort?', 'The caller\'s list must stay as it is, so the function needs one of its own.', 'Copy the list first, sort the copy, and take the middle of that.'],
      slips: [
        { id: 'sorted', out: ['20\n10 20 30\n', '5\n5\n', '7\n-4 0 7 7 9\n'], say: "The middle is right, but the caller's list was sorted along the way." },
        { id: 'unsorted', out: ['10\n30 10 20\n', '5\n5\n', '7\n9 -4 7 0 7\n'], say: 'The order is safe, but that is the number in the middle place, not the middle one by size.' },
      ],
    },
    {
      t: 'bridge',
      id: 'readonly',
      title: 'Read only elsewhere',
      rows: [
        { id: 'promise', name: 'A parameter that only reads' },
        { id: 'fixed', name: 'A list nobody can change' },
      ],
    },
    {
      t: 'deeper',
      title: 'Which one to choose',
      blocks: [
        { t: 'md', md: '- **Only read it:** share it.\n- **Change it for the caller:** share it, and say so in the name.\n- **Change it for yourself:** copy it first.' },
        { t: 'only', langs: ['cpp'], blocks: [{ t: 'md', md: 'The usual rule: numbers by value, big things you only read as `const T&`, things you change as `T&`. A reader of the header then knows what a call can do.' }] },
        { t: 'only', langs: ['c'], blocks: [{ t: 'md', md: 'Read `const int *xs` from right to left: xs is a pointer to an int that is const. The items are protected; the pointer itself may move.' }] },
        { t: 'only', langs: ['java'], blocks: [{ t: 'md', md: '`final int[] xs` protects only the name. `xs[0] = 9` still works. For protection, pass `List.of(…)` or a copy.' }] },
        { t: 'only', langs: ['js'], blocks: [{ t: 'md', md: '`const nums = [1, 2]` protects only the name; `nums[0] = 9` still works. `Object.freeze` protects the items, one level deep. In old-style scripts a refused write is silent; modules and `"use strict"` raise an error.' }] },
        { t: 'only', langs: ['python'], blocks: [{ t: 'md', md: 'A tuple is a list that never changes. For everything else the custom helps: a function that changes its argument hands back None, as `nums.sort()` does; `sorted(nums)` makes a new list.' }] },
        { t: 'only', langs: ['go'], blocks: [{ t: 'md', md: 'Go has no read-only parameter. An array with a fixed size, `[3]int`, is copied whole; a slice is shared. Say in the comment when a function changes its slice.' }] },
        { t: 'only', langs: ['rust'], blocks: [{ t: 'md', md: 'Any number of `&` readers may look at once, or one `&mut` writer alone. Never both. Prefer `&[i32]` to `&Vec<i32>`: it also takes arrays and parts of a list.' }] },
        { t: 'md', md: '**Sources.** The C++ Core Guidelines, F.16; Bloch, *Effective Java*, item 17; Klabnik & Nichols, *The Rust Programming Language*, ch. 4.3.' },
      ],
    },
    { t: 'check', ids: ['pa-ro-const', 'pa-ro-move', 'pa-ro-final', 'pa-ro-rule'] },
  ],
}

export const stringsPage: Page = {
  id: 'strings',
  title: 'And a text?',
  summary: 'Adding to a text usually makes a new one.',
  blocks: [
    { t: 'viz', algo: 'pl-pass-string', caption: 'shout adds an exclamation mark. Does the caller notice?' },
    { t: 'syntax', id: 'strings', title: 'Getting the new text out' },
    {
      t: 'lab',
      id: 'strings',
      title: 'Inside and outside',
      ask: { q: 'shout prints its text, then the caller prints its own. What comes out?', options: ['hi! then hi', 'hi! then hi!', 'hi then hi!'], answer: 0, miss: ['There is only one text here, and it was changed.', 'The function changed a text of its own, not the caller\'s.', 'shout prints first, with the ! already there.'], why: 'shout made a new text for itself. The caller still has the old one.' },
    },
    { t: 'only', langs: ['c'], blocks: [{ t: 'breakit', id: 'bye', title: 'From hi to bye', say: 'It should print bye twice.' }] },
    { t: 'only', langs: ['cpp'], blocks: [{ t: 'breakit', id: 'sign', title: 'Sign the letter', say: 'It should print Bye, Asha.' }] },
    { t: 'only', langs: ['java', 'python', 'js', 'go'], blocks: [{ t: 'breakit', id: 'upper', title: 'In capitals', say: 'It should print HI.' }] },
    { t: 'only', langs: ['rust'], blocks: [{ t: 'breakit', id: 'loud', title: 'Loud, then plain', say: 'It should print hi! and then hi.' }] },
    { t: 'arrange', id: 'twice', title: 'Shout twice', goal: 'Put the lines in order so the program prints hi!!' },
    {
      t: 'make',
      id: 'cheer',
      title: 'Louder and louder',
      task: 'Read a word and a number. Print the word with that many exclamation marks, by calling `shout`.',
      tests: [
        { input: 'go 3\n', output: 'go!!!\n' },
        { input: 'hello 1\n', output: 'hello!\n' },
        { input: 'hush 0\n', output: 'hush\n' },
      ],
      hints: ['What does word look like after one call?', 'The caller\'s word has to be longer after each call.', 'Take the new text back into word. In C, let shout write into the letters it was given.'],
      slips: [
        { id: 'prints', langs: ['c'], out: ['go!\ngo!\ngo!\ngo\n', 'hello!\nhello\n', 'hush\n'], say: 'shout prints a loud word, but the letters of word stay as they were.' },
        { id: 'same', langs: ['cpp', 'java', 'python', 'js', 'go', 'rust'], out: ['go\n', 'hello\n', 'hush\n'], say: 'word never changed. Each call handed a new text back. Who kept it?' },
        { id: 'one', out: ['go!\n', 'hello!\n', 'hush!\n'], say: 'One mark, whatever the number says.' },
        { id: 'one-more', out: ['go!!!!\n', 'hello!!\n', 'hush!\n'], say: 'One mark too many, even for 0. Where does your loop end?' },
      ],
    },
    {
      t: 'bridge',
      id: 'strings',
      title: 'Text elsewhere',
      rows: [
        { id: 'inplace', name: 'Changing it in place' },
        { id: 'join', name: 'Adding to it' },
      ],
    },
    {
      t: 'deeper',
      title: 'Why text stands still',
      blocks: [
        { t: 'only', langs: ['java', 'python', 'js', 'go'], blocks: [{ t: 'md', md: 'A text that cannot change is **immutable**. Any number of names can share it safely, and no function can spoil yours. The price: every + makes a new text. To build a long one, collect the pieces and join them once.' }] },
        { t: 'only', langs: ['c'], blocks: [{ t: 'md', md: 'strcat does not check for room. `char word[3] = "hi"` is full already, and adding to it writes over whatever comes next. Pass the size along, or use `snprintf`, which stops in time.' }] },
        { t: 'only', langs: ['cpp'], blocks: [{ t: 'md', md: 'A `std::string` can change, and copies whole when passed plainly. Read only: `std::string_view`. Change the caller\'s: `std::string&`.' }] },
        { t: 'only', langs: ['rust'], blocks: [{ t: 'md', md: '`&str` looks at a text that someone else owns. `String` owns one and can grow. Take `&str` when you only read, and `&mut String` to add to the caller\'s text.' }] },
        { t: 'md', md: '**Sources.** Bloch, *Effective Java*, items 17 and 63; Kernighan & Ritchie, *The C Programming Language*, §5.5; the Go blog, "Strings, bytes, runes and characters in Go".' },
      ],
    },
    { t: 'check', ids: ['pa-str-out', 'pa-str-c', 'pa-str-return', 'pa-str-match'] },
  ],
}
