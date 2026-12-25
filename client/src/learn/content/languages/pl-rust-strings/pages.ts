import type { Page } from '@/learn/types'

/* String and &str: the shared words. The Rust is in in/rust.ts. */

const owned: Page = {
  id: 'owned',
  title: 'Who has the letters?',
  summary: 'String owns a text, &str looks at one.',
  blocks: [
    {
      t: 'start',
      title: 'Your notebook, or a finger on one word',
      scene: 'You read out one word from a friend’s notebook. For that you don’t copy the page. You put a finger on the word.',
      before: 'In C a text runs up to a zero byte. For one word out of the middle, you make a copy.',
      trouble: 'Every word is a new piece of memory to free. Leave out the zero byte, and reading runs on into other data.',
      idea: '`String` **owns** the letters. `&str` only **points** at some of them: where it begins, and how long it is.',
      like: [
        ['book', 'The notebook', '`String`'],
        ['hand', 'A finger on one word', '`&str`'],
        ['printer', 'A word printed in the program', '`"tea"`, also a `&str`'],
      ],
      terms: [
        ['String', 'A text that you own. It lies on the heap and can grow.'],
        ['`&str`', 'A view of a text that lies somewhere else, said “string slice”.'],
      ],
    },
    { t: 'viz', algo: 'pl-rust-str-story-finger', caption: 'Two small numbers are enough for any word on the page.' },
    {
      t: 'reason',
      steps: [
        ['What does someone need to read one word with me?', 'They must know where it begins. And where to stop, or they read on into the next word.'],
        ['Do they need the letters as well?', 'No. The letters are on the page already. Copying them only makes work.'],
        ['When is pointing not enough?', 'When I want to change or add something. Or when the notebook goes away, and I still want the word.'],
        ['So how many kinds of text do I need?', 'Two. One that has the letters and may grow, and one that only says where they are.'],
        ['What are they called?', 'The one that **owns** the letters is a `String`. The one that **points**, with a start and a length, is a **`&str`**.'],
      ],
    },
    { t: 'viz', algo: 'pl-rust-str-owned' },
    { t: 'syntax', id: 'two', title: 'Two types, and the ways between' },
    {
      t: 'recipe',
      title: 'Which of the two do I need?',
      steps: [
        ['Does a function only read the text? Take `&str`.', 'It accepts both: a `String` you lend, and text in quotes.'],
        ['Will the text grow, or be stored? Take `String`.', 'Only an owner can do that.'],
        ['From `String` to `&str`: write `&s`.', 'That costs nothing.'],
        ['From `&str` to `String`: write `.to_string()`.', 'That copies the letters, so do it only when needed.'],
      ],
    },
    {
      t: 'lab',
      id: 'copy',
      title: 'From one to the other',
      ask: {
        q: 'to_string makes t from s, and then t gets an s at its end. What is printed?',
        options: ['teas teas', 'tea teas', 'The compiler refuses it'],
        miss: ['t has its own block. The text of s is not touched.', '', 't is mut and owns its text, so it may grow.'],
        answer: 1,
        why: 'to_string copies the letters into a new block. After that the two have nothing in common.',
      },
    },
    {
      t: 'worked',
      title: 'Two other words, step by step',
      goal: 'red and kite: who owns the letters, and who only points?',
      algo: 'pl-rust-str-owned',
      input: { a: 'red', b: 'kite' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A name on a badge',
          ask: 'line holds "Asha 82". You write `let name = &line[..4];`. How many letters are copied, and who owns them?',
          work: ['`&line[..4]` starts at place 0 and is 4 bytes long.', 'Only these two facts are stored in name.', 'The letters stay in line.'],
          answer: 'None are copied. line still owns them all.',
        },
        {
          title: 'Which parameter?',
          ask: 'A function counts the vowels in a text. Should it take `String` or `&str`?',
          work: ['It reads, and keeps nothing.', 'With `String`, the caller would have to give the text away or copy it.', 'With `&str`, both `"tea"` and `&name` can go in.'],
          answer: '`&str`. It looks, and that is all this function does.',
        },
        {
          title: 'A word of no letters',
          ask: 'What is `&s[2..2]` for s = "good"? An error?',
          work: ['The start is 2, and the end is 2 as well.', 'The length is 2 − 2, so 0.'],
          answer: 'An empty `&str`, `""`. Pointing at nothing between two letters is allowed.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Parameters', 'A function with `&str` works with every text.'],
        ['Fields of a struct', 'A name that belongs to a person is a `String`.'],
        ['Cutting', '`split` and `trim` give views. Not one letter is copied.'],
      ],
      avoid: [
        '`&String` as a parameter. It accepts less than `&str` and does nothing more.',
      ],
    },
    { t: 'breakit', id: 'borrow', title: 'In capitals', say: 'It should print HI ASHA.' },
    {
      t: 'recap',
      mistakes: [
        ['Adding to a text in quotes: `"tea".push(\'s\')`.', '`no method named \'push\' found`', 'Make a `String` of it first.'],
        ['Keeping a view and changing the text under it.', '`cannot borrow \'s\' as mutable`', 'A view is a loan. Finish with it first, or copy the word.'],
      ],
      points: [
        '`String` owns, `&str` looks.',
        'Text in quotes is a `&str` into the program itself.',
        'Parameters: `&str`. Keeping and growing: `String`.',
      ],
    },
    {
      t: 'make',
      id: 'longest',
      title: 'The longest word',
      task: 'Write `longest`. It hands back the longest word of the text as a `&str`. If several are equally long, the **first** one wins.',
      tests: [
        { input: 'rice mango apple\n', output: '[mango]\n' },
        { input: 'om tea\n', output: '[tea]\n' },
        { input: 'a bb cc\n', output: '[bb]\n' },
      ],
      hints: ['Begin with `let mut best = "";`.', '`for word in text.split_whitespace()` hands out one &str after another.', 'Only a **longer** word takes the place: `word.len() > best.len()`.'],
      slips: [
        { id: 'last', out: ['[apple]\n', '[tea]\n', '[cc]\n'], say: 'With a tie, the later word wins here. Should an equally long word take the place?' },
        { id: 'shortest', out: ['[rice]\n', '[om]\n', '[a]\n'], say: 'This is the shortest one. Look at the direction of your comparison.' },
      ],
    },
    { t: 'check', ids: ['str-ow-param', 'str-ow-where', 'str-ow-push'] },
    {
      t: 'deeper',
      title: 'Which one do I take?',
      blocks: [
        {
          t: 'md',
          md: `**Parameters: \`&str\`.** Then the function takes a \`String\` (as \`&s\`), a part of one, and a text in quotes. \`&String\` takes only the first.

**Fields and results: \`String\`**, unless you have a good reason to tie them to another text.

\`&s\` becomes a \`&str\` by itself where one is asked for. The other way needs a new block, so you have to write it: \`to_string()\`, \`String::from\` or \`to_owned()\` all do the same here.

Read more: *The Rust Programming Language*, [String slices as parameters](https://doc.rust-lang.org/book/ch04-03-slices.html#string-slices-as-parameters). Blandy, Orendorff and Tindall, *Programming Rust* (2e), chapter 3, "String types". McNamara, *Rust in Action*, chapter 2.`,
        },
      ],
    },
  ],
}

const utf8: Page = {
  id: 'utf8',
  title: 'Letters and bytes',
  summary: 'len counts bytes. chars goes letter by letter.',
  blocks: [
    {
      t: 'start',
      title: 'Small letters, big letters',
      scene: 'A text message allows 160 characters. You type one emoji, and suddenly far fewer are left. Do some characters take more room than others?',
      before: 'Once, a letter was one byte, so only 256 different ones were possible. Each region had its own table.',
      trouble: 'The same byte meant é in one country and another letter elsewhere. For Hindi, Chinese and ₹ there was no room.',
      idea: '**UTF-8** gives each character 1 to 4 bytes. English letters stay small, and all scripts fit in one text.',
      like: [
        ['letters', 'One character', '`char`'],
        ['boxes', 'The boxes it needs, 1 to 4', 'bytes'],
        ['ruler', 'Counting the boxes', '`len()`'],
      ],
      but: 'SMS doesn’t use UTF-8 itself. What it shares is the idea: rarer characters take more room.',
      terms: [
        ['Byte', 'A number from 0 to 255. Memory consists of bytes.'],
        ['UTF-8', 'The rule for how characters become bytes. Most of the web uses it.'],
        ['`char`', 'One character in Rust, such as `\'a\'` or `\'₹\'`.'],
      ],
    },
    {
      t: 'reason',
      steps: [
        ['What does memory hold?', 'Boxes, each with a number from 0 to 255. No letters at all. Someone has to agree which number means what.'],
        ['Are 256 numbers enough?', 'For English, easily. For Hindi, Tamil, Chinese, ₹ and emoji together, by far not.'],
        ['Why not simply take four boxes for every character?', 'That would work, but an English text would become four times as large.'],
        ['Could common characters take fewer boxes than rare ones?', 'Yes, if the first box says how many belong together. Then nobody gets lost.'],
        ['What do I lose by that?', 'The fifth letter is no longer in the fifth box. To find it, I have to walk from the front.'],
        ['So what must I say when I count?', 'Boxes or characters: `len()` or `chars().count()`. This way of storing text is called **UTF-8**.'],
      ],
    },
    { t: 'viz', algo: 'pl-rust-str-utf8' },
    { t: 'syntax', id: 'letters', title: 'Going through a text' },
    {
      t: 'recipe',
      title: 'Bytes or characters?',
      steps: [
        ['Is it about memory, files or the network? Use `len()`.', 'They count in bytes.'],
        ['Is it about what people see? Use `chars()`.', 'It puts the bytes together again.'],
        ['You need the third character? Write `s.chars().nth(2)`.', 'It must count from the start, since widths differ.'],
        ['You cut with `&s[a..b]`? Take a and b from `find`.', 'Then a cut never falls inside a character.'],
      ],
    },
    {
      t: 'lab',
      id: 'rupee',
      title: 'How long is a price?',
      ask: {
        q: 'len and the number of chars of "₹50". What is printed?',
        options: ['3 3', '3 5', '5 3'],
        miss: ['Only plain letters take one byte.', 'It is the other way round: len counts the bytes.', ''],
        answer: 2,
        why: 'The ₹ takes three bytes, the 5 and the 0 one each.',
      },
    },
    {
      t: 'worked',
      title: 'Another text, step by step',
      goal: 'no₹ has three characters. How many bytes?',
      algo: 'pl-rust-str-utf8',
      input: { s: 'no₹' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A Hindi word',
          ask: '"नमस्ते" shows as a few letters. `len()` says 18. Why so many?',
          work: ['Each `char` of this script takes 3 bytes.', '18 divided by 3 is 6, so there are 6 `char`s.', 'Two of them are signs that hang on a letter, so your eye counts fewer.'],
          answer: '6 characters of 3 bytes each. What you see as one letter can be two `char`s.',
        },
        {
          title: 'Shorten a name',
          ask: 'You want the first 3 letters of "Zoë!". Is `&s[..3]` right?',
          work: ['Z and o take one byte each. ë takes two: bytes 2 and 3.', 'A cut before byte 3 would split the ë, so the program stops.', '`s.chars().take(3).collect::<String>()` counts letters.'],
          answer: 'No. Take letters, not bytes: "Zoë".',
        },
        {
          title: 'One plain, one not',
          ask: 'What do `len()` and `chars().count()` say for "b€"? And for "bus"?',
          algo: 'pl-rust-str-utf8',
          input: { s: 'b€' },
          answer: '4 and 2. For "bus" both say 3: they agree only when all letters are plain.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Names', 'Zoë and José count right with `chars()`.'],
        ['Limits', '“At most 20 letters” is `chars().count()`, not `len()`.'],
        ['Plain data', 'For digits and English letters, `s.as_bytes()[i]` is quick and right.'],
      ],
      avoid: [
        'Don’t take `chars()` for what people call a letter in every script. In Hindi, a vowel sign is a `char` of its own.',
      ],
    },
    { t: 'breakit', id: 'index', title: 'The first letter', say: 'It should print m.' },
    {
      t: 'recap',
      mistakes: [
        ['Cutting at a fixed place: `&s[0..1]` with “é” in front.', 'The program stops: `byte index 1 is not a char boundary`', 'Cut where `find` or `char_indices` tells you.'],
        ['Reversing a text by its bytes.', 'The bytes of é stand the wrong way round, and it’s no longer a text.', '`s.chars().rev().collect::<String>()`'],
      ],
      points: [
        '`len()` counts bytes, `chars().count()` counts characters.',
        'There is no `s[0]`.',
        'A `String` is always correct UTF-8.',
      ],
    },
    {
      t: 'make',
      id: 'hide',
      title: 'Show only the end',
      task: 'Print the word with a `*` for each **letter**, but leave the last two letters as they are.',
      tests: [
        { input: 'asha\n', output: '**ha\n' },
        { input: '₹500\n', output: '**00\n' },
        { input: 'né\n', output: 'né\n' },
      ],
      hints: ['Count first: `let n = word.chars().count();`', '`for (i, c) in word.chars().enumerate()` gives the place of each letter too.', 'A letter is among the last two if `i + 2 >= n`.'],
      slips: [
        { id: 'bytes', out: ['**ha\n', '****\n', '*é\n'], say: 'You counted bytes. ₹ has three of them, and is one letter.' },
        { id: 'front', out: ['as**\n', '₹5**\n', '**\n'], say: 'You hid the end. The last two letters are the ones to show.' },
      ],
    },
    { t: 'check', ids: ['str-ut-len', 'str-ut-why', 'str-ut-slice'] },
    {
      t: 'deeper',
      title: 'What is a letter, really?',
      blocks: [
        {
          t: 'md',
          md: `UTF-8 gives a code point 1 to 4 bytes. The first byte tells how many follow, and the others all begin with the bits \`10\`. So one can always see where a letter starts, and a text in plain English takes one byte per letter.

A \`char\` is one code point, and always four bytes wide by itself. What a reader calls a letter can be several of them: नि is न and a vowel sign, and many emoji are joined from parts. The \`unicode-segmentation\` crate cuts at those borders.

There is no \`s[i]\` because it would have to walk through the text each time, and code with square brackets looks as if it were quick.

Read more: *The Rust Programming Language*, [Bytes, scalar values and grapheme clusters](https://doc.rust-lang.org/book/ch08-02-strings.html). *Programming Rust* (2e), chapter 17. The Unicode Standard, [UTF-8](https://www.unicode.org/faq/utf_bom.html).`,
        },
      ],
    },
  ],
}

const build: Page = {
  id: 'build',
  title: 'Building a text',
  summary: 'push_str adds in place, format! makes a new one.',
  blocks: [
    {
      t: 'start',
      title: 'Add to the letter, or write a new one',
      scene: 'You write a shopping list and three more things come to mind. You add them below. You don’t copy the whole list each time.',
      before: 'In many languages a text can’t be changed. Joining makes a new one each time.',
      trouble: 'In a loop, all the old letters are copied again in every pass. A long text gets slow.',
      idea: 'A `String` **grows in place**. Add with `push_str`, and use `format!` when several parts become one new text.',
      like: [
        ['pencil', 'Add a line below', '`push_str`'],
        ['form', 'Fill in a form', '`format!("{n} cups")`'],
        ['hand', 'Give your list away, get it back longer', '`s + "!"`'],
      ],
      terms: [
        ['Append', 'To add at the end.'],
        ['Macro', 'Something with a `!`, such as `format!`. It writes code for you while compiling.'],
      ],
    },
    { t: 'viz', algo: 'pl-rust-str-story-list', caption: 'Adding below, against writing it all out again.' },
    {
      t: 'reason',
      steps: [
        ['What changes when I add one thing to a list on paper?', 'One line. All the lines above it stay as they are.'],
        ['What if I may not write on the old sheet?', 'Then I take a new one and copy everything first, just for that one line.'],
        ['How much is that for ten things?', '1 line, then 2, then 3, up to 10: 55 lines written, for a list of ten.'],
        ['What do I need so that I can add below?', 'A text that is mine, that I may change, and that has some room at its end.'],
        ['And if I need the old text as well as the new one?', 'Then I do want a fresh sheet, filled in from the parts.'],
        ['Which tools are these?', '**`push_str`** adds in place. **`format!`** builds a new text and leaves the parts alone.'],
      ],
    },
    { t: 'viz', algo: 'pl-rust-str-build' },
    { t: 'syntax', id: 'add', title: 'Four ways to add' },
    {
      t: 'recipe',
      title: 'How to build a text',
      steps: [
        ['Start with `let mut s = String::new()`.', 'It has to be `mut`, since it will grow.'],
        ['Add letters with `push`, texts with `push_str`.', 'Both write behind the end.'],
        ['Mixing in numbers? Use `format!`.', 'It turns every value into text.'],
        ['Joining a list? Use `words.join(", ")`.', 'It puts the sign only between, not after the last one.'],
      ],
    },
    {
      t: 'lab',
      id: 'dashes',
      title: 'One dash too many?',
      ask: {
        q: 'The loop adds a word and a dash each time, and pop comes after it. What is printed?',
        options: ['a-b-c 5', 'a-b-c- 6', 'abc- 4'],
        miss: ['', 'pop takes the last letter away, and that is a dash.', 'A dash was added after every word.'],
        answer: 0,
        why: 'pop removes the last letter. join("-") would have done the whole thing in one call.',
      },
    },
    {
      t: 'worked',
      title: 'Another word, step by step',
      goal: 'Follow pie until it becomes a whole order.',
      algo: 'pl-rust-str-build',
      input: { w: 'pie' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A bill',
          ask: 'name is "tea", n is 3, price is 10. How do you make the text `3 x tea = 30`?',
          work: ['Several values go into one line, and all of them are still needed.', 'So a form with blanks: `format!("{n} x {name} = {}", n * price)`.', 'name is only read, and stays good.'],
          answer: '`format!`. Nothing is used up.',
        },
        {
          title: 'Stars for a rating',
          ask: 'n is 4. How do you build a text with 4 stars?',
          work: ['Begin with an empty text: `String::new()`.', "Go round 4 times, and each time `s.push('*')`.", 'Or say it in one go: `"*".repeat(4)`.'],
          answer: '`****`. In a loop, add in place. For a plain repeat there is a method.',
        },
        {
          title: 'Joining one word',
          ask: 'What does `["milk"].join(", ")` give? And the join of an empty list?',
          work: ['The comma stands **between** parts.', 'One part has nothing beside it, so no comma.', 'No parts: nothing to write at all.'],
          answer: '`milk`, and an empty text. That is why `join` beats adding commas in a loop.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Reports', 'Add line after line, and print everything at the end.'],
        ['Messages', '`format!("{name}, you have {n} points")`'],
        ['Lists for people', '`join(", ")` makes “tea, milk, rice”.'],
      ],
      avoid: [
        'Don’t use `format!` in a loop to add one letter. It builds a whole new text each time.',
      ],
    },
    { t: 'breakit', id: 'plus', title: 'Two texts in quotes', say: 'It should print green tea.' },
    {
      t: 'recap',
      mistakes: [
        ['Using s after `let t = s + "!"`.', '`borrow of moved value`', '`+` takes the left text. Write `format!("{s}!")` to keep it.'],
        ['Writing `push("ab")`.', '`mismatched types`: expected `char`', 'One character in `\'…\'` with `push`, a text with `push_str`.'],
      ],
      points: [
        '`push_str` adds in place, `format!` makes a new text.',
        '`+` uses up its left side.',
        '`join` puts a sign between the parts.',
      ],
    },
    { t: 'arrange', id: 'shout', title: 'Each with a mark', goal: 'shout puts a ! after each word. It prints hi!om!.' },
    {
      t: 'make',
      id: 'runs',
      title: 'Write it shorter',
      task: 'Write each run of equal letters as the letter and how often it comes: `aaab` becomes `a3b1`.',
      tests: [
        { input: 'aaabcc\n', output: 'a3b1c2\n' },
        { input: 'x\n', output: 'x1\n' },
        { input: 'aabaa\n', output: 'a2b1a2\n' },
      ],
      hints: ['Collect the letters first: `let v: Vec<char> = word.chars().collect();`', 'From place i, count on with a second number j while `v[j] == v[i]`.', '`out.push_str(&format!("{}{}", v[i], j - i));` and then go on at j.'],
      slips: [
        { id: 'open', out: ['a3b1\n', '\n', 'a2b1\n'], say: 'The last run is not written. There is no other letter after it to end it.' },
        { id: 'all', out: ['a3b1c2\n', 'x1\n', 'a4b1a4\n'], say: 'You counted the letter in the whole word. A run ends where another letter comes.' },
      ],
    },
    { t: 'check', ids: ['str-bu-plus', 'str-bu-loop', 'str-bu-format'] },
    {
      t: 'deeper',
      title: 'What + really does',
      blocks: [
        {
          t: 'md',
          md: `\`a + &b\` calls \`fn add(self, other: &str) -> String\`. It takes \`a\` itself, adds to its block, and gives it back. So \`a + &b + &c\` builds one text, not three.

\`format!\` reads its arguments and leaves them alone. It is a little slower and nearly always clearer.

To write into a String that is there already, use \`write!(out, "{n}")\` with \`use std::fmt::Write;\`. No text in between is made.

If you know about how long it gets: \`String::with_capacity(n)\`.

Read more: *The Rust Programming Language*, [Concatenation with + or format!](https://doc.rust-lang.org/book/ch08-02-strings.html). *Programming Rust* (2e), chapter 17, "Appending and inserting text".`,
        },
      ],
    },
  ],
}

const apart: Page = {
  id: 'apart',
  title: 'Taking a line apart',
  summary: 'split, trim, then parse, which may fail.',
  blocks: [
    {
      t: 'start',
      title: 'One line, three facts',
      scene: 'A sheet says “8, x7, 40”. You want the sum. Your eye splits it at the commas, skips the spaces, and stumbles over x7.',
      before: 'C has `atoi` to make a number of a text. For “abc” it answers 0.',
      trouble: 'It also answers 0 for “0”. You can’t tell a mistake from a real zero.',
      idea: 'Three small steps: **split**, **trim**, **parse**. Only the last can fail, and it says so.',
      like: [
        ['scissors', 'Cut at each comma', '`split(\',\')`'],
        ['bin', 'Brush off the spaces', '`trim()`'],
        ['calculator', 'Read it as a number', '`parse::<i32>()`'],
      ],
      terms: [
        ['Parse', 'To turn text into a value, such as `"40"` into 40.'],
        ['Separator', 'The sign at which you cut, for example a comma.'],
      ],
    },
    {
      t: 'reason',
      steps: [
        ['What does the computer see in “8, x7, 40”?', 'Signs, one after another. An 8, a comma, a space. There is no number in it yet.'],
        ['How does my eye find the first number?', 'It stops at the comma. The comma belongs to no number, it only separates.'],
        ['What is still in the way?', 'Spaces. They mean nothing here, but “ 40” with a space in front isn’t a clean number.'],
        ['Will what is left always be a number?', 'No. People make typing mistakes. x7 can’t be turned into a number by anybody.'],
        ['What should then come out: 0?', 'No. 0 could be a real answer. I must be able to tell “zero” from “not a number”.'],
        ['So which steps, in which order?', 'Cut, clean, read: **`split`, `trim`, `parse`**. Only the last one answers with `Ok` or `Err`.'],
      ],
    },
    { t: 'viz', algo: 'pl-rust-str-apart' },
    { t: 'syntax', id: 'cut', title: 'Cut, clean, read' },
    {
      t: 'recipe',
      title: 'How to read a line',
      steps: [
        ['Cut it with `split` at the separator.', 'You get views of the parts, without copying.'],
        ['Use `split_whitespace` for words.', 'It takes several spaces as one.'],
        ['Call `trim` on each part.', 'A space or a line end is no digit, and `parse` would refuse it.'],
        ['Call `parse`, and look at the answer.', 'It’s `Ok` with a number, or `Err` with the reason.'],
      ],
    },
    {
      t: 'lab',
      id: 'spaces',
      title: 'Two spaces in a row',
      ask: {
        q: 'Between a and b there are two spaces. How many parts does each split give?',
        options: ['2 2', '3 2', '3 3'],
        miss: ["split(' ') cuts at each single space.", '', 'split_whitespace takes any stretch of spaces as one cut.'],
        answer: 1,
        why: "split(' ') finds an empty text between the two spaces. For words, split_whitespace is what you want.",
      },
    },
    {
      t: 'worked',
      title: 'Another line, step by step',
      goal: 'Two numbers and a typing mistake: what does the sum say?',
      algo: 'pl-rust-str-apart',
      input: { l: '5, 12, b' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A time',
          ask: 'The text is "9:05". You want the minutes since midnight.',
          work: ['Cut at the colon: `"9:05".split_once(\':\')` gives `Some(("9", "05"))`.', 'Read both: 9 and 5. A zero in front does no harm.', '9 · 60 + 5.'],
          answer: '545.',
        },
        {
          title: 'A setting',
          ask: 'A line says `volume = 7`. How do you get the name and the number?',
          work: ['Cut at `=`: "volume " and " 7", with spaces.', '`trim()` on both parts: "volume" and "7".', '`parse::<i32>()` on the second: `Ok(7)`.'],
          answer: '"volume" and 7. Without `trim`, the name would be "volume " and match nothing.',
        },
        {
          title: 'A comma at the end',
          ask: 'How many parts has "3,4," when you split it at the commas?',
          work: ['Before the first comma: "3". Between the two: "4".', 'After the last comma nothing follows, and that counts as a part: "".', '`"".parse::<i32>()` gives an `Err`.'],
          answer: 'Three, and the last is empty. Be ready for it.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Input for programs', '“3 5 8” becomes three numbers.'],
        ['Settings', '`name=Asha`: `split_once(\'=\')` gives name and value.'],
        ['Small data files', 'One line per person, with commas between.'],
      ],
      avoid: [
        'Real CSV files, where a comma can stand inside quotes. Take the `csv` crate.',
      ],
    },
    { t: 'breakit', id: 'newline', title: 'One more than you typed', say: 'It should print 43.' },
    {
      t: 'recap',
      mistakes: [
        ['Parsing a line as it was read.', '`ParseIntError { kind: InvalidDigit }`', 'The line end is still there. Call `trim` first.'],
        ['Leaving out the type: `let n = p.parse().unwrap();`', '`type annotations needed`', 'Say what it should be: `p.parse::<i32>()`.'],
      ],
      points: [
        'Split, trim, parse, in this order.',
        '`split(\' \')` gives empty parts at double spaces, `split_whitespace` doesn’t.',
        'Only `parse` can fail, and its answer says so.',
      ],
    },
    { t: 'arrange', id: 'sum', title: 'Only the numbers', goal: 'sum adds up what is a number, and passes over the rest. It prints 10.' },
    {
      t: 'make',
      id: 'bill',
      title: 'The bill',
      task: 'Each line should be `thing: price`. Print the sum of the prices, and how many lines could **not** be read.',
      tests: [
        { input: 'tea: 10\nrice: x\nmilk: 25\n', output: '35 1\n' },
        { input: 'a:5\nb: 6\n', output: '11 0\n' },
        { input: 'x y\nz: 3\n', output: '3 1\n' },
      ],
      hints: ["`line.split_once(':')` gives Some((before, after)), or None without a colon.", '`after.trim().parse::<i32>()` gives Ok or Err.', '`_ => bad += 1` as the last arm catches all that is left.'],
      slips: [
        { id: 'space', out: ['0 3\n', '5 1\n', '0 2\n'], say: 'A price with a space before it is no number yet. Cut the spaces off first.' },
        { id: 'half', out: ['35 0\n', '11 0\n', '3 1\n'], say: 'A line with a colon but no number cannot be read either. Count it too.' },
      ],
    },
    { t: 'check', ids: ['str-ap-type', 'str-ap-once', 'str-ap-ok'] },
    {
      t: 'deeper',
      title: 'What parse accepts',
      blocks: [
        {
          t: 'md',
          md: `\`parse::<i32>()\` wants the whole text to be a number: a sign and digits, no spaces, no commas. An empty text is an error, and so is a number that does not fit.

How does it know what to make? From the type you ask for: \`let n: i32 = s.parse()…\` or \`s.parse::<f64>()\`. Any type with the \`FromStr\` trait can be read this way, also your own.

\`split\` takes a \`char\`, a \`&str\`, or a question about a char: \`split(|c: char| !c.is_alphanumeric())\` cuts at everything that is neither a letter nor a digit.

Read more: [str, all methods](https://doc.rust-lang.org/std/primitive.str.html) and [FromStr](https://doc.rust-lang.org/std/str/trait.FromStr.html). *Programming Rust* (2e), chapter 17, "Parsing other types from strings". *Rust in Action*, chapter 2.`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [owned, utf8, build, apart]
