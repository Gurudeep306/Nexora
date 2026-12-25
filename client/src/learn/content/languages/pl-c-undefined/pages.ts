import type { Page } from '@/learn/types'

/* Undefined behaviour in C. The programs are in in/c.ts. */

const open: Page = {
  id: 'open',
  title: 'What the rules leave open',
  summary: 'The same program, two answers, both allowed.',
  blocks: [
    {
      t: 'start',
      title: 'What the contract doesn’t say',
      scene: 'A contract says: “The painter paints all walls.” It says nothing about a wall that falls down. If one does, you can’t point to any line.',
      before: 'C had to run on very different machines. One went round after the largest number, another stopped.',
      trouble: 'A rule for all would have made some of them slow. So the standard left such cases open.',
      idea: 'The rules of C leave some cases **open**. The compiler may take for granted that they never happen, and it need not tell you.',
      like: [
        ['page', 'The contract', 'the **standard** of C'],
        ['question', 'A case it leaves out', '`INT_MAX + 1`'],
        ['hammer', 'The painter goes on as if nothing were', 'the compiler, with `-O2`'],
      ],
      terms: [
        ['Undefined', 'Anything may happen. The standard asks for nothing.'],
        ['Unspecified', 'One of several answers, and you are not told which.'],
        ['Implementation-defined', 'Each compiler decides, and must write it down.'],
      ],
    },
    { t: 'viz', algo: 'pl-c-und-story-contract', caption: 'Then try a dry wall. When do the two agree?' },
    {
      t: 'reason',
      steps: [
        ['Who decides what a line of C does?', 'A written standard. Every compiler has to keep to it.'],
        ['Does it say something about every line I can write?', 'No. For some it says: this must not happen, and if it does, we ask nothing of the compiler.'],
        ['Why did they not make a rule for those too?', 'The machines did different things, and checking each sum would have cost time on all of them.'],
        ['What does the compiler make of that?', 'It takes for granted that I keep my side. So it may leave out whatever is only there for the forbidden case.'],
        ['What do I see of it?', 'Often nothing. The answer is right today, and another one after a new flag or a new version.'],
        ['What is such a case called?', '**Undefined behaviour**. It is no error message, and it is not “whatever this machine does”.'],
      ],
    },
    { t: 'viz', algo: 'pl-c-und-assume', caption: 'Then try 5.' },
    { t: 'project', id: 'builds', title: 'See it for yourself', say: 'One file, built twice. Only the flag is different.' },
    { t: 'syntax', id: 'open', title: 'Four kinds of rules' },
    {
      t: 'recipe',
      title: 'How to read a doubtful line',
      steps: [
        ['Ask: is there a value for which this is not allowed?', 'The largest int, 0, NULL, a place behind the end.'],
        ['Ask: can that value get here?', 'From a file or a user, any value can.'],
        ['If so, test **before** the line.', 'Afterwards it has happened, and the test may be gone.'],
        ['Do not trust a run that went well.', 'Another compiler, or `-O2`, may answer differently.'],
      ],
    },
    {
      t: 'lab',
      id: 'below',
      title: 'One below zero',
      ask: {
        q: 'u is unsigned and 0. What is u - 1?',
        options: ['-1', '4294967295', 'undefined'],
        miss: ['An unsigned number is never below 0.', '', 'Only signed numbers may not go past their end.'],
        answer: 1,
        why: 'Unsigned numbers go round like a clock, and the standard says so.',
      },
    },
    {
      t: 'worked',
      title: 'An ordinary number',
      goal: 'Now x is 41. Do both ways still give different answers?',
      algo: 'pl-c-und-assume',
      input: { x: '41' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A variable with nothing in it',
          ask: '`int n; printf("%d", n);` inside main. What is printed?',
          work: [
            'Nobody has given n a value.',
            'Reading it is not defined for such a variable.',
            'Many get a 0 at home, and something else elsewhere.',
          ],
          answer: 'Nobody can say. `int n = 0;` costs nothing, and `-Wall` warns you.',
        },
        {
          title: 'Which one speaks first?',
          ask: '`f() + g()`: f prints A, g prints B. What comes out?',
          work: [
            'The standard allows both orders.',
            'It does not allow anything else.',
          ],
          answer: 'AB or BA. That is unspecified, not undefined: one of several, but never nonsense.',
        },
        {
          title: 'One below the end',
          ask: 'Do both builds agree for the last but one number?',
          algo: 'pl-c-und-assume',
          input: { x: '2147483646' },
          answer: 'Yes. x + 1 is INT_MAX, and that still fits. Only the very last one falls off.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Reading old code', '“It worked until we changed the compiler” often starts here.'],
        ['Fast loops', 'What can’t happen need not be checked. This helps the compiler.'],
        ['Choosing types', 'Unsigned numbers go round by rule, on every machine.'],
      ],
      avoid: [
        'Never use an open case on purpose, even if your compiler does what you want today.',
      ],
    },
    { t: 'breakit', id: 'full', title: 'Is it full?', say: 'x is the largest int there is. It should say full.' },
    {
      t: 'recap',
      mistakes: [
        ['Thinking that undefined means “a strange number”.', 'Tests vanish, or lines before it don’t run.', 'Expect anything, and keep it from happening.'],
        ['Taking unspecified for undefined.', 'You are afraid of `f() + g()`, which is fine.', 'One of two orders. Only don’t depend on it.'],
      ],
      points: [
        'Defined, up to the compiler, one of several, or anything.',
        'The compiler assumes that you never do it.',
        'It worked: that proves nothing.',
        'Ask before, not after.',
      ],
    },
    {
      t: 'make',
      id: 'next',
      title: 'Up, but not past the end',
      task: 'Write `next`: x + 1. At `INT_MAX` it stays where it is.',
      tests: [
        { input: '5\n', output: '6\n' },
        { input: '2147483647\n', output: '2147483647\n' },
        { input: '-1\n', output: '0\n' },
      ],
      hints: ['The question comes before the sum.', '`x == INT_MAX` can be asked at any time.', 'In that case hand back x, otherwise x + 1.'],
      slips: [
        { id: 'round', out: ['6\n', '-2147483648\n', '0\n'], say: 'At the end it jumps to the other side. Ask before you add.' },
        { id: 'stays', out: ['5\n', '2147483647\n', '-1\n'], say: 'It never moves. It should do so everywhere but at the end.' },
      ],
    },
    { t: 'check', ids: ['cud-op-kind', 'cud-op-works', 'cud-op-which'] },
    {
      t: 'deeper',
      title: 'Why does C allow this?',
      blocks: [
        {
          t: 'md',
          md: `Because it makes programs fast, on every machine. If \`i + 1 > i\` always holds, a loop can be turned into something much quicker, and no processor has to check each sum.

The standard says of undefined behaviour that it imposes **no requirements**. Not "a strange number", but anything: a crash, a right answer, or lines before it that do not run. So a test that passes proves nothing.

Read more: Chris Lattner, [What Every C Programmer Should Know About Undefined Behavior](https://blog.llvm.org/2011/05/what-every-c-programmer-should-know.html). John Regehr, [A Guide to Undefined Behavior in C and C++](https://blog.regehr.org/archives/213). Seacord, *Effective C*, chapter 1. King, *C Programming: A Modern Approach*, 4.4. The C17 standard, 3.4.3 and annex J.2.`,
        },
      ],
    },
  ],
}

const numbers: Page = {
  id: 'numbers',
  title: 'Sums that do not fit',
  summary: 'Ask before you add.',
  blocks: [
    {
      t: 'start',
      title: 'Is there room in the glass?',
      scene: 'The glass is nearly full. Do you pour first, and then look at the table? No: you look how much room is left, and then pour.',
      before: 'You could add first, and then ask whether the sum is below 0.',
      trouble: 'By then it has happened. The compiler may even take the question out.',
      idea: 'Work out how large a may be if b is **still to come**: `INT_MAX - b`. That always fits. Only then add.',
      like: [
        ['cup', 'How full it can be', '`INT_MAX`'],
        ['eye', 'How full it may be before you pour', '`INT_MAX - b`'],
        ['water', 'Pour only if it fits', '`a + b`'],
      ],
      terms: [
        ['Overflow', 'A result that does not fit into its type.'],
        ['Remainder', 'What is left of a division: `7 % 2` is 1.'],
      ],
    },
    { t: 'viz', algo: 'pl-c-und-story-glass', caption: 'Then 6 and 2: exactly full.' },
    {
      t: 'reason',
      steps: [
        ['What do I want to know?', 'Whether a + b still fits into an int.'],
        ['Why don’t I add, and look?', 'If it does not fit, the harm is done with the adding itself. What I look at then means nothing.'],
        ['Can I ask without adding?', 'I have to turn the question round, so that nothing in it can grow too large.'],
        ['What is surely small enough?', 'A subtraction: the largest number, less b. If b is not below 0, that always fits.'],
        ['And what does it tell me?', 'How large a may be at most. If a is larger, there is no room.'],
        ['What is this way of asking called?', 'A **check before the operation**: `if (a > INT_MAX - b)` comes first, and `a + b` after it.'],
      ],
    },
    { t: 'viz', algo: 'pl-c-und-room', caption: 'Then let b be 7.' },
    { t: 'syntax', id: 'numbers', title: 'Questions to ask first' },
    {
      t: 'recipe',
      title: 'Four sums to ask about, and why',
      steps: [
        ['Adding: `a > INT_MAX - b`, for numbers not below 0.', 'The room is worked out without going too far.'],
        ['Multiplying: turn one into a larger type first.', 'The type of the two numbers decides, not that of the result.'],
        ['Dividing: is the lower number 0?', 'There is no answer, and most PCs stop the program.'],
        ['Shifting: take an `unsigned`, and 0 to 31 places.', '32 or more is undefined, not 0. So is `1 << 31` for an int: the result does not fit.'],
      ],
    },
    {
      t: 'lab',
      id: 'minus',
      title: 'Below zero, and defined',
      ask: {
        q: 'What are -7 / 2 and -7 % 2?',
        options: ['-4 and 1', '-3 and 1', '-3 and -1'],
        miss: ['Python does it that way. C cuts towards zero.', 'Together they must give -7 again: -3 * 2 + 1 is -5.', ''],
        answer: 2,
        why: 'C cuts off the part after the point, and the rest takes the sign of the -7.',
      },
    },
    {
      t: 'worked',
      title: 'When it does fit',
      goal: 'a is 2147483000 and b is 600. How much room is there?',
      algo: 'pl-c-und-room',
      input: { a: '2147483000', b: '600' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'The middle of two places',
          ask: 'A search works out `(lo + hi) / 2`, with 1500000000 and 2000000000. What goes wrong?',
          work: [
            'The sum is 3500000000, more than INT_MAX.',
            'The half would fit, but the sum comes first.',
            'Half the distance is always small: 250000000.',
          ],
          answer: 'The sum overflows. `lo + (hi - lo) / 2` gives 1750000000, and never overflows here.',
        },
        {
          title: 'The smallest number of all',
          ask: 'What is `abs(INT_MIN)`?',
          work: [
            'INT_MIN is −2147483648.',
            'Without the minus it is 2147483648.',
            'INT_MAX is one less than that.',
          ],
          answer: 'Undefined: the answer does not fit. Below zero there is one number more than above.',
        },
        {
          title: 'Full to the brim',
          ask: 'a is INT_MAX and b is 0. May they be added?',
          algo: 'pl-c-und-room',
          input: { a: '2147483647', b: '0' },
          answer: 'Yes. There is no room left, and none is needed.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Sizes from outside', 'A file says how many items follow. Multiply by their size only after a test.'],
        ['Prices', 'Paise times number of pieces grows quickly.'],
        ['The middle of two places', '`low + (high - low) / 2` can’t go too far.'],
      ],
      avoid: [
        'Numbers you know to be small, such as days in a month: a test at every plus only hides the program.',
      ],
    },
    { t: 'breakit', id: 'lakh', title: 'One lakh times fifty thousand', say: 'It should print 5000000000. A long has room for it.' },
    {
      t: 'recap',
      mistakes: [
        ['Testing `if (a + b < 0)`.', 'With `-O2` the test may be gone.', '`if (a > INT_MAX - b)`, before the sum.'],
        ['Expecting −7 / 2 to be −4.', 'It is −3: C goes towards 0.', 'Mind the rest as well: −7 % 2 is −1.'],
      ],
      points: [
        'Room first, then the sum.',
        'A larger type, before the multiplication.',
        'Never by 0.',
        '`-fsanitize=undefined` finds it while it runs.',
      ],
    },
    { t: 'arrange', id: 'divide', title: 'Divide, but safely', goal: 'Two divisions of ints are undefined. Refuse them first. It prints 4, no, no.' },
    {
      t: 'make',
      id: 'add',
      title: 'Add, if it fits',
      task: 'Write `add`: store a + b in `*sum` and hand back true. If it does not fit into an int, hand back false.',
      tests: [
        { input: '5 6\n', output: '11\n' },
        { input: '2147483646 1\n', output: '2147483647\n' },
        { input: '2147483647 1\n', output: 'does not fit\n' },
        { input: '-2147483648 -1\n', output: 'does not fit\n' },
      ],
      hints: ['Two cases: b above 0 can go past the top, b below 0 past the bottom.', '`if (b > 0 && a > INT_MAX - b) return false;`', 'And the same downwards, with INT_MIN and `<`.'],
      slips: [
        { id: 'top-only', out: ['11\n', '2147483647\n', 'does not fit\n', '2147483647\n'], say: 'Upwards you ask. What about two numbers below zero?' },
        { id: 'too-careful', out: ['11\n', 'does not fit\n', 'does not fit\n', 'does not fit\n'], say: 'You refuse 2147483647, but that one still fits.' },
      ],
    },
    { t: 'check', ids: ['cud-nu-shift', 'cud-nu-check', 'cud-nu-long'] },
    {
      t: 'deeper',
      title: 'Where it has hurt',
      blocks: [
        {
          t: 'md',
          md: `The middle of a search, \`(low + high) / 2\`, stood in textbooks for decades. With more than a billion items the sum no longer fits. \`low + (high - low) / 2\` always does. Joshua Bloch found it in the library of Java in 2006, nine years after he had written it.

gcc and clang have \`__builtin_add_overflow(a, b, &sum)\`, and C23 puts \`ckd_add\` into \`<stdckdint.h>\`: they add, and tell you whether it fitted.

Read more: Joshua Bloch, [Nearly All Binary Searches and Mergesorts are Broken](https://research.google/blog/extra-extra-read-all-about-it-nearly-all-binary-searches-and-mergesorts-are-broken/). SEI CERT C, [INT32-C](https://wiki.sei.cmu.edu/confluence/display/c/INT32-C.+Ensure+that+operations+on+signed+integers+do+not+result+in+overflow). Kernighan and Ritchie, *The C Programming Language*, 2.7. Seacord, *Effective C*, chapter 3.`,
        },
      ],
    },
  ],
}

const order: Page = {
  id: 'order',
  title: 'What comes first?',
  summary: 'One change in each line.',
  blocks: [
    {
      t: 'start',
      title: 'Two cooks at once',
      scene: '“Taste the soup and add salt!” you call to two cooks. One tastes, one adds. Did they taste before the salt, or after? You did not say.',
      before: 'Short lines look clever: `a[i] = i++;` does two things at once.',
      trouble: 'One part changes i while another reads it. That is **undefined**: C promises neither the place nor anything else.',
      idea: 'Within one line, C often leaves open **what comes first**. Change a variable in a line of its own, and there is no question.',
      like: [
        ['cup', 'Tasting', 'reading `i`'],
        ['plus', 'Adding salt', 'changing it: `i++`'],
        ['ordered', 'First this, then that', 'two **lines**'],
      ],
      terms: [
        ['Side effect', 'What a line does besides giving a value, such as changing i.'],
        ['Statement', 'One command, up to its `;`.'],
      ],
    },
    { t: 'viz', algo: 'pl-c-und-story-soup', caption: 'The soup is the same. What differs?' },
    {
      t: 'reason',
      steps: [
        ['What do I read in a line such as `a[i] = i++;`?', 'From left to right, I would say. First find the place, then the number.'],
        ['Does the compiler have to do it in that order?', 'No. It has to give each part its value, but which part comes first is mostly left open.'],
        ['When does the order matter?', 'When one part changes something that another part reads. Then C promises nothing at all.'],
        ['Can I tell the compiler what I mean?', 'With brackets I can’t: they say what belongs together, not what comes first.'],
        ['What does fix an order?', 'The end of a statement. All that stands before the `;` is done when the next line begins.'],
        ['What is the rule, then?', '**One change to a variable in a statement**, and nobody else reads it there. Give the change a line of its own.'],
      ],
    },
    { t: 'viz', algo: 'pl-c-und-order' },
    { t: 'syntax', id: 'order', title: 'Where the order is fixed' },
    {
      t: 'recipe',
      title: 'How to keep the order clear',
      steps: [
        ['Change a variable once in a statement.', 'Twice, with no order between, is undefined.'],
        ['If you change it, do not read it elsewhere in the line.', '`a[i] = i++` is undefined, although every compiler takes it.'],
        ['Use `&&`, `||` and `? :` where order matters.', 'They promise: left first. The right side may not run at all.'],
        ['Calls that depend on each other get a line each.', 'The arguments of a call come in any order.'],
      ],
    },
    {
      t: 'lab',
      id: 'and',
      title: 'From left to right, for once',
      ask: {
        q: 'say prints its number and hands it back. What does say(1) && say(0) && say(3) print?',
        options: ['1 0 3', '1 0', 'any order'],
        miss: ['After the 0 the result is clear, and && stops.', '', '&& always goes from left to right.'],
        answer: 1,
        why: 'That is why p != NULL && *p > 0 is safe.',
      },
    },
    {
      t: 'worked',
      title: 'From place 0',
      goal: 'i is 0. Where may the number turn up, and where does it go for sure with two lines?',
      algo: 'pl-c-und-order',
      input: { i: '0' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Printed twice',
          ask: '`int i = 1; printf("%d %d\\n", i, i++);`. Is it 1 1, or 2 1?',
          work: [
            'One argument reads i, the other changes it.',
            'Nothing says which is worked out first.',
          ],
          answer: 'Neither can be promised: it is undefined. Print first, and count in the next line.',
        },
        {
          title: 'And here?',
          ask: '`if (i++ < 5 && a[i] > 0)`, with i = 0. Which item is looked at?',
          work: [
            '`&&` is an exception: the left side is finished first.',
            'So i is 1 already.',
          ],
          answer: 'a[1], for sure. It is allowed, and still two lines would be easier to read.',
        },
        {
          title: 'Near the end',
          ask: 'i is 2. Where does the number go?',
          algo: 'pl-c-und-order',
          input: { i: '2' },
          answer: 'Nothing is promised. You may find it in a[2] or in a[3]. In two lines it is always a[2].',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['`p != NULL && p->x > 0`', 'The right side only runs when it is safe.'],
        ['`i < n && a[i] != x`', 'First the end, then the item.'],
        ['Reading two values', '`int x = next();` and then `int y = next();`.'],
      ],
      avoid: [
        '`a[i++] = x;` alone is fine: i is changed once, and read only for that.',
      ],
    },
    { t: 'breakit', id: 'tickets', title: 'Two tickets', say: 'i is 5. It should print 5 6.' },
    {
      t: 'recap',
      mistakes: [
        ['Writing `f(next(), next())`.', 'The two values may come the other way round.', 'Two lines, two variables.'],
        ['Thinking that the brackets decide what runs first.', 'They only say what belongs together.', 'A `;` decides, or `&&`.'],
      ],
      points: [
        'One change a line.',
        '`&&`, `||`, `? :` go from left to right.',
        'Commas between arguments promise nothing.',
        '`-Wall` warns about simple cases.',
      ],
    },
    {
      t: 'make',
      id: 'shift',
      title: 'Everyone moves up',
      task: 'The first in the queue leaves. Write `move_up`: each number goes one place to the left. Change i in one place only.',
      tests: [
        { input: '1 2 3\n', output: '2 3\n' },
        { input: '8 9\n', output: '9\n' },
        { input: '5 5 6 7\n', output: '5 6 7\n' },
      ],
      hints: ['Place i gets what is in place i + 1.', 'The last one that gets something is place n - 2.', '`for (int i = 0; i + 1 < n; i++) a[i] = a[i + 1];`'],
      slips: [
        { id: 'still', out: ['1 2\n', '8\n', '5 5 6\n'], say: 'The last one has left, not the first.' },
        { id: 'copies', out: ['1 1\n', '8\n', '5 5 5\n'], say: 'The first one was copied into all the others. In which direction do they move?' },
      ],
    },
    { t: 'check', ids: ['cud-or-which', 'cud-or-call', 'cud-or-fix'] },
    {
      t: 'deeper',
      title: 'Undefined, or only open?',
      blocks: [
        {
          t: 'md',
          md: `In \`f() + g()\` either call may come first, but one of the two orders does happen. That is **unspecified**, and fine as long as the two do not depend on each other. \`i = i++\` changes i twice with no order between, and \`a[i] = i++\` reads it on one side and changes it on the other. Both are **undefined**: anything goes.

The order is fixed after each full statement, after the left side of \`&&\`, \`||\` and \`? :\`, and before a function starts. The commas between arguments fix nothing.

\`-Wall\` warns about the simple cases, with \`-Wsequence-point\`.

Read more: Kernighan and Ritchie, 2.12. King, 4.4. SEI CERT C, [EXP30-C](https://wiki.sei.cmu.edu/confluence/display/c/EXP30-C.+Do+not+depend+on+the+order+of+evaluation+for+side+effects). [Order of evaluation](https://en.cppreference.com/w/c/language/eval_order) on cppreference.`,
        },
      ],
    },
  ],
}

const catching: Page = {
  id: 'catching',
  title: 'How to catch it',
  summary: 'Ask first, and let a tool look over your shoulder.',
  blocks: [
    {
      t: 'start',
      title: 'The lock after the thief',
      scene: 'The thief has been in the house. Now you go and lock the door. Whoever sees the open window and the locked door asks: what was that for?',
      before: 'You could test at the end, or only when something looks wrong.',
      trouble: 'A broken rule often shows nothing. The answer is right today, and wrong with the next compiler.',
      idea: 'A test **after** the dangerous line comes too late. Worse: the compiler concludes that it is never needed, and takes it out.',
      like: [
        ['door', 'Going in', '`int x = *p;`'],
        ['lock', 'Locking up afterwards', '`if (p == NULL)`'],
        ['shield', 'Someone who watches', '`-fsanitize=undefined`'],
      ],
      terms: [
        ['Optimizer', 'The part of the compiler that makes programs quicker, with `-O2`.'],
        ['assert', 'A test that stops the program if it is not true.'],
      ],
    },
    { t: 'viz', algo: 'pl-c-und-story-lock', caption: 'Then lock up first.' },
    {
      t: 'reason',
      steps: [
        ['When do I find out that a rule was broken?', 'Perhaps never. The program goes on, only not as I think.'],
        ['So can I test for it afterwards?', 'No. By then anything may have happened. And the compiler may take my test away.'],
        ['How can it do that?', 'It reads the dangerous line and concludes: this was allowed, so p is not null. Then the question has only one answer.'],
        ['What must I do, then?', 'Ask before the dangerous line. There, the question still has two answers.'],
        ['And if I forget one?', 'Then somebody should watch while the program runs, and call out at the first broken rule.'],
        ['Who does that?', 'A **sanitizer**: `-fsanitize=undefined,address`, for all your tests. Together with `-Wall -Wextra`, it finds most of them.'],
      ],
    },
    { t: 'viz', algo: 'pl-c-und-vanish' },
    { t: 'syntax', id: 'catching', title: 'Tools, and assert' },
    { t: 'project', id: 'ubsan', title: 'Let the program tell you', say: 'Two mistakes, and a normal build that says nothing about either.' },
    {
      t: 'recipe',
      title: 'How to be safe, step by step',
      steps: [
        ['Test first, then use.', 'A test on top can’t be taken out.'],
        ['Compile with `-Wall -Wextra`.', 'Many slips are found without running anything.'],
        ['Run the tests with `-fsanitize=undefined,address`.', 'It names the line where the rule was broken.'],
        ['Run them once more with `-O2`.', 'If the answer changes, something was undefined.'],
      ],
    },
    {
      t: 'lab',
      id: 'ndebug',
      title: 'An assert that is not there',
      ask: {
        q: 'NDEBUG switches off every assert. n is 5, then comes assert(++n > 0). What is n?',
        options: ['5', '6'],
        miss: ['', 'With NDEBUG, the whole line is gone, ++ and all.'],
        answer: 0,
        why: 'assert is a macro, and it becomes nothing. So never change anything inside it.',
      },
    },
    {
      t: 'worked',
      title: 'With the test on top',
      goal: 'The question now stands before the read. What does the compiler do with it?',
      algo: 'pl-c-und-vanish',
      input: { first: 'yes' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Two questions, one line',
          ask: '`while (a[i] > 0 && i < n) i++;`. What is wrong with it?',
          work: [
            'The left side is worked out first.',
            'At i = n it reads a[n], and there is no such place.',
            'Only then does it ask whether i is still inside.',
          ],
          answer: 'The order. `while (i < n && a[i] > 0)` asks first.',
        },
        {
          title: 'A test that looks clever',
          ask: '`if (a + b < a)` should find out whether the sum of two ints was too large, for b above 0. Does it?',
          work: [
            'If it was too large, the rule is broken already.',
            'The compiler may say: with b above 0, a + b is never below a.',
            'So the test can go.',
          ],
          answer: 'Not reliably. Ask before you add: `a > INT_MAX - b`.',
        },
        {
          title: 'assert or if?',
          ask: 'A user types a place that does not exist. Do you use `assert(i < n)` or `if (i >= n)`?',
          work: [
            'An assert is for mistakes in the program itself.',
            'It can be switched off, and it ends the program.',
            'Users will always type wrong things.',
          ],
          answer: 'An `if`, with a message. Keep assert for what can’t happen if your code is right.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Linux, 2009', 'A pointer was read one line before its test. gcc took the test out, and attackers could use the hole.'],
        ['curl', 'Every change to it is tested with these two sanitizers switched on.'],
        ['`assert`', 'For what must be true if your own program is right.'],
      ],
      avoid: [
        'Never check input with `assert`: with `-DNDEBUG`, all of them are gone.',
        'A finished program runs without sanitizers. They slow it down.',
      ],
    },
    { t: 'breakit', id: 'late', title: 'The first number, if there is one', say: 'There is no list, so it should print -1.' },
    {
      t: 'recap',
      mistakes: [
        ['Putting work into an assert: `assert(++n > 0)`.', 'With NDEBUG the work is gone too.', 'Work in one line, test in the next.'],
        ['Blaming the compiler.', 'Days are lost.', 'Look for an open case first. It is nearly always yours.'],
      ],
      points: [
        'Ask, then act.',
        'Warnings, sanitizers, and a run with -O2.',
        'They see only what the run does.',
        'A test after the fact may vanish.',
      ],
    },
    { t: 'arrange', id: 'safe', title: 'In a safe order', goal: 'Hand back twice the number behind p, or 0 for a null pointer. It prints 10 and 0.' },
    {
      t: 'make',
      id: 'get',
      title: 'No place outside',
      task: 'Write `get`: the number at place i, or −1 if there is no such place. The first number of the input is i.',
      tests: [
        { input: '1 4 5 6\n', output: '5\n' },
        { input: '3 4 5 6\n', output: '-1\n' },
        { input: '-1 4 5 6\n', output: '-1\n' },
      ],
      hints: ['The good places go from 0 to n - 1.', 'Ask about both ends before you look.', '`if (i < 0 || i >= n) return -1;`'],
      slips: [
        { id: 'behind', out: ['5\n', '0\n', '-1\n'], say: 'With three numbers there is no place 3. Which is the last one?' },
        { id: 'before', out: ['5\n', '-1\n', '99\n'], say: 'Place −1 lies before the array, and you read whatever is there.' },
      ],
    },
    { t: 'check', ids: ['cud-ca-check', 'cud-ca-tool', 'cud-ca-uninit'] },
    {
      t: 'deeper',
      title: 'A habit for every day',
      blocks: [
        {
          t: 'md',
          md: `While you write: \`-Wall -Wextra -g -fsanitize=address,undefined\`. For the finished program: \`-O2\`, and the tests once more. If the two behave differently, look for undefined behaviour first, and blame the compiler last.

The hole in Linux is CVE-2009-1897: a pointer was read one line before it was checked, and gcc removed the check. The kernel is now built with \`-fno-delete-null-pointer-checks\`.

Other languages pay for safety: Java and Python check each place, and Rust checks sums in test builds.

Read more: Xi Wang and others, [Towards Optimization-Safe Systems](https://people.csail.mit.edu/nickolai/papers/wang-stack.pdf) (2013). Seacord, *Effective C*, chapter 11. SEI CERT C, [EXP34-C](https://wiki.sei.cmu.edu/confluence/display/c/EXP34-C.+Do+not+dereference+null+pointers). The [UndefinedBehaviorSanitizer](https://clang.llvm.org/docs/UndefinedBehaviorSanitizer.html) manual.`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [open, numbers, order, catching]
