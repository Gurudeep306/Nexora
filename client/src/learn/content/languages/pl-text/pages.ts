import type { Page } from '@/learn/types'

/*
 * Characters and strings, in the seven-beat format (../AUTHORING.md): the
 * shared words. Everything written in a language is in in/<language>.ts.
 */

const chars: Page = {
  id: 'chars',
  title: 'Letters are numbers',
  summary: 'How a letter is stored, and how to get the next one.',
  blocks: [
    {
      t: 'start',
      title: 'How a letter can be counted',
      scene: 'Julius Caesar wrote secret letters. Every letter in them was moved three places on: A became D, B became E. How do you find the letter three places further?',
      before: 'You could write a list: A becomes D, B becomes E, and so on, 26 times.',
      trouble: 'Move by four places instead, and all 26 are wrong. A list like that can’t count.',
      idea: 'Every character is kept as a **number**, its code. The letters stand in order, so you can count from one to another.',
      like: [
        ['letters', 'The alphabet in a row', 'the **codes** 65 to 90'],
        ['steps', 'Three places further', 'adding **3** to a code'],
        ['search', 'The letter that stands there', 'the code turned back into a **character**'],
      ],
      terms: [
        ['Character', 'One letter, digit, sign or space.'],
        ['Code', 'The number a character is kept as. A is 65.'],
      ],
    },
    { t: 'viz', algo: 'pl-text-story-caesar', caption: 'Write your own word, and choose how far each letter moves. Try ZOO.' },
    {
      t: 'reason',
      steps: [
        ['How do I find the letter three after H?', 'I say the alphabet: I, J, K. I am counting, although these are letters.'],
        ['Why does that work?', 'Because the letters have a fixed order. Each has a place: A is the first, H the eighth.'],
        ['A place is a number. Can I calculate with it?', 'Yes. Eighth plus three is the eleventh, and the eleventh is K. No list of pairs is needed.'],
        ['How would a machine do it?', 'It keeps only numbers anyway. So everyone agreed on one number for every letter, digit and sign, in order.'],
        ['What is that number called?', 'The **code** of a character. A is 65, B is 66. A letter in memory **is** its code.'],
      ],
    },
    { t: 'viz', algo: 'pl-text-codes', caption: 'Type your own word, in English letters and digits. The next page has all the others.' },
    { t: 'syntax', id: 'code', title: 'The number behind a letter' },
    {
      t: 'recipe',
      title: 'How to count with letters',
      steps: [
        ['Take the code of the letter you have.', { any: 'You can add to a number. In single quotes a character already is one.', python: 'You can add to a number, not to a letter. So ask for the code first.', js: 'You can add to a number, not to a letter. So ask for the code first.', rust: 'You can add to a number, not to a letter. So ask for the code first.' }],
        ['Add the number of places.', 'A to Z stand one after another, and so do a to z.'],
        ['Turn the number back into a character.', 'Otherwise 68 is printed, not D.'],
        ['For a digit, take away the code of 0.', 'The character 7 is kept as 55, and 55 − 48 is 7.'],
      ],
    },
    { t: 'md', md: 'The letters stand in order, and so do the digits: the character 7 comes 7 places after the character 0.' },
    {
      t: 'lab',
      id: 'two-on',
      title: 'Two letters on',
      ask: { q: 'What is printed?', options: ['A2', '67', 'C', 'B'], answer: 2, miss: ['The 2 is added to the code, not put beside the letter.', 'That is the code. The program turns it back into a letter.', '', 'B is one step on. This goes two.'], why: 'A is 65. Two more is 67, and 67 is the code of C.' },
    },
    {
      t: 'worked',
      title: 'From A to C',
      goal: 'Start at A and go two letters on.',
      lab: 'two-on',
      rows: [
        { do: 'The code of A is 65.' },
        { do: 'Two places further: 65 + 2 is 67.' },
        { do: '67 is the code of C. Turn it back and print it.', out: 'C' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'How far apart?',
          ask: 'How many letters is it from C to J?',
          work: ['C is 67 and J is 74.', '74 − 67 is 7.'],
          answer: '7. Taking one code from another gives the distance.',
        },
        {
          title: 'From small to capital',
          ask: 'a is 97 and A is 65. Which number turns a small letter into its capital? Try it on h, 104.',
          work: ['97 − 65 is 32. The two alphabets lie 32 apart.', '104 − 32 is 72.', '72 is H.'],
          answer: 'Take away 32. It works for all 26, because both alphabets are in the same order.',
        },
        {
          title: 'Letters that are digits',
          ask: 'Look at the codes of the text `10`. Is the number 10 among them?',
          algo: 'pl-text-codes',
          input: { word: '10' },
          answer: 'No: 49 and 48. The text has two characters, and neither of them is the number ten.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Secret writing', 'Caesar’s way moves every code by the same number. It is easy to break, so it is only a game today.'],
        ['Checking what was typed', 'A capital letter from A to Z has a code from 65 to 90. Two comparisons tell.'],
      ],
      avoid: [
        'Letters outside English, such as é or न. They are not in this row; the next page shows where they are.',
      ],
    },
    { t: 'breakit', id: 'next-letter', title: 'The letter after A', say: 'It should print B.' },
    {
      t: 'recap',
      mistakes: [
        ['Taking the character 7 for the number 7.', { any: '`\'7\' * 2` gives 110, twice the code 55.', python: '`"7" * 2` gives `77`.', js: '`"7" + "7"` gives `77`.', rust: 'The compiler won’t multiply a character.' }, 'Take away the code of 0 first.'],
        ['Counting on past z.', 'Three places after z stands `}`, not c.', 'After z, begin again at a.'],
      ],
      points: [
        'Every character is kept as a number.',
        'A is 65, a is 97, the character 0 is 48.',
        'Letters stand in order, and digits too, so you can count.',
        'The value of a digit is its code minus the code of 0.',
      ],
    },
    { t: 'arrange', id: 'three-on', title: 'From a to d', goal: 'Start at the letter a, go three letters on, and print d.' },
    {
      t: 'make',
      id: 'twice',
      title: 'Twice seven',
      task: '`d` holds a digit as a *character*. Print twice its value, as a number: `14` for 7.',
      tests: [
        { input: '7\n', output: '14\n' },
        { input: '0\n', output: '0\n' },
        { input: '9\n', output: '18\n' },
      ],
      hints: ['Run it first. Which number does the computer see behind the character 7?', 'You need the value 7, not the code 55 and not the text.', 'The digits stand in order from 0: how far is `d` from the character 0? Some languages read the number for you: see the bridge below.'],
      slips: [
        { id: 'code', out: ['110\n', '96\n', '114\n'], say: 'You doubled the code of the character. Turn it into its value first.' },
        { id: 'once', out: ['7\n', '0\n', '9\n'], say: 'That is the value itself. Print twice as much.' },
        { id: 'glued', out: ['77\n', '00\n', '99\n'], say: 'That is the text twice, side by side. Turn it into a number first.', langs: ['python', 'js'] },
      ],
    },
    {
      t: 'bridge',
      id: 'characters',
      title: 'Characters in another language',
      rows: [
        { id: 'type', name: 'The type' },
        { id: 'quote', name: 'One letter' },
        { id: 'code', name: 'Letter to number' },
        { id: 'next', name: 'The next letter' },
      ],
    },
    { t: 'check', ids: ['pt-char-code', 'pt-char-digit', 'pt-char-order'] },
    {
      t: 'deeper',
      title: 'The first 128 codes',
      blocks: [
        { t: 'md', md: 'The codes from 0 to 127 are called **ASCII**, and they date from 1963. They hold the English letters, the digits and common signs. Small and capital letters are exactly 32 apart: one bit. Still, use the library to change case, because it knows letters outside English too.' },
        { t: 'only', langs: ['c', 'cpp'], blocks: [{ t: 'md', md: 'Whether a `char` can be negative is left to the compiler. Before you hand one to `isalpha` or `toupper`, turn it into an `unsigned char`.' }] },
        { t: 'only', langs: ['java'], blocks: [{ t: 'md', md: 'To turn a digit into its value, `Character.getNumericValue(d)` works too.' }] },
        { t: 'only', langs: ['go'], blocks: [{ t: 'md', md: '`word[0]` gives a **byte**, and `\'A\'` is a **rune**. For English letters the two agree. The next page shows where they don\'t.' }] },
        { t: 'only', langs: ['rust'], blocks: [{ t: 'md', md: '`b\'A\'` is a byte (`u8`), and `\'A\'` is a `char`. Not every number is a valid `char`, so Rust makes you say what should happen: `char::from_u32(n)` may give `None`.' }] },
      ],
    },
  ],
}

const unicode: Page = {
  id: 'unicode',
  title: 'Every language in the world',
  summary: 'What नमस्ते and an emoji look like in memory, and why their length surprises you.',
  plainWords: ['list'],
  blocks: [
    {
      t: 'start',
      title: 'Why one letter needs more room than another',
      scene: 'One SMS holds 160 English letters. Write it in Hindi, and only 70 fit. The phone is the same, and so is the network. Why?',
      before: 'The first codes had room for 128 characters: English letters, digits and signs.',
      trouble: 'No é, no न, no த. Every region added a code of its own, and text from elsewhere came out as nonsense.',
      idea: 'Give every character in the world **one number**. Write small numbers in one byte, and larger ones in up to four.',
      like: [
        ['id', 'Each person has one ID number', '**Unicode**: one number for each character'],
        ['box', 'Something small, one box', '`a`: **1 byte** in UTF-8'],
        ['boxes', 'Something larger, more boxes', '`न`: **3 bytes** in UTF-8'],
      ],
      terms: [
        ['Byte', 'Eight bits. A number from 0 to 255 fits in it.'],
        ['Unicode', 'The list that gives every character its number.'],
        ['UTF-8', 'The usual way to write those numbers as bytes.'],
      ],
    },
    { t: 'viz', algo: 'pl-text-story-sms', caption: 'Put 70, then 71. One more Hindi letter, and it no longer fits.' },
    {
      t: 'reason',
      steps: [
        ['Is a Hindi letter longer than an English one?', 'Not on the page. But the phone has to say **which** letter it is, and that takes room.'],
        ['How many different signs can 7 squares tell apart?', 'Each square is yes or no, so 7 of them give 128 cases. Enough for English letters, digits and signs.'],
        ['And for all the scripts of the world?', 'Those are well over a hundred thousand signs. No short row of squares can name them all.'],
        ['Should every letter take the long row, then?', 'That would be fair, and wasteful: an English text would become four times as long, for nothing.'],
        ['Is there a way between?', 'Yes: a short row for the common ones, and a longer one for the rest. The first piece says how many follow.'],
        ['What are these two ideas called?', '**Unicode** gives every character its number. **UTF-8** writes that number in one to four bytes.'],
      ],
    },
    { t: 'viz', algo: 'pl-text-utf8', caption: 'UTF-8 uses one byte for English letters and up to four for the rest.' },
    { t: 'syntax', id: 'length', title: 'Ask for the length' },
    { t: 'syntax', id: 'bytes', title: 'Count the bytes' },
    {
      t: 'recipe',
      title: 'Before you ask how long a text is',
      steps: [
        ['Say what you want to count: characters or bytes.', 'People see characters. Files and networks count bytes.'],
        ['Know what your language counts.', { any: 'Here the length of a text is in **bytes**.', python: 'Python counts the Unicode numbers.', java: 'Java counts units of two bytes. An emoji takes two of them.', js: 'JavaScript counts units of two bytes. An emoji takes two of them.' }],
        ['Write and read a text with the same code, UTF-8.', 'Read in another way, é turns into Ã©.'],
        ['Never cut a text at just any byte.', 'A third of न is not a letter.'],
      ],
    },
    { t: 'lab', id: 'namaste', title: 'How long is नमस्ते?', ask: { q: 'What is printed?', options: ['6', '4', '18', '1'], answer: 0, miss: ['', 'On screen you see fewer shapes. Some are made of two characters.', 'That is how many bytes it takes.', 'It is one word, but the question is its length.'], why: 'It has 6 characters.' } },
    {
      t: 'worked',
      title: 'Six signs, how many bytes?',
      goal: 'Count नमस्ते the way your language does.',
      lab: 'namaste',
      rows: [
        { do: 'Take the word apart: न, म, स, the sign that joins, त, and the sign for e. That is six.' },
        { do: 'In UTF-8 each of the six takes three bytes. 6 × 3 is 18.' },
        { do: { any: 'This language counts bytes, so it says 18.', python: 'Python counts the numbers and not the bytes, so it says 6.', java: 'Each of the six fits into one unit of two bytes, so it says 6.', js: 'Each of the six fits into one unit of two bytes, so it says 6.' }, out: { any: '18', python: '6', java: '6', js: '6' } },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'How many bytes?',
          ask: 'In UTF-8, an English letter takes 1 byte, é takes 2, न takes 3 and 😀 takes 4. How many has `Café`?',
          work: ['C, a and f: 3 bytes.', 'é: 2 bytes.'],
          answer: '5 bytes for 4 characters.',
        },
        {
          title: 'A name field with 10 bytes',
          ask: 'A form keeps names in 10 bytes. Asha fits. Does आशा fit? It has 3 characters.',
          work: ['Each of the three takes 3 bytes.', '3 × 3 is 9.', 'One more letter, and it would be 12.'],
          answer: 'Just about: 9 of 10. A field counted in bytes is unfair to most languages of the world.',
        },
        {
          title: 'Cut in the middle',
          ask: 'A program keeps the first 4 bytes of नम, which has 6. What is left?',
          work: ['न takes bytes 1 to 3. It is complete.', 'Byte 4 is only the first third of म.'],
          answer: 'One letter and a broken piece, usually shown as �. Cut between characters, never inside one.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Text messages', 'With Hindi letters each character gets more room, so fewer fit into one SMS.'],
        ['A field with a limit', '20 bytes hold 20 English letters, or 6 Hindi ones.'],
      ],
      avoid: [
        'You only join, print or compare whole texts. Then you need not count anything.',
      ],
    },
    { t: 'breakit', id: 'face', title: 'One smile', say: 'One emoji, so the length should be 1.' },
    {
      t: 'recap',
      mistakes: [
        ['Taking the length for the letters people see.', 'It says 6 or 18, and a reader sees fewer.', 'Say which length you mean, then choose the tool.'],
        ['Saving in one code and opening in another.', 'नमस्ते becomes a row of strange signs.', 'Use UTF-8 both times.'],
      ],
      points: [
        'One number for every character: Unicode.',
        'UTF-8 takes 1 byte for an English letter and up to 4 for others.',
        'The length in bytes and in characters can differ.',
        'Write and read with the same code.',
      ],
    },
    {
      t: 'make',
      id: 'room',
      title: 'Room for more',
      task: 'A message has room for 20 **bytes**. Print the text and how many bytes are left: `नमस्ते 2`.',
      tests: [
        { input: 'नमस्ते\n', output: 'नमस्ते 2\n' },
        { input: 'hello\n', output: 'hello 15\n' },
        { input: 'café\n', output: 'café 15\n' },
      ],
      hints: ['How many bytes does the text take? Not characters: bytes.', 'The syntax card "Count the bytes" shows how your language does it.', 'Take that number away from 20.'],
      slips: [
        { id: 'letters', out: ['नमस्ते 14\n', 'hello 15\n', 'café 16\n'], say: 'You counted characters. The question is about bytes.', langs: ['java', 'python', 'js', 'go', 'rust'] },
        { id: 'used', out: ['नमस्ते 18\n', 'hello 5\n', 'café 5\n'], say: 'That is how much the text uses. Take it away from 20.' },
        { id: 'below', out: ['नमस्ते -2\n', 'hello -15\n', 'café -15\n'], say: 'Below zero: the two numbers changed places.' },
      ],
    },
    {
      t: 'bridge',
      id: 'lengths',
      title: 'What "length" counts in another language',
      rows: [
        { id: 'length', name: 'The usual length' },
        { id: 'chars', name: 'Count characters' },
        { id: 'bytes', name: 'Count bytes' },
      ],
    },
    { t: 'check', ids: ['pt-uni-bytes', 'pt-uni-ascii', 'pt-uni-why'] },
    {
      t: 'deeper',
      title: 'How UTF-8 knows where a letter starts',
      blocks: [
        { t: 'md', md: 'The first bits of each byte say what it is. `0…` is a character of one byte. `110…`, `1110…` and `11110…` start a character of two, three or four bytes. `10…` carries on the one before. So a program can start anywhere in the middle and still find the next letter.\n\nWhat people see as one letter can be several characters: स्ते is four. Counting those needs a Unicode library.' },
        { t: 'only', langs: ['java', 'js'], blocks: [{ t: 'md', md: 'Your language was designed when 2 bytes seemed enough for every character. The later ones, such as emoji, use two places: a *surrogate pair*. Cutting a text between the two gives a broken character.' }] },
        { t: 'only', langs: ['go', 'rust', 'c', 'cpp'], blocks: [{ t: 'md', md: 'Cutting a text at any byte can split a letter. Cut only where a character starts.' }] },
        { t: 'only', langs: ['python'], blocks: [{ t: 'md', md: '`str` holds characters and `bytes` holds bytes. `encode()` goes from the first to the second, and `decode()` goes back.' }] },
      ],
    },
  ],
}

const literals: Page = {
  id: 'literals',
  title: 'Quotes and backslashes',
  summary: 'How to put a quote, a tab or a file path inside a text.',
  blocks: [
    {
      t: 'start',
      title: 'How to say a sign and not mean it',
      scene: 'You read a story aloud, and a friend writes it down. You say “quote”. Should your friend write that word, or make the sign?',
      before: 'You could simply type a quote inside the text, as you want to see it.',
      trouble: 'The computer takes it for the end of the text. What follows makes no sense to it: an error.',
      idea: 'Put a mark in front that says: the next character has a **special meaning**. The mark is the backslash, `\\`.',
      like: [
        ['loud', '“Now I mean the sign”', 'the **backslash**'],
        ['message', 'A quote inside the story', '`\\"`'],
        ['note', '“New line here”', '`\\n`'],
      ],
      terms: [
        ['Backslash', 'The sign `\\`. Don’t mix it up with `/`.'],
        ['Escape', 'A backslash with the character after it. The two are kept as one character.'],
      ],
    },
    { t: 'viz', algo: 'pl-text-story-dictation', caption: 'Put 0, and your friend writes down the word itself.' },
    {
      t: 'reason',
      steps: [
        ['Why does my friend not know what I mean?', 'Because “quote” sounds the same, whether I mean the word or the sign.'],
        ['Has the computer the same problem?', 'Yes. For it, a quote means “the text ends here”. It can’t see that I meant one inside the text.'],
        ['Could I use another sign at the ends?', 'Then that one could not be in the text. The trouble only moves.'],
        ['What did the knock do?', 'It meant nothing itself. It only said: take the next thing in the other way.'],
        ['What can be the knock on a keyboard?', 'A sign that is rare in ordinary texts. The **backslash** `\\` was chosen. With the next character it is an **escape**.'],
      ],
    },
    { t: 'viz', algo: 'pl-text-escape', caption: 'A backslash and the character after it are kept as one.' },
    { t: 'syntax', id: 'escape', title: 'A path in a text' },
    {
      t: 'recipe',
      title: 'How to write any text',
      steps: [
        ['Put the text between quotes.', 'They show where it begins and ends. They are not part of it.'],
        ['Is there a quote inside? Put `\\` in front of it.', 'Otherwise the text ends there.'],
        ['A new line or a tab? Write `\\n` or `\\t`.', 'You can’t see them, so they need a form you can type.'],
        ['A real backslash? Write two.', 'The first one gives the second its plain meaning.'],
      ],
    },
    { t: 'lab', id: 'count-escape', title: 'How long?', ask: { q: 'What is printed?', options: ['4', '3', '2', '5'], answer: 1, miss: ['The backslash and the t together are one character.', '', 'The tab in the middle counts too.', 'The quotes don\'t belong to the text.'], why: 'a, one tab, b. The backslash and the t are kept as a single character.' } },
    {
      t: 'worked',
      title: 'Four typed, three kept',
      goal: 'Count what is kept, not what was typed.',
      lab: 'count-escape',
      rows: [
        { do: 'Four characters are typed between the quotes: a, `\\`, t, b.' },
        { do: '`\\` and t belong together. They are one character, a tab.' },
        { do: 'So a, the tab and b are kept.', out: '3' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A path on Windows',
          ask: 'You write `"C:\\new"` for a folder. What is printed?',
          work: ['`\\n` belongs together: it is a new line.', 'So `C:` is printed, then a new line, then `ew`.', 'For a real backslash, write two: `"C:\\\\new"`.'],
          answer: 'Two lines, and no folder. The knock was heard, although you didn’t mean one.',
        },
        {
          title: 'Count what is kept',
          ask: 'How many characters are kept for `"\\"Hi\\""`?',
          work: ['The outer quotes only mark the ends.', '`\\"` is one character. H and i are two more. Then `\\"` again.'],
          answer: '4: a quote, H, i, a quote. Eight signs were typed.',
        },
        {
          title: 'Quotes with nothing between them',
          ask: 'How long is the text `""`?',
          work: ['The first quote opens the text.', 'The second closes it at once.'],
          answer: '0. It is a real text, called the empty text. It is only very short.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Folders on Windows', 'You type `C:\\\\temp` in the code, and the text is `C:\\temp`.'],
        ['Data sent over the web', 'JSON, the usual form for it, writes a quote inside a text as `\\"` too.'],
      ],
      avoid: [
        { any: 'A long text full of quotes. Keep it in a file, where nothing needs a backslash.', python: 'A text full of backslashes. An r in front, as in `r"C:\\temp"`, keeps everything as typed.', go: 'A text full of backslashes. Go keeps everything between back quotes as typed.', rust: 'A text full of backslashes. An r in front, as in `r"C:\\temp"`, keeps everything as typed.', cpp: 'A text full of backslashes. `R"(C:\\temp)"` keeps everything as typed.' },
      ],
    },
    { t: 'breakit', id: 'path', title: 'A folder called notes', say: 'It should print D:\\notes, on one line.' },
    {
      t: 'recap',
      mistakes: [
        ['Expecting to see `\\n` on the screen.', 'You see a new line instead.', 'To show the two signs, write `\\\\n`.'],
        ['Writing `/n` for a new line.', '`/n` is printed as it stands.', 'The mark is the backslash, `\\`.'],
      ],
      points: [
        'Quotes mark the ends of a text.',
        'A backslash changes the meaning of the next character.',
        'The two count as one character.',
        'Two backslashes make one.',
      ],
    },
    {
      t: 'make',
      id: 'quoted',
      title: 'A path in quotes',
      task: 'Print the path of the folder that comes in, with its backslash and with the quotes: `"C:\\temp"` for temp.',
      tests: [
        { input: 'temp\n', output: '"C:\\temp"\n' },
        { input: 'notes\n', output: '"C:\\notes"\n' },
        { input: 'new\n', output: '"C:\\new"\n' },
      ],
      hints: ['Two things need a backslash in front: the quote and the backslash itself.', 'Each quote you want to see is typed as \\".', 'Start the text with \\"C:\\\\ and end it with \\".'],
      slips: [
        { id: 'bare', out: ['C:\\temp\n', 'C:\\notes\n', 'C:\\new\n'], say: 'The path is right. The quotes around it are missing.' },
        { id: 'joined', out: ['"C:temp"\n', '"C:notes"\n', '"C:new"\n'], say: 'The backslash is gone. To see one, type two.' },
        { id: 'slash', out: ['"C:/temp"\n', '"C:/notes"\n', '"C:/new"\n'], say: 'That is the other slash. The path needs a backslash, and one alone does something special.' },
        { id: 'two', out: ['"C:\\\\temp"\n', '"C:\\\\notes"\n', '"C:\\\\new"\n'], say: 'Two backslashes come out, and one is wanted. How many do you type to see one?' },
      ],
    },
    {
      t: 'bridge',
      id: 'literals',
      title: 'Writing text in another language',
      rows: [
        { id: 'quote', name: 'A quote inside' },
        { id: 'back', name: 'A backslash' },
        { id: 'raw', name: 'Raw: nothing special' },
        { id: 'many', name: 'Several lines' },
      ],
    },
    { t: 'check', ids: ['pt-lit-count', 'pt-lit-end', 'pt-lit-match'] },
    {
      t: 'deeper',
      title: 'Any character, by its number',
      blocks: [
        { t: 'only', langs: ['java', 'js', 'python', 'go', 'c', 'cpp'], blocks: [{ t: 'md', md: '`"\\u20B9"` is ₹: a backslash, a u and the four hex digits of its code. It helps when your keyboard doesn\'t have the character.' }] },
        { t: 'only', langs: ['rust'], blocks: [{ t: 'md', md: '`"\\u{20B9}"` is ₹: the hex code goes in curly brackets. A raw text that contains quotes is written `r#"say "hi""#`.' }] },
        { t: 'only', langs: ['python'], blocks: [{ t: 'md', md: 'An unknown pair such as `"\\d"` keeps its backslash, but newer versions warn about it. Write `"\\\\d"` or `r"\\d"`.' }] },
        { t: 'only', langs: ['java'], blocks: [{ t: 'md', md: 'A text block starts with `"""` and a new line. The spaces that all its lines share are removed.' }] },
      ],
    },
  ],
}

const joining: Page = {
  id: 'joining',
  title: 'Put pieces together',
  summary: 'Join texts, and drop numbers into them.',
  blocks: [
    {
      t: 'start',
      title: 'One sentence for 300 people',
      scene: '“Asha scored 92 of 100.” A school prints this line for 300 students. Only the name and the marks change. Who would write 300 lines by hand?',
      before: 'You could print the line in pieces: a name, some words, a number, more words.',
      trouble: 'That is four steps for one line, and a space is soon forgotten: `Ashascored 92`.',
      idea: 'Write the sentence once, with **gaps**. The values go into the gaps, and a number becomes text on the way.',
      like: [
        ['form', 'The printed form', 'the text with **gaps**'],
        ['pencil', 'Filling in name and marks', 'the **values**'],
        ['link', 'Gluing two strips of paper', '**joining** two texts'],
      ],
    },
    { t: 'viz', algo: 'pl-text-story-forms', caption: 'Six gaps are filled. The words between them are never written again.' },
    {
      t: 'reason',
      steps: [
        ['What is the same in all 300 sentences?', 'The words “scored” and “of 100”, the spaces and the full stop. Only two things change.'],
        ['Then what do I have to write each time?', 'Those two. The rest can be there already, printed once.'],
        ['How do I show where they belong?', 'With a gap in the sentence. I see the whole line, and where the name will stand.'],
        ['The marks are a number. Can a number stand in a text?', 'Not as it is. 92 is an amount; on paper I need the two characters 9 and 2. It has to become text first.'],
        ['What is this called?', 'Putting texts side by side is **joining**. A sentence with gaps that are filled is **formatting**.'],
      ],
    },
    { t: 'viz', algo: 'pl-text-join', caption: 'A number has to become text before it can be joined to one.' },
    { t: 'syntax', id: 'template', title: 'A text with gaps' },
    {
      t: 'recipe',
      title: 'How to build a sentence from pieces',
      steps: [
        ['Write the sentence as it should look.', 'The spaces and the full stop are then in their places.'],
        ['Put a gap where something changes.', 'Everything else is typed only once.'],
        ['Give each gap its value.', 'The computer doesn’t notice when name and marks change places.'],
        ['Try it with a short value and a long one.', 'A missing space shows at once.'],
      ],
    },
    { t: 'lab', id: 'one-two', title: 'One and two', ask: { q: 'Look at the quotes. What is printed?', options: ['3', 'An error', '1 2', '12'], answer: 3, miss: ['They would have to be numbers first.', 'Two texts can always be put together.', 'Nothing puts a space between them.', ''], why: 'The quotes make them texts, so they are put side by side. Nothing is added up.' } },
    {
      t: 'worked',
      title: 'Why it is 12 and not 3',
      goal: 'Both values are in quotes. Watch what that does.',
      lab: 'one-two',
      rows: [
        { do: 'a holds a text: the character 1.', now: { a: '1' } },
        { do: 'b holds a text too.', now: { a: '1', b: '2' } },
        { do: 'Two texts are put side by side. Nobody adds them up.', now: { a: '1', b: '2' }, out: '12' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A file name',
          ask: 'You want `photo_7.jpg` from the word `photo`, the number 7 and the ending `jpg`. Which pieces do you join?',
          work: ['`photo`, then your own `_`.', 'Then 7 as text, then your own `.`, then `jpg`.'],
          answer: 'Five pieces. The `_` and the `.` are easily forgotten, because they are nobody’s value.',
        },
        {
          title: '5 and 5',
          ask: 'What do you get for the numbers 5 and 5, and for the texts `"5"` and `"5"`, when you put them together?',
          work: ['Numbers are added: 10.', 'Texts are put side by side: 55.'],
          answer: '10 and `55`. What you keep decides what “together” means.',
        },
        {
          title: 'Joining nothing',
          ask: 'What is `Asha` joined with an empty text?',
          work: ['Everything of the first text is taken.', 'Then nothing is added behind it.'],
          answer: '`Asha`. The empty text is for joining what 0 is for adding.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Bills and messages', 'One sentence with gaps is filled in again for every customer.'],
        ['Names of files', '`report-2026-12.pdf`: the year and the month go into gaps.'],
      ],
      avoid: [
        'Commands for a database, with a gap for what a user typed. The typed signs can turn it into another command.',
      ],
    },
    { t: 'breakit', id: 'total', title: 'Total: 7', say: 'It should print "Total: 7".' },
    {
      t: 'recap',
      mistakes: [
        ['Forgetting the spaces between the pieces.', '`Asha92`', 'Put the space into your own piece of text.'],
        ['Expecting a finished text to follow a later change.', 'The mark is now 95, and the sentence still says 92.', 'Build the sentence again after the change.'],
      ],
      points: [
        'One sentence with gaps, filled as often as you like.',
        'A number has to become text before it is joined.',
        'Texts are put side by side, not added up.',
        'No space comes by itself.',
      ],
    },
    { t: 'arrange', id: 'build', title: 'Piece by piece', goal: 'Start with "Asha" and build "Asha: 92".' },
    {
      t: 'make',
      id: 'report',
      title: 'A line of a report',
      task: 'Use the three variables to print a line of a report: `Asha scored 37 of 40`.',
      tests: [
        { input: 'Asha 37 40\n', output: 'Asha scored 37 of 40\n' },
        { input: 'Kabir 8 10\n', output: 'Kabir scored 8 of 10\n' },
        { input: 'Zoya 25 30\n', output: 'Zoya scored 25 of 30\n' },
      ],
      hints: ['Write the sentence, with a gap for each variable.', 'Mind the spaces around the words.', 'The syntax card shows a text with two gaps. You need three.'],
      slips: [
        { id: 'glued', out: ['Ashascored37of40\n', 'Kabirscored8of10\n', 'Zoyascored25of30\n'], say: 'The spaces are part of the text too. Put them around the words.' },
        { id: 'swapped', out: ['Asha scored 40 of 37\n', 'Kabir scored 10 of 8\n', 'Zoya scored 30 of 25\n'], say: 'Two gaps changed places: the larger number is the total.' },
      ],
    },
    {
      t: 'bridge',
      id: 'joining',
      title: 'Joining in another language',
      rows: [
        { id: 'join', name: 'Text and text' },
        { id: 'number', name: 'Number to text' },
        { id: 'template', name: 'With gaps' },
      ],
    },
    { t: 'check', ids: ['pt-join-plus', 'pt-join-space', 'pt-join-gap'] },
    {
      t: 'deeper',
      title: 'Widths and decimals in a gap',
      blocks: [
        { t: 'only', langs: ['c', 'java', 'go'], blocks: [{ t: 'md', md: 'A gap can say how wide it is: `%5d` puts a number at the right end of 5 places, `%-8s` a text at the left end of 8, and `%.1f` shows one decimal. To print a % sign, type `%%`.' }] },
        { t: 'only', langs: ['python', 'rust', 'cpp'], blocks: [{ t: 'md', md: 'After a colon, a gap can say how wide it is: `{:>5}` puts a value at the right end of 5 places, `{:<8}` at the left end of 8, and `{:.1f}` shows one decimal (in Rust `{:.1}`).' }] },
        { t: 'only', langs: ['js'], blocks: [{ t: 'md', md: '`String(n).padStart(5)` puts a value at the right end of 5 places, and `padEnd(8)` at the left end of 8.' }] },
        { t: 'only', langs: ['c'], blocks: [{ t: 'md', md: '`strcat` and `sprintf` write past the end if the array is too small, a classic security hole. `snprintf` never writes more than the size you give it.' }] },
      ],
    },
  ],
}

const changing: Page = {
  id: 'changing',
  title: 'Change and compare',
  summary: 'Can a text change? And when are two texts the same?',
  blocks: [
    {
      t: 'start',
      title: 'Correct the card, or print a new one?',
      scene: 'A wedding card is printed, and one letter in a name is wrong. Do you scratch it out on every card, or print them again?',
      before: 'You could change the one letter in its place.',
      trouble: { any: 'The same text may stand in other parts of the program. All of them would change without knowing.', c: 'A text between quotes in the code belongs to the program itself. It can’t be changed.', cpp: 'A text between quotes in the code belongs to the program itself. It can’t be changed.', rust: 'A text between quotes in the code belongs to the program itself. It can’t be changed.' },
      idea: { any: 'A text **never changes**. To correct it, make a new text from the old one, and keep that.', c: 'Copy the text into a variable of **your own**. There you may change any letter.', cpp: 'Copy the text into a variable of **your own**. There you may change any letter.', rust: 'Copy the text into a variable of **your own**. There you may change any letter.' },
      like: [
        ['card', 'The printed card', { any: 'a **text**, once it is made', c: 'a text **in quotes** in the code', cpp: 'a text **in quotes** in the code', rust: 'a text **in quotes** in the code' }],
        ['printer', 'Printing a corrected card', { any: 'making a **new text**', c: 'changing a **copy of your own**', cpp: 'changing a **copy of your own**', rust: 'changing a **copy of your own**' }],
        ['search', 'Reading two cards letter by letter', '**comparing** two texts'],
      ],
    },
    { t: 'viz', algo: 'pl-text-story-card', caption: 'The first card still exists. That is why the new one has to be sent.' },
    {
      t: 'reason',
      steps: [
        ['What is wrong on the card?', 'One letter. The other four are fine.'],
        ['Why not change just that one?', { any: 'Others may hold the same card. If mine changed, theirs would too, and nobody told them.', c: 'The card is printed. In a program, a text in quotes is printed too: it is part of the program itself.', cpp: 'The card is printed. In a program, a text in quotes is printed too: it is part of the program itself.', rust: 'The card is printed. In a program, a text in quotes is printed too: it is part of the program itself.' }],
        ['What can I do instead?', { any: 'Make a second one: the part before, the right letter, the part after.', c: 'Take a copy that is mine alone. There I may change what I like.', cpp: 'Take a copy that is mine alone. There I may change what I like.', rust: 'Take a copy that is mine alone. There I may change what I like.' }],
        ['How do I know whether two cards say the same?', 'I read them letter by letter. At the first difference I know: they are not the same.'],
        ['And which of two names comes first in a list?', 'The same walk. The first letter that differs decides, by its code.'],
        ['What is the word for a text that can’t change?', { any: '**Immutable**. You work with new texts, and compare them by their letters.', c: '**Immutable**, or read-only. A text in quotes is; your own copy is not.', cpp: '**Immutable**, or read-only. A text in quotes is; your own copy is not.', rust: '**Immutable**, or read-only. A text in quotes is; your own `String` can change.' }],
      ],
    },
    { t: 'viz', algo: 'pl-text-change', caption: 'In Java, Python, JavaScript and Go a text never changes. In C, C++ and Rust your own can.' },
    { t: 'syntax', id: 'equal', title: 'Are they the same?' },
    {
      t: 'recipe',
      title: 'How to change a text, and how to compare two',
      steps: [
        [{ any: 'Build the new text from the parts you keep and the new letter.', c: 'Put the text into a variable of your own, and change the letter there.', cpp: 'Put the text into a variable of your own, and change the letter there.', rust: 'Put the text into a variable of your own, and change the letter there.' }, { any: 'The old text stays as it is.', c: 'The one in quotes stays as it is.', cpp: 'The one in quotes stays as it is.', rust: 'The one in quotes stays as it is.' }],
        [{ any: 'Store the new text under a name.', c: 'Check that the place you change exists.', cpp: 'Check that the place you change exists.', rust: 'Check that the place you change exists.' }, { any: 'If you don’t, it is lost at once.', c: 'Past the end you write over something else, and nobody warns you.', cpp: 'Past the end you write over something else, and nobody warns you.', rust: 'Past the end the program stops with an error.' }],
        [{ any: 'Compare with `==`: are all letters the same?', java: 'Compare with `equals`: are all letters the same?', c: 'Compare with `strcmp`: are all letters the same?', js: 'Compare with `===`: are all letters the same?' }, { any: 'It looks at the letters, not at the names of the variables.', java: '`==` asks whether it is the same object, not the same letters.', c: '`==` asks whether they lie at the same place in memory.' }],
        ['Before you sort names, make all letters small.', 'Capitals have smaller codes, so `Zebra` comes before `apple`.'],
      ],
    },
    {
      t: 'lab',
      id: 'zebra',
      title: 'Does Zebra come before apple?',
      ask: { q: 'What is printed?', options: ['false', 'true'], answer: 1, miss: ['In a dictionary, yes. Here Z comes before every small letter.', ''], why: 'Letters are compared by their codes, and every capital letter comes before every small one.' },
    },
    {
      t: 'worked',
      title: 'Z against a',
      goal: 'Which comes first, `Zebra` or `apple`?',
      lab: 'zebra',
      rows: [
        { do: 'Look at the first letters only: Z and a.' },
        { do: 'Their codes are 90 and 97.' },
        { do: '90 is smaller, so `Zebra` comes first. The other letters don’t matter any more.', out: { any: 'true', python: 'True', c: '1' } },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Where the difference is',
          ask: 'Which comes first, `car` or `cat`? And how many letters did you have to look at?',
          work: ['c and c: the same. a and a: the same.', 'r and t: r has the smaller code.'],
          answer: '`car`, after three letters. Equal beginnings decide nothing.',
        },
        {
          title: 'One word inside the other',
          ask: 'Which comes first, `sun` or `sunday`?',
          work: ['s, u and n are the same.', 'Now `sun` is over, and `sunday` still has letters.'],
          answer: '`sun`. Whoever ends first comes first, as in a dictionary.',
        },
        {
          title: '10 before 9?',
          ask: 'Two texts, `"10"` and `"9"`. Which comes first?',
          work: ['Compare the first characters: 1 and 9.', '1 has the smaller code, and the rest is never looked at.'],
          answer: '`"10"`. As texts they are sorted by characters, not by size. Turn them into numbers first.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Answers people type', '“Yes ”, “YES” and “yes” mean the same. Take off the spaces, make the letters small, then compare.'],
        ['Lists of names', 'Compare in small letters, and `ravi` stands beside `Ravi`.'],
      ],
      avoid: [
        'Lists for readers in other languages. Their alphabets have an order of their own, which codes don’t follow.',
      ],
    },
    { t: 'breakit', id: 'classic', title: 'The classic mistake', say: 'Every language has one with texts. This is yours.' },
    {
      t: 'recap',
      mistakes: [
        [{ any: 'Making a new text and not storing it.', c: 'Changing a letter past the end of the text.', cpp: 'Changing a letter past the end of the text.', rust: 'Changing a letter past the end of the text.' }, { any: 'The old text is printed.', c: 'No warning, and another value may be wrong.', cpp: 'No warning, and another value may be wrong.', rust: 'The program stops.' }, { any: 'Give the new text a name.', c: 'Compare the place with the length first.', cpp: 'Compare the place with the length first.', rust: 'Compare the place with the length first.' }],
        ['Comparing `Yes` with `yes`.', 'They are not equal, and a right answer is refused.', 'Make both small first.'],
      ],
      points: [
        { any: 'A text never changes. You make a new one.', c: 'You can change a text of your own, not one in quotes.', cpp: 'You can change a text of your own, not one in quotes.', rust: 'You can change a text of your own, not one in quotes.' },
        'Equal means: every letter is the same.',
        'The order follows the codes, so capitals come first.',
        'Small letters first, then compare or sort.',
      ],
    },
    {
      t: 'make',
      id: 'hat',
      title: 'From cat to hat',
      task: 'Change the first letter of the text to h and print the result: cat becomes `hat`.',
      tests: [
        { input: 'cat\n', output: 'hat\n' },
        { input: 'mat\n', output: 'hat\n' },
        { input: 'big\n', output: 'hig\n' },
      ],
      hints: ['Counting starts at 0, so the first letter is at place 0.', 'The animation turns cat into bat. What would you change in its program?', 'Can your text change? Then store a new first letter. If not, join `h` and the rest into a new text.'],
      slips: [
        { id: 'kept', out: ['hcat\n', 'hmat\n', 'hbig\n'], say: 'The old first letter is still there. It has to go.' },
        { id: 'second', out: ['cht\n', 'mht\n', 'bhg\n'], say: 'Counting starts at 0. You changed place 1.' },
      ],
    },
    {
      t: 'bridge',
      id: 'changing',
      title: 'Change and compare in another language',
      rows: [
        { id: 'same', name: 'The same text?' },
        { id: 'order', name: 'Which comes first?' },
        { id: 'change', name: 'c becomes b' },
        { id: 'upper', name: 'In capitals' },
      ],
    },
    { t: 'check', ids: ['pt-chg-still', 'pt-chg-order', 'pt-chg-same'] },
    {
      t: 'deeper',
      title: 'Why texts stay the same, and our sources',
      blocks: [
        { t: 'only', langs: ['java', 'python', 'js', 'go'], blocks: [{ t: 'md', md: 'A text that never changes can be shared by the whole program without a surprise. The price: joining one letter at a time, thousands of times, copies the text again and again. "Working with strings" shows the tool for that.' }] },
        { t: 'only', langs: ['java'], blocks: [{ t: 'md', md: 'Two equal texts written directly in the program are often the same object, so `==` seems to work, until a text comes from somewhere else.' }] },
        { t: 'only', langs: ['c'], blocks: [{ t: 'md', md: '`char s[] = "cat"` is your own copy, and you may change it. `const char *s = "cat"` points at the original, and changing that is undefined behaviour.' }] },
        { t: 'only', langs: ['js'], blocks: [{ t: 'md', md: 'In strict mode (modules and classes), `s[0] = "b"` throws a TypeError instead of being ignored.' }] },
        {
          t: 'md',
          md: `**Sources** for this topic, explained in our own words:

- Kernighan & Ritchie, *The C Programming Language* (2e), ch. 1.9, 5.5 and B3. Stroustrup, *A Tour of C++* (3e), ch. 10. Bloch, *Effective Java* (3e), item 63. Ramalho, *Fluent Python* (2e), ch. 4. Flanagan, *JavaScript: The Definitive Guide* (7e), ch. 3.3. Donovan & Kernighan, *The Go Programming Language*, ch. 3.5. Klabnik & Nichols, *The Rust Programming Language*, ch. 8.2.
- Official: the Unicode Standard (ch. 2 and 3) and RFC 3629 (UTF-8), the C17 standard (6.4.5, 7.24), the Java API (String), the Python Library Reference (str), ECMAScript (the String type), the Go specification (string types) and the Rust standard library (String).`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [chars, unicode, literals, joining, changing]
