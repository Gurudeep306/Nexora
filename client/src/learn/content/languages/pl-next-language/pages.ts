import type { Page } from '@/learn/types'

/*
 * Four traps on the way to another language, and a program that makes the
 * trip. Each make is written in the language the reader moves to; the
 * programs are in in/<language>.ts and solutions/<language>.ts.
 */

const numbers: Page = {
  id: 'numbers',
  title: 'Same sign, other number',
  summary: 'Dividing is the first trap.',
  blocks: [
    { t: 'viz', algo: 'pl-next-groups', caption: 'Try 6 and 2 as well.' },
    { t: 'md', md: 'You know how to program now. In a new language you learn new words, and a few traps. Pick **the language you want next** below; it stays picked for this stop.' },
    { t: 'syntax', id: 'exact', title: 'Whole, exact, and the rest' },
    {
      t: 'lab',
      id: 'minus',
      title: 'One hour before midnight',
      ask: {
        q: 'A clock has 24 hours. What is `-1 % 24` here?',
        options: ['23', '-1', '1'],
        answer: 0,
        miss: ['', 'Many languages say that. This one never goes below 0 here.', 'The sign is not just dropped.'],
        why: 'The rest is counted from the next multiple below, -24. From there to -1 it is 23.',
      },
    },
    {
      t: 'make',
      id: 'share',
      translate: true,
      title: 'Move it: numbers',
      task: 'The first line has two numbers: print the whole part of their division, then the exact result with one digit after the point. The second line has an hour and a shift: print the new hour, 0 to 23.',
      tests: [
        { input: '7 2\n1 -26\n', output: 'each 3\nexact 3.5\nclock 23\n' },
        { input: '7 3\n22 29\n', output: 'each 2\nexact 2.3\nclock 3\n' },
        { input: '6 3\n5 -5\n', output: 'each 2\nexact 2.0\nclock 0\n' },
      ],
      hints: ['Look at the table above: what does `/` give in the new language?', 'For the clock: is the rest below 0 there? Then add 24 and take the rest again.', 'One digit after the point is a matter of printing.'],
      slips: [
        { id: 'whole', out: ['each 3\nexact 3.0\nclock 23\n', 'each 2\nexact 2.0\nclock 3\n', 'each 2\nexact 2.0\nclock 0\n'], say: 'The exact result ends in .0 every time. What was already lost before you made it a number with a point?', langs: ['c', 'cpp', 'java', 'go', 'rust'] },
        { id: 'point', out: ['each 3.5\nexact 3.5\nclock 23\n', 'each 2.3333333333333335\nexact 2.3\nclock 3\n', 'each 2.0\nexact 2.0\nclock 0\n'], say: 'Nobody gets 3.5 pieces. Which sign gives only the whole part?', langs: ['python'] },
        { id: 'tail', out: ['each 3.5\nexact 3.5\nclock 23\n', 'each 2.3333333333333335\nexact 2.3\nclock 3\n', 'each 2\nexact 2.0\nclock 0\n'], say: 'Nobody gets 3.5 pieces. What cuts off the part after the point?', langs: ['js'] },
        { id: 'minus', out: ['each 3\nexact 3.5\nclock -1\n', 'each 2\nexact 2.3\nclock 3\n', 'each 2\nexact 2.0\nclock 0\n'], say: 'No clock shows -1. How do you get from there back to 23?', langs: ['c', 'cpp', 'java', 'js', 'go', 'rust'] },
        { id: 'raw', out: ['each 3\nexact 3.5\nclock -25\n', 'each 2\nexact 2.3\nclock 51\n', 'each 2\nexact 2.0\nclock 0\n'], say: 'Hour 51? After 23 the clock starts again at 0. Which sign gives the rest?' },
      ],
    },
    {
      t: 'bridge',
      next: true,
      id: 'numbers',
      title: 'Numbers in another language',
      rows: [
        { id: 'whole', name: 'Two whole numbers, divided' },
        { id: 'exact', name: 'The exact result' },
        { id: 'clock', name: 'A rest that is never below 0' },
      ],
    },
    { t: 'check', ids: ['nl-half', 'nl-below', 'nl-first'] },
    {
      t: 'deeper',
      title: 'Why nobody agreed',
      blocks: [
        {
          t: 'md',
          md: `Processors divide whole numbers and drop what is left. C kept that, and Java, Go and Rust followed. Python 2 did so too; Python 3 changed \`/\` in 2008, because beginners and scientists kept losing halves.

For numbers below 0 there are two honest rules. Cut towards 0, and the rest keeps the sign of the first number. Go down to the next whole number, and the rest is never negative for a positive divider. Python does the second.

**Sources.** Python: PEP 238, "Changing the Division Operator". Kernighan and Ritchie, *The C Programming Language*, 2nd ed., §2.5; Graham, Knuth and Patashnik, *Concrete Mathematics*, §3.4 ("mod").`,
        },
      ],
    },
  ],
}

const marks: Page = {
  id: 'marks',
  title: 'One list, two names',
  summary: 'A sign that copies, or does not.',
  blocks: [
    { t: 'viz', algo: 'pl-next-shared', caption: 'Watch the arrows, not the names.' },
    {
      t: 'move',
      id: 'marks',
      title: 'A program moves, word for word',
      say: 'This program sorts marks and prints three lines. It is turned **one piece at a time**, the way a beginner would. Where does it change its mind?',
      pieces: [
        { id: 'list', name: 'the marks' },
        { id: 'copy', name: 'a second name', ask: true },
        { id: 'sort', name: 'sorting', ask: true },
        { id: 'first', name: 'the first mark', ask: true },
        { id: 'middle', name: 'the middle', ask: true },
        { id: 'name', name: 'a length', ask: true },
      ],
    },
    { t: 'syntax', id: 'copy', title: 'A real copy, in order' },
    {
      t: 'lab',
      id: 'order',
      title: 'Sorted, but how?',
      ask: {
        q: 'The list 10, 9, 100, 1 is sorted. What order comes out?',
        options: ['1 9 10 100', '1 10 100 9', '10 9 100 1'],
        answer: 0,
        miss: ['', 'That is how text is sorted: letter by letter.', 'The list was sorted before it was printed.'],
        why: 'These are numbers here, and they are compared as numbers.',
      },
    },
    { t: 'arrange', id: 'median', title: 'The middle, and the old order', goal: 'Print the first mark as it was, then the middle of the sorted marks. The old list must not change.' },
    {
      t: 'make',
      id: 'marks',
      translate: true,
      title: 'Move it: marks',
      task: 'Read four marks. Print the first one as it came in, the middle of all four with one digit after the point, and the highest.',
      tests: [
        { input: '72 9 100 45\n', output: 'first 72\nmiddle 58.5\nhighest 100\n' },
        { input: '10 20 30 40\n', output: 'first 10\nmiddle 25.0\nhighest 40\n' },
        { input: '4 9 8 7\n', output: 'first 4\nmiddle 7.5\nhighest 9\n' },
      ],
      hints: ['Make a real copy before you sort. How is that written in the new language?', 'The middle of four sorted marks: the second and the third, added, halved.', 'Halving: is the result still exact there?'],
      slips: [
        { id: 'shared', out: ['first 9\nmiddle 58.5\nhighest 100\n', 'first 10\nmiddle 25.0\nhighest 40\n', 'first 4\nmiddle 7.5\nhighest 9\n'], say: 'The first mark was 72. Who moved it, if you sorted only the other list?' },
        { id: 'unsorted', out: ['first 72\nmiddle 54.5\nhighest 45\n', 'first 10\nmiddle 25.0\nhighest 40\n', 'first 4\nmiddle 8.5\nhighest 7\n'], say: 'It is right for marks that come in order. What do you do with the others?' },
        { id: 'whole', out: ['first 72\nmiddle 58.0\nhighest 100\n', 'first 10\nmiddle 25.0\nhighest 40\n', 'first 4\nmiddle 7.0\nhighest 9\n'], say: 'The half is gone. What does this language do when it divides two whole numbers?', langs: ['c', 'cpp', 'java', 'go', 'rust'] },
        { id: 'astext', out: ['first 72\nmiddle 58.5\nhighest 9\n', 'first 10\nmiddle 25.0\nhighest 40\n', 'first 4\nmiddle 7.5\nhighest 9\n'], say: '9 is higher than 100? As text it is. Tell `sort` how to compare numbers.', langs: ['js'] },
        { id: 'average', out: ['first 72\nmiddle 56.5\nhighest 100\n', 'first 10\nmiddle 25.0\nhighest 40\n', 'first 4\nmiddle 7.0\nhighest 9\n'], say: 'That is the average of all four. The middle comes from the second and the third, once they are in order.' },
      ],
    },
    { t: 'check', ids: ['nl-names', 'nl-which', 'nl-sorted'] },
    {
      t: 'deeper',
      title: 'How to ask a new language',
      blocks: [
        {
          t: 'md',
          md: `Four lines settle it: make a list, give it a second name, change one number, print the first list. Do this on your first day, before you trust \`=\` in any new language. Then do it again with a function in place of the second name.

Rust has a third way. A \`Vec\` is not copied by \`=\` and not shared either: it **moves**, and the old name can no longer be used.

**Sources.** *The Rust Programming Language*, ch. 4; Bloch, *Effective Java*, item 50 ("Make defensive copies when needed"); Ramalho, *Fluent Python*, ch. 6 ("Object References, Mutability, and Recycling").`,
        },
      ],
    },
  ],
}

const text: Page = {
  id: 'text',
  title: 'How long is a name?',
  summary: 'Letters, or bytes?',
  blocks: [
    { t: 'viz', algo: 'pl-next-bytes', caption: 'Type your own name.' },
    { t: 'syntax', id: 'letters', title: 'Counting and comparing' },
    {
      t: 'lab',
      id: 'equal',
      title: 'The same word, made twice',
      ask: {
        q: 'Both texts say `sea`, but one was put together from pieces. What is printed?',
        options: ['same', 'different', 'an error'],
        answer: 0,
        miss: ['', 'The letters are compared, and they are the same.', 'Two texts can always be compared.'],
        why: 'Here `==` compares the letters. In Java and C it asks for the place in memory.',
      },
    },
    {
      t: 'make',
      id: 'words',
      translate: true,
      title: 'Move it: words',
      task: 'Read two words. Print whether they are the same, `yes` or `no`, then how many letters the first one has. Signs such as ् and े count as letters too.',
      tests: [
        { input: 'José José\n', output: 'same yes\nletters 4\n' },
        { input: 'नमस्ते hello\n', output: 'same no\nletters 6\n' },
        { input: 'sea see\n', output: 'same no\nletters 3\n' },
      ],
      hints: ['Which sign compares letters in the new language, and which compares places in memory?', 'Does the length there count letters or bytes? The table above says it.', 'Count only the first word.'],
      slips: [
        { id: 'bytes', out: ['same yes\nletters 5\n', 'same no\nletters 18\n', 'same no\nletters 3\n'], say: 'English words are right, all others are too long. What does this length count?', langs: ['c', 'cpp', 'go', 'rust'] },
        { id: 'address', out: ['same no\nletters 4\n', 'same no\nletters 6\n', 'same no\nletters 3\n'], say: 'José is not José? You asked whether it is one object, not whether the letters are equal.', langs: ['java', 'c'] },
        { id: 'both', out: ['same yes\nletters 4\n', 'same no\nletters 5\n', 'same no\nletters 3\n'], say: 'Look at the second test: hello has 5 letters. Which word should be counted?' },
        { id: 'lengths', out: ['same yes\nletters 4\n', 'same no\nletters 6\n', 'same yes\nletters 3\n'], say: 'sea and see are as long as each other, and still not the same word. Compare the letters.' },
      ],
    },
    {
      t: 'bridge',
      next: true,
      id: 'text',
      title: 'Text in another language',
      rows: [
        { id: 'equal', name: 'The same letters?' },
        { id: 'letters', name: 'How long is it?' },
      ],
    },
    { t: 'check', ids: ['nl-bytes', 'nl-equal', 'nl-cut'] },
    {
      t: 'deeper',
      title: 'What is a letter?',
      blocks: [
        {
          t: 'md',
          md: `Python counts six in नमस्ते, more than you see: the joining sign and the vowel sign are **code points** of their own. A 👍🏽 is two code points, and Java and JavaScript count it as four units. So there are three honest answers to "how long": bytes, code points, and what a reader sees.

Use bytes for files and networks, and a library for what a reader sees. Cutting a text at a byte in the middle of a letter breaks it.

**Sources.** The Unicode Standard, ch. 2, and its annex 29 ("Unicode Text Segmentation"); Donovan and Kernighan, *The Go Programming Language*, §3.5; Ramalho, *Fluent Python*, ch. 4 ("Unicode Text Versus Bytes").`,
        },
      ],
    },
  ],
}

const missing: Page = {
  id: 'missing',
  title: 'When nothing is there',
  summary: 'Every language has its own “nothing”.',
  blocks: [
    { t: 'viz', algo: 'pl-next-missing', caption: 'Then ask for tea.' },
    { t: 'syntax', id: 'maybe', title: 'Ask first, then take' },
    {
      t: 'lab',
      id: 'absent',
      title: 'Pens? Which pens?',
      ask: {
        q: 'Only tea is in stock, and the program asks for a pen. What is printed?',
        options: ['0', 'None', 'null', 'undefined'],
        answer: 0,
        miss: ['', 'That is the word in Python and Rust.', 'That is the word in Java.', 'That is the word in JavaScript.'],
        why: 'A missing number is a plain 0 here. It looks the same as a stock of 0.',
      },
    },
    { t: 'arrange', id: 'ask', title: 'Sold out, or never sold?', goal: 'Print the stock of tea, pen and cup. A pen is sold out, so say 0; a cup was never there, so say `none`.' },
    {
      t: 'make',
      id: 'stock',
      translate: true,
      title: 'Move it: the stock',
      task: 'Until the input ends: `put tea 3` sets the stock of tea, `ask tea` prints it. If the thing was never put in, print `none`.',
      tests: [
        { input: 'put tea 3\nask tea\nask pen\n', output: '3\nnone\n' },
        { input: 'put tea 0\nask tea\n', output: '0\n' },
        { input: 'ask a\nput a 2\nput a 5\nask a\n', output: 'none\n5\n' },
      ],
      hints: ['What does the new language hand back for a key that is missing? The animation shows it.', 'Ask whether the key is there. Don’t ask whether the number is 0.', 'Reading until the end is written in another way there. It was in Input and output.'],
      slips: [
        { id: 'zero', out: ['3\n0\n', '0\n', '0\n5\n'], say: 'A pen that nobody put in has a stock of 0? How would the shop know the difference?' },
        { id: 'empty', out: ['3\nnone\n', 'none\n', 'none\n5\n'], say: 'Tea was put in, with 0. Your question is about the number, not about the key.' },
        { id: 'adds', out: ['3\nnone\n', '0\n', 'none\n7\n'], say: '2 and then 5 made 7. `put` sets the stock, it does not add to it.' },
        { id: 'first', out: ['3\nnone\n', '0\n', 'none\n2\n'], say: 'The second `put` for a is ignored. The newest number counts.' },
      ],
    },
    {
      t: 'bridge',
      next: true,
      id: 'maybe',
      title: 'Nothing, in another language',
      rows: [
        { id: 'has', name: 'Is the key there?' },
        { id: 'get', name: 'Take it, and it is missing' },
      ],
    },
    { t: 'check', ids: ['nl-stop', 'nl-zero', 'nl-week'] },
    {
      t: 'deeper',
      title: 'Your first week in a new language',
      blocks: [
        {
          t: 'steps',
          items: [
            { title: 'Day 1: the four traps', md: 'Divide 7 by 2. Give a list a second name and change it. Take the length of José. Ask a map for something missing.' },
            { title: 'Days 2 and 3: move a program', md: 'Take one you wrote yourself, with its tests. The tests move almost unchanged, and they tell you when you are done.' },
            { title: 'Days 4 to 7: write it their way', md: 'Read how others write the same thing, and run the tool that tidies the code. A program in Go should not look like Python with braces.' },
          ],
        },
        {
          t: 'md',
          md: `[All languages side by side](/learn/languages) shows the small jobs of every day, from language to language.

**Sources.** Hoare called the empty reference his "billion-dollar mistake" (QCon London, 2009). *The Go Programming Language Specification*, "Index expressions"; Klabnik and Nichols, *The Rust Programming Language*, §6.1; Bloch, *Effective Java*, item 55 ("Return optionals judiciously").`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [numbers, marks, text, missing]
