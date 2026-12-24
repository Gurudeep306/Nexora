import type { Page } from '@/learn/types'

/* Object style in C: functions for a struct, hidden fields, making and unmaking, function pointers in a struct. */

const methods: Page = {
  id: 'methods',
  title: 'A struct and its functions',
  summary: 'The first parameter says who is meant.',
  blocks: [
    {
      t: 'start',
      title: 'One form, many accounts',
      scene: 'In a bank, the clerk pays in 50 rupees. The rule is the same for everybody. Only one thing has to be said each time: into **whose** account?',
      before: 'Without this, the money stands in global variables, and any line of the program may change it.',
      trouble: 'A second account needs a second set of variables, and every function once more.',
      idea: 'Put the data into a struct. Write the functions once, and hand over **the address of the one that is meant**.',
      like: [
        ['form', 'What belongs to an account', 'the fields of the **struct**'],
        ['stamp', 'Paying in, the same for all', 'the **function**'],
        ['id', '“Asha’s account, please”', '`&asha`'],
      ],
      terms: [
        ['Object', 'Data, and the functions that work on it.'],
        ['Global', 'A variable outside all functions, seen by all of them.'],
      ],
    },
    { t: 'viz', algo: 'pl-c-obj-self' },
    { t: 'syntax', id: 'methods', title: 'Names that belong together' },
    {
      t: 'recipe',
      title: 'How to build one, and why',
      steps: [
        ['Collect the data in one struct.', 'Then there can be as many as you like.'],
        ['Give every function its address as the first parameter.', 'So it knows which one is meant.'],
        ['Begin the names alike: `account_add`.', 'C has one room for all names. The beginning keeps them apart.'],
        ['Write `const` where a function only looks.', 'The first line then tells who changes something.'],
      ],
    },
    {
      t: 'lab',
      id: 'two',
      title: 'Two counters',
      ask: {
        q: 'a is hit twice, b once. What is printed?',
        options: ['3 3', '2 1', '2 3'],
        miss: ['Each has a count of its own.', '', 'b starts from its own 0.'],
        answer: 1,
        why: 'hit changes only the counter whose address it gets.',
      },
    },
    {
      t: 'worked',
      title: 'Other amounts, step by step',
      goal: 'Pay 10 into one account and 5 into the other.',
      algo: 'pl-c-obj-self',
      input: { a: '10', b: '5' },
    },
    {
      t: 'use',
      good: [
        ['The library', '`fprintf(f, …)`, `fclose(f)`: f says which file.'],
        ['SQLite', 'All its functions begin with `sqlite3_`, and most take the database first.'],
        ['Two of a kind', 'Two players, two windows, two connections.'],
      ],
      avoid: [
        'A function that needs no data of its own, such as `max(a, b)`: leave it alone.',
      ],
    },
    { t: 'breakit', id: 'shared', title: 'Two of them, but …', say: 'a gets 1 and b gets 5, so it should print 1 5.' },
    {
      t: 'recap',
      mistakes: [
        ['Keeping part of the data in a global or static variable.', 'All of them share it.', 'Everything that belongs to one goes into the struct.'],
        ['Changing fields from everywhere.', 'The money is below 0, and nobody knows who did it.', 'Change them only in the functions.'],
      ],
      points: [
        'Struct plus functions, address first.',
        'One function serves them all.',
        'C++ hands over the address without showing it: `this`.',
        'A common beginning keeps names apart.',
      ],
    },
    {
      t: 'make',
      id: 'account',
      title: 'Guard the money',
      task: 'Write `account_take`: it takes x from the account and says true. If there is not enough, it changes nothing and says false. It starts with 100.',
      tests: [
        { input: '30 50 40\n', output: 'ok 70\nok 20\nno 20\n' },
        { input: '100 1\n', output: 'ok 0\nno 0\n' },
        { input: '500 60\n', output: 'no 100\nok 40\n' },
      ],
      hints: ['a is an address, so the money is `a->money`.', 'First the case that must be refused: `if (x > a->money) return false;`', 'Then take it away and `return true;`'],
      slips: [
        { id: 'strict', out: ['ok 70\nok 20\nno 20\n', 'no 100\nok 99\n', 'no 100\nok 40\n'], say: '100 out of 100 should work. What does your comparison say when both are equal?' },
        { id: 'takes-anyway', out: ['ok 70\nok 20\nno -20\n', 'ok 0\nno -1\n', 'no -400\nno -460\n'], say: 'It says no, and takes the money all the same. Ask before you change anything.' },
      ],
    },
    { t: 'check', ids: ['cob-me-this', 'cob-me-name', 'cob-me-rule'] },
    {
      t: 'deeper',
      title: 'What C++ does for you',
      blocks: [
        {
          t: 'md',
          md: `In C++ you write \`asha.add(50)\`. The compiler turns that into a call with the address of asha as a hidden first parameter, \`this\`. In C you write the same thing out: \`account_add(&asha, 50)\`. You know it already from the library: \`fprintf(f, …)\`, \`fclose(f)\`.

The prefix, \`account_\`, is there because C has one large room for all names. Two libraries that both have a function \`add\` cannot be used together.

Read more: King, *C Programming: A Modern Approach*, 19.1 to 19.3. Hanson, *C Interfaces and Implementations*, chapter 1. Kernighan and Pike, *The Practice of Programming*, chapter 4.`,
        },
      ],
    },
  ],
}

const hide: Page = {
  id: 'hide',
  title: 'Keep the inside inside',
  summary: 'The header shows the name, not the fields.',
  blocks: [
    {
      t: 'start',
      title: 'Buttons outside, gears inside',
      scene: 'A ticket machine has two buttons and a slot. Inside are motors and gears. They may be replaced one night, and nobody notices in the morning.',
      before: 'You could write the whole struct into the header.',
      trouble: 'Then main writes `s->n = 0`, somewhere. Now you can’t change the fields without breaking main.',
      idea: 'Show only the **name** of the struct and the functions. Keep the fields in one file.',
      like: [
        ['hand', 'The buttons', 'the functions in `stack.h`'],
        ['settings', 'The gears', 'the fields, in `stack.c`'],
        ['lock', 'The locked door', 'a type without its fields'],
      ],
      terms: [
        ['Header', 'A `.h` file: what others may know.'],
        ['Opaque type', 'A struct whose fields the others can’t see.'],
      ],
    },
    { t: 'viz', algo: 'pl-c-obj-hide', caption: 'Now let main write s->n = 0.' },
    { t: 'syntax', id: 'hide', title: 'Half of it in the header' },
    { t: 'project', id: 'stack', title: 'A stack in its own file', say: 'Look for the word struct in each file.' },
    {
      t: 'recipe',
      title: 'How to hide the fields, and why',
      steps: [
        ['In the header, write only `typedef struct Stack Stack;`.', 'The name is enough for a pointer.'],
        ['Declare the functions below it.', 'They are the only way in.'],
        ['Write the struct itself in the `.c` file.', 'Now a line such as `s->n = 0` compiles only there.'],
        ['Offer a function that makes one.', 'Others don’t know the size, so they can’t.'],
      ],
    },
    {
      t: 'lab',
      id: 'pointer',
      title: 'A type nobody knows',
      ask: {
        q: 'Only `struct Box;` is known, no fields. How many bytes has a `struct Box *`?',
        options: ['It does not compile', '0', '8'],
        miss: ['A Box alone would not. A pointer to one is fine.', 'An address is always there.', ''],
        answer: 2,
        why: 'An address has 8 bytes, whatever is behind it. So a pointer is all that main needs.',
      },
    },
    {
      t: 'worked',
      title: 'A line that is refused',
      goal: 'main tries `s->n = 0`. How far does the compiler get?',
      algo: 'pl-c-obj-hide',
      input: { w: 's->n = 0' },
    },
    {
      t: 'use',
      good: [
        ['SQLite', 'You get a `sqlite3 *`. What is inside is not in the header.'],
        ['Files', 'You use a `FILE *` and never touch its fields.'],
        ['Work in a team', 'One changes the inside, the others need not know.'],
      ],
      avoid: [
        'Small open things like a Point: everybody may see x and y.',
        'Every one needs a malloc, since only the `.c` file knows the size.',
      ],
    },
    { t: 'breakit', id: 'peek', title: 'Just a quick look', say: 'There is one number on the stack, so it should print 1.' },
    {
      t: 'recap',
      mistakes: [
        ['Putting the struct into the header “for now”.', 'Soon others use the fields, and you can’t change them any more.', 'Only the name, from the first day.'],
        ['Declaring `Stack s;` in main.', 'The compiler refuses: it doesn’t know the size.', '`Stack *s = stack_create();`'],
      ],
      points: [
        'Header: name and functions. Source: fields.',
        'An address needs no size of what it leads to.',
        '`static` hides the helpers as well.',
        'What is hidden can be changed.',
      ],
    },
    {
      t: 'make',
      id: 'stack',
      title: 'A stack with a limit',
      task: 'Write `stack_push` and `stack_pop`. The stack has room for 3. push says false if it is full, pop if it is empty. A 0 in the input means pop.',
      tests: [
        { input: '4 7 0 0\n', output: '7\n4\n' },
        { input: '1 2 3 4 0\n', output: 'full\n3\n' },
        { input: '0 5 0\n', output: 'empty\n5\n' },
      ],
      hints: ['n is how many are in it, and also the next free place.', 'push: if `s->n == 3`, return false. Otherwise `s->items[s->n++] = x;`', 'pop: if `s->n == 0`, return false. Otherwise `*x = s->items[--s->n];`'],
      slips: [
        { id: 'queue', out: ['4\n7\n', 'full\n1\n', 'empty\n5\n'], say: 'The first one in comes out first. A stack gives back the last one.' },
        { id: 'small', out: ['7\n4\n', 'full\nfull\n2\n', 'empty\n5\n'], say: 'It is full after two. There are three places.' },
      ],
    },
    { t: 'check', ids: ['cob-hi-why', 'cob-hi-size', 'cob-hi-static'] },
    {
      t: 'deeper',
      title: 'You have used one all along',
      blocks: [
        {
          t: 'md',
          md: `\`FILE\` is such a type. You never look into it; you only hand its address to fopen's friends. So each system may build it in its own way, and your program compiles on all of them.

This is called an **opaque** or incomplete type. The price: main cannot make one by itself, for it does not know the size. So there must be a function that makes it, and one that takes it down.

Functions that only stack.c needs get the word \`static\`. Then no other file can call them.

Read more: King, 19.4 and 19.5. Seacord, *Effective C*, chapter 10. SEI CERT C, [DCL12-C](https://wiki.sei.cmu.edu/confluence/display/c/DCL12-C.+Implement+abstract+data+types+using+opaque+types).`,
        },
      ],
    },
  ],
}

const life: Page = {
  id: 'life',
  title: 'Make it, take it down',
  summary: 'For every create, a destroy.',
  blocks: [
    {
      t: 'start',
      title: 'Set up the stall, take it down',
      scene: 'In the morning: first the table, then the cloth, then the goods. In the evening the other way round: goods, cloth, table.',
      before: 'main could call both mallocs itself, and later both frees.',
      trouble: 'Every place that makes a person has to know what is inside. One forgets the name, and it leaks.',
      idea: 'One function makes the object with all it needs. One takes it down, **in the opposite order**.',
      like: [
        ['shop', 'Setting up', '`person_create`'],
        ['undo', 'Packing away, last things first', '`person_destroy`'],
        ['checklist', 'Nothing is left behind', 'as many `free` as `malloc`'],
      ],
      terms: [
        ['Owner', 'The one who has to give the memory back.'],
      ],
    },
    { t: 'viz', algo: 'pl-c-obj-life' },
    { t: 'syntax', id: 'life', title: 'A pair of functions' },
    {
      t: 'recipe',
      title: 'How to write the pair, and why',
      steps: [
        ['create asks for the struct, then for what is in it.', 'The inner address needs a place to stand.'],
        ['Check each answer. If one fails, give back the rest.', 'Half an object helps nobody.'],
        ['destroy frees the inside first.', 'After `free(p)`, `p->name` may not be read.'],
        ['Then it frees the struct.', 'Now both are gone, and nobody had to know there were two.'],
      ],
    },
    {
      t: 'lab',
      id: 'blocks',
      title: 'Count the blocks',
      ask: {
        q: 'Each malloc adds 1, each free takes 1 away. What is printed after create, and after destroy?',
        options: ['1, then 0', '2, then 0', '2, then 1'],
        miss: ['There is one for the struct and one for the name.', '', 'destroy frees both of them.'],
        answer: 1,
        why: 'Two blocks out, two blocks back. That is what you want to see.',
      },
    },
    {
      t: 'worked',
      title: 'Another person, step by step',
      goal: 'Make `ravi` and take him down. Count the blocks.',
      algo: 'pl-c-obj-life',
      input: { name: 'ravi' },
    },
    {
      t: 'use',
      good: [
        ['Files', '`fopen` and `fclose` are such a pair.'],
        ['Databases', 'SQLite has `sqlite3_open` and `sqlite3_close`.'],
        ['Windows, sounds, connections', 'Everything that was opened wants to be closed.'],
      ],
      avoid: [
        'A struct without memory of its own needs no pair. `Point p = {3, 4};` is enough.',
      ],
    },
    { t: 'breakit', id: 'gone', title: 'Made, and handed over', say: 'It should print asha is 20.' },
    {
      t: 'recap',
      mistakes: [
        ['Calling only `free(p)`.', 'The name leaks.', 'The destroy function that belongs to it.'],
        ['Keeping the caller’s text by address.', 'All people get the last name that was read.', 'Copy the text into a block of your own.'],
      ],
      points: [
        'For every create, a destroy.',
        'Inside first, then the struct.',
        'Let destroy accept NULL.',
        'Say in the header who owns what.',
      ],
    },
    { t: 'arrange', id: 'destroy', title: 'In the right order', goal: 'Write the function that takes a Person down. It says letters, then struct.' },
    {
      t: 'make',
      id: 'create',
      title: 'A name of its own',
      task: 'Write `person_create`. main reads all names into the same array, so each Person needs a copy of its own.',
      tests: [
        { input: 'asha ravi\n', output: 'asha\nravi\n' },
        { input: 'meena\n', output: 'meena\n' },
        { input: 'om ira tara\n', output: 'om\nira\ntara\n' },
      ],
      hints: ['Two blocks: one for the struct, one for the name.', 'The name needs `strlen(name) + 1` bytes.', 'Then `strcpy(p->name, name);` and hand back p.'],
      slips: [
        { id: 'borrowed', out: ['ravi\nravi\n', 'meena\n', 'tara\ntara\ntara\n'], say: 'Everyone has the last name. They all point to the one array in main.' },
        { id: 'short', out: ['a\nr\n', 'm\n', 'o\ni\nt\n'], say: 'One letter each. How many bytes did you ask for, and how many did you copy?' },
      ],
    },
    { t: 'check', ids: ['cob-li-null', 'cob-li-who', 'cob-li-static'] },
    {
      t: 'deeper',
      title: 'When the second malloc fails',
      blocks: [
        {
          t: 'md',
          md: `If the struct is there but the name gets no memory, create must give back the struct before it returns NULL. Many C programs do that with \`goto\`: one place at the end that frees everything in the opposite order. It is one of the few good uses of goto, and the Linux kernel is full of it.

Let destroy accept NULL, as free does. Then the caller needs no if.

Write down who owns what: "create copies the name", or "the name must live as long as the person". Half of all memory mistakes start where nobody said it.

Read more: Seacord, *Effective C*, chapter 6. SEI CERT C, [MEM12-C](https://wiki.sei.cmu.edu/confluence/display/c/MEM12-C.+Consider+using+a+goto+chain+when+leaving+a+function+on+error+when+using+and+releasing+resources). King, 19.4.`,
        },
      ],
    },
  ],
}

const table: Page = {
  id: 'table',
  title: 'A function in the struct',
  summary: 'Each kind brings its own way to do it.',
  blocks: [
    {
      t: 'start',
      title: 'The same button, another device',
      scene: 'Press “on” at the lamp, the fan or the radio. Each does its own thing. Your finger does not need to know which one it is.',
      before: 'You could ask in each function: is it a dog, a cat, a cow?',
      trouble: 'A new animal means finding and changing all those places.',
      idea: 'Keep **the function in the struct**. The call looks the same for all, and each brings its own way.',
      like: [
        ['switch', 'The button “on”', 'the field `speak`'],
        ['plug', 'What the device does with it', '`bark` or `meow`'],
        ['hand', 'Your finger', '`a->speak(a)`'],
      ],
      terms: [
        ['Dispatch', 'Finding out only at the call which function runs.'],
        ['Table of functions', 'Several such addresses in one struct.'],
      ],
    },
    { t: 'viz', algo: 'pl-c-obj-table' },
    { t: 'syntax', id: 'table', title: 'A field you can call' },
    {
      t: 'recipe',
      title: 'How to build it, and why',
      steps: [
        ['Decide what all of them can do.', 'That becomes the shape of the function.'],
        ['Put a pointer of that shape into the struct.', 'Each one can hold another function.'],
        ['Set it when you make the object.', 'If nobody sets it, it is NULL, and the call crashes.'],
        ['Call it, and hand over the object: `a->speak(a)`.', 'The function must know whose name to print.'],
      ],
    },
    {
      t: 'lab',
      id: 'swap',
      title: 'Teach it something else',
      ask: {
        q: 'The dog speaks, then d.speak = meow, and it speaks again. What is printed?',
        options: ['bhow, then meow', 'bhow, then bhow', 'It does not compile'],
        miss: ['', 'speak is a field like any other. It was changed.', 'Both functions have the same shape, so it does.'],
        answer: 0,
        why: 'The function is only an address in a field, and the field now holds another one.',
      },
    },
    {
      t: 'worked',
      title: 'Another pair, step by step',
      goal: 'First a cow, then a dog. The loop stays the same.',
      algo: 'pl-c-obj-table',
      input: { s: 'cow dog' },
    },
    {
      t: 'use',
      good: [
        ['Files in Linux', 'Each file system fills in a table with its own `read` and `write`.'],
        ['Plug-ins', 'A program calls functions that were written after it.'],
        ['Drivers', 'One “print”, many printers.'],
      ],
      avoid: [
        'A few fixed kinds: an enum and a `switch` are easier to read.',
        'Called millions of times in a tight loop: such a call can’t be built in by the compiler.',
      ],
    },
    { t: 'breakit', id: 'empty', title: 'One animal says nothing', say: 'A fish has no function, so for it, it should print (quiet).' },
    {
      t: 'recap',
      mistakes: [
        ['Leaving out the object in the call.', 'The compiler refuses: an argument is missing.', '`a->speak(a)`: C hands over nothing by itself.'],
        ['A long `if (dog) … else if (cat) …` in many places.', 'A new animal means changes everywhere.', 'A new function, set in one place.'],
      ],
      points: [
        'A field can hold a function.',
        'Same call, own behaviour.',
        'Many functions: one table for each kind.',
        'C++ builds this for `virtual`.',
      ],
    },
    { t: 'arrange', id: 'loop', title: 'Let them all speak', goal: 'Go through the animals, whatever they are. It prints bhow, meow, bhow.' },
    {
      t: 'make',
      id: 'pay',
      title: 'Three ways to pay less',
      task: 'Each customer has a function `price` that turns the full price into theirs. Set it in `make`: a student pays half, a member 10 less, anyone else all of it.',
      tests: [
        { input: '80 student member guest\n', output: '40\n70\n80\n' },
        { input: '50 member\n', output: '40\n' },
        { input: '30 guest student\n', output: '30\n15\n' },
      ],
      hints: ['Write three small functions: `int half(int p)`, `int less(int p)`, `int full(int p)`.', 'In make, look at the word and store the right one: `c.price = half;`', 'Without brackets: you store the function, you do not call it.'],
      slips: [
        { id: 'member-10', out: ['40\n72\n80\n', '45\n', '30\n15\n'], say: 'A member of 80 pays 72. That is 10 percent less, not 10 less.' },
        { id: 'all-full', out: ['80\n80\n80\n', '50\n', '30\n30\n'], say: 'Everybody pays all of it. Does make look at the word?' },
      ],
    },
    { t: 'check', ids: ['cob-ta-self', 'cob-ta-switch', 'cob-ta-many'] },
    {
      t: 'deeper',
      title: 'One table for each kind',
      blocks: [
        {
          t: 'md',
          md: `With ten functions, every dog would carry ten addresses. So real programs put them into one table per kind, and each animal holds only a pointer to its table: \`a->ops->speak(a)\`. That is just what C++ builds for \`virtual\`.

The Linux kernel works like this. Every file system fills in a \`struct file_operations\` with its own \`read\` and \`write\`, and \`read()\` in your program ends up in the right one.

Read more: Kernighan and Ritchie, *The C Programming Language*, 5.11. King, 17.7. *Linux Device Drivers*, [chapter 3](https://lwn.net/Kernel/LDD3/), on file operations.`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [methods, hide, life, table]
