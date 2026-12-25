import type { Page } from '@/learn/types'

/*
 * Recursion: the words every language shares. The code is in in/<language>.ts.
 */

/** What each language says when a recursion never ends. */
const TOO_DEEP = { java: 'StackOverflowError', python: 'RecursionError', js: 'call stack', go: 'stack overflow' }

export const basics: Page = {
  id: 'basics',
  title: 'A function that calls itself',
  summary: 'Ask yourself a smaller question, and wait for the answer.',
  blocks: [
    {
      t: 'start',
      title: 'Ask the one in front of you',
      scene: 'You stand in a long queue and can’t see its beginning. Which place are you in, if you can only talk to the person in front of you?',
      before: 'You could step out, walk to the front and count everybody on the way.',
      trouble: 'Then your place in the queue is gone. And folders inside folders can’t be walked along at all.',
      idea: 'Ask the person in front for **their** place, and add one. The first person knows it without asking.',
      like: [
        ['person', 'You, with your question', 'a call, `up_to(4)`'],
        ['message', '“Which place are you in?”', 'the **same function**, one step smaller'],
        ['flag', 'The first one: “I am number 1”', 'the **base case**, which asks nobody'],
        ['plus', 'Each one adds one and tells the next', 'what a call does with the answer'],
      ],
      but: 'A queue could also be counted with a loop. Things inside things of the same kind can’t.',
      terms: [
        ['Recursion', 'A function that calls itself, with a smaller problem.'],
        ['Base case', 'The smallest problem. It is answered at once, without another call.'],
      ],
    },
    { t: 'viz', algo: 'pl-rec-story-queue', caption: 'The question goes forward. The answers come back.' },
    {
      t: 'reason',
      steps: [
        ['What can I find out by myself?', 'Almost nothing. I see one person, and I don’t know how many stand before them.'],
        ['What would help me?', 'The place of the person in front. If they are number 7, I am number 8.'],
        ['How do they know theirs?', 'In the same way as I do: they ask the next one. It is my own question, only one place nearer to the front.'],
        ['Does the asking ever end?', 'Yes, at the first person. Nobody stands before them, so they know it: number 1.'],
        ['And then?', 'The answers come back, one after the other. Each adds one, until the answer reaches me.'],
        ['What is a function called that asks itself a smaller question?', 'It is **recursion**. The question that needs no asking is its **base case**.'],
      ],
    },
    { t: 'viz', algo: 'pl-rec-fact', caption: 'fact(3) is 3 × 2 × 1. Watch who waits for whom.' },
    { t: 'syntax', id: 'basics', title: 'Two parts, always' },
    {
      t: 'recipe',
      title: 'How to write a function that calls itself',
      steps: [
        ['Say in one sentence what the function gives.', 'The smaller call gives just that.'],
        ['Find the smallest problem and answer it at once.', 'This is where the asking ends. It goes **first** in the body.'],
        ['Make the problem a little smaller: `n - 1`.', 'Every call has to get closer to the smallest one.'],
        ['Call the function with the smaller problem.', 'By your sentence, it gives the right answer for that.'],
        ['Add your own small part, and hand it back.', 'The call that waits for you needs the whole answer.'],
      ],
    },
    {
      t: 'lab',
      id: 'basics',
      title: 'Up to four',
      ask: { q: 'Each call adds its n to a smaller call. What is printed?', options: ['4', '10', '24', '0'], answer: 1, miss: ['That is only the first n. The smaller calls add theirs.', '', 'That would be with ×, and here it is +.', '0 is only what the last call gives.'], why: '4 + 3 + 2 + 1 + 0 = 10. The call with 0 is the one that stops it.' },
    },
    {
      t: 'worked',
      title: 'The same program, step by step',
      goal: 'Add up the numbers from 4 down to 0, with five calls.',
      lab: 'basics',
      rows: [
        { do: 'The call with 4 needs the answer for 3 first. It waits.', now: { n: '4' } },
        { do: 'The call with 3 needs the answer for 2. It waits too.', now: { n: '3' } },
        { do: '2 waits for 1, and 1 waits for 0.', now: { n: '1' } },
        { do: 'n is 0: the base case hands back 0 and asks nobody.', now: { n: '0' } },
        { do: 'Now it goes back. 1 + 0 is 1, and 2 + 1 is 3.', now: { n: '2' } },
        { do: '3 + 3 is 6.', now: { n: '3' } },
        { do: '4 + 6 is 10. The first call is finished last. Print it.', now: { n: '4' }, out: '10' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'How much is in this folder?',
          ask: 'A folder holds 3 files and one folder. That one holds 2 files and a folder with 4 files. How many files in all?',
          work: ['Ask the innermost folder: it has no folder in it, so 4.', 'The one around it: 2 of its own and those 4 make 6.', 'The outer one: 3 of its own and those 6.'],
          answer: '9 files. Every folder does the same: count its own, and ask the folders inside.',
        },
        {
          title: 'A chain letter to the end',
          ask: 'Five friends stand in a row. Each one knows only the next. How many calls does it take to ask the last one’s name?',
          work: ['The first asks the second, the second asks the third, and so on.', 'The fifth has nobody to ask, and says the name.', 'That name goes back the same way, unchanged.'],
          answer: 'Five calls, counting the first one. Handing on an answer unchanged is allowed too.',
        },
        {
          title: 'The smallest problem right away',
          ask: 'The animation works out fact(1). How many calls does it make?',
          algo: 'pl-rec-fact',
          input: { n: '1' },
          answer: 'One. The base case answers it, and nobody has to wait.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Folders in folders', 'The command `du` finds out how much room a folder takes. It goes into every folder inside, too.'],
        ['Comments with replies', 'A reply can have replies of its own.'],
        ['Sorting', 'Merge sort sorts one half, then the other, with itself, and puts the two together.'],
      ],
      avoid: ['You walk along a plain row. A loop does that with less writing and less memory.'],
    },
    { t: 'breakit', id: 'basics', title: 'Four factorial', say: '4 times 3 times 2 times 1. It should print 24.' },
    {
      t: 'recap',
      mistakes: [
        ['Forgetting the base case.', { any: 'The calls never end, until the stack is full and the program stops.' }, 'Write it first, before the call.'],
        ['Calling with the same number: `up_to(n)` inside `up_to(n)`.', 'The problem never gets smaller, so the base case is never reached.', 'Check that the call has something smaller in its brackets.'],
      ],
      points: [
        'Two parts: a base case, and a smaller call.',
        'Every call has its own n and waits for the one it made.',
        'The answers come back in the reverse order.',
      ],
    },
    {
      t: 'make',
      id: 'power',
      title: 'Powers',
      task: 'Finish `power`: b multiplied by itself e times. Let it call itself, with no loop.',
      tests: [
        { input: '2 10\n', output: '1024\n' },
        { input: '-3 3\n', output: '-27\n' },
        { input: '5 0\n', output: '1\n' },
      ],
      hints: ['How does 2 to the 10th follow from 2 to the 9th?', 'It is one more 2 to multiply with.', 'Hand back b * power(b, e - 1).'],
      slips: [
        { id: 'one-b', out: ['2\n', '-3\n', '1\n'], say: 'That is b itself, used once. Who multiplies the other times?' },
        { id: 'adds', out: ['21\n', '-8\n', '1\n'], say: 'You add b each time. A power multiplies.' },
        { id: 'times', out: ['20\n', '-9\n', '1\n'], say: '2 times 10 is 20. A power uses b as a factor again and again.' },
        { id: 'zero', langs: ['c', 'cpp', 'java', 'python', 'go', 'rust'], out: ['0\n', '0\n', '0\n'], say: 'Every answer is 0. The last call hands back 0, and anything times 0 is 0.' },
        { id: 'never-smaller', langs: ['java', 'python', 'js', 'go'], out: [{ stops: TOO_DEEP }, { stops: TOO_DEEP }, '1\n'], say: 'The stack is full: every call asks for the same power again. What has to get smaller?' },
      ],
    },
    {
      t: 'bridge',
      id: 'basics',
      title: 'Recursion elsewhere',
      rows: [
        { id: 'stop', name: 'The base case' },
        { id: 'call', name: 'The smaller call' },
        { id: 'types', name: 'What goes in and out' },
      ],
    },
    { t: 'check', ids: ['rc-bas-parts', 'rc-bas-out', 'rc-bas-frames', 'rc-bas-neg'] },
    {
      t: 'deeper',
      title: 'Why it cannot go on for ever',
      blocks: [
        { t: 'md', md: 'Two things must hold. Some input is answered **without** a further call: the base case. And every call gets **nearer** to it. For `fact`, n shrinks by 1 and stops at 1. If either is missing, the calls pile up until the stack is full.' },
        { t: 'md', md: 'It is the same argument as a proof by induction. The answer for 1 is right. If the answer for n − 1 is right, then n times that is right too. So it is right for every n.' },
        { t: 'only', langs: ['c', 'cpp', 'java', 'rust', 'go'], blocks: [{ t: 'md', md: 'Factorials grow fast. 13! no longer fits into 32 bits, and 21! not into 64.' }] },
        { t: 'only', langs: ['js'], blocks: [{ t: 'md', md: 'Factorials grow fast. From 19! on, a plain number may no longer be exact. `BigInt` stays exact.' }] },
        { t: 'md', md: '**Sources.** Kernighan & Ritchie, *The C Programming Language*, §4.10; Abelson & Sussman, *Structure and Interpretation of Computer Programs*, §1.2.1; Downey, *Think Python*, 2nd ed., §5.8.' },
      ],
    },
  ],
}

export const thinking: Page = {
  id: 'thinking',
  title: 'Trust the smaller call',
  summary: 'Do one small step yourself and leave the rest.',
  blocks: [
    {
      t: 'start',
      title: 'Take one, hand on the rest',
      scene: 'A bag of coins has to be added up. You take out one coin and give the bag to a friend. What do you still need to know?',
      before: 'You could follow every single call in your head, down to the last one and all the way back.',
      trouble: 'After three calls you have lost the thread, and with ten coins nobody can do it.',
      idea: 'Do **one** small step yourself. **Trust** the call to do the rest correctly. Then join the two.',
      like: [
        ['coins', 'The coin you keep', '`n % 10`, the last digit'],
        ['bag', 'The bag you hand on', 'the smaller call, with the rest'],
        ['people', 'Your friend, who tells you a sum', 'the answer you **trust**'],
      ],
      terms: [
        ['The rest', 'The problem without the part you did yourself. It is the same kind of problem.'],
        ['Digit sum', 'All digits added up. For 508 it is 5 + 0 + 8.'],
      ],
    },
    { t: 'viz', algo: 'pl-rec-story-coins', caption: 'Nobody sees the whole sum. Everyone does one addition.' },
    {
      t: 'reason',
      steps: [
        ['What is the smallest thing I can do myself?', 'Take one coin. I know what it is worth without asking.'],
        ['What is left when I have done that?', 'A bag of coins that has to be added up. That is the problem I had, only smaller.'],
        ['Do I have to know how my friend does it?', 'No. I only have to know **what** I get back: the sum of the coins in the bag.'],
        ['How do I get from that sum to mine?', 'I add my coin. That one addition is all my work.'],
        ['When does nobody have to be asked?', 'When the bag is empty. Its sum is 0.'],
        ['What kind of thinking is this?', 'I check one step and the smallest case, and believe the rest. People call it the **leap of faith**.'],
      ],
    },
    { t: 'viz', algo: 'pl-rec-sum', caption: 'A list is its first number and the rest. The rest is a list again.' },
    { t: 'syntax', id: 'thinking', title: 'One step, and the rest' },
    {
      t: 'recipe',
      title: 'How to find the step',
      steps: [
        ['Imagine that the function works already, for anything smaller.', 'You may use it now, although you have not written it yet.'],
        ['Cut the problem into one easy piece and the rest.', 'The rest must be a problem of the same kind.'],
        ['Write down the answer for the rest, on a real example.', 'For 508 the rest is 50, and its digit sum is 5.'],
        ['Ask: how do I get from there to the whole answer?', '5 and the digit 8 make 13. So the step is “plus the last digit”.'],
        ['Check the smallest case by hand.', 'If this one and the step are right, all the others are right too.'],
      ],
    },
    {
      t: 'lab',
      id: 'thinking',
      title: 'Digits of 508',
      ask: { q: 'n % 10 is the last digit, n / 10 is everything before it. What is printed?', options: ['508', '8', '5', '13'], answer: 3, miss: ['The digits are added, not put together again.', 'That is only the last digit.', 'That is what the smaller call gives. The 8 is missing.', ''], why: '8 + the digit sum of 50. That is 8 + 0 + 5 = 13.' },
    },
    {
      t: 'worked',
      title: 'The same program, step by step',
      goal: 'The digit sum of 508, one digit in each call.',
      lab: 'thinking',
      rows: [
        { do: 'Cut 508 into 8 and 50. Ask for the digit sum of 50.', now: { n: '508' } },
        { do: 'Cut 50 into 0 and 5. Ask for the digit sum of 5.', now: { n: '50' } },
        { do: '5 has one digit only. It is its own digit sum, so 5 goes back.', now: { n: '5' } },
        { do: '0 + 5 is 5. That goes back too.', now: { n: '50' } },
        { do: '8 + 5 is 13. Print it.', now: { n: '508' }, out: '13' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'The largest number',
          ask: 'Find the largest of 4, 9, 2 with one step and trust. What is the step?',
          work: ['Set the 4 aside. The rest is 9, 2.', 'Trust: the largest of the rest is 9.', 'The step: take the larger one of 4 and 9.', 'The smallest case: a list with one number is its own largest.'],
          answer: '9. The step is one comparison.',
        },
        {
          title: 'A word backwards',
          ask: 'Turn “tea” around. What do you do yourself, and what do you hand on?',
          work: ['Set the first letter aside: t. The rest is “ea”.', 'Trust: “ea” turned around is “ae”.', 'The t belongs behind it.', 'The smallest case: an empty word stays empty.'],
          answer: '“aet”. Your step is to put one letter at the end.',
        },
        {
          title: 'A list with one number',
          ask: 'The animation adds up a list with only a 9. What does the second call get?',
          algo: 'pl-rec-sum',
          input: { xs: '9' },
          answer: 'An empty list, and it hands back 0. Then 9 + 0 is 9.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Making fractions smaller', 'Euclid’s method turns 12 / 18 into 2 / 3. It asks itself with two smaller numbers.'],
        ['Searching in something sorted', 'Look in the middle, then search one half in the same way.'],
        ['Reading formulas', 'What stands inside brackets is a formula again: `2 * (3 + (4 - 1))`.'],
      ],
      avoid: ['The rest is not the same kind of problem. Then you need another function, not this one again.'],
    },
    { t: 'breakit', id: 'thinking', title: 'The same sum, again', say: 'The digits of 508 add up to 13.' },
    {
      t: 'recap',
      mistakes: [
        ['Trying to follow every call in your head.', 'You get lost, and change lines that were right.', 'Check one step and the smallest case. Nothing else.'],
        ['Doing the friend’s work as well.', 'The first digit is counted twice.', 'Do your own piece only. The rest belongs to the call.'],
      ],
      points: [
        'One small step yourself, the rest by a call.',
        'Trust what the call gives. Don’t look inside.',
        'A right step and a right smallest case make the whole thing right.',
      ],
    },
    { t: 'arrange', id: 'gcd', title: 'Euclid in three lines', goal: 'The largest number that divides 12 and 18. Put the lines in order so the program prints 6.' },
    {
      t: 'make',
      id: 'digits',
      title: 'How many digits?',
      task: 'Print how many digits a number has. The program below says 1 for all of them.',
      tests: [
        { input: '90210\n', output: '5\n' },
        { input: '7\n', output: '1\n' },
        { input: '1000\n', output: '4\n' },
      ],
      hints: ['n / 10 has one digit fewer than n.', 'Who counts the digit that was cut off?', 'Hand back 1 plus what the smaller call says.'],
      slips: [
        { id: 'ones', out: ['1\n', '1\n', '1\n'], say: 'Only the last call counts its digit. The others pass the 1 on.' },
        { id: 'digit-values', out: ['4\n', '1\n', '1\n'], say: 'That adds up what the digits are worth. Each digit should count as 1.' },
        { id: 'one-short', out: ['4\n', '0\n', '3\n'], say: 'Always one short: 7 has no digits at all. What should the last call hand back?' },
      ],
    },
    {
      t: 'bridge',
      id: 'thinking',
      title: 'The rest of a list elsewhere',
      rows: [
        { id: 'empty', name: 'Is it empty?' },
        { id: 'rest', name: 'All but the first' },
      ],
    },
    { t: 'check', ids: ['rc-thk-faith', 'rc-thk-digits', 'rc-thk-fill', 'rc-thk-half'] },
    {
      t: 'deeper',
      title: 'How to write one yourself',
      blocks: [
        { t: 'md', md: '1. What is the smallest input, and its answer?\n2. **Assume** the function already works for anything smaller.\n3. How do you get your answer from that one? Write only this step.\n\nDon\'t follow all the calls in your head. Check the smallest case and one step.' },
        { t: 'only', langs: ['python', 'js'], blocks: [{ t: 'md', md: 'The slice copies the whole rest for each call, so a list of 1,000 numbers copies about 500,000. For long lists pass a position instead, or use a loop.' }] },
        { t: 'only', langs: ['java'], blocks: [{ t: 'md', md: 'With a plain array you pass a position: `total(xs, i + 1)`. The array stays one, and `i` says where the rest begins.' }] },
        { t: 'only', langs: ['cpp'], blocks: [{ t: 'md', md: '`std::span` (C++20) is a view of numbers that live elsewhere: a pointer and a length. Taking `std::vector<int>` by value would copy the rest for every call.' }] },
        { t: 'md', md: 'Euclid\'s way works because every number that divides both a and b also divides a % b.' },
        { t: 'md', md: '**Sources.** Downey, *Think Python*, 2nd ed., §6.6 "Leap of faith"; Felleisen and others, *How to Design Programs*, part II; Cormen and others, *Introduction to Algorithms*, ch. 31.2.' },
      ],
    },
  ],
}

export const order: Page = {
  id: 'order',
  title: 'Before and after the call',
  summary: 'The same line, above or below the call, runs in a different order.',
  blocks: [
    {
      t: 'start',
      title: 'Down the stairs and up again',
      scene: 'Going down to a cellar you read a sign on every step. On the way up you read the backs of the signs. In which order do they come?',
      before: 'You could write one loop for the way down and a second one for the way up.',
      trouble: 'The second loop has to know where the first one ended. And in a tree of folders there is no single way back.',
      idea: 'A line **above** the call runs on the way down. A line **below** the call runs on the way back up, in reverse order.',
      like: [
        ['steps', 'Going down', 'the calls, one inside the other'],
        ['flag', 'The cellar floor: turn around', 'the base case'],
        ['undo', 'Coming up, the last step first', 'the lines **below** the call'],
      ],
      terms: [['The way back', 'What happens after the smaller call is over: each waiting call goes on.']],
    },
    { t: 'viz', algo: 'pl-rec-story-cellar', caption: 'The numbers say when a sign is read. Compare the two rows.' },
    {
      t: 'reason',
      steps: [
        ['When do I read the front of a sign?', 'As soon as I arrive on that step. So the top one comes first.'],
        ['When do I read its back?', 'Only when I have been all the way down and come past it again.'],
        ['Which back do I see first?', 'The one on the lowest step. The step I left last is the first one I meet again.'],
        ['What does each step have to remember?', 'That something still has to be done there. In the program this is the waiting call, with its own n.'],
        ['So how do I turn an order around?', 'I put the line **after the call**. The **call stack** then does the turning around for me.'],
      ],
    },
    { t: 'viz', algo: 'pl-rec-order', caption: 'One line above the call and one below. When does each get its turn?' },
    { t: 'syntax', id: 'order', title: 'Down, turn, up' },
    {
      t: 'recipe',
      title: 'Above or below the call?',
      steps: [
        ['Say in words who should come first: the big one or the small one.', 'This alone decides where the line goes.'],
        ['The big one first? Put the line above the call.', 'It runs before anything smaller has begun.'],
        ['The small one first? Put it below the call.', 'By then everything smaller is over.'],
        ['Try it with 2, on paper.', 'Two calls are enough to see the order.'],
      ],
    },
    {
      t: 'lab',
      id: 'order',
      title: 'Print after the call',
      ask: { q: 'show(3) prints only after its call. In which order do the numbers come?', options: ['3, 2, 1', '3, 3, 3', '1, 2, 3', 'only 3'], answer: 2, miss: ['That would be a print before the call.', 'Every call has an n of its own.', '', 'Each call prints, not only the first.'], why: 'Every call waits for the smaller one. The smallest finishes first.' },
    },
    {
      t: 'worked',
      title: 'The same program, step by step',
      goal: 'The line that prints stands below the call. Who gets to it first?',
      lab: 'order',
      rows: [
        { do: 'show(3) calls show(2) before it prints. It waits.', now: { n: '3' } },
        { do: 'show(2) calls show(1). It waits too.', now: { n: '2' } },
        { do: 'show(1) calls show(0). That is the base case: it goes back without printing.', now: { n: '0' } },
        { do: 'show(1) goes on below its call.', now: { n: '1' }, out: '1' },
        { do: 'Then show(2) goes on.', now: { n: '2' }, out: '2' },
        { do: 'And show(3), which was the first to begin.', now: { n: '3' }, out: '3' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Getting dressed and undressed',
          ask: 'You put on a shirt, a sweater and a coat. In which order do they come off?',
          work: ['Shirt, sweater, coat: that is the way in.', 'The coat was put on last, so it lies on top.', 'It has to come off first.'],
          answer: 'Coat, sweater, shirt. Putting on stands above the call, taking off below it.',
        },
        {
          title: 'Deleting a folder',
          ask: 'A folder can only be deleted when it is empty. It has a folder in it. Does “delete” stand above or below the call?',
          work: ['The inner folder must go first.', 'So the call for the inner one comes first.', 'Then this folder is empty.'],
          answer: 'Below the call. Above it, the folder would still be full.',
        },
        {
          title: 'No steps at all',
          ask: 'The animation starts with n = 0. What is printed?',
          algo: 'pl-rec-order',
          input: { n: '0' },
          answer: 'Nothing. The first call is the base case, so neither line is reached.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Numbers in binary', 'Dividing by 2 finds the last digit first. Printing after the call puts them in the right order.'],
        ['The command `find`', 'It names a folder before its contents. With `-depth` the contents come first.'],
        ['Undoing steps', 'What was done last has to be undone first.'],
      ],
      avoid: ['You only want to go through a row from the back. A loop that counts down is shorter.'],
    },
    { t: 'breakit', id: 'order', title: 'Countdown', say: 'It should print 3, 2, 1.' },
    {
      t: 'recap',
      mistakes: [
        ['Thinking that a call ends when the smaller one begins.', 'You are surprised that it prints later on.', 'It only waits. Every line below the call still runs.'],
        ['Expecting the n to be 0 on the way back.', 'You look for zeros in the output.', 'Each call has its own n. The one of `show(3)` is still 3.'],
      ],
      points: [
        'Above the call: on the way down, the big one first.',
        'Below the call: on the way up, the small one first.',
        'The waiting calls turn the order around.',
      ],
    },
    { t: 'arrange', id: 'binary', title: 'Six in binary', goal: 'n % 2 is the last binary digit of n. Put the lines in order so the program prints 110.' },
    {
      t: 'make',
      id: 'there',
      title: 'There and back',
      task: 'Print n down to 1 and up to n again, one number a line. The way back is missing.',
      tests: [
        { input: '3\n', output: '3\n2\n1\n2\n3\n' },
        { input: '1\n', output: '1\n' },
        { input: '5\n', output: '5\n4\n3\n2\n1\n2\n3\n4\n5\n' },
      ],
      hints: ['Every call but the last still knows its n when the smaller one is over.', 'What runs after the call runs on the way up.', 'Print n once more, below the call.'],
      slips: [
        { id: 'way-down', out: ['3\n2\n1\n', '1\n', '5\n4\n3\n2\n1\n'], say: 'The way down is there. What could each call do when the smaller one is over?' },
        { id: 'ones-twice', out: ['3\n2\n1\n1\n2\n3\n', '1\n1\n', '5\n4\n3\n2\n1\n1\n2\n3\n4\n5\n'], say: 'The 1 is the turning point. It should stand there once.' },
        { id: 'side-by-side', out: ['3\n3\n2\n2\n1\n', '1\n', '5\n5\n4\n4\n3\n3\n2\n2\n1\n'], say: 'Each number stands twice, side by side. A line above the call still belongs to the way down.' },
        { id: 'one-behind', out: ['3\n2\n1\n1\n2\n', '1\n', '5\n4\n3\n2\n1\n1\n2\n3\n4\n'], say: 'The way back is one number behind. What is n in the call that goes on?' },
      ],
    },
    {
      t: 'bridge',
      id: 'order',
      title: 'The two small words elsewhere',
      rows: [
        { id: 'early', name: 'Leave without a value' },
        { id: 'line', name: 'Print, stay on the line' },
      ],
    },
    { t: 'check', ids: ['rc-ord-out', 'rc-ord-why', 'rc-ord-bin', 'rc-ord-tail'] },
    {
      t: 'deeper',
      title: 'Tail calls',
      blocks: [
        { t: 'md', md: 'When the call is the very last thing a function does, nothing is left to do on the way up. Its frame could be used again, and the recursion becomes a loop. That is a **tail call**. `return n * fact(n - 1)` is not one: the multiplication comes after.' },
        { t: 'only', langs: ['c', 'cpp'], blocks: [{ t: 'md', md: 'gcc and clang do this at `-O2`. The language does not promise it, so don\'t build on it.' }] },
        { t: 'only', langs: ['rust'], blocks: [{ t: 'md', md: 'A release build often does this. Rust does not promise it, so don\'t build on it.' }] },
        { t: 'only', langs: ['java', 'python', 'go'], blocks: [{ t: 'md', md: 'Your language does not do this. Every call gets a frame, so a deep tail call fills the stack like any other.' }] },
        { t: 'only', langs: ['js'], blocks: [{ t: 'md', md: 'The JavaScript standard asks for it in strict code. Safari does it; Node and Chrome do not.' }] },
        { t: 'md', md: '**Sources.** Abelson & Sussman, *Structure and Interpretation of Computer Programs*, §1.2.1; Kernighan & Ritchie, *The C Programming Language*, §4.10 (`printd`); the ECMAScript specification, §15.10 "Tail Position Calls".' },
      ],
    },
  ],
}

export const tree: Page = {
  id: 'tree',
  title: 'Two calls make a tree',
  summary: 'Two calls at every step soon repeat old work.',
  blocks: [
    {
      t: 'start',
      title: 'Asking two friends',
      scene: 'In the row 0, 1, 1, 2, 3, 5 each number is the sum of the two before it. You ask two friends for those two. What happens then?',
      before: 'Each friend asks two others, and each of those asks two more. It works, and it is easy to say.',
      trouble: 'The same question reaches people again and again. For place 50 it is asked more than 40 billion times in all.',
      idea: 'Two calls in one function make a **tree**. If the same question turns up in it twice, **write the answer down** the first time.',
      like: [
        ['branch', 'Each one asks two others', 'two calls in one line'],
        ['repeat', 'The same question once more', 'a call with the same n'],
        ['note', 'Answers pinned to a wall', 'a **memo**: answers kept outside the call'],
      ],
      terms: [
        ['Fibonacci numbers', '0, 1, 1, 2, 3, 5, 8 and so on. Each is the sum of the two before it.'],
        ['Memo', 'A list of answers that are known already.'],
      ],
    },
    { t: 'viz', algo: 'pl-rec-story-wall', caption: 'First without the notes on the wall, then with them. Compare the questions.' },
    {
      t: 'reason',
      steps: [
        ['How do I get the number at place 5?', 'From places 4 and 3. So I ask two smaller questions, and add.'],
        ['What does the one with place 4 do?', 'The same: ask for 3 and for 2. Now somebody asks for 3 a second time.'],
        ['Is that bad?', 'Not once. But each 3 asks for 2 and 1 again. With every place more there are about 1.6 times as many questions.'],
        ['Is the answer different the second time?', 'Never. Place 3 has the same number, whoever asks.'],
        ['So what should I do with an answer?', 'Keep it where everybody can see it, and look there before asking. That is **memoization**.'],
      ],
    },
    { t: 'viz', algo: 'pl-rec-fib', caption: 'Each Fibonacci number is the sum of the two before it: 0, 1, 1, 2, 3, 5.' },
    { t: 'syntax', id: 'tree', title: 'Two questions in one line' },
    {
      t: 'recipe',
      title: 'Two calls without double work',
      steps: [
        ['Write the plain version first: base cases, then both calls.', 'It is short, and you can check it with small numbers.'],
        ['Draw the calls for a small n.', 'You see at once whether a question comes twice.'],
        ['If one does, make a memo **outside** the function.', 'Inside, every call would start with an empty one.'],
        ['Before working something out, look into the memo.', 'A known answer costs one look.'],
        ['After working it out, write it down, then hand it back.', 'The next one who asks will find it.'],
      ],
    },
    {
      t: 'lab',
      id: 'tree',
      title: 'Counting the calls',
      ask: { q: 'calls(n) counts how many calls fib(n) makes, itself included. How many for 5?', options: ['5', '9', '15', '32'], answer: 2, miss: ['Each call makes two more, so there are far more than 5.', 'That is fib(4) alone.', '', 'That is 2 × 2 × 2 × 2 × 2. The branches are not all equally long.'], why: '1 for itself, 9 for fib(4) and 5 for fib(3). It grows by about 1.6 times with each step.' },
    },
    {
      t: 'worked',
      title: 'The same program, step by step',
      goal: 'Count the calls for 5 by starting with the small ones.',
      lab: 'tree',
      rows: [
        { do: 'For 0 and for 1 there is one call: the base case.', now: { n: '1' } },
        { do: 'For 2: itself, and one each for 1 and 0. That makes 3.', now: { n: '2' } },
        { do: 'For 3: itself, 3 for the 2, and 1 for the 1. That makes 5.', now: { n: '3' } },
        { do: 'For 4: 1 + 5 + 3 = 9.', now: { n: '4' } },
        { do: 'For 5: 1 + 9 + 5 = 15. Print it.', now: { n: '5' }, out: '15' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Your ancestors',
          ask: 'You have 2 parents, and each of them has 2. How many people are there 10 generations back?',
          work: ['One generation back: 2. Two back: 4. Three back: 8.', 'Each step doubles the number.', 'Ten times doubled is 2 × 2 × … × 2.'],
          answer: '1024. A tree that branches at every step gets wide very soon.',
        },
        {
          title: 'Streets in a grid',
          ask: 'You walk 2 blocks to the right and 1 down, in any order. How many ways are there?',
          work: ['The first block goes right or down: two smaller problems.', 'Right first: 1 right and 1 down are left. That has 2 ways.', 'Down first: 2 to the right are left. That has 1 way.'],
          answer: '3 ways. Again two calls, added up.',
        },
        {
          title: 'A very small tree',
          ask: 'The animation works out fib(2). How many calls are there, and is anything done twice?',
          algo: 'pl-rec-fib',
          input: { n: '2' },
          answer: '3 calls, and nothing twice. The double work starts with 3.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Trying out every choice', 'Take this one or leave it: two calls. Puzzles and route planners search in this way.'],
        ['Things that really are trees', 'Families, folders, the parts of a web page. There no branch comes twice.'],
        ['Remembering answers', { any: 'If the same question comes back, a memo turns billions of calls into a few dozen.', python: '`@functools.cache` above a function gives it a memo, without any other change.' }],
      ],
      avoid: ['Fibonacci numbers in real work. A loop that keeps the last two numbers does it without any tree.'],
    },
    { t: 'breakit', id: 'tree', title: 'A function with a memory', say: 'It should print 6765, worked out in 39 calls.' },
    {
      t: 'recap',
      mistakes: [
        ['Trying a small n only, and thinking that it is fast.', 'fib(10) is there at once. fib(50) runs for minutes or hours.', 'Count the calls, or try n twice as large.'],
        ['Writing only one base case.', '`fib(1)` asks for `fib(-1)`, and the asking never ends.', 'Two steps back need two base cases: 0 and 1.'],
      ],
      points: [
        'Two calls at every step make a tree.',
        'A tree is fine as long as no question comes twice.',
        'If one does, keep its answer outside the function.',
      ],
    },
    {
      t: 'make',
      id: 'climb',
      title: 'Climbing stairs',
      task: 'You climb n stairs, one or two at a time. In how many ways? The program only ever takes one.',
      tests: [
        { input: '4\n', output: '5\n' },
        { input: '1\n', output: '1\n' },
        { input: '10\n', output: '89\n' },
      ],
      hints: ['The first move is either one stair or two.', 'After one stair, n - 1 are left. After two, n - 2.', 'Add the ways of both: climb(n - 1) + climb(n - 2).'],
      slips: [
        { id: 'one-way', out: ['1\n', '1\n', '1\n'], say: 'One stair at a time gives one way only. The first move may be two stairs.' },
        { id: 'none-left', out: ['3\n', '1\n', '55\n'], say: 'With 0 stairs left you have arrived: that is one way, not none.' },
        { id: 'plus-one', out: ['4\n', '1\n', '10\n'], say: 'One more way for each stair. But after a first move of two, there may be many ways to go on.' },
      ],
    },
    {
      t: 'bridge',
      id: 'tree',
      title: 'Remembering answers elsewhere',
      rows: [
        { id: 'keep', name: 'Where answers are kept' },
        { id: 'seen', name: 'Known already?' },
      ],
    },
    { t: 'check', ids: ['rc-tree-calls', 'rc-tree-shape', 'rc-tree-memo', 'rc-tree-fib'] },
    {
      t: 'deeper',
      title: 'From a tree to a line',
      blocks: [
        { t: 'md', md: 'Looking answers up before working them out is called **memoisation**. fib(50) then needs 99 calls. Without it, it needs over 40 billion.' },
        { t: 'md', md: 'Two calls are not bad in themselves. Merge sort and walks through a tree also ask twice, but about **different** halves. Only repeated questions are waste.' },
        { t: 'md', md: 'For Fibonacci a loop that keeps the last two numbers is simpler still.' },
        { t: 'md', md: '**Sources.** Abelson & Sussman, *Structure and Interpretation of Computer Programs*, §1.2.2; Cormen and others, *Introduction to Algorithms*, 4th ed., ch. 14; the Python documentation, `functools.cache`.' },
      ],
    },
  ],
}

export const limits: Page = {
  id: 'limits',
  title: 'When the stack is full',
  summary: 'Every waiting call takes room. A loop needs one frame.',
  blocks: [
    {
      t: 'start',
      title: 'A pile that tips over',
      scene: 'You wash a hundred plates. You could pile up all the wet ones and dry them at the end. Or dry each one at once. What is the difference?',
      before: 'Pile them up: every plate waits on top of the others until the last one is washed.',
      trouble: 'The pile grows with every plate. At some height it falls over, and nothing is finished.',
      idea: 'Every waiting call takes room, and the room has an end. A **loop** finishes each step at once, in one frame.',
      like: [
        ['layers', 'The pile of wet plates', 'calls that are waiting'],
        ['ruler', 'How high it may get', 'the size of the stack'],
        ['repeat', 'Wash one, dry one', 'a loop'],
      ],
      terms: [
        ['Depth', 'How many calls wait at the same time.'],
        ['Stack overflow', { any: 'There is no room for one more frame.', python: 'No room for one more frame. Python stops earlier, with a `RecursionError`.' }],
      ],
    },
    { t: 'viz', algo: 'pl-rec-story-plates', caption: 'The same plates twice. Watch how many are waiting.' },
    {
      t: 'reason',
      steps: [
        ['How much room does one waiting call take?', 'Not much: its variables, and the place where it goes on.'],
        ['How many of them wait at the same time?', 'With `n - 1`, all of them: a million numbers, a million frames. With `n / 2` only about twenty.'],
        ['Is there room for a million?', { any: 'Often not. The stack was given a fixed size when the program started.', go: 'In Go often yes, because the stack grows. But it has an end too, and a hundred million is too many.' }],
        ['Does the first call have to wait at all?', 'It only has to add its number. It could do that at once and carry the total along.'],
        ['What does it look like then?', 'One total, changed in every round: a **loop**. So ask how **deep** a recursion gets, before you use it.'],
      ],
    },
    { t: 'viz', algo: 'pl-rec-depth', caption: 'The numbers up to n, added twice: with calls, then with a loop.' },
    { t: 'syntax', id: 'limits', title: 'The same work as a loop' },
    {
      t: 'recipe',
      title: 'Recursion or a loop?',
      steps: [
        ['Ask how many calls wait at once in the worst case.', 'That is the depth. Not the number of all calls.'],
        ['Does the problem get smaller by one each time? Write a loop.', 'The depth would be as large as the data.'],
        ['Does it halve, or branch like folders? Keep the recursion.', 'The depth stays small, and the code stays short.'],
        ['To change it into a loop, start the total with the answer of the base case.', 'Then do in each round what every call did.'],
      ],
    },
    {
      t: 'lab',
      id: 'limits',
      title: 'Halving a million',
      ask: { q: 'halvings counts how often you can halve until 1 is left. What is printed for a million?', options: ['19', '1000', '500000', '999999'], answer: 0, miss: ['', 'Each step halves. It does not take 1,000 away.', 'That is only the first half.', 'That would be one step for each number. Halving is far quicker.'], why: 'Halving gets there fast. Twenty frames for a million: that is never too deep.' },
    },
    {
      t: 'worked',
      title: 'The same program, step by step',
      goal: 'How deep does it get when a million is halved?',
      lab: 'limits',
      rows: [
        { do: 'The first call has a million. It asks for half of it, and waits.', now: { n: '1000000' } },
        { do: 'After ten calls more, only 976 is left. Eleven calls are there now.', now: { n: '976' } },
        { do: '976, 488, 244, 122, 61, 30, 15, 7, 3, 1: nine more.', now: { n: '1' } },
        { do: 'n is 1: the base case hands back 0.', now: { n: '1' } },
        { do: 'Each of the 19 waiting calls adds 1. Print it.', now: { n: '1000000' }, out: '19' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Finding a name in a phone book',
          ask: 'The book has 1000 pages. You open the middle and go on with one half. How many calls wait at most?',
          work: ['1000 pages, then 500, 250, 125, 62, 31, 15, 7, 3, 1.', 'That is ten numbers, and one call for each.'],
          answer: '10. A book twice as thick needs only one more. No danger for the stack.',
        },
        {
          title: 'Adding up a year of sales',
          ask: 'A shop has 300 000 receipts. A recursion takes the first and hands on the rest. Is that a good idea?',
          work: ['Each call takes away one receipt.', 'So 300 000 calls wait at the same time.', 'A loop has one total and one frame.'],
          answer: { any: 'No. The pile is as high as the receipts are many. Take a loop.' },
        },
        {
          title: 'Just enough room',
          ask: 'In the animation there is room for 3 calls. What happens for n = 2?',
          algo: 'pl-rec-depth',
          input: { n: '2' },
          answer: 'It works. The calls for 2, 1 and 0 just fit. One more number, and it would not.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Halving and branching', 'Sorting a million numbers by halves is only about twenty calls deep.'],
        ['Reading a crash', {
          c: 'On Linux the main stack usually has 8 MB. Beyond that the program ends with a segmentation fault.',
          cpp: 'On Linux the main stack usually has 8 MB. Beyond that the program ends with a segmentation fault.',
          java: 'A `StackOverflowError` means too deep, not too little memory. `-Xss` gives a thread more stack.',
          python: 'Python stops at 1000 calls by default, before the real stack is full.',
          js: '“Maximum call stack size exceeded” means too deep. Look for the base case first.',
          go: 'A Go stack may grow to 1 GB on 64-bit systems. Then the program is stopped.',
          rust: 'Threads you start yourself get 2 MB of stack unless you ask for more.',
        }],
      ],
      avoid: ['A row, a list or a count that is walked along one by one. That is what loops are for.'],
    },
    { t: 'breakit', id: 'limits', title: 'Pairs in seven', say: 'Seven socks make three pairs. It should print 3.' },
    {
      t: 'recap',
      mistakes: [
        ['Asking for a larger stack when the base case is wrong.', 'The program runs a little longer and then stops all the same.', 'Find out first why it does not end.'],
        ['Mixing up the number of calls and the depth.', 'You are afraid of a tree that is wide but only 20 deep.', 'Only calls that wait **at the same time** need room.'],
      ],
      points: [
        'Every waiting call takes room, and the room has an end.',
        'One by one: a loop. Halving or branching: recursion.',
        'A loop does the work at once, so nothing piles up.',
      ],
    },
    {
      t: 'make',
      id: 'loop',
      title: 'A million without a pile',
      task: 'The comment says what the function works out. Write it as a loop, so that a million is no problem.',
      tests: [
        { input: '10\n', output: '55\n' },
        { input: '1\n', output: '1\n' },
        { input: '1000000\n', output: '500000500000\n' },
      ],
      hints: ['The total starts where the base case would answer.', 'Every number from 1 to n is added once.', 'Loop from 1 to n, n included, and add each number to total.'],
      slips: [
        { id: 'only-n', out: ['10\n', '1\n', '1000000\n'], say: 'That is n alone. The numbers before it are not added yet.' },
        { id: 'before-n', out: ['45\n', '0\n', '499999500000\n'], say: 'The last number was left out. Does the loop reach n itself?' },
        { id: 'n-each-time', out: ['100\n', '1\n', '1000000000000\n'], say: '10 was added ten times. Which number belongs to this round?' },
        { id: 'first-round', out: ['1\n', '1\n', '1\n'], say: 'Only the first round ran. Where does the function hand its total back?' },
      ],
    },
    {
      t: 'bridge',
      id: 'limits',
      title: 'Too deep elsewhere',
      rows: [
        { id: 'full', name: 'What you get to see' },
        { id: 'loop', name: 'The loop' },
      ],
    },
    { t: 'check', ids: ['rc-lim-python', 'rc-lim-why', 'rc-lim-match', 'rc-lim-choose'] },
    {
      t: 'deeper',
      title: 'Recursion or a loop?',
      blocks: [
        { t: 'md', md: '- **Recursion** when the thing itself branches or halves: folders in folders, trees, merge sort. The depth stays small.\n- **A loop** when you walk along a line, step by step. There the depth would be the length.' },
        { t: 'only', langs: ['python'], blocks: [{ t: 'md', md: '`sys.setrecursionlimit(10**6)` only takes the guard away. The memory behind it can still run out, and then Python itself crashes.' }] },
        { t: 'only', langs: ['java'], blocks: [{ t: 'md', md: 'The stack of a thread is about 1 MB. `java -Xss16m Main` gives it more.' }] },
        { t: 'only', langs: ['go'], blocks: [{ t: 'md', md: 'A goroutine starts with a few kilobytes of stack and gets more as it goes, up to 1 GB on 64-bit systems.' }] },
        { t: 'only', langs: ['c', 'cpp'], blocks: [{ t: 'md', md: 'Big arrays inside a function count too: `int xs[1000000]` takes 4 MB of the 8 in one frame.' }] },
        { t: 'only', langs: ['rust'], blocks: [{ t: 'md', md: 'Threads you start yourself get 2 MB unless you ask for more with `thread::Builder::stack_size`.' }] },
        { t: 'only', langs: ['js'], blocks: [{ t: 'md', md: 'The limit depends on the engine and on how large the frames are. `node --stack-size` raises it, at your own risk.' }] },
        { t: 'md', md: '**Sources.** The Python documentation, `sys.setrecursionlimit`; the Go documentation, `runtime/debug.SetMaxStack`; the Java documentation, `StackOverflowError`; Kernighan & Ritchie, *The C Programming Language*, §4.10; Abelson & Sussman, *Structure and Interpretation of Computer Programs*, §1.2.' },
      ],
    },
  ],
}
