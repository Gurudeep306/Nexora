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
    { t: 'viz', algo: 'pl-text-codes', caption: 'Type your own word, in English letters and digits. The next page has all the others.' },
    { t: 'syntax', id: 'code', title: 'The number behind a letter' },
    { t: 'md', md: 'The letters stand in order, and so do the digits: the character 7 comes 7 places after the character 0.' },
    {
      t: 'lab',
      id: 'two-on',
      title: 'Two letters on',
      ask: { q: 'What is printed?', options: ['A2', '67', 'C', 'B'], answer: 2, miss: ['The 2 is added to the code, not put beside the letter.', 'That is the code. The program turns it back into a letter.', '', 'B is one step on. This goes two.'], why: 'A is 65. Two more is 67, and 67 is the code of C.' },
    },
    { t: 'breakit', id: 'next-letter', title: 'The letter after A', say: 'It should print B.' },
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
  blocks: [
    { t: 'viz', algo: 'pl-text-utf8', caption: 'UTF-8 uses one byte for English letters and up to four for the rest.' },
    { t: 'syntax', id: 'length', title: 'Ask for the length' },
    { t: 'syntax', id: 'bytes', title: 'Count the bytes' },
    { t: 'lab', id: 'namaste', title: 'How long is नमस्ते?', ask: { q: 'What is printed?', options: ['6', '4', '18', '1'], answer: 0, miss: ['', 'On screen you see fewer shapes. Some are made of two characters.', 'That is how many bytes it takes.', 'It is one word, but the question is its length.'], why: 'It has 6 characters.' } },
    { t: 'breakit', id: 'face', title: 'One smile', say: 'One emoji, so the length should be 1.' },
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
    { t: 'viz', algo: 'pl-text-escape', caption: 'A backslash and the character after it are kept as one.' },
    { t: 'syntax', id: 'escape', title: 'A path in a text' },
    { t: 'lab', id: 'count-escape', title: 'How long?', ask: { q: 'What is printed?', options: ['4', '3', '2', '5'], answer: 1, miss: ['The backslash and the t together are one character.', '', 'The tab in the middle counts too.', 'The quotes don\'t belong to the text.'], why: 'a, one tab, b. The backslash and the t are kept as a single character.' } },
    { t: 'breakit', id: 'path', title: 'A folder called notes', say: 'It should print D:\\notes, on one line.' },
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
    { t: 'viz', algo: 'pl-text-join', caption: 'A number has to become text before it can be joined to one.' },
    { t: 'syntax', id: 'template', title: 'A text with gaps' },
    { t: 'lab', id: 'one-two', title: 'One and two', ask: { q: 'Look at the quotes. What is printed?', options: ['3', 'An error', '1 2', '12'], answer: 3, miss: ['They would have to be numbers first.', 'Two texts can always be put together.', 'Nothing puts a space between them.', ''], why: 'The quotes make them texts, so they are put side by side. Nothing is added up.' } },
    { t: 'breakit', id: 'total', title: 'Total: 7', say: 'It should print "Total: 7".' },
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
    { t: 'viz', algo: 'pl-text-change', caption: 'In Java, Python, JavaScript and Go a text never changes. In C, C++ and Rust your own can.' },
    { t: 'syntax', id: 'equal', title: 'Are they the same?' },
    {
      t: 'lab',
      id: 'zebra',
      title: 'Does Zebra come before apple?',
      ask: { q: 'What is printed?', options: ['false', 'true'], answer: 1, miss: ['In a dictionary, yes. Here Z comes before every small letter.', ''], why: 'Letters are compared by their codes, and every capital letter comes before every small one.' },
    },
    { t: 'breakit', id: 'classic', title: 'The classic mistake', say: 'Every language has one with texts. This is yours.' },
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
