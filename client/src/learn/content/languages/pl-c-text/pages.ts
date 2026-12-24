import type { Page } from '@/learn/types'

/* Text in C: the end mark, copying, comparing, testing characters, cutting. The C is in in/c.ts. */

const end: Page = {
  id: 'end',
  title: 'The zero at the end',
  summary: 'A text stops where its 0 is.',
  blocks: [
    { t: 'viz', algo: 'pl-c-txt-len', caption: '`\\0` is one character, the end mark. Every text function looks for it.' },
    { t: 'syntax', id: 'end', title: 'Letters, and one place more' },
    {
      t: 'lab',
      id: 'cut',
      title: 'A zero in the middle',
      ask: {
        q: 'Place 6 held the space. Now it holds an end mark. What is printed?',
        options: ['masala 11', 'masala 6', 'masala chai 6'],
        miss: ['strlen stops at the first end mark too.', '', 'printf stops at the first end mark, so chai is not shown.'],
        answer: 1,
        why: 'chai is still in memory, but every function stops before it.',
      },
    },
    { t: 'breakit', id: 'by-hand', title: 'Copy letter by letter', say: 'It should print cat.' },
    { t: 'arrange', id: 'trim', title: 'Calm down', goal: 'Take every ! off the end. It prints wow.' },
    {
      t: 'make',
      id: 'first-word',
      title: 'The first word',
      task: 'Keep only the first word of the line. Print it, and how many letters it has.',
      tests: [
        { input: 'masala chai\n', output: 'masala 6\n' },
        { input: 'tea\n', output: 'tea 3\n' },
        { input: 'a b c\n', output: 'a 1\n' },
      ],
      hints: ['Walk along s until you meet a space or the end mark.', 'Writing `\'\\0\'` over the space ends the text there.', 'Then `strlen(s)` counts only the first word.'],
      slips: [
        { id: 'last-space', out: ['masala 6\n', 'tea 3\n', 'a b 3\n'], say: 'With three words, two are left. Your cut is at the last space. Which one should it be?' },
        { id: 'not-cut', out: ['masala chai 6\n', 'tea 3\n', 'a b c 1\n'], say: 'The number is right, but the whole line is still printed. What makes printf stop earlier?' },
        { id: 'too-early', out: ['masala 11\n', 'tea 3\n', 'a 5\n'], say: 'The word is right, the number is that of the whole line. When do you count?' },
      ],
    },
    { t: 'check', ids: ['ctx-end-room', 'ctx-end-size', 'ctx-end-empty'] },
    {
      t: 'deeper',
      title: 'Why a zero, and what it costs',
      blocks: [
        {
          t: 'md',
          md: `Other languages keep the length beside the letters. C keeps only the letters, so \`strlen\` has to walk to the end each time. In \`for (i = 0; i < strlen(s); i++)\` that walk may happen on every pass. Count once, before the loop.

\`'\\0'\` is the number 0. \`'0'\` is the digit, number 48. And \`"a"\` is two characters, while \`'a'\` is one.

A text without its end mark is not a text. Give one to \`printf\` and it reads on through memory until a 0 turns up by chance.

Read more: Kernighan and Ritchie, *The C Programming Language*, 5.5. King, *C Programming: A Modern Approach*, chapter 13. [strlen](https://en.cppreference.com/w/c/string/byte/strlen) on cppreference.`,
        },
      ],
    },
  ],
}

const copy: Page = {
  id: 'copy',
  title: 'Copying needs room',
  summary: 'You bring the room, and you check it.',
  blocks: [
    { t: 'viz', algo: 'pl-c-txt-copy', caption: 'The end mark is copied too. What stands behind it does not matter any more.' },
    { t: 'syntax', id: 'copy', title: 'With and without a limit' },
    {
      t: 'lab',
      id: 'badge',
      title: 'A long name on a short badge',
      ask: {
        q: 'badge has room for 6 characters. What is printed?',
        options: ['Lakshm 6', 'Laksh 5', 'Laksh 7'],
        miss: ['One of the six places is needed for the end mark.', 'The number is the length it wanted, not the length it got.', ''],
        answer: 2,
        why: 'Five letters and the end mark fit. snprintf hands back how long the full text is.',
      },
    },
    { t: 'breakit', id: 'seat', title: 'A seat for Asha', say: 'It should print seat A12.' },
    {
      t: 'make',
      id: 'label',
      title: 'Print a label',
      task: 'Put `first last` into label, which has room for 12 characters. Print it. If something was cut off, print `cut` on the next line.',
      tests: [
        { input: 'Asha Rao\n', output: 'Asha Rao\n' },
        { input: 'Lakshmi Narayan\n', output: 'Lakshmi Nar\ncut\n' },
        { input: 'Ravi Sharma\n', output: 'Ravi Sharma\n' },
        { input: 'Meena Kapoor\n', output: 'Meena Kapoo\ncut\n' },
      ],
      hints: ['`snprintf(label, sizeof label, "%s %s", first, last)`', 'Keep what it returns: the length of the full text.', 'The text fits only if that length is smaller than 12.'],
      slips: [
        { id: 'one-late', out: ['Asha Rao\n', 'Lakshmi Nar\ncut\n', 'Ravi Sharma\n', 'Meena Kapoo\n'], say: 'Meena Kapoor lost a letter and nobody said so. Do 12 letters fit into 12 places?' },
        { id: 'one-early', out: ['Asha Rao\n', 'Lakshmi Nar\ncut\n', 'Ravi Sharma\ncut\n', 'Meena Kapoo\ncut\n'], say: 'Ravi Sharma is complete, but you say it was cut. 11 letters and the end mark do fit.' },
      ],
    },
    { t: 'check', ids: ['ctx-cp-room', 'ctx-cp-equal', 'ctx-cp-return'] },
    {
      t: 'deeper',
      title: 'The other copy functions',
      blocks: [
        {
          t: 'md',
          md: `| Function | Good for | Watch out |
|---|---|---|
| \`strcpy\` | a text that surely fits | no limit at all |
| \`snprintf\` | building a text with a limit | slower than a plain copy |
| \`memcpy\` | a known number of bytes | the two places must not overlap |
| \`memmove\` | the same, and they may overlap | |
| \`strncpy\` | old fixed-size records | **may leave out the end mark** |

Writing past the end of an array is called a *buffer overflow*. For decades it has been one of the most used ways to break into programs. That is why \`gets\`, which had no limit, was taken out of C in 2011.

Read more: King, chapter 13. SEI CERT C, [STR31-C](https://wiki.sei.cmu.edu/confluence/display/c/STR31-C.+Guarantee+that+storage+for+strings+has+sufficient+space+for+character+data+and+the+null+terminator). [snprintf](https://en.cppreference.com/w/c/io/fprintf) on cppreference.`,
        },
      ],
    },
  ],
}

const compare: Page = {
  id: 'compare',
  title: 'Same text, or same place?',
  summary: '== compares places. strcmp compares letters.',
  blocks: [
    { t: 'viz', algo: 'pl-c-txt-cmp', caption: 'Try two equal words, or tea and teapot.' },
    { t: 'syntax', id: 'compare', title: 'Three answers in one number' },
    {
      t: 'lab',
      id: 'two-teas',
      title: 'Two cups of tea',
      ask: {
        q: 'Two arrays hold the same letters. What is printed?',
        options: ['1 1', '0 0', '0 1'],
        miss: ['== on pointers asks whether they point to the same place.', 'strcmp gives 0 for equal texts, and 0 == 0 is true.', ''],
        answer: 2,
        why: 'Two places, so == says no. The same letters, so strcmp gives 0.',
      },
    },
    { t: 'breakit', id: 'door', title: 'The word at the door', say: 'The word is right, so it should print come in.' },
    {
      t: 'make',
      id: 'first-name',
      title: 'First in the alphabet',
      task: 'Read words until there are none left. Print the one that comes first in the alphabet.',
      tests: [
        { input: 'ravi asha meena\n', output: 'asha\n' },
        { input: 'zoya\n', output: 'zoya\n' },
        { input: 'kiwi fig apple lemon\n', output: 'apple\n' },
      ],
      hints: ['Keep the best word so far in an array of its own.', '`strcmp(word, best) < 0` says that word comes before best.', 'Keep it with `strcpy(best, word)`.'],
      slips: [
        { id: 'largest', out: ['ravi\n', 'zoya\n', 'lemon\n'], say: 'That is the last one in the alphabet. When is strcmp(word, best) below 0?' },
        { id: 'same-place', out: ['meena\n', 'zoya\n', 'lemon\n'], say: 'Always the last word that was read. best only points to word, and word is written over each time.' },
      ],
    },
    { t: 'check', ids: ['ctx-cm-sign', 'ctx-cm-prefix', 'ctx-cm-if'] },
    {
      t: 'deeper',
      title: 'The alphabet of strcmp',
      blocks: [
        {
          t: 'md',
          md: `strcmp compares the **numbers** of the characters. Capitals are 65 to 90, small letters 97 to 122, so \`Zoya\` comes before \`asha\`, and \`10\` before \`9\`.

Only the sign counts. One library returns −6, another −1, for the same two words. Never write \`strcmp(a, b) == -1\`.

To ignore capitals, many systems have \`strcasecmp\`; it is in POSIX, not in the C standard. For the real order of a human language there is \`strcoll\`.

Read more: Kernighan and Ritchie, 5.5, where strcmp is written twice, once with an array and once with pointers. King, chapter 13. [strcmp](https://en.cppreference.com/w/c/string/byte/strcmp) on cppreference.`,
        },
      ],
    },
  ],
}

const ctype: Page = {
  id: 'ctype',
  title: 'What kind of character?',
  summary: 'Letter, digit, space: ask ctype.h.',
  blocks: [
    { t: 'viz', algo: 'pl-c-txt-kind' },
    { t: 'syntax', id: 'ctype', title: 'Ask, and change' },
    {
      t: 'lab',
      id: 'upper',
      title: 'A capital Q',
      ask: {
        q: 'The first toupper stands alone, the second is stored. What is printed?',
        options: ['Q Q', 'q Q', 'q q'],
        miss: ['The first call gives a Q, and nobody keeps it.', '', 'The second one is stored in c.'],
        answer: 1,
        why: 'toupper gets a copy of the character. The answer is what it returns.',
      },
    },
    { t: 'breakit', id: 'count', title: 'Count the letters', say: 'It should print 4 letters.' },
    { t: 'arrange', id: 'all-digits', title: 'Is it a year?', goal: 'all_digits says whether every character is a digit. It prints yes, then no.' },
    {
      t: 'make',
      id: 'title',
      title: 'Names on the board',
      task: 'Write every word of the line with a capital first and small letters after it.',
      tests: [
        { input: 'asha rao\n', output: 'Asha Rao\n' },
        { input: 'mUMBAI cENTRAL\n', output: 'Mumbai Central\n' },
        { input: 'platform no 4b\n', output: 'Platform No 4b\n' },
      ],
      hints: ['A letter starts a word if it is the first one, or a space stands before it.', 'Start of a word: `s[i] = toupper(c);` Otherwise `tolower`.', 'Digits and spaces need no special care: both functions leave them alone.'],
      slips: [
        { id: 'only-first', out: ['Asha rao\n', 'Mumbai central\n', 'Platform no 4b\n'], say: 'Only the first word got its capital. What stands before the first letter of the others?' },
        { id: 'rest-left', out: ['Asha Rao\n', 'MUMBAI CENTRAL\n', 'Platform No 4b\n'], say: 'The capitals are there, but so are all the old ones. What happens to the other letters?' },
      ],
    },
    { t: 'check', ids: ['ctx-ct-yes', 'ctx-ct-keep', 'ctx-ct-which'] },
    {
      t: 'deeper',
      title: 'Why the cast',
      blocks: [
        {
          t: 'md',
          md: `These functions take an \`int\` that must be 0 to 255, or \`EOF\`. On many machines a plain \`char\` can be negative: the bytes of \`é\` or \`न\` are. Handing over a negative number is undefined behaviour, so write \`isalpha((unsigned char)s[i])\`.

They look at **one byte**. A Hindi letter is three bytes in UTF-8, and \`isalpha\` knows nothing about it. For text in all languages, C programs use a library such as ICU.

Read more: SEI CERT C, [STR37-C](https://wiki.sei.cmu.edu/confluence/display/c/STR37-C.+Arguments+to+character-handling+functions+must+be+representable+as+an+unsigned+char). King, chapter 23. Kernighan and Ritchie, appendix B2. [ctype.h](https://en.cppreference.com/w/c/string/byte) on cppreference.`,
        },
      ],
    },
  ],
}

const tokens: Page = {
  id: 'tokens',
  title: 'strtok cuts with zeros',
  summary: 'It splits a text by changing it.',
  blocks: [
    { t: 'viz', algo: 'pl-c-txt-tok' },
    { t: 'syntax', id: 'tokens', title: 'The first call, and all the others' },
    {
      t: 'lab',
      id: 'gap',
      title: 'Two commas in a row',
      ask: {
        q: 'How many pieces does strtok find in a,,b?',
        options: ['3', '2', '1'],
        miss: ['The empty piece between the commas is not reported.', '', 'It goes on after the commas.'],
        answer: 1,
        why: 'Separators side by side count as one. If empty fields matter, strtok is the wrong tool.',
      },
    },
    { t: 'breakit', id: 'after', title: 'Count, then print', say: 'It should print 3 words in: we like chai.' },
    {
      t: 'make',
      id: 'sum',
      title: 'Add them up',
      task: 'The line is a sum such as `3+4+10`. Print what it makes.',
      tests: [
        { input: '3+4+10\n', output: '17\n' },
        { input: '5\n', output: '5\n' },
        { input: '100+20+3+1\n', output: '124\n' },
      ],
      hints: ['Cut at `"+"`.', '`atoi(piece)` turns a piece into a number.', 'The first call gets s, every later one gets NULL.'],
      slips: [
        { id: 'first-only', out: ['3\n', '5\n', '100\n'], say: 'Only the first number was added. How do you ask strtok for the next piece?' },
        { id: 'skips-first', out: ['14\n', '0\n', '24\n'], say: 'The first number is not in the sum. You asked for the next piece before using this one.' },
        { id: 'counts', out: ['3\n', '1\n', '4\n'], say: 'That is how many numbers there are. Add what each piece is worth.' },
      ],
    },
    { t: 'check', ids: ['ctx-tk-null', 'ctx-tk-literal', 'ctx-tk-after'] },
    {
      t: 'deeper',
      title: 'Where does it remember the place?',
      blocks: [
        {
          t: 'md',
          md: `strtok keeps its place in a hidden variable, and there is only one. Start on a second text and the first is forgotten, so two strtok loops inside each other do not work. POSIX has \`strtok_r\`, where you keep the place yourself.

It must be able to write into the text. A literal such as \`char *s = "a,b";\` may not be changed; use an array, \`char s[] = "a,b";\`.

To keep empty fields, look for each comma yourself with \`strchr\`, as in *Working with strings*.

Read more: King, chapter 23. Seacord, *Effective C*, chapter 7. [strtok](https://en.cppreference.com/w/c/string/byte/strtok) on cppreference.`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [end, copy, compare, ctype, tokens]
