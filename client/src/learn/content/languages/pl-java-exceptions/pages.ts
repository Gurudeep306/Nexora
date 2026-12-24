import type { Page } from '@/learn/types'

/* Exceptions in Java: the shared words. The Java is in in/java.ts. */

const family: Page = {
  id: 'checked',
  title: 'Checked or unchecked',
  summary: 'The family of exceptions.',
  blocks: [
    { t: 'viz', algo: 'pl-java-ex-family', caption: 'Now a NumberFormatException. Where is it decided?' },
    { t: 'syntax', id: 'catches', title: 'Catch what you can deal with' },
    {
      t: 'lab',
      id: 'first-fits',
      title: 'Which catch?',
      ask: {
        q: 'There is a catch for NumberFormatException, then one for RuntimeException. What does `parseInt("x")` run into?',
        options: ['Both, one after the other', 'The first', 'The second, it is more general'],
        miss: ['At most one catch runs.', '', 'It would fit, but it comes later.'],
        answer: 1,
        why: 'Java goes from top to bottom, and takes the first one that fits.',
      },
    },
    { t: 'breakit', id: 'too-general', title: 'Two kinds of trouble', say: 'It should print not a number.' },
    {
      t: 'make',
      id: 'divide',
      title: 'Divide, whatever they type',
      task: 'Read pairs of words, and print the first divided by the second. If one is no number, print **not a number**. If the second is 0, print **by zero**. Then go on with the next pair.',
      tests: [
        { input: '8 2 7 0 x 3\n', output: '4\nby zero\nnot a number\n' },
        { input: '5 y 9 3\n', output: 'not a number\n3\n' },
        { input: '1 0 0 4\n', output: 'by zero\n0\n' },
      ],
      hints: ['Put both parseInt and the division into **one** try.', 'parseInt throws a NumberFormatException, `/ 0` an ArithmeticException.', '`try { println(Integer.parseInt(a) / Integer.parseInt(b)); } catch (NumberFormatException e) { … } catch (ArithmeticException e) { … }`'],
      slips: [
        { id: 'one-message', out: ['4\nnot a number\nnot a number\n', 'not a number\n3\n', 'not a number\n0\n'], say: 'Dividing by zero is something else than a wrong word. It needs a catch of its own.' },
        { id: 'stops', out: ['4\nby zero\n', 'not a number\n', 'by zero\n'], say: 'After the first mistake it stops. The try has to be inside the loop.' },
      ],
    },
    { t: 'check', ids: ['ex-ch-which', 'ex-ch-all', 'ex-ch-multi'] },
  ],
}

const travel: Page = {
  id: 'throws',
  title: 'Catch it or pass it on',
  summary: 'throw, throws, and your own.',
  blocks: [
    { t: 'viz', algo: 'pl-java-ex-travel', caption: 'Put the catch into load. Does main notice anything?' },
    { t: 'syntax', id: 'throwing', title: 'One letter makes a difference' },
    {
      t: 'lab',
      id: 'trace',
      title: 'Read a stack trace',
      ask: {
        q: 'main calls load, and load calls read, which throws. Which method stands in the first line of the trace?',
        options: ['main', 'load', 'read'],
        miss: ['main is at the bottom: that is where it all began.', 'load is in the middle.', ''],
        answer: 2,
        why: 'The top line is where it happened. Below it is who called, and who called that.',
      },
    },
    { t: 'breakit', id: 'unreported', title: 'Read a file', say: 'There is no such file. It should print no file.' },
    { t: 'arrange', id: 'check-age', title: 'Only real ages', goal: 'A method that refuses ages below 0. Print: age: -5.' },
    {
      t: 'make',
      id: 'account',
      title: 'Not enough money',
      task: 'Write `withdraw(amount)`. If there is too little money, throw a `TooLittle` with the sum that is **missing**, and leave the balance as it is. main reads the balance and the amounts, and catches.',
      tests: [
        { input: '100 30 90 50\n', output: 'left 70\n20 missing\nleft 20\n' },
        { input: '10 10 1\n', output: 'left 0\n1 missing\n' },
        { input: '5 8 5\n', output: '3 missing\nleft 0\n' },
      ],
      hints: ['Check first, and change the balance only after that.', 'What is missing is `amount - balance`.', '`if (amount > balance) throw new TooLittle(amount - balance);`'],
      slips: [
        { id: 'taken-anyway', out: ['left 70\n20 missing\n70 missing\n', 'left 0\n1 missing\n', '3 missing\n8 missing\n'], say: 'The money was taken, though it was not enough, so the next one fails, too. Check before you subtract.' },
        { id: 'whole-sum', out: ['left 70\n90 missing\nleft 20\n', 'left 0\n1 missing\n', '8 missing\nleft 0\n'], say: 'That is the whole amount. Only the part you don’t have is missing.' },
      ],
    },
    { t: 'check', ids: ['ex-th-words', 'ex-th-own', 'ex-th-message'] },
    {
      t: 'deeper',
      title: 'Checked, or not?',
      blocks: [
        {
          t: 'md',
          md: `Make your exception **checked** (\`extends Exception\`) if whoever calls you can do something sensible about it. Make it **unchecked** (\`extends RuntimeException\`) if it means that the program is wrong.

Before you write your own, look at what is there: \`IllegalArgumentException\` for a bad value, \`IllegalStateException\` for a bad moment, \`UnsupportedOperationException\`.

Lambdas for streams may not throw checked ones. That is why many newer libraries only use unchecked ones.

Read more: Bloch, *Effective Java*, Items 70 to 72. The [Java Language Specification, chapter 11](https://docs.oracle.com/javase/specs/jls/se21/html/jls-11.html).`,
        },
      ],
    },
  ],
}

const resources: Page = {
  id: 'resources',
  title: 'It closes by itself',
  summary: 'try with resources.',
  blocks: [
    { t: 'viz', algo: 'pl-java-ex-closing', caption: 'Let copy() work. Is the order of closing the same?' },
    { t: 'syntax', id: 'with', title: 'Open it in the brackets' },
    {
      t: 'lab',
      id: 'suppressed',
      title: 'Two at once',
      ask: {
        q: 'The work throws "work". Then close() throws "close". Which one reaches the catch?',
        options: ['work', 'close', 'Both, one after the other'],
        miss: ['', 'With an old finally it would be this one, and "work" would be lost.', 'Only one exception can travel at a time.'],
        answer: 0,
        why: 'The first one matters more. The second is attached to it: getSuppressed().',
      },
    },
    { t: 'breakit', id: 'unflushed', title: 'Where is the text?', say: 'It should print done.' },
    {
      t: 'make',
      id: 'tags',
      title: 'Tags that close themselves',
      task: 'Write the class `Tag`. Making one prints `<name>`, closing it prints `</name>`, both without a new line. main opens two of them around a text.',
      tests: [
        { input: 'div b hi\n', output: '<div><b>hi</b></div>\n' },
        { input: 'p i yes\n', output: '<p><i>yes</i></p>\n' },
        { input: 'ul li x\n', output: '<ul><li>x</li></ul>\n' },
      ],
      hints: ['The class implements AutoCloseable. So it needs a method close().', 'Keep the name in a field: close() needs it too.', '`@Override public void close() { System.out.print("</" + name + ">"); }`'],
      slips: [
        { id: 'empty-close', out: ['<div><b>hi\n', '<p><i>yes\n', '<ul><li>x\n'], say: 'close() is called, but it does nothing yet.' },
        { id: 'no-slash', out: ['<div><b>hi<b><div>\n', '<p><i>yes<i><p>\n', '<ul><li>x<li><ul>\n'], say: 'The order is right. A closing tag has a / before its name.' },
      ],
    },
    { t: 'check', ids: ['ex-re-what', 'ex-re-scope', 'ex-re-order'] },
  ],
}

const lastly: Page = {
  id: 'finally',
  title: 'finally, and the cause',
  summary: 'Never lose what went wrong.',
  blocks: [
    { t: 'viz', algo: 'pl-java-ex-finally', caption: 'Try “throws another”. What still runs?' },
    { t: 'syntax', id: 'cause', title: 'Wrap it, but keep the cause' },
    {
      t: 'lab',
      id: 'return-first',
      title: 'Return, and then?',
      ask: {
        q: '`try { return 1; } finally { println("bye"); }` What comes out when main prints the result?',
        options: ['1, and no bye', '1, then bye', 'bye, then 1'],
        miss: ['finally runs even after a return.', 'main can only print when the method is over.', ''],
        answer: 2,
        why: 'The result is put aside, finally runs, and only then does the method give it back.',
      },
    },
    { t: 'breakit', id: 'no-cause', title: 'What was the reason?', say: 'It should print the message of the first exception: For input string: "x".' },
    { t: 'arrange', id: 'cleanup', title: 'Tidy up, always', goal: 'Print: clean, then failed.' },
    {
      t: 'make',
      id: 'retry',
      title: 'Try it again',
      task: '`call()` sometimes throws an IllegalStateException. Try it up to **k** times. Print `ok at try 2`, or `gave up` if all tries failed. The input is k, then what each call does.',
      tests: [
        { input: '3 fail fail ok\n', output: 'ok at try 3\n' },
        { input: '2 fail fail ok\n', output: 'gave up\n' },
        { input: '3 ok\n', output: 'ok at try 1\n' },
      ],
      hints: ['A loop from 1 to k, with a try inside.', 'After call(), it has worked: give back the text with return.', 'The catch only lets the loop go on. After the loop: `return "gave up";`'],
      slips: [
        { id: 'one-less', out: ['gave up\n', 'gave up\n', 'ok at try 1\n'], say: 'With k = 3, it only tries twice.' },
        { id: 'no-limit', out: ['ok at try 3\n', 'ok at try 3\n', 'ok at try 1\n'], say: 'It should stop after k tries, even if the next one would work.' },
      ],
    },
    { t: 'check', ids: ['ex-fi-empty', 'ex-fi-return', 'ex-fi-read'] },
    {
      t: 'deeper',
      title: 'Where to catch',
      blocks: [
        {
          t: 'md',
          md: `Catch an exception where you can **do** something: try again, use another value, tell the user. If you can't, let it pass.

Log it, or throw it on, but not both, or the same trouble appears in the log three times.

Each layer should speak its own language. A \`UserStore\` throws a \`StoreException\` with the \`SQLException\` as its cause, so its callers need not know that there is a database.

Never use exceptions for the normal way through a program. Making the stack trace is slow, and it reads badly.

Read more: Bloch, *Effective Java*, Items 69, 73 and 77. Horstmann, *Core Java*, Volume I, on exceptions.`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [family, travel, resources, lastly]
