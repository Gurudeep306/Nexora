import type { Page } from '@/learn/types'

/* Undefined behaviour in C. The programs are in in/c.ts. */

const open: Page = {
  id: 'open',
  title: 'What the rules leave open',
  summary: 'The same program, two answers, both allowed.',
  blocks: [
    { t: 'viz', algo: 'pl-c-und-assume', caption: 'Then try 5.' },
    { t: 'project', id: 'builds', title: 'See it for yourself', say: 'One file, built twice. Only the flag is different.' },
    { t: 'syntax', id: 'open', title: 'Four kinds of rules' },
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
    { t: 'breakit', id: 'full', title: 'Is it full?', say: 'x is the largest int there is. It should say full.' },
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
    { t: 'viz', algo: 'pl-c-und-room', caption: 'Then let b be 7.' },
    { t: 'syntax', id: 'numbers', title: 'Questions to ask first' },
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
    { t: 'breakit', id: 'lakh', title: 'One lakh times fifty thousand', say: 'It should print 5000000000. A long has room for it.' },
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
    { t: 'viz', algo: 'pl-c-und-order' },
    { t: 'syntax', id: 'order', title: 'Where the order is fixed' },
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
    { t: 'breakit', id: 'tickets', title: 'Two tickets', say: 'i is 5. It should print 5 6.' },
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
          md: `In \`f() + g()\` either call may come first, but one of the two orders does happen. That is **unspecified**, and fine as long as the two do not depend on each other. \`i = i++\` changes i twice with no order between, and that is **undefined**: anything goes.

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
    { t: 'viz', algo: 'pl-c-und-vanish' },
    { t: 'syntax', id: 'catching', title: 'Tools, and assert' },
    { t: 'project', id: 'ubsan', title: 'Let the program tell you', say: 'Two mistakes, and a normal build that says nothing about either.' },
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
    { t: 'breakit', id: 'late', title: 'The first number, if there is one', say: 'There is no list, so it should print -1.' },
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
