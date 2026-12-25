import type { Page } from '@/learn/types'

/* Exceptions in Java: the shared words. The Java is in in/java.ts. */

const family: Page = {
  id: 'checked',
  title: 'Checked or unchecked',
  summary: 'The family of exceptions.',
  blocks: [
    {
      t: 'start',
      title: 'Rain, or a hole in the shoe',
      scene: 'It may rain, and that is nobody’s fault. So you take an umbrella. A hole in your shoe is different: you should have mended it.',
      before: 'Functions gave back −1 or null when something went wrong.',
      trouble: 'One forgotten check, and the program went on with −1 as if it were a real number.',
      idea: 'Trouble from **outside** you plan for: Java makes you. **Mistakes** in the code you mend.',
      like: [
        ['umbrella', 'Rain: plan for it', 'checked, such as `IOException`'],
        ['hammer', 'The hole: mend it', 'unchecked, such as `NullPointerException`'],
        ['hand', 'Putting the umbrella up', '`catch`'],
      ],
      terms: [
        ['Exception', 'An object that says what went wrong. It stops the normal way.'],
        ['Checked', 'The compiler makes you catch it or pass it on.'],
        ['Unchecked', 'It may come from anywhere. Nobody makes you catch it.'],
      ],
    },
    {
      t: 'reason',
      steps: [
        ['What can go wrong with my walk?', 'Rain, or a hole in my shoe. Both make my feet wet, but they are not the same kind of trouble.'],
        ['Could I have prevented it?', 'The hole, yes: I should have looked. The rain, never. I can only be ready for it.'],
        ['What does that mean for a program?', 'An index that is too large is a hole: mend the line. A file that is gone is rain: have a plan.'],
        ['Would I remember the plan?', 'Not always. Rain is rare, and everything works without the umbrella, until it doesn’t.'],
        ['Who reminds me?', 'The compiler, for the rain only. It won’t go on until I have a plan: that is a **checked** exception.'],
      ],
    },
    { t: 'viz', algo: 'pl-java-ex-family', caption: 'Now a NumberFormatException. Where is it decided?' },
    { t: 'syntax', id: 'catches', title: 'Catch what you can deal with' },
    {
      t: 'recipe',
      title: 'What to do with trouble',
      steps: [
        ['Ask: could the code have prevented it?', 'Yes: mend the code. No: plan for it.'],
        ['Put only the lines that can fail into `try`.', 'Then you know what the catch is about.'],
        ['Catch the special kind first, the general one below.', 'The first catch that fits takes it.'],
        ['In the catch, do something useful.', 'Ask again, take another file, or tell the user.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Which catch takes it?',
      goal: 'Turn “x” into a number, and see where the error lands.',
      lab: 'first-fits',
      rows: [
        { do: '`parseInt("x")` can’t make a number of it. It throws a NumberFormatException.', now: { text: 'x' } },
        { do: 'The rest of the try is skipped. Java looks at the catches from top to bottom.' },
        { do: 'The first one wants a NumberFormatException. It fits.', out: 'first' },
        { do: 'The second would fit too, but only one catch ever runs.' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Rain or a hole?',
          ask: 'Sort these: the server does not answer, a list is asked for item −1, a variable is null by mistake.',
          work: ['The server: outside my program. I can’t prevent it.', 'Item −1: I calculated wrongly.', 'null by mistake: I forgot to set it.'],
          answer: 'The first is rain, and checked. The other two are holes, and unchecked: mend them.',
        },
        {
          title: 'Swallowed',
          ask: 'Someone writes `catch (IOException e) {}` and is happy that it compiles. What happens on a rainy day?',
          work: ['The file can’t be read.', 'The catch takes the error, and does nothing.', 'The program goes on without the data, and nobody knows why.'],
          answer: 'The worst of all: an error that no one ever sees. At least write it down.',
        },
        {
          title: 'Woken up',
          ask: 'In the animation, take an `InterruptedException`. Must you plan for it?',
          algo: 'pl-java-ex-family',
          input: { s: 'InterruptedException' },
          answer: 'Yes: it is no RuntimeException, so it is checked.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Files and network', 'The file may be gone, the line may be cut: IOException.'],
        ['What people type', 'Catch the NumberFormatException, and ask again.'],
      ],
      avoid: [
        'A normal answer, such as “not found” in a search. Give back an Optional.',
      ],
    },
    { t: 'breakit', id: 'too-general', title: 'Two kinds of trouble', say: 'It should print not a number.' },
    {
      t: 'recap',
      mistakes: [
        ['You write `catch (Exception e) {}`.', 'The error is gone without a trace, and the program goes on with nonsense.', 'Catch what you expect, and do something.'],
        ['You catch a NullPointerException.', 'The mistake is still there. You only hide it.', 'Find the null.'],
      ],
      points: [
        'Checked: plan for it. Unchecked: mend it.',
        'Special first, general last.',
        'Never an empty catch.',
      ],
    },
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
    {
      t: 'start',
      title: 'Let me ask my boss',
      scene: 'You want your money back. The shop assistant can’t decide that, and asks the manager. The manager can’t either, and asks the owner. The owner can.',
      before: 'With error numbers, each function had to look, and hand the number up by hand.',
      trouble: 'If one in the middle forgot, nobody above ever heard of it.',
      idea: 'Trouble **climbs by itself** through the open calls, until somebody can deal with it.',
      like: [
        ['person', 'The assistant can’t decide', 'the method that throws'],
        ['steps', 'Up to the manager, up to the owner', 'the open calls'],
        ['hand', 'The one who can decide', 'the method with a fitting `catch`'],
      ],
      terms: [
        ['throw', 'Does it now: here goes an exception.'],
        ['throws', 'Says it in advance: this may come out of me.'],
        ['Stack trace', 'The list of calls that were open, the newest on top.'],
      ],
    },
    { t: 'viz', algo: 'pl-java-ex-story-refund', caption: 'Ask for 5, for 50 and for 100. The one who may decide is the last to be asked.' },
    {
      t: 'reason',
      steps: [
        ['Who notices the trouble first?', 'The one at the desk. But noticing it and being able to solve it are two things.'],
        ['What should the assistant do?', 'Not invent an answer, and not hide the question. Just pass it on as it is.'],
        ['Where does it stop?', 'With the first one who may decide. Those above are not troubled with it.'],
        ['Who is “above” in a program?', 'The method that called this one, and the one that called that. They are all still waiting for an answer.'],
        ['Do I carry it up by hand?', 'No. I **throw** it, and it climbs by itself through the open calls, until a `catch` fits.'],
      ],
    },
    { t: 'viz', algo: 'pl-java-ex-travel', caption: 'Put the catch into load. Does main notice anything?' },
    { t: 'syntax', id: 'throwing', title: 'One letter makes a difference' },
    {
      t: 'recipe',
      title: 'Catch it here, or pass it on?',
      steps: [
        ['Ask: can I do something about it here?', 'Only then is a catch right.'],
        ['If not, write `throws`, and let it pass.', 'The caller knows more about what is going on.'],
        ['Throw early, and say what was wrong.', '“age: −3” helps, “error” does not.'],
        ['Catch it where a person can be told.', 'At the top, there is somebody to talk to.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Reading a trace',
      goal: 'Follow an exception up through three calls.',
      lab: 'trace',
      rows: [
        { do: 'main calls load, and load calls read. Three calls are open.', now: { open: 'main, load, read' } },
        { do: 'read throws. It has no catch, so it ends.', now: { open: 'main, load' } },
        { do: 'load has none either.', now: { open: 'main' } },
        { do: 'main has one that fits. It prints the trace: first where it happened.', now: { open: 'main' }, out: 'read' },
        { do: 'Then who called that.', out: 'load' },
        { do: 'And who called that.', out: 'main' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A missing photo',
          ask: '`page()` calls `photo()`, and that calls `read()`. The file is gone. Who should catch it?',
          work: ['`read` knows only: no such file.', '`photo` could show a grey picture in its place.', '`page` need not hear of it: the rest of the page is fine.'],
          answer: '`photo()`: the first one that can do something useful.',
        },
        {
          title: 'After the throw',
          ask: 'A method has `throw new …;` in line 3, and `count++` in line 4. Does line 4 run?',
          work: ['A throw leaves the method at once.', 'It looks for a catch further up.'],
          answer: 'No. The compiler even says so: unreachable statement.',
        },
        {
          title: 'Nobody can',
          ask: 'In the animation, put no catch at all: `none`. Where does it end?',
          algo: 'pl-java-ex-travel',
          input: { s: 'none' },
          answer: 'Above main there is nobody. The program stops, and prints the way it came: the stack trace.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Checking what comes in', '`throw new IllegalArgumentException("age: " + age)` in the first line.'],
        ['A true story', 'In 1996 the first Ariane 5 was lost: a number did not fit, and nothing dealt with the error.'],
      ],
      avoid: [
        'Catching, only to throw the same again. Just let it pass.',
      ],
    },
    { t: 'breakit', id: 'unreported', title: 'Read a file', say: 'There is no such file. It should print no file.' },
    {
      t: 'recap',
      mistakes: [
        ['You write `throws Exception` everywhere.', 'Nobody can tell any more what may happen.', 'Name the kinds.'],
        ['You read a trace from the bottom.', 'There stands main, which is seldom to blame.', 'From the top, to the first line of your own.'],
      ],
      points: [
        'It climbs until a catch fits.',
        'Catch where you can do something.',
        'Read a trace from the top.',
      ],
    },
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
    {
      t: 'start',
      title: 'The fridge door',
      scene: 'You take the milk out, the phone rings, and you run. A good fridge door falls shut by itself.',
      before: 'You wrote `close()` in the last line.',
      trouble: 'If a line before it threw, that last line never ran. The file stayed open, or its end was never written.',
      idea: 'Open it **in the brackets of try**. Then it closes at the end, whatever happens in between.',
      like: [
        ['door', 'The door', 'the opened file'],
        ['repeat', 'The spring that shuts it', '`try (…)`'],
        ['phone', 'The phone rings', 'an exception in the middle'],
      ],
      terms: [
        ['Resource', 'Something you open and have to give back: a file, a connection.'],
        ['AutoCloseable', 'The promise to have a `close()`. Only such things may go in there.'],
      ],
    },
    { t: 'viz', algo: 'pl-java-ex-story-fridge', caption: 'On a quiet day both doors are shut. That is why the first kitchen feels safe.' },
    {
      t: 'reason',
      steps: [
        ['Why does the door stay open?', 'Not because I don’t know the rule. Something came between opening and shutting.'],
        ['Would a better plan help?', '“Shut the door” is the last line of the plan. If I never get there, it doesn’t matter how good it is.'],
        ['When is the best moment to think of shutting?', 'When I open it. Then I surely think of the door.'],
        ['What does the spring do?', 'It ties the two together. With the opening, the shutting is settled too, whatever comes.'],
        ['Where is the spring in Java?', 'In the brackets after `try`. What is opened there is closed at the end: **try-with-resources**.'],
      ],
    },
    { t: 'viz', algo: 'pl-java-ex-closing', caption: 'Let copy() work. Is the order of closing the same?' },
    { t: 'syntax', id: 'with', title: 'Open it in the brackets' },
    {
      t: 'recipe',
      title: 'How to use a file',
      steps: [
        ['Open it in the brackets: `try (var in = …)`.', 'From here on, closing is taken care of.'],
        ['Several? Put `;` between them.', 'The last one opened is closed first.'],
        ['Work with it inside the braces.', 'Outside, the variable doesn’t exist, so nobody uses a closed file.'],
        ['Add a catch if you can do something.', 'By then, everything is closed already.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Two errors at once',
      goal: 'The work fails, and then closing fails as well. Which one do we get?',
      lab: 'suppressed',
      rows: [
        { do: 'The door is opened.' },
        { do: '`work()` throws the exception “work”.', now: { flying: 'work' } },
        { do: 'Before anyone catches it, the door has to be closed. `close()` throws as well.', now: { flying: 'work' } },
        { do: 'The first one is the reason, so it stays the main one.', now: { flying: 'work' }, out: 'work' },
        { do: 'The second is not lost. It hangs on the first.', out: 'and close' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Copying a file',
          ask: 'You open one file to read, and one to write. Writing fails halfway. What must still be closed, and in which order?',
          work: ['Both are open.', 'The last one opened is closed first.', 'Both stand in the brackets, so this happens by itself.'],
          answer: 'First the writer, then the reader.',
        },
        {
          title: 'A Scanner for the keyboard',
          ask: 'Should `new Scanner(System.in)` go into the brackets?',
          work: ['Closing the Scanner also closes `System.in`.', 'After that, nobody in the program can read from the keyboard.', 'You didn’t open the keyboard.'],
          answer: 'Better not. Whoever opens something closes it, and Java opened this one.',
        },
        {
          title: 'All goes well',
          ask: 'In the animation, let `copy()` work. Is the order of closing the same?',
          algo: 'pl-java-ex-closing',
          input: { s: 'works' },
          answer: 'Yes. Closing doesn’t depend on whether the work was a success.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Files', '`Files.newBufferedReader`, and `Files.lines` too.'],
        ['Databases', 'A connection that is never given back is soon missing for others.'],
      ],
      avoid: [
        'Something that others go on using after you. Whoever opened it closes it.',
      ],
    },
    { t: 'breakit', id: 'unflushed', title: 'Where is the text?', say: 'It should print done.' },
    {
      t: 'recap',
      mistakes: [
        ['You write to a file, and it stays empty.', 'The text was still waiting in the writer.', 'Open it in `try (…)`: closing sends it off.'],
        ['You give back a reader from inside the try.', 'It is closed already when the caller gets it.', 'Read inside, and give back the text.'],
      ],
      points: [
        'Opened in the brackets, closed for you.',
        'Last opened, first closed.',
        'The first error counts, the other hangs on it.',
      ],
    },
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
    {
      t: 'start',
      title: 'Turn off the gas',
      scene: 'Dinner may turn out well, or burn. Either way, before you leave the kitchen, you turn off the gas.',
      before: 'You wrote the clean-up twice: once at the end, once in the catch.',
      trouble: 'A third way out, such as a `return` in the middle, missed both.',
      idea: '`finally` runs on **every way out**. And when you turn one error into another, keep the old one inside: it is the **cause**.',
      like: [
        ['bulb', 'Turn it off, whatever happened', '`finally`'],
        ['door', 'All ways out of the kitchen', 'normal end, `return`, exception'],
        ['mail', 'The first letter, inside the new one', 'the cause'],
      ],
      terms: [
        ['finally', 'The part that always runs last.'],
        ['Cause', 'The older exception inside a new one.'],
      ],
    },
    {
      t: 'reason',
      steps: [
        ['When do I turn off the gas?', 'When I leave the kitchen. It doesn’t matter whether dinner was a success.'],
        ['How many ways out are there?', 'More than I think: all done, something burnt, or somebody calls me away in the middle.'],
        ['Can I put a reminder at each one?', 'I can, until somebody adds a new way out and forgets it.'],
        ['What is the one thing they share?', 'That I leave. So the reminder belongs to leaving, not to each door.'],
        ['How does Java say that?', 'With `finally`: do this on the way out, whichever way it is. The **clean-up** then stands there once.'],
      ],
    },
    { t: 'viz', algo: 'pl-java-ex-finally', caption: 'Try “throws another”. What still runs?' },
    { t: 'syntax', id: 'cause', title: 'Wrap it, but keep the cause' },
    {
      t: 'recipe',
      title: 'How to clean up and pass on',
      steps: [
        ['Get what you need before the try: `lock.lock()`.', 'Only what you have, you must give back.'],
        ['Give it back in `finally`.', 'It runs after the try, and after the catch.'],
        ['Throw a new exception in the words of your part.', '“Can’t save user 7” says more than “line cut”.'],
        ['Hand the old one over as the last argument.', 'The trace then shows “Caused by”, and the real reason.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'return, and still finally',
      goal: 'f returns at once. Does the last part run?',
      lab: 'return-first',
      rows: [
        { do: 'main calls f. The try says: return 1.', now: { result: '1' } },
        { do: 'The 1 is put aside. Before f ends, finally has its turn.', now: { result: '1' }, out: 'bye' },
        { do: 'Now f ends, and main prints what it got.', now: { result: '1' }, out: '1' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'The waiting sign',
          ask: 'A page shows “please wait”, loads something, and hides the sign. Loading may fail. Where does the hiding go?',
          work: ['At the end of `try`? Then the sign stays for ever if loading fails.', 'In the `catch` as well? Then it is written twice.'],
          answer: 'In `finally`. It is hidden in every case.',
        },
        {
          title: 'The letter inside',
          ask: 'A program says only “can’t start”. In the trace below it stands “Caused by: port 80 is in use”. Which line helps you?',
          work: ['The first says what did not work.', 'The second says why.', 'It is there only because someone handed on the old exception.'],
          answer: 'The last “Caused by”. That is where you begin to look.',
        },
        {
          title: 'A good day',
          ask: 'In the animation, let `work()` be `is fine`. Which blocks run?',
          algo: 'pl-java-ex-finally',
          input: { s: 'is fine' },
          answer: '`try` and `finally`. The `catch` has nothing to do.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Locks', '`lock.unlock()` in finally: the API itself shows it that way.'],
        ['Putting things back', 'The old colour, the old folder, the waiting sign.'],
      ],
      avoid: [
        'Files and all that has a `close()`: `try (…)` is shorter and safer.',
      ],
    },
    { t: 'breakit', id: 'no-cause', title: 'What was the reason?', say: 'It should print the message of the first exception: For input string: "x".' },
    {
      t: 'recap',
      mistakes: [
        ['You write `return` inside finally.', 'It swallows the exception, and nobody hears of it.', 'Only clean up there.'],
        ['You write `throw new StoreException("failed")`.', 'The real reason is gone from the trace.', 'Hand `e` over as well.'],
      ],
      points: [
        'It runs on every way out.',
        'No return in finally.',
        'Always hand on the cause.',
      ],
    },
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
