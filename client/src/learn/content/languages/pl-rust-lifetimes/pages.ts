import type { Page } from '@/learn/types'

/* Lifetimes: the shared words. The Rust is in in/rust.ts. */

const outlive: Page = {
  id: 'outlive',
  title: 'No arrow into nothing',
  summary: 'A & may not live longer than its value.',
  blocks: [
    {
      t: 'start',
      title: 'A note about a house that is gone',
      scene: 'A note says: the key is under the mat at number 12. But number 12 was torn down last week. The note is still there, and leads nowhere.',
      before: 'In C, a pointer may stay around after its value is gone, and the program still compiles.',
      trouble: 'Reading through it gives garbage, or someone else’s data, and often only now and then.',
      idea: 'A reference may never live **longer than its value**. The compiler compares the two times, and refuses the program if they don’t fit.',
      like: [
        ['note', 'The note', 'the reference `r`'],
        ['house', 'The house', 'the value `s`'],
        ['calendar', 'How long each one stands', 'their **lifetimes**'],
      ],
      terms: [
        ['Lifetime', 'The part of the program in which something is there: from its making to its end.'],
        ['Dangling reference', 'An arrow to a value that no longer exists. Rust doesn’t let one arise.'],
      ],
    },
    { t: 'viz', algo: 'pl-rust-lif-story-house', caption: 'The note stays in the pocket. On which day does it stop being true?' },
    {
      t: 'reason',
      steps: [
        ['What does a note with an address promise?', 'That something is there. It can’t know what happens to the house.'],
        ['When does the promise break?', 'When the house is gone, and somebody still uses the note.'],
        ['Is it bad to have an old note?', 'Not in itself. It is only bad to follow it.'],
        ['What would I have to compare, to be sure?', 'Two times: until when the house stands, and until when the note is used.'],
        ['Can I see both in the text of a program?', 'Yes. The house stands up to the brace of its owner. The note is used up to the last line that reads it.'],
        ['Who compares them?', 'The compiler. The time in which an arrow is good is called its **lifetime**.'],
      ],
    },
    { t: 'viz', algo: 'pl-rust-lif-outlive' },
    { t: 'syntax', id: 'times', title: 'Two times to compare' },
    {
      t: 'recipe',
      title: 'How to check it yourself',
      steps: [
        ['Find the owner of the value.', 'A reference leads to a value, and only an owner keeps it alive.'],
        ['Mark where that owner ends.', 'It is the closing brace of its block.'],
        ['Mark the last use of the reference.', 'It has to come before that brace.'],
        ['Doesn’t it fit? Move the owner further out, or keep a copy.', 'The reference itself can’t make anything live longer.'],
      ],
    },
    {
      t: 'lab',
      id: 'inner',
      title: 'Made outside, filled inside',
      ask: {
        q: 'r is filled in the inner block and used after it. What happens?',
        options: ['The compiler refuses it', 'It prints 2 and then 1', 'It prints 2 and then 2'],
        miss: ['It would, if r led to y. Look where it leads.', '', 'r leads to x, not to y.'],
        answer: 1,
        why: 'What counts is where the arrow leads. x is still alive after the block, so r is good.',
      },
    },
    {
      t: 'worked',
      title: 'Another word, step by step',
      goal: 'The same block, with snow. Where may r still be read?',
      algo: 'pl-rust-lif-outlive',
      input: { w: 'snow' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Which one is good?',
          ask: 'In a block, `let s = String::from("hi"); r = &s;` and `let n = 5; k = n;`. After the block, which can be read, r or k?',
          work: ['r is an arrow to s, and s ended at the brace.', 'k is a number of its own, a copy of n.'],
          answer: 'Only k. A copy needs nobody else to stay alive.',
        },
        {
          title: 'How do you repair it?',
          ask: 'r should be read after the block. s is made inside. Two ways?',
          work: ['Let s live longer: make it outside, before the block.', 'Or let the text itself come out: `r = s;` gives it away instead of lending it.'],
          answer: 'Move the owner out, or move the value out. Nothing else helps.',
        },
        {
          title: 'A list that forgets',
          ask: '`let first = &v[0]; drop(v); println!("{first}");` Is there a block missing? What is wrong?',
          work: ['`drop(v)` ends v right there, like a brace.', 'first leads into v, and is read afterwards.'],
          answer: 'Refused: v may not go while it is lent. An end needn’t be a brace.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Searching without copying', 'Keep an arrow to the best item so far, as long as the list is there.'],
        ['Reading a large text', 'Hand out pieces of it as `&str`, without copying a letter.'],
        ['Safety', 'About half of the serious memory bugs in Chrome came from using memory after it was freed. This check is made for them.'],
      ],
      avoid: [
        'Don’t keep a reference to something made inside a loop’s pass. Keep the value itself.',
      ],
    },
    { t: 'breakit', id: 'late', title: 'The best score', say: 'It should print best 82.' },
    {
      t: 'recap',
      mistakes: [
        ['Making `r` inside and wanting to read it outside.', '`cannot find value \'r\' in this scope`', 'Declare r outside. Then the lifetime of its value is checked as well.'],
        ['Hoping that `r` keeps its value alive.', '`borrowed value does not live long enough`', 'Only an owner does that. Make the value outside, or copy it.'],
      ],
      points: [
        'The value must last longer than every arrow to it.',
        'The compiler compares two times. Nothing is measured while the program runs.',
        'Declared outside is fine, as long as the value is outside as well.',
      ],
    },
    {
      t: 'make',
      id: 'starts',
      title: 'The last one with this letter',
      task: 'The first word of the input is a letter. Print the **last** word after it that starts with this letter, or `none`. Keep only a `&str` to it: no copies.',
      tests: [
        { input: 'm tea milk rice mango tea\n', output: 'mango\n' },
        { input: 't milk rice\n', output: 'none\n' },
        { input: 'r rice mirror\n', output: 'rice\n' },
      ],
      hints: ['Begin with `let mut hit = "none";`. A text in quotes is a `&str` too.', 'The question is `word.starts_with(letter)`.', '`hit = word;` copies only the arrow. The words live in `text`, and that is long enough.'],
      slips: [
        { id: 'first-one', out: ['milk\n', 'none\n', 'rice\n'], say: 'You stopped at the first word. A later one takes its place.' },
        { id: 'anywhere', out: ['mango\n', 'none\n', 'mirror\n'], say: 'mirror has an r, but does not start with it.' },
      ],
    },
    { t: 'check', ids: ['lif-ou-name', 'lif-ou-what', 'lif-ou-longer'] },
    {
      t: 'deeper',
      title: 'What a lifetime is, and is not',
      blocks: [
        {
          t: 'md',
          md: `A lifetime is the part of the program in which an arrow must stay good: from the \`&\` to the last use, through every branch and loop. The compiler works it out. Nothing of it is left in the finished program, and it costs no time.

A written lifetime never makes a value live longer. It only describes how the times of several arrows hang together, so that the compiler can check them.

Read more: *The Rust Programming Language*, [Validating references with lifetimes](https://doc.rust-lang.org/book/ch10-03-lifetime-syntax.html). Gjengset, *Rust for Rustaceans*, chapter 1. Blandy, Orendorff and Tindall, *Programming Rust* (2e), chapter 5, "Reference safety".`,
        },
      ],
    },
  ],
}

const write: Page = {
  id: 'write',
  title: "Writing 'a",
  summary: 'Say which input the result leads to.',
  blocks: [
    {
      t: 'start',
      title: 'Which of the two does it come from?',
      scene: 'Two friends lend you a book each. You pass one on and say: give it back when its owner leaves. But whose is it?',
      before: 'In C, only the manual says whether a result points into the first argument or the second.',
      trouble: 'Whoever doesn’t read it may free the wrong one, and the result points to nothing.',
      idea: 'You **name the time**. The same `\'a` at the inputs and at the result says: the result is good while these inputs are.',
      like: [
        ['library', 'Two books on loan', '`a` and `b`'],
        ['tag', 'The same tag on both', '`\'a`'],
        ['book', 'The one passed on', 'the result, `&\'a str`'],
      ],
      but: 'The tag changes nothing about how long the books stay. It only says what belongs together.',
      terms: [
        ['Lifetime parameter', 'A name for a time, such as `\'a`, said “tick a”. It stands in `<…>`, right after the name.'],
      ],
    },
    { t: 'viz', algo: 'pl-rust-lif-story-books', caption: 'Two books, two owners, and one of them leaves first. Until when is it safe to read on?' },
    {
      t: 'reason',
      steps: [
        ['What do I know when I get a book passed on?', 'That it belongs to one of two people. Not to which.'],
        ['Until when may I read it?', 'If I knew the owner: until they leave. I don’t, so I have to be careful.'],
        ['Which day is safe in any case?', 'The day on which the first of the two leaves. Up to then, both are still here.'],
        ['Why can’t the compiler look which one it is?', 'That may depend on the input, a different one each time. It reads the signature, not the future.'],
        ['What must the signature tell it, then?', 'From which inputs the result may come. Whoever isn’t named doesn’t matter.'],
        ['How do I write that?', "With the same **tag** on them: `'a` at the inputs in question, and at the result."],
      ],
    },
    { t: 'viz', algo: 'pl-rust-lif-shorter' },
    { t: 'syntax', id: 'tick', title: 'A name for a time' },
    {
      t: 'recipe',
      title: 'How to write the lifetimes of a function',
      steps: [
        ['Does the result contain a reference? If not, you need no name.', 'A value of its own depends on nobody.'],
        ['Look into the body: from which inputs can the result come?', 'Only these have to last.'],
        ['Give these inputs and the result the same name, `\'a`.', 'This is the promise the compiler checks.'],
        ['Leave the other inputs without it.', 'So the caller may let them end earlier.'],
      ],
    },
    {
      t: 'lab',
      id: 'only-a',
      title: 'Only one of them has it',
      ask: {
        q: "Only a and the result say 'a. y is gone after the block. What happens?",
        options: ['The compiler refuses it: y is gone', 'It prints tea', 'It prints milk'],
        miss: ['The result has nothing to do with y. The signature says so.', '', 'Look at what the function hands back.'],
        answer: 1,
        why: "The result shares its lifetime with a only. So it is good as long as x is, whatever happens to y.",
      },
    },
    {
      t: 'worked',
      title: 'Two other words, step by step',
      goal: 'sun and cloud: which one is longer, and until when may r be read?',
      algo: 'pl-rust-lif-shorter',
      input: { x: 'sun', y: 'cloud' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Who gets a tag?',
          ask: "`fn pick(a: &str, b: &str, n: usize) -> &str` gives back the first n letters of a. b is only printed. Where does `'a` go?",
          work: ['The result leads into a: both get the tag.', 'b has nothing to do with the result.', 'n is a number, not an arrow.'],
          answer: "`fn pick<'a>(a: &'a str, b: &str, n: usize) -> &'a str`",
        },
        {
          title: 'Does a tag help?',
          ask: "x ends in line 5, and the result is read in line 8. Can you write `'a` somewhere so that it works?",
          work: ['A tag only **says** how long something is good.', 'It doesn’t keep x alive for one line more.'],
          answer: 'No. Make x live longer, or hand back a `String`.',
        },
        {
          title: 'Both equally long',
          ask: 'The words are tea and pie. Which does it hand back, and what does the compiler say of the result?',
          algo: 'pl-rust-lif-shorter',
          input: { x: 'tea', y: 'pie' },
          answer: 'One of them, by the rule in the body. For the compiler nothing changes: good only while both are.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Choosing between two values', 'The longer word, the first that isn’t empty, the best offer.'],
        ['Libraries', 'The signature tells callers what they have to keep alive, without reading the code.'],
      ],
      avoid: [
        'The result is newly built. Hand back a `String`.',
        'Don’t put `\'a` on every input to be safe. Callers then have to keep more alive than necessary.',
      ],
    },
    { t: 'breakit', id: 'which', title: 'The longer word', say: 'It should print coffee.' },
    {
      t: 'recap',
      mistakes: [
        ['Believing that `\'a` lengthens a life.', '`does not live long enough`, still', 'It only describes. To make a value live longer, move its owner.'],
        ['Leaving out the `<\'a>` after the function’s name.', '`use of undeclared lifetime name`', 'A name must be declared first: `fn longer<\'a>(…)`.'],
      ],
      points: [
        '`\'a` connects the result with its inputs.',
        'The result is good while the shortest-lived of them is.',
        'Writing it changes no program, only what the compiler can check.',
      ],
    },
    { t: 'arrange', id: 'pick', title: 'The first, unless it is empty', goal: 'or_else hands back a, or b if a is empty. It prints guest, then Om.' },
    {
      t: 'make',
      id: 'common',
      title: 'How two words begin',
      task: "Write `common`: the beginning that both words share, as a part of `a`. Give `'a` only to what the result leads to.",
      tests: [
        { input: 'rainbow rainy\n', output: '[rain]\n' },
        { input: 'mango mingle\n', output: '[m]\n' },
        { input: 'tea milk\n', output: '[]\n' },
        { input: 'om omkar\n', output: '[om]\n' },
      ],
      hints: ['Count how many letters agree, one after another from the start.', '`a.chars().zip(b.chars())` goes through both words together.', 'With n letters counted, the last line is `&a[..n]`.'],
      slips: [
        { id: 'all-equal', out: ['[rain]\n', '[man]\n', '[]\n', '[om]\n'], say: 'You counted equal letters after a different one too. Stop at the first difference.' },
        { id: 'one-more', out: ['[rainb]\n', '[ma]\n', '[t]\n', '[om]\n'], say: 'One letter too many. A slice ends before its last number.' },
      ],
    },
    { t: 'check', ids: ['lif-wr-mean', 'lif-wr-longer', 'lif-wr-fill'] },
    {
      t: 'deeper',
      title: 'Reading it aloud',
      blocks: [
        {
          t: 'md',
          md: `\`fn longer<'a>(a: &'a str, b: &'a str) -> &'a str\` reads: "There is a stretch of time, call it \`'a\`. Both arguments are good for all of it. Then the result is good for all of it."

The caller's two texts may live for different times. The compiler looks for a stretch in which both are alive, and that is at most the shorter one.

Why does the compiler not look into the function and find out by itself? Because then a change inside a function could break a caller far away. The signature is a promise, and both sides are checked against it.

Read more: The Rustonomicon, [Lifetimes](https://doc.rust-lang.org/nomicon/lifetimes.html). *Programming Rust* (2e), chapter 5, "Distinct lifetime parameters".`,
        },
      ],
    },
  ],
}

const rules: Page = {
  id: 'rules',
  title: 'What you need not write',
  summary: 'Three rules fill most lifetimes in for you.',
  blocks: [
    {
      t: 'start',
      title: 'The form with the usual answers',
      scene: 'On a form, the usual answer is already printed: country, India. You write only when it’s different. Most people write nothing.',
      before: 'Early Rust wanted every lifetime written out, in every function with a reference.',
      trouble: 'The same few patterns stood everywhere. Much to type, and nothing new to read.',
      idea: 'Three **rules** fill in the usual cases. You write `\'a` only when they don’t lead to an answer.',
      like: [
        ['form', 'The printed answers', 'the three rules'],
        ['pencil', 'You write only the exception', '`\'a`'],
        ['question', 'Two answers are possible', 'the compiler asks'],
      ],
      terms: [
        ['Elision', 'Leaving something out because it is clear. Here: lifetimes in a signature.'],
        ['Method', 'A function called with a dot. Its first input is `&self`.'],
      ],
    },
    {
      t: 'reason',
      steps: [
        ['When is there nothing to ask?', 'When there is only one possible answer. One arrow goes in, one comes out: where else could it lead?'],
        ['What do I have to write then?', 'Nothing that says more than what everyone can see already.'],
        ['And in a method of a struct?', 'Mostly it hands out a part of the struct itself. So that is a good guess when nothing is written.'],
        ['When does guessing become dangerous?', 'When two are possible. A wrong guess would blame the wrong line later.'],
        ['What should the compiler do then?', 'Ask, instead of choosing by itself. I know the answer, since I wrote the function.'],
        ['What is this filling in called?', "**Elision**: three small rules. Where they end, I write `'a` myself."],
      ],
    },
    { t: 'viz', algo: 'pl-rust-lif-rules' },
    { t: 'syntax', id: 'filled', title: 'Short, and what it means' },
    {
      t: 'recipe',
      title: 'The three rules, in order',
      steps: [
        ['Give each input reference a time of its own.', 'At first nobody knows whether they belong together.'],
        ['Is there just one? The result gets the same time.', 'It can’t come from anywhere else.'],
        ['Is there a `&self`? The result gets its time.', 'A method usually hands out a part of its own value.'],
        ['Is the result still open? Now write `\'a` yourself.', 'Only you know which input it comes from.'],
      ],
    },
    {
      t: 'lab',
      id: 'trim',
      title: 'Is it a new text?',
      ask: {
        q: 'clean hands back text.trim(). What is printed?',
        options: ['2 5', '2 2', '5 5'],
        miss: ['', 'trim does not change t. It only hands back a shorter view.', 'The view starts after the spaces and ends before them.'],
        answer: 0,
        why: 'The result is an arrow into t, with a shorter length. t itself keeps its five characters.',
      },
    },
    {
      t: 'worked',
      title: 'The same rules, another name',
      goal: 'The first function is now called start. Follow the rules line by line.',
      algo: 'pl-rust-lif-rules',
      input: { f: 'start' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Written or not?',
          ask: "Which one needs an `'a`? `fn a(s: &str) -> usize`, `fn b(s: &str) -> &str`, `fn c(s: &str, t: &str) -> &str`",
          work: ['a gives a number: there is no arrow in the result.', 'b has one arrow in: it comes from there.', 'c has two in: it could be either.'],
          answer: 'Only c.',
        },
        {
          title: 'The rule guesses wrong',
          ask: '`fn find(&self, word: &str) -> &str` hands back a part of word. What does the compiler assume?',
          work: ['With `&self`, the result is taken to lead into self.', 'But the body gives back word, so the two don’t agree.'],
          answer: "It refuses. Say it yourself: `word: &'a str` and `-> &'a str`.",
        },
        {
          title: 'What stands there really?',
          ask: 'Write out `fn last(v: &[i32]) -> &i32`, as the compiler reads it.',
          work: ['One arrow goes in, and it gets a tag.', 'The result gets the same one.'],
          answer: "`fn last<'a>(v: &'a [i32]) -> &'a i32`",
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Text helpers', '`fn clean(text: &str) -> &str` needs nothing more, because there is one input.'],
        ['Methods', '`fn name(&self) -> &str` hands out a part of the value itself.'],
        ['Reading messages', '“Expected named lifetime parameter” means: the rules found no answer.'],
      ],
      avoid: [
        'Two references go in and one comes out. The rules stop there, so write it.',
      ],
    },
    { t: 'breakit', id: 'second', title: 'A name or a stand-in', say: 'It should print guest.' },
    {
      t: 'recap',
      mistakes: [
        ['Thinking no `\'a` means no lifetime.', 'You are surprised by `borrowed value does not live long enough`.', 'It’s there, only filled in for you.'],
        ['A method hands back a part of its other input, not of self.', '`lifetime may not live long enough`', 'The rules chose self. Write `\'a` at the right input and at the result.'],
      ],
      points: [
        'One reference in: the result comes from it.',
        '`&self` there: the result comes from self.',
        'Otherwise you say it, with `\'a`.',
      ],
    },
    {
      t: 'make',
      id: 'value',
      title: 'Look up a setting',
      task: 'Write `value`: it finds `key=…` in the line and hands back what follows the `=`, as a part of `line`. If the key is not there, it hands back `?`.',
      tests: [
        { input: 'name=asha n=5\nn\n', output: '5\n' },
        { input: 'city=pune size=12\ncity\n', output: 'pune\n' },
        { input: 'a=1 b=2\nc\n', output: '?\n' },
      ],
      hints: ['Two & go in, so you have to write which one the result leads to.', "`fn value<'a>(line: &'a str, key: &str) -> &'a str`", 'For each part: `if let Some((k, v)) = part.split_once(\'=\')`, and compare k with key.'],
      slips: [
        { id: 'starts-with', out: ['asha\n', 'pune\n', '?\n'], say: 'name also starts with n. Compare the whole key, up to the =.' },
        { id: 'the-key', out: ['n\n', 'city\n', '?\n'], say: 'This is the key itself. What comes after the = is wanted.' },
      ],
    },
    { t: 'check', ids: ['lif-ru-which', 'lif-ru-self', 'lif-ru-need'] },
    {
      t: 'deeper',
      title: 'The three rules, exactly',
      blocks: [
        {
          t: 'md',
          md: `1. Every \`&\` among the parameters gets a lifetime of its own.
2. If there is exactly one among the parameters, the result gets the same.
3. If one of them is \`&self\` or \`&mut self\`, the result gets that one.

If a \`&\` in the result still has no lifetime after that, you must write one. The word for leaving them out is *elision*.

Rule 3 can be wrong for you: a method that hands back a part of its **other** argument needs a written lifetime. The compiler will tell you, because the body does not keep the promise.

\`'_\` means "there is a lifetime here, work it out". It is good style in types: \`Card<'_>\`.

Read more: The Rust Reference, [Lifetime elision](https://doc.rust-lang.org/reference/lifetime-elision.html).`,
        },
      ],
    },
  ],
}

const records: Page = {
  id: 'records',
  title: 'A record that looks',
  summary: 'A field with a & ties the record to its owner.',
  blocks: [
    {
      t: 'start',
      title: 'A bookmark needs its book',
      scene: 'Bookmarks in a thick book save you from copying pages. But once the book is given away, the bookmarks are no use to anyone.',
      before: 'In C, a struct can hold a pointer into a text that someone else frees.',
      trouble: 'The struct looks whole. Only reading its name shows that the text is long gone.',
      idea: 'A struct with a `&` in it is a **bookmark**. It carries `\'a` in its type, and may not outlive its text.',
      like: [
        ['book', 'The book', '`text`, the owner'],
        ['pin', 'A bookmark in it', '`Card { name: &text[..4] }`'],
        ['tag', '“Belongs to this book”', '`Card<\'a>`'],
      ],
      terms: [
        ['Struct', 'Several values under one name, each with a field name.'],
        ['Field', 'One of these values, read with a dot: `card.name`.'],
      ],
    },
    {
      t: 'reason',
      steps: [
        ['What is a bookmark worth without its book?', 'Nothing. It holds no text, only a place.'],
        ['Does the bookmark know that?', 'By its look, no. It is whole and handsome, and yet it leads nowhere.'],
        ['Where should it be noted that it depends on a book?', 'On the bookmark itself, so that everyone who gets one sees it.'],
        ['What must be checked then?', 'That no bookmark is used after its book is gone. The same comparison as for a single arrow.'],
        ['What if the thing should stand on its own?', 'Then it needs the text itself, not a place in it. That costs a copy and brings peace.'],
        ['How is the note on the bookmark written?', "With `'a` in the type: **`struct Card<'a>`**. A card with a `String` needs none."],
      ],
    },
    { t: 'viz', algo: 'pl-rust-lif-record' },
    { t: 'syntax', id: 'field', title: "'a in a type" },
    {
      t: 'recipe',
      title: 'How to build a struct that looks',
      steps: [
        ['Ask first: could it own the text? Then take `String`.', 'That is simpler, and has no lifetime at all.'],
        ['Otherwise write `<\'a>` after the name.', 'Everyone who uses the type sees that it only borrows.'],
        ['Write `&\'a str` at the field.', 'This connects the field to that time.'],
        ['Keep the owner of the text further out than the struct.', 'The text must be the last to go.'],
      ],
    },
    {
      t: 'lab',
      id: 'two-cards',
      title: 'The card ends first',
      ask: {
        q: 'The card is made in an inner block and ends there. What happens to text?',
        options: ['It is freed with the card', 'The last line is refused', 'It is printed as it was'],
        miss: ['The card only looks at it. It owns nothing.', 'text was lent, and the loan is over.', ''],
        answer: 2,
        why: 'The looker may end before the owner. Only the other way round is refused.',
      },
    },
    {
      t: 'worked',
      title: 'Another name, step by step',
      goal: 'Tara’s card points into the line. What may not happen while it’s used?',
      algo: 'pl-rust-lif-record',
      input: { w: 'Tara' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Own or borrow?',
          ask: 'A program reads a line, takes it apart, prints two parts, and reads the next line. Card with `&str` or with `String`?',
          work: ['The card lives only as long as the line.', 'After printing, nobody needs it any more.'],
          answer: '`&str`. Nothing is copied, and the card ends before the line does.',
        },
        {
          title: 'A list of members',
          ask: 'The same card, but you collect all of them and print them at the end. Each line is read into the same variable.',
          work: ['The next line writes over the last one.', 'All the old cards would lead into it.'],
          answer: '`String` in the card. What outlives its line must own its text.',
        },
        {
          title: 'A shorter name',
          ask: 'The name is Om. The card ends before the text or after it?',
          algo: 'pl-rust-lif-record',
          input: { w: 'Om' },
          answer: 'Before it. The order is what matters, not how long the name is.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Taking a line apart', 'Name and mark point into the line, and nothing is copied.'],
        ['Iterators', '`v.iter()` gives back a struct that points into v: `Iter<\'a, T>`.'],
      ],
      avoid: [
        'Data that stays for the whole program, such as members or orders. Let it own its text.',
        'Your first version. Start with `String`, and borrow later if copying is too slow.',
      ],
    },
    { t: 'breakit', id: 'temp', title: 'A card for Asha', say: 'It should print asha.' },
    {
      t: 'recap',
      mistakes: [
        ['Leaving out the lifetime: `name: &str`.', '`missing lifetime specifier`', 'Write `struct Card<\'a>` and `name: &\'a str`.'],
        ['Pushing to `text` while a card still points into it.', '`cannot borrow \'text\' as mutable`', 'The card is an open loan. Finish with the card first.'],
      ],
      points: [
        'A `&` in a struct means `<\'a>` in its type.',
        'The struct goes first, its text after it.',
        'When in doubt, own it.',
      ],
    },
    {
      t: 'make',
      id: 'best',
      title: 'Who has the best mark?',
      task: 'Each line is `name mark`. Write `parse`, which makes a `Card` that looks into the line. main then prints the name of the best one.',
      tests: [
        { input: 'asha 82\nravi 91\ntara 74\n', output: 'ravi 91\n' },
        { input: 'om 9\nzoya 40\n', output: 'zoya 40\n' },
        { input: 'mina 55\n', output: 'mina 55\n' },
      ],
      hints: ['`line.split_once(\' \').unwrap()` gives the two parts, both arrows into the line.', 'The mark has to become a number: `mark.parse().unwrap()`.', 'If the variables are called name and mark, the record is `Card { name, mark }`.'],
      slips: [
        { id: 'whole-line', out: ['ravi 91 91\n', 'zoya 40 40\n', 'mina 55 55\n'], say: 'The name still has the mark in it. Take only the part before the space.' },
        { id: 'no-mark', out: ['tara 0\n', 'zoya 0\n', 'mina 0\n'], say: 'Every card has the mark 0. Turn the second part into a number.' },
      ],
    },
    { t: 'check', ids: ['lif-re-own', 'lif-re-size', 'lif-re-return'] },
    {
      t: 'deeper',
      title: 'Own or look?',
      blocks: [
        {
          t: 'md',
          md: `**Start with \`String\` in your records.** Such a record can be stored, handed back and sent to a thread without a second thought.

Use \`&'a str\` when the record is short-lived and there are many of them: the words of a file that is being read, the parts of a request. Nothing is copied, and the text stays in memory only once.

A record cannot hold a text **and** an arrow into that same text: when the record moves, the arrow would have to move too. Store places instead (from 0 to 4), and cut the part out when you need it.

Read more: *Programming Rust* (2e), chapter 5, "Structs containing references". *Rust for Rustaceans*, chapter 1.`,
        },
      ],
    },
  ],
}

const back: Page = {
  id: 'back',
  title: 'What can a function hand back?',
  summary: 'An arrow to what stays, or a value of its own.',
  blocks: [
    {
      t: 'start',
      title: 'The dish, not the kitchen table',
      scene: 'You order soup. The cook can hand you a bowl. But pointing at the pot in the kitchen doesn’t help: it’s washed when the kitchen closes.',
      before: 'A C function can return the address of its own local array.',
      trouble: 'At the end of the call that place is used again. The caller reads whatever stands there now.',
      idea: 'A function can hand back **what came in**, what is **in the program itself**, or something **new** that the caller then owns.',
      like: [
        ['undo', 'What you brought along', 'a `&` to an input'],
        ['stamp', 'Printed on the menu', '`&\'static str`'],
        ['gift', 'A new bowl for you', '`String`'],
      ],
      terms: [
        ['`\'static`', 'A lifetime as long as the whole program. Text in quotes has it.'],
        ['Local variable', 'A variable made inside a function. It ends with the call.'],
      ],
    },
    {
      t: 'reason',
      steps: [
        ['What is left when a function ends?', 'Its result. All that it made for itself is cleared away.'],
        ['What if the result is an arrow to something cleared away?', 'Then it was wrong before anyone could read it.'],
        ['Which arrows are still good after the call?', 'Those that lead to something that was there before: what the caller brought along.'],
        ['Is there anything that is always there?', 'Yes. Texts in quotes are part of the program itself. They were there before it started.'],
        ['And if I have built something new?', 'Then I give away the thing itself. The caller becomes its owner, and it isn’t cleared away.'],
        ['How do I write these three?', "`&str` from an input, **`&'static str`** for a text in the program, **`String`** for something new."],
      ],
    },
    { t: 'viz', algo: 'pl-rust-lif-back' },
    { t: 'syntax', id: 'static', title: 'From start to end' },
    {
      t: 'recipe',
      title: 'What should this function hand back?',
      steps: [
        ['Is the result a part of an input? Hand back a reference.', 'It costs nothing, and the input is still there.'],
        ['Is it one of a few fixed texts? Hand back `&\'static str`.', 'They are in the program and never go away.'],
        ['Was it built in here? Hand back the value itself.', 'Otherwise it ends with the call.'],
        ['Never hand back `&` to a local variable.', 'Its owner is gone when the caller reads it.'],
      ],
    },
    {
      t: 'lab',
      id: 'units',
      title: 'After the call',
      ask: {
        q: 'unit hands back a &str that it wrote itself. What happens?',
        options: ['It prints 5 km', 'The compiler refuses it: the call is over', 'It prints 5 and rubbish'],
        miss: ['', 'The text in quotes was not made by the call. It is part of the program.', 'Rust never lets you read memory that is gone.'],
        answer: 0,
        why: 'Texts in quotes live as long as the program, so an arrow to them is always good.',
      },
    },
    {
      t: 'worked',
      title: 'Another number, step by step',
      goal: 'n is 7 now. Which text is fixed, and which one is built?',
      algo: 'pl-rust-lif-back',
      input: { n: '7' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Three functions',
          ask: 'What is the type? A weekday’s name (1 to 7); the first word of a line; a greeting with a name.',
          work: ['Weekdays are seven fixed texts in the program.', 'The first word is a part of the input.', 'The greeting is built anew each time.'],
          answer: "`&'static str`; `&str` from the input; `String`.",
        },
        {
          title: 'Sometimes new, sometimes not',
          ask: 'A function gives back "none", or a text it has built. What is the type?',
          work: ['One type must do for both.', 'The fixed text can become a `String`: `"none".to_string()`.', 'The other way round it wouldn’t work.'],
          answer: '`String`. The small copy hurts nobody.',
        },
        {
          title: 'Zero',
          ask: 'n is 0. Which of the two texts does the program carry with it, and which one is made?',
          algo: 'pl-rust-lif-back',
          input: { n: '0' },
          answer: 'The size word is in the program. The label with the 0 is built at the call.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Names and units', 'A function from a number to `"small"` or `"large"` copies nothing.'],
        ['Messages with numbers in them', '`format!` builds a new text, and the caller owns it.'],
        ['Trimming and cutting', '`trim` hands back a piece of what came in.'],
      ],
      avoid: [
        'Don’t write `\'static` to quiet an error. It promises that the value stays forever, which is rarely true.',
      ],
    },
    { t: 'breakit', id: 'local', title: 'A friendly greeting', say: 'It should print Hello, Om!' },
    {
      t: 'recap',
      mistakes: [
        ['Handing back `&format!("no {n}")`.', '`cannot return reference to temporary value`', 'Leave out the `&`, and give the type as `String`.'],
        ['Writing `-> &str` in a function without any reference as input.', '`missing lifetime specifier`', 'It has nothing to point to. Use `&\'static str` or `String`.'],
      ],
      points: [
        'What was made inside must go out as a value.',
        'Text in quotes lives as long as the program.',
        'A reference in the result leads to an input, or to something `\'static`.',
      ],
    },
    { t: 'arrange', id: 'owned', title: 'Build it and give it', goal: 'badge builds a new text for its caller. It prints #7.' },
    {
      t: 'make',
      id: 'grade',
      title: 'One word for a mark',
      task: 'Write `grade`. It hands back a `&\'static str`: `great` from 80, `good` from 60, `pass` from 40, and `again` below.',
      tests: [
        { input: '95 80 79\n', output: 'great great good\n' },
        { input: '60 40 39\n', output: 'good pass again\n' },
        { input: '0\n', output: 'again\n' },
      ],
      hints: ['A chain of if and else if, each with a text in quotes as its value.', 'Ask for the highest first: `if mark >= 80 { "great" }`.', 'The last `else { "again" }` needs no question.'],
      slips: [
        { id: 'edges', out: ['great good good\n', 'pass again again\n', 'again\n'], say: 'The marks exactly on an edge get the lower word. "From 80" includes 80.' },
        { id: 'order', out: ['pass pass pass\n', 'pass pass again\n', 'again\n'], say: 'A 95 is also more than 40. Which question has to come first?' },
      ],
    },
    { t: 'check', ids: ['lif-ba-static', 'lif-ba-local', 'lif-ba-advice'] },
    {
      t: 'deeper',
      title: "When the compiler suggests 'static",
      blocks: [
        {
          t: 'md',
          md: `The message about a missing lifetime sometimes offers \`'static\`. Take it only if you really hand back something that lives as long as the program. Nearly always the honest answer is another one: hand back a \`String\`.

\`T: 'static\` in a bound means something milder than it sounds: "T holds no arrows that could go bad". A \`String\` and an \`i32\` fulfil it, because they own all they have. That is what \`thread::spawn\` asks of you.

Read more: *The Rust Programming Language*, chapter 10.3, [the static lifetime](https://doc.rust-lang.org/book/ch10-03-lifetime-syntax.html#the-static-lifetime). Rust by Example, [static](https://doc.rust-lang.org/rust-by-example/scope/lifetime/static_lifetime.html).`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [outlive, write, rules, records, back]
