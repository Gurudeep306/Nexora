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
    {
      t: 'start',
      title: 'Who is right?',
      scene: 'Seven sweets for two children. One says: three each, and one is left. The other says: three and a half each. Who is right?',
      before: 'You carry your program over and keep every line that the new language accepts.',
      trouble: 'It runs, nothing complains, and one number is wrong. That kind of mistake is the hardest to find.',
      idea: 'Both answers are right, for different questions. So ask every new language: **which of the two does `/` give you?**',
      like: [
        ['people', 'Three sweets each', 'the **whole part**'],
        ['coins', 'One sweet left over', 'the **rest**'],
        ['scale', 'Three and a half kilos each', 'the **exact** result'],
        ['clock', 'One hour before 0 is 23', 'a rest that is **never below 0**'],
      ],
      terms: [
        ['Whole part', 'What stands before the point: 3 in 3.5.'],
        ['Rest', 'What is left after giving out equal whole parts: 1 in 7 by 2. Its sign is `%`.'],
      ],
    },
    { t: 'viz', algo: 'pl-next-story-sweets', caption: 'Whole sweets with a rest, or a knife for the last one.' },
    {
      t: 'reason',
      steps: [
        ['Why is `7 / 2` a question at all?', 'It doesn’t come out even. So somebody has to decide what happens to the rest.'],
        ['Which two answers make sense?', '3 with 1 left over, and 3.5. For people in cars, only the first one. For litres of milk, the second.'],
        ['What did the makers of the languages do?', 'Some look at the numbers: whole by whole stays whole. Others always give the exact answer.'],
        ['How will I notice that my new language does it the other way?', 'Not by an error. Only by a number that looks odd, often much later.'],
        ['So what do I do on the first day?', 'I try `7 / 2`, and then `-1 % 24`. Two lines, and I know the rules.'],
      ],
    },
    { t: 'viz', algo: 'pl-next-groups', caption: 'Try 6 and 2 as well.' },
    { t: 'md', md: 'You know how to program now. In a new language you learn new words, and a few traps. Pick **the language you want next** below; it stays picked for this stop.' },
    { t: 'syntax', id: 'exact', title: 'Whole, exact, and the rest' },
    {
      t: 'recipe',
      title: 'Dividing in a new language, and why',
      steps: [
        ['Decide what you want: whole pieces, or an exact number.', 'No language can decide that for you.'],
        ['Look at the two numbers: are both whole?', 'In C, C++, Java, Go and Rust, the answer is then whole as well.'],
        ['Try it with 7 and 2.', 'That doesn’t come out even, so the answer shows the rule.'],
        ['Try the rest with −1 and 24.', 'Below 0, the languages disagree.'],
      ],
    },
    {
      t: 'worked',
      title: 'Two other numbers, step by step',
      goal: 'The same line with 9 and 4. Who says 2, and who says 2.25?',
      algo: 'pl-next-groups',
      input: { a: '9', b: '4' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Boxes of eggs',
          ask: '50 eggs go into boxes of 12. How many boxes do you need?',
          work: ['Whole boxes: 50 by 12 is 4, and the rest is 2.', 'Those 2 eggs need a box as well.', 'So one more, because the rest is not 0.'],
          answer: '5 boxes. Neither 4 nor 4.17 is the answer: the rest decides.',
        },
        {
          title: 'Three hours before one o’clock',
          ask: 'It is 1 o’clock, and you count back 3 hours on a clock with 24. What do the languages say to `(1 - 3) % 24`?',
          work: ['1 − 3 is −2.', 'In Python the rest is 22: that is the time.', 'In C, Java, Go, JavaScript and Rust it is −2.', 'Add 24 first: `(1 - 3 + 24) % 24` is 22 everywhere.'],
          answer: '22, if you add 24 first.',
        },
        {
          title: 'When it comes out even',
          ask: 'Take 8 and 2. Can you still see which rule a language follows?',
          algo: 'pl-next-groups',
          input: { a: '8', b: '2' },
          answer: 'No. All say 4, even if Python writes it as 4.0. A good try-out needs numbers that don’t come out even.',
        },
      ],
    },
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
      t: 'use',
      good: [
        ['Dates', 'Many computers count the seconds since 1970. Divided by 86,400, the whole part is the day, and the rest is the time.'],
        ['Card numbers', 'The last digit is a check. It is worked out with the rest after dividing by 10.'],
      ],
      avoid: ['Money with a point. In most languages 0.1 + 0.2 is not exactly 0.3. Count whole paise.'],
    },
    {
      t: 'recap',
      mistakes: [
        ['Dividing two whole numbers in C or Java, and storing the result as exact.', '7 / 2 becomes 3.0. The half was lost before.', 'Make one of the two exact first.'],
        ['Using `/` for a place in a list in Python or JavaScript.', 'The middle is place 3.5, and there is no such place.', 'Take the whole part.'],
      ],
      points: ['The same sign can mean two things.', 'Whole part, rest, exact: know which one you need.', 'Try 7 / 2 and −1 % 24 on the first day.'],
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
    {
      t: 'start',
      title: 'The list, or a photo of it?',
      scene: 'A friend asks for your shopping list, and then crosses things out. Is your list changed? That depends: did you hand over the list, or a photo?',
      before: 'You give the list a second name and sort that, as you have always done.',
      trouble: 'In one language that was a copy. In the next it is the same list, and your old order is gone.',
      idea: 'Ask every new language: does `=` make **a second list**, or only **a second name**?',
      like: [
        ['people', 'Two people hold one sheet', '**two names**, one list'],
        ['copy', 'A photo of the sheet', 'a **real copy**'],
        ['pencil', 'Crossing something out', '**changing** the list through one of its names'],
      ],
      terms: [
        ['Copy', 'A second list with the same numbers. What happens to one doesn’t touch the other.'],
        ['Shared', 'One list with two names. Whoever changes it changes it for both.'],
      ],
    },
    { t: 'viz', algo: 'pl-next-story-photo', caption: 'A friend crosses something out. Is it gone from your list too?' },
    {
      t: 'reason',
      steps: [
        ['What does `=` do with a number?', 'In every language, the second name gets a value of its own. No surprise there.'],
        ['And with a list of a million numbers?', 'Copying takes time and room. So some languages hand over only the way to the list.'],
        ['How would I notice?', 'Not as long as I only read. Both ways look alike until someone **changes** something.'],
        ['So how do I find out?', 'I change one number through the second name, and print the list by its first name.'],
        ['What do I do when I really want two?', 'I ask for a copy in so many words. Then it doesn’t matter what `=` does here.'],
      ],
    },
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
      t: 'recipe',
      title: 'How to find out, and why',
      steps: [
        ['Make a short list and give it a second name.', 'That is the line in question.'],
        ['Change one number through the second name.', 'Without a change, you can’t see any difference.'],
        ['Print the list by its first name.', 'Changed as well: one list. Unchanged: two.'],
        ['Need both orders? Make a real copy, then sort it.', 'A copy you ask for is a copy in every language.'],
      ],
    },
    {
      t: 'worked',
      title: 'Three other marks, step by step',
      goal: 'The marks are 40, 85 and 10. The first one is changed through the second name.',
      algo: 'pl-next-shared',
      input: { marks: '40, 85, 10' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Is it yours?',
          ask: 'A function in a new language sorts the list you hand in. Is your own list sorted afterwards?',
          work: ['The same question again: did it get the list, or a copy?', 'Hand in `3 1 2`, then print your own list.', '`1 2 3`: it was yours. `3 1 2`: it was a copy.'],
          answer: 'Three lines tell you. Try it, and don’t guess.',
        },
        {
          title: 'Two tables from one row',
          ask: 'In Python, `[[0] * 3] * 2` looks like two rows of three. You set one place to 5. What do you see?',
          work: ['The row is made once: `0 0 0`.', '`* 2` takes the same row twice. It doesn’t copy it.', 'So one 5 shows in both rows.'],
          answer: 'Two 5s. It is one row with two places in the table.',
        },
        {
          title: 'Other marks',
          ask: 'The marks are 5, 6 and 7. Is what happens to them any different?',
          algo: 'pl-next-shared',
          input: { marks: '5, 6, 7' },
          answer: 'No. The numbers don’t matter, only what `=` does. So a list of three is enough to find out.',
        },
      ],
    },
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
    {
      t: 'use',
      good: [
        ['Web pages', 'React, a library for web pages, asks you to make a new list and not to change the old one.'],
        ['Both orders at once', 'JavaScript’s `toSorted` hands back a sorted copy, and Python’s `sorted` does too.'],
      ],
      avoid: ['A long list that you only read. Two names for one list are fine, and a copy costs time and memory.'],
    },
    {
      t: 'recap',
      mistakes: [
        ['Sorting the second name to keep the first in order.', 'Where `=` shares, both are sorted now.', 'Copy first, then sort the copy.'],
        ['Handing your list to a function that sorts it.', 'After the call, your own list may stand in another order.', 'Find out whether it changes the list. If it does, hand it a copy.'],
      ],
      points: ['`=` copies in some languages and shares in others.', 'Change, then look: that settles it.', 'Before you sort, ask who else needs the old order.'],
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
    {
      t: 'start',
      title: 'Too long, says the computer',
      scene: 'A form has room for ten letters. नमस्ते is short on paper, yet the form says it is too long. Did it count wrong?',
      before: 'You take the length of a text, as in your old language.',
      trouble: 'For English words, all languages agree. For José, one says 4 and another says 5.',
      idea: 'Two things can be counted: **letters** and **bytes**. Find out which one the new language counts.',
      like: [
        ['letters', 'The letters on a name tag', 'what you **read**'],
        ['boxes', 'The boxes they are packed in', 'the **bytes** in memory'],
        ['scale', 'Paying by weight, not by the piece', 'a length that counts **bytes**'],
      ],
      terms: [
        ['UTF-8', 'The usual way to pack letters into bytes: one byte for a to z, two to four for others.'],
        ['Place in memory', 'Where a text is kept. Two equal texts can be kept in two places.'],
      ],
    },
    { t: 'viz', algo: 'pl-next-story-form', caption: 'Four signs to read, and boxes that run out.' },
    {
      t: 'reason',
      steps: [
        ['What does a computer store when I type a letter?', 'Numbers. Each letter has one, and it is packed into bytes.'],
        ['How many letters are there?', 'Far more than 100,000, in all the scripts of the world. One byte can tell only 256 apart.'],
        ['So how do they fit?', 'The common English ones take one byte, and the others take two, three or four.'],
        ['What does “length” mean, then?', 'It depends on what I count. The number of bytes and the number of letters are not the same any more.'],
        ['Which one does my new language count?', 'I try a word with an é. If José is 4, it counts letters. If it is 5, it counts bytes.'],
        ['When do I need which?', 'Letters when people read it. Bytes when it is stored or sent.'],
      ],
    },
    { t: 'viz', algo: 'pl-next-bytes', caption: 'Type your own name.' },
    { t: 'syntax', id: 'letters', title: 'Counting and comparing' },
    {
      t: 'recipe',
      title: 'Text in a new language, and why',
      steps: [
        ['Ask what you need: letters or bytes.', 'People read letters. Files and networks count bytes.'],
        ['Take the length of José.', 'The é needs two bytes, so 4 or 5 tells you what is counted.'],
        ['Look up how the other one is counted.', 'One day you will need it.'],
        ['Compare two equal texts from different places.', 'Some languages compare the letters, others the place in memory.'],
      ],
    },
    {
      t: 'worked',
      title: 'Another name, step by step',
      goal: 'Zoë has three letters. How many bytes is that?',
      algo: 'pl-next-bytes',
      input: { name: 'Zoë' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Cutting a text short',
          ask: 'You show only the first 4 bytes of “José”. What does the reader see?',
          work: ['J, o and s take one byte each: 3.', 'é takes the bytes 4 and 5.', 'Cut after 4, and half of the é is left.'],
          answer: 'Jos and a broken sign. Cut between letters, never between bytes.',
        },
        {
          title: 'A message in Hindi',
          ask: 'A text message holds 160 signs in English, but only 70 in Hindi. Why?',
          work: ['A message has room for 140 bytes.', 'English signs are packed into 7 bits each: 160 fit.', 'For Hindi, each sign takes 2 bytes: 70 fit.'],
          answer: 'The room is the same. The signs need more of it.',
        },
        {
          title: 'A plain name',
          ask: 'Take Anna instead of José. What do the languages say now?',
          algo: 'pl-next-bytes',
          input: { name: 'Anna' },
          answer: 'All say 4. With English letters only, you never find out what is counted.',
        },
      ],
    },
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
      t: 'use',
      good: [
        ['Text messages', 'One SMS usually holds 160 plain letters. With a single Hindi letter in it, only 70 fit.'],
        ['The web', 'A server says beforehand how long its answer is: in bytes, not in letters.'],
      ],
      avoid: ['Counting what a reader sees, such as emoji. Neither bytes nor letters are right there. Take a library.'],
    },
    {
      t: 'recap',
      mistakes: [
        ['Testing only with English words.', 'All is well, until somebody called José signs up.', 'Test with é and with न.'],
        ['Cutting a text after ten bytes.', 'The last letter may be cut in half, and a strange sign appears.', 'Cut between letters.'],
      ],
      points: ['Letters and bytes are two different numbers.', 'Try José, not sea.', 'Compare what the texts say, not where they are kept.'],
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
    {
      t: 'start',
      title: 'None left, or never sold?',
      scene: 'You ask in a shop for cups. “None left” is one answer. “We never sold cups” is another. Would you come back tomorrow?',
      before: 'You take the number out of the stock and trust that there is one.',
      trouble: 'One language stops there, another says 0, a third hands back a sign for “nothing”. Your program expects only one of them.',
      idea: '**Ask first** whether the thing is there. **Then take** its number. That works in every language.',
      like: [
        ['tag', 'A shelf with the label “cups”, empty', 'the key is there, with the value **0**'],
        ['question', 'No shelf for cups at all', 'the key is **missing**'],
        ['clipboard', 'Looking at the list before you walk', '**asking** before you take'],
      ],
      terms: [
        ['A sign for “nothing”', 'A value that says: there is no value here. It is `None`, `null`, `nil` or `undefined`.'],
      ],
    },
    { t: 'viz', algo: 'pl-next-story-shop', caption: 'Cups are sold out, and kites were never sold.' },
    {
      t: 'reason',
      steps: [
        ['What do I ask a map?', '“How many cups?” And I take it for granted that it knows what cups are.'],
        ['What if it doesn’t?', 'Then there is no number. The map must do **something**, and each language does something else.'],
        ['Why not simply 0?', '0 already means “sold out”. With one answer for two things, I can’t tell them apart.'],
        ['Must I learn by heart what each language does?', 'No. I ask first: is this key there? That question exists in all of them.'],
        ['And after that?', 'If it is there, I take the number. If not, **I** decide what to do, and not the language.'],
      ],
    },
    { t: 'viz', algo: 'pl-next-missing', caption: 'Then ask for tea.' },
    { t: 'syntax', id: 'maybe', title: 'Ask first, then take' },
    {
      t: 'recipe',
      title: 'How to ask safely, and why',
      steps: [
        ['Ask whether the key is there.', 'Only then does the number mean anything.'],
        ['If it is, take the number, even if it is 0.', 'Sold out is an answer too.'],
        ['If it is not, decide what should happen.', 'Say `none`, begin with 0, or stop: that is your choice, not the language’s.'],
        ['Try it once with a key that is missing.', 'You want to see the language’s “nothing” before your users do.'],
      ],
    },
    {
      t: 'worked',
      title: 'Another question, step by step',
      goal: 'Now somebody asks for a pen, and pens are in stock. Do the languages still disagree?',
      algo: 'pl-next-missing',
      input: { key: 'pen' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Counting words',
          ask: 'You count words with a map. A word comes up for the first time. What must happen?',
          work: ['Is the word there? No.', 'So begin with 0, and add 1.', 'The next time it is there: take the number and add 1.'],
          answer: 'Here “missing” does mean 0. You decided that, so it is right.',
        },
        {
          title: 'A phone book',
          ask: 'You look up Ravi’s number, and there is no Ravi. Is 0 a good answer?',
          work: ['Somebody might really dial 0.', '“Not found” can’t be dialled.', 'So ask first, and say it in words.'],
          answer: 'No. A number that isn’t one should never look like one.',
        },
        {
          title: 'A thing that is there',
          ask: 'Ask for tea, which is in stock. Do the languages still go different ways?',
          algo: 'pl-next-missing',
          input: { key: 'tea' },
          answer: 'No, all seven say 3. They differ only when a key is missing, so that is what you try out.',
        },
      ],
    },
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
    {
      t: 'use',
      good: [
        ['Databases', 'In SQL, `NULL` stands for a value nobody knows. It is neither 0 nor an empty text.'],
        ['Data between programs', 'JSON, a common way to send data, has the word `null` for “nothing here”.'],
      ],
      avoid: ['The thing must be there, such as the price of something you sell. Don’t go on quietly: stop with a clear message.'],
    },
    { t: 'arrange', id: 'ask', title: 'Sold out, or never sold?', goal: 'Print the stock of tea, pen and cup. A pen is sold out, so say 0; a cup was never there, so say `none`.' },
    {
      t: 'recap',
      mistakes: [
        ['Asking whether the number is 0.', '“Sold out” and “never sold” look the same.', 'Ask for the key, not for the number.'],
        ['Doing sums with “nothing”.', 'JavaScript goes on with `NaN`. Java stops with a `NullPointerException`.', 'Ask first, then add.'],
      ],
      points: ['0 is a value. “Nothing” is the lack of one.', 'Stop, 0, or a sign: every language chose one.', 'Ask, then take.'],
    },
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
