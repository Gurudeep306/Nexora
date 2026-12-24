import type { Page } from '@/learn/types'

/* String and &str: the shared words. The Rust is in in/rust.ts. */

const owned: Page = {
  id: 'owned',
  title: 'Who has the letters?',
  summary: 'String owns a text, &str looks at one.',
  blocks: [
    { t: 'viz', algo: 'pl-rust-str-owned' },
    { t: 'syntax', id: 'two', title: 'Two types, and the ways between' },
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
    { t: 'breakit', id: 'borrow', title: 'In capitals', say: 'It should print HI ASHA.' },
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
    { t: 'viz', algo: 'pl-rust-str-utf8' },
    { t: 'syntax', id: 'letters', title: 'Going through a text' },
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
    { t: 'breakit', id: 'index', title: 'The first letter', say: 'It should print m.' },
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
    { t: 'viz', algo: 'pl-rust-str-build' },
    { t: 'syntax', id: 'add', title: 'Four ways to add' },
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
    { t: 'breakit', id: 'plus', title: 'Two texts in quotes', say: 'It should print green tea.' },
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
    { t: 'viz', algo: 'pl-rust-str-apart' },
    { t: 'syntax', id: 'cut', title: 'Cut, clean, read' },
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
    { t: 'breakit', id: 'newline', title: 'One more than you typed', say: 'It should print 43.' },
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
        { id: 'half', out: ['35 0\n', '11 0\n', '3 1\n'], say: 'A line with a colon but no number can not be read either. Count it too.' },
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
