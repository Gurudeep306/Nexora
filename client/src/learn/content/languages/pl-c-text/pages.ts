import type { Page } from '@/learn/types'

/* Text in C: the end mark, copying, comparing, testing characters, cutting. The C is in in/c.ts. */

const end: Page = {
  id: 'end',
  title: 'The zero at the end',
  summary: 'A text stops where its 0 is.',
  blocks: [
    {
      t: 'opening',
      title: 'What this part is for',
      points: [
        ['wrench', 'Why C was made', 'Dennis Ritchie made it at Bell Labs in the early 1970s, to write the Unix system in something better than assembly.'],
        ['gauge', 'What it is good at', 'Little stands between your line and the machine. Operating systems, databases and small devices are written in it.'],
        ['eye', 'What is different', 'You see memory as it is: bytes in a row, each with an address. Other languages hide that.'],
        ['hand', 'What it asks of you', 'It does what you say and rarely checks. You keep count of the room, the ends and the memory you borrow.'],
        ['languages', 'What you take with you', 'The usual Python is written in C, and many languages call C libraries. After this part you know what happens underneath.'],
      ],
      stops: [
        ['Text: string.h and ctype', 'You can copy, compare, test and cut text without writing past its end.'],
        ['Files with stdio', 'You can keep data in a file and say what went wrong.'],
        ['Sorting and searching', 'You can sort anything by handing over a function.'],
        ['Maths, limits, time and random', 'You know where numbers end, and how to turn text into numbers safely.'],
        ['Struct layout and padding', 'You can say how many bytes a record takes, and why.'],
        ['Unions, enums and typedef', 'You can let one place hold several types, and always know which.'],
        ['Records that point to records', 'You can build a list and a tree by hand.'],
        ['Object style in C', 'You can hide the inside of a type behind its functions.'],
        ['Pointers', 'You can follow an address, and move along with it.'],
        ['Dynamic memory in C and C++', 'You can ask for memory, give it back, and find what was lost.'],
        ['Preprocessor, headers and make', 'You can build one program from many files.'],
        ['Undefined behaviour', 'You can spot the lines that C makes no promise about, and let tools find them.'],
      ],
    },
    {
      t: 'start',
      title: 'Why a text needs an end mark',
      scene: 'A long train passes in the dark. How do you know that it has passed completely? The last coach carries a mark that no other coach has.',
      before: 'BCPL, an ancestor of C, kept the number of letters in front of each text, in one small slot.',
      trouble: 'The slot had 8 or 9 bits, so a text could not be longer than it could count.',
      idea: 'Put a special character behind the last letter. Whoever reads the text stops **at the mark**.',
      like: [
        ['train', 'The coaches, one after the other', 'the **letters** in an array'],
        ['flag', 'The mark on the last coach', '`\'\\0\'`, the end mark'],
        ['number', 'Counting coaches until the mark', '`strlen`'],
      ],
      but: 'A coach cannot vanish. A letter can: write the mark earlier, and the text ends there.',
      terms: [
        ['Character', 'One letter, digit, sign or space, stored as a small number.'],
        ['Array', 'Places side by side under one name, counted from 0.'],
        ['End mark', 'The character with the number 0, written `\'\\0\'`.'],
      ],
    },
    { t: 'viz', algo: 'pl-c-txt-story-train', caption: 'The problem itself. Try a train with no coach at all.' },
    {
      t: 'reason',
      steps: [
        ['What do I have, and what do I want to know?', 'Letters lying side by side in memory. I want to know how many belong to my word.'],
        ['Can I see where the word ends?', 'No. Memory never stops: behind my last letter lie other bytes, and they are numbers too.'],
        ['Can I write the length down somewhere?', 'Yes, but then I carry a second thing with every word, and it must be changed each time the word changes.'],
        ['Can the word itself tell me?', 'Only if something stands at its end that can never be a letter of it.'],
        ['Which character is never part of a text?', 'The one with the number 0. Put it behind the last letter: that is the **end mark**, `\\0`, and such an array is a **C string**.'],
      ],
    },
    { t: 'viz', algo: 'pl-c-txt-len', caption: '`\\0` is one character, the end mark. Every text function looks for it.' },
    { t: 'syntax', id: 'end', title: 'Letters, and one place more' },
    {
      t: 'recipe',
      title: 'How to handle a text, and why',
      steps: [
        ['Make the array one place larger than the longest text.', 'The end mark needs a place too.'],
        ['Walk while `s[i] != \'\\0\'`.', 'The size of the array does not tell how long the text is.'],
        ['When you build a text yourself, write the mark last.', 'Without it, every function reads on into whatever comes next.'],
        ['To shorten a text, write `\'\\0\'` earlier.', 'What stands behind it is ignored.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'A shorter word, step by step',
      goal: 'What does `strlen` do with `tea`? Count the letters, and see where it stops.',
      algo: 'pl-c-txt-len',
      input: { w: 'tea' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A number plate',
          ask: '`MH12` must fit into an array. How many places does it need at least?',
          work: [
            'The letters and digits: M, H, 1, 2. That is four.',
            'The end mark needs a place as well.',
            '4 + 1.',
          ],
          answer: '5. `char plate[5]` is just enough.',
        },
        {
          title: 'A name cut short',
          ask: '`char s[] = "Ravindra";` and then `s[4] = \'\\0\';`. What does `printf("%s", s)` show?',
          work: [
            'The places count from 0: R is 0, a is 1, v is 2, i is 3, n is 4.',
            'The n is written over by an end mark.',
            'printf stops there. `dra` still lies behind it.',
          ],
          answer: '`Ravi`. One character was enough to shorten the text.',
        },
        {
          title: 'The shortest word',
          ask: 'What does the walk of the animation do with a word of one letter?',
          algo: 'pl-c-txt-len',
          input: { w: 'a' },
          answer: 'One step, then the end mark. For `""` there would be no step at all, and strlen gives 0.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['The command line', '`main` gets every word you typed as a text with an end mark.'],
        ['Files and folders', 'The system takes the name in `fopen("a.txt", "r")` as a text that ends at its 0.'],
        ['Settings of the system', 'Each one is a text such as `HOME=/home/asha`, and `getenv` hands you a part of it.'],
      ],
      avoid: [
        'Pictures and sound may hold a 0 anywhere. Keep their length in a variable.',
      ],
    },
    { t: 'breakit', id: 'by-hand', title: 'Copy letter by letter', say: 'It should print cat.' },
    {
      t: 'recap',
      mistakes: [
        ['Making `char s[4]` for `chai`.', 'It may print chai and then rubbish.', 'Letters plus one: `char s[5]`.'],
        ["Writing `'0'` for the end mark.", 'The text goes on, with a digit 0 in it.', '`\'\\0\'` is the mark, `\'0\'` is a digit.'],
      ],
      points: [
        'A text is letters and then `\\0`.',
        'strlen counts the letters, not the mark.',
        'sizeof gives the room, strlen what is in use.',
        'The first mark ends the text, whatever stands behind it.',
      ],
    },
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
    {
      t: 'start',
      title: 'Before you pour, look at the glass',
      scene: 'You pour tea from a big pot into a small cup. The pot does not know how small the cup is. If you don’t stop, the table gets wet.',
      before: 'You could call `strcpy(to, from)` and trust that it fits.',
      trouble: 'One long name, and the letters go over whatever lies behind the array.',
      idea: 'C copies until the end mark and never asks how much fits. So **you** bring the room, and you say how large it is.',
      like: [
        ['cup', 'The cup and its size', '`to` and `sizeof to`'],
        ['water', 'The tea in the pot', '`from`, with its end mark'],
        ['hand', 'Stopping when the cup is full', '`snprintf`'],
      ],
      but: 'Spilled tea is seen at once. Letters past the end often go unnoticed until later.',
      terms: [
        ['Overflow', 'Writing past the end of an array, over whatever is there.'],
      ],
    },
    { t: 'viz', algo: 'pl-c-txt-story-tea', caption: 'Try a pot of 4 and a cup of 4, then one spoon more.' },
    {
      t: 'reason',
      steps: [
        ['What do I want?', 'The same letters in a second place, so that I can change one text and keep the other.'],
        ['Who makes the second place?', 'I do. An array has its size from the start, and copying does not make it larger.'],
        ['When does the copying stop?', 'At the end mark of the text I copy **from**. The array I copy **to** is never asked.'],
        ['What if the text is longer than my array?', 'The letters go on, over whatever lies behind it. No message, and perhaps no crash today.'],
        ['What is missing, then?', 'Somebody who counts the places. I know the size, so I hand it over with the text.'],
        ['Which function takes the size?', '`snprintf` does. It stops in time, writes the end mark, and says how long the full text is: a **copy with a limit**.'],
      ],
    },
    { t: 'viz', algo: 'pl-c-txt-copy', caption: 'The end mark is copied too. What stands behind it does not matter any more.' },
    { t: 'syntax', id: 'copy', title: 'With and without a limit' },
    {
      t: 'recipe',
      title: 'How to copy safely, and why',
      steps: [
        ['Decide where the copy lives, and how large it is.', '`=` cannot copy an array. The room has to be there first.'],
        ['Copy with `snprintf(to, sizeof to, "%s", from)`.', 'It knows the size, stops in time, and always writes the end mark.'],
        ['Compare what it returns with the size.', 'It tells you how long the full text is, so you see that something was cut.'],
        ['Decide what a cut means: a message, or more room.', 'A file name without its end is another file.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'A very short word, step by step',
      goal: 'Copy `ox` over `horse`, and look at what stays behind.',
      algo: 'pl-c-txt-copy',
      input: { w: 'ox' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A bus ticket',
          ask: 'The field for the stop has 10 places. Does `Shivajinagar` fit?',
          work: [
            'Count the letters: 12.',
            'With the end mark, 13 places are needed.',
            '13 is more than 10, so snprintf keeps 9 letters.',
          ],
          answer: 'No. The ticket says `Shivajina`, and snprintf returns 12.',
        },
        {
          title: 'Exactly full',
          ask: 'The field has 6 places and the city is `Delhi`. Is anything lost?',
          work: [
            'Delhi has 5 letters.',
            '5 and the end mark make 6.',
            'snprintf returns 5, and 5 is smaller than 6.',
          ],
          answer: 'Nothing is lost. The smallest array that fits is letters plus one.',
        },
        {
          title: 'A word of the same length',
          ask: '`zebra` goes over `horse`. What is left of the old word?',
          algo: 'pl-c-txt-copy',
          input: { w: 'zebra' },
          answer: 'Nothing. Both have 5 letters, so even the end mark lands on the old one.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Building one text from parts', 'A folder, a slash and a name become a path to open.'],
        ['Keeping what is about to change', 'The array you read into is written over by the next read. Copy first.'],
        ['Records with a fixed size', 'A name field of 20 places in a struct takes what fits.'],
      ],
      avoid: [
        'If you only read the text, don’t copy it. Pass its address, as `const char *`.',
        'If you can’t say how long it may get, ask for memory of the right size: [Dynamic memory](/learn/languages/pl-dynamic-memory).',
      ],
    },
    { t: 'breakit', id: 'seat', title: 'A seat for Asha', say: 'It should print seat A12.' },
    {
      t: 'recap',
      mistakes: [
        ['Writing `to = from` with two arrays.', 'The compiler refuses: an array cannot be assigned.', '`strcpy` if it surely fits, else `snprintf`.'],
        ['Using `strncpy` as the safe one.', 'The copy may have no end mark, and printing it runs on.', '`snprintf`, which always writes the mark.'],
      ],
      points: [
        'Room needed: letters plus one.',
        'strcpy trusts you, snprintf checks.',
        'snprintf returns the wanted length. If it is not below the size, the text was cut.',
      ],
    },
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

Writing past the end of an array is called a *buffer overflow*. For decades it has been one of the most used ways to break into programs. In 1988 a worm spread through the internet, partly by a read without a limit. That is why \`gets\`, which had no limit, was taken out of C in 2011.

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
    {
      t: 'start',
      title: 'Two shops, one name',
      scene: 'There are two shops called Laxmi Stores, in two streets. Is it the same shop? The addresses say no. Is it the same name? Read it letter by letter: yes.',
      before: 'In many languages `a == b` compares two texts. In C you would try the same.',
      trouble: 'It compiles, and says no to two equal words, because they lie in two places.',
      idea: 'For texts, `==` asks about the **address**. `strcmp` reads both texts and asks about the **letters**.',
      like: [
        ['place', 'The same address?', '`a == b`'],
        ['letters', 'The same name?', '`strcmp(a, b) == 0`'],
        ['ordered', 'Which one stands first in a list?', 'the **sign** of `strcmp`'],
      ],
      terms: [
        ['Address', 'The number that says where in memory something begins.'],
        ['Sign', 'Whether a number is below 0, 0, or above 0.'],
      ],
    },
    { t: 'viz', algo: 'pl-c-txt-story-shops', caption: 'Two questions, two answers. Then try Om and Omkar.' },
    {
      t: 'reason',
      steps: [
        ['What do I mean by “the same”?', 'Two things: one text seen twice, or two texts with the same letters. I have to choose.'],
        ['What does C hold when I write the name of an array?', 'In a comparison, the address where its first letter lies. Not the letters.'],
        ['So what does `a == b` answer?', 'Whether both begin at the same place in memory. For two arrays that is always no.'],
        ['How do I find out about the letters?', 'As with two shop signs: first against first, second against second, until two differ or both end.'],
        ['And if they differ, can I learn more?', 'Yes. The character with the smaller number belongs to the text that comes first in a list.'],
        ['Who does that walk for me?', '`strcmp`: 0 for no difference, below 0 or above 0 for the order. It is a **comparison by letters**.'],
      ],
    },
    { t: 'viz', algo: 'pl-c-txt-cmp', caption: 'Try two equal words, or tea and teapot.' },
    { t: 'syntax', id: 'compare', title: 'Three answers in one number' },
    {
      t: 'recipe',
      title: 'How to compare, and why',
      steps: [
        ['Say which question you have: equal, or which comes first?', 'The same function answers both, in one number.'],
        ['Equal: write `strcmp(a, b) == 0`.', '0 means that it found no difference.'],
        ['Order: compare the answer with 0.', 'Only the sign is promised, not the number itself.'],
        ['Only the beginning: `strncmp`, with how many letters.', 'It stops there, so the rest may differ.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'When one word ends first',
      goal: 'Compare `tea` with `teapot`. What stands against the p?',
      algo: 'pl-c-txt-cmp',
      input: { a: 'tea', b: 'teapot' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Two trains on the board',
          ask: 'In which order does strcmp put `Pune` and `Puri`?',
          work: [
            'P and P, u and u: the same.',
            'n is 110, r is 114.',
            'The smaller number comes first.',
          ],
          answer: '`Pune`, then `Puri`. `strcmp("Pune", "Puri")` is below 0.',
        },
        {
          title: 'House numbers',
          ask: '`10` and `9` are texts. Which comes first for strcmp?',
          work: [
            "The first characters are '1' and '9'.",
            "'1' has the number 49, '9' has 57.",
            'That settles it. The 0 is never looked at.',
          ],
          answer: '`10` comes first. Letters are compared, not values. For values, turn them into numbers.',
        },
        {
          title: 'A capital letter',
          ask: 'Do `Tea` and `tea` count as equal?',
          algo: 'pl-c-txt-cmp',
          input: { a: 'Tea', b: 'tea' },
          answer: 'No. The very first characters differ: T is 84, t is 116.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Commands', '`git push`: the program compares the word after its name with the ones it knows.'],
        ['Sorting names', 'A list of texts is put in order by asking `strcmp` again and again.'],
        ['Kinds of files', 'Is the end of the name `.jpg`?'],
      ],
      avoid: [
        'The order is by character numbers: capitals before small letters. For an order people expect, use `strcoll`.',
        'Never use it to check a secret: the time it takes tells how many letters were right.',
      ],
    },
    { t: 'breakit', id: 'door', title: 'The word at the door', say: 'The word is right, so it should print come in.' },
    {
      t: 'recap',
      mistakes: [
        ['Asking `strcmp(a, b) == 1` for “comes later”.', 'It may give any number above 0: for pear and apple, gcc gives 15.', '`strcmp(a, b) > 0`'],
        ['Comparing a line from `fgets` with a word.', 'Never equal, although they look the same.', 'Cut off the newline first.'],
      ],
      points: [
        '`==` on texts compares places.',
        '0 means equal, below 0 means a comes first.',
        'A shorter text comes before a longer one that begins with it.',
        'Only the sign counts.',
      ],
    },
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
    {
      t: 'start',
      title: 'Sort what comes in',
      scene: 'At the post office, one tray is for letters and one for parcels. Whoever sorts needs one quick question for each thing that comes in.',
      before: "You could write the test yourself: `c >= 'a' && c <= 'z' || c >= 'A' && c <= 'Z'`.",
      trouble: 'It is long, one sign is easily wrong, and the reader has to work out what it asks.',
      idea: 'Ask the same small question about **each character**: letter, digit, space? The library has the questions ready.',
      like: [
        ['inbox', 'Each thing that arrives', 'one character, `c`'],
        ['question', '“Is this a parcel?”', '`isdigit(c)`'],
        ['stamp', 'Changing what is written on it', '`c = toupper(c)`'],
      ],
      terms: [
        ['ctype.h', 'The part of the library that knows the kinds of characters.'],
      ],
    },
    { t: 'viz', algo: 'pl-c-txt-story-post', caption: 'Try 50 and 51 grams.' },
    {
      t: 'reason',
      steps: [
        ['What do I have?', 'A line that someone typed. Anything can be in it: letters, digits, spaces, signs.'],
        ['Can I judge the line as a whole?', 'Hardly. But one character on its own is easy: it is a digit, or it is not.'],
        ['What does the computer see in a character?', "A number. `'7'` is 55, `'a'` is 97. So “is it a digit?” means: does it lie from 48 to 57?"],
        ['Do I want to write those limits every time?', 'No. They are easy to get wrong, and `c >= 48` tells the reader nothing.'],
        ['Who knows the limits already?', 'The library **ctype.h**. `isdigit(c)` asks the question by its name, and I only walk along the line.'],
      ],
    },
    { t: 'viz', algo: 'pl-c-txt-kind' },
    { t: 'syntax', id: 'ctype', title: 'Ask, and change' },
    {
      t: 'recipe',
      title: 'How to test characters, and why',
      steps: [
        ['Take one character as `unsigned char c`.', 'The functions want 0 to 255, and a plain char may be negative.'],
        ['Ask with an `is…` function, in an `if`.', 'Yes can be any number but 0, so never compare it with 1.'],
        ['Put the more special question first.', 'The first `if` that says yes takes the character.'],
        ['To change a character, store the result: `s[i] = toupper(c)`.', 'The function gets a copy. The text itself does not change.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Another text, step by step',
      goal: 'Which counter goes up for each character of `B 12`?',
      algo: 'pl-c-txt-kind',
      input: { s: 'B 12' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A mobile number',
          ask: 'Someone typed `98200-41x07`. A number has 10 digits. Is it one?',
          work: [
            'Ask `isdigit` for each character and count the yes answers.',
            '`98200` gives 5, the dash gives none.',
            '`41` makes 7, x gives none, `07` makes 9.',
          ],
          answer: 'No, only 9 digits. The x stands where one is missing.',
        },
        {
          title: 'A strong password?',
          ask: 'The rule: one capital, one digit, one other sign. Does `Chai#2go` pass?',
          work: [
            '`isupper` says yes to C.',
            '`isdigit` says yes to 2.',
            '`ispunct` says yes to #.',
          ],
          answer: 'Yes. Three questions, asked during one walk.',
        },
        {
          title: 'Only signs',
          ask: 'Which counters move for `ok?`',
          algo: 'pl-c-txt-kind',
          input: { s: 'ok?' },
          answer: 'Letters goes to 2 and other goes to 1. Digits and spaces stay at 0.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Checking what someone typed', 'A PIN of four digits, a name without digits.'],
        ['Reading a program', 'A compiler starts by asking of each character: part of a name, part of a number, or a sign?'],
        ['Ignoring capitals', 'Change both sides with `tolower` before you compare.'],
      ],
      avoid: [
        'They see one byte. A Hindi letter has three bytes in UTF-8, so text in all languages needs a library such as ICU.',
      ],
    },
    { t: 'breakit', id: 'count', title: 'Count the letters', say: 'It should print 4 letters.' },
    {
      t: 'recap',
      mistakes: [
        ['Handing over a plain `char` that holds é.', 'It may be below 0, and that is undefined.', '`isalpha((unsigned char)c)`'],
        ["Mixing up 7 and `'7'`.", 'The digit is worth 55, its place in the character table.', "`c - '0'` gives the value of a digit."],
      ],
      points: [
        'One question per character, all from ctype.h.',
        '0 means no, anything else yes.',
        'toupper hands back the new character. Keep it.',
        '`unsigned char` keeps you out of trouble.',
      ],
    },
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
    {
      t: 'start',
      title: 'One ribbon, many pieces',
      scene: 'You have one long ribbon with a dot where each piece ends. Cut at each dot, and you hold pieces. But the long ribbon is gone.',
      before: 'You could look for each comma yourself, and copy the letters before it into another array.',
      trouble: 'You need an array for each piece, and must know beforehand how long a piece may be.',
      idea: '`strtok` cuts by writing an **end mark over each separator**. Every piece is then a text of its own, inside the old array.',
      like: [
        ['pin', 'The dots on the ribbon', 'the **separators**, such as `","`'],
        ['scissors', 'One cut', 'a `\'\\0\'` over the comma'],
        ['tag', 'The piece in your hand', 'the pointer you get back'],
      ],
      but: 'A ribbon piece can be carried away. These pieces still lie in the old array.',
      terms: [
        ['Separator', 'A character that stands between two pieces.'],
        ['Token', 'One of the pieces.'],
      ],
    },
    { t: 'viz', algo: 'pl-c-txt-story-ribbon', caption: 'Try one single width: a ribbon without a dot.' },
    {
      t: 'reason',
      steps: [
        ['What do I have, and what do I want?', 'One text such as `tea,milk,rice`, and I want to use each word on its own.'],
        ['What does C need to treat something as a text?', 'A place where it begins, and an end mark behind it. Nothing else.'],
        ['Does `milk` have a place where it begins?', 'Yes, it lies there already, inside the long text. A pointer to its m is enough.'],
        ['What is missing, then?', 'Its end. Where the end mark should be, there is a comma.'],
        ['Can I put one there?', 'Yes: the comma is not needed any more. Now `milk` is a text, without copying a single letter.'],
        ['Who finds the commas one after the other?', '`strtok`. It writes the end marks, hands out the pointers and remembers where it stopped: that is **cutting a text into tokens**.'],
      ],
    },
    { t: 'viz', algo: 'pl-c-txt-tok' },
    { t: 'syntax', id: 'tokens', title: 'The first call, and all the others' },
    {
      t: 'recipe',
      title: 'How to split a text, and why',
      steps: [
        ['Keep the text in an array, and copy it if you still need it.', 'strtok writes into it.'],
        ['First call: hand over the text and the separators.', 'It finds the first piece and remembers where it stopped.'],
        ['Later calls: hand over `NULL`.', 'That means: go on in the same text. The text again would mean: start anew.'],
        ['Stop when it gives `NULL`.', 'Then no piece is left.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Three pieces, step by step',
      goal: 'Cut `a,b,c` at the commas. Count the marks that are written.',
      algo: 'pl-c-txt-tok',
      input: { s: 'a,b,c' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A date',
          ask: '`25/12/2026` is cut at `/`. Which pieces come out, and what is printed for the whole text afterwards?',
          work: [
            'First call: `25`, and the first slash becomes an end mark.',
            'With NULL: `12`, then `2026`.',
            'Printing the whole text stops at the first mark.',
          ],
          answer: '`25`, `12`, `2026`. The whole text now prints as `25`.',
        },
        {
          title: 'Spaces at both ends',
          ask: 'The line is two spaces, `go`, two spaces, `left`, one space. How many tokens at `" "`?',
          work: [
            'Separators at the front are skipped.',
            '`go` is the first piece.',
            'The two spaces between count as one gap, and the space at the end gives nothing.',
          ],
          answer: 'Two. For words that people type, that is just right.',
        },
        {
          title: 'Nothing to cut',
          ask: 'What happens to a text without a comma?',
          algo: 'pl-c-txt-tok',
          input: { s: 'chai' },
          answer: 'One token, the whole text. The next call gives NULL.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['A line with several words', 'A small shell cuts `cp a.txt b.txt` into a command and its files.'],
        ['Simple lists', '`3,14,15` becomes three numbers.'],
      ],
      avoid: [
        'Fields may be empty, as in `a,,b`: strtok joins the commas. Look for each comma with `strchr`.',
        'Two texts at the same time: it remembers only one place. POSIX has `strtok_r` for that.',
      ],
    },
    { t: 'breakit', id: 'after', title: 'Count, then print', say: 'It should print 3 words in: we like chai.' },
    {
      t: 'recap',
      mistakes: [
        ['Giving it a text in quotes: `char *s = "a,b";`.', 'Usually a crash: such a text must not be changed.', 'Use an array: `char s[] = "a,b";`.'],
        ['Passing `s` again in the loop.', 'The same first piece, for ever.', '`strtok(NULL, …)` goes on.'],
      ],
      points: [
        'First the text, then NULL, until you get NULL.',
        'The separators are written over, so copy first if you need them.',
        'Several separators in a row count as one.',
      ],
    },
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
