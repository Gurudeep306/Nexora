import type { Page } from '@/learn/types'

/* Object style in C: functions for a struct, hidden fields, making and unmaking, function pointers in a struct. */

const methods: Page = {
  id: 'methods',
  title: 'A struct and its functions',
  summary: 'The first parameter says who is meant.',
  blocks: [
    { t: 'viz', algo: 'pl-c-obj-self' },
    { t: 'syntax', id: 'methods', title: 'Names that belong together' },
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
    { t: 'breakit', id: 'shared', title: 'Two of them, but …', say: 'a gets 1 and b gets 5, so it should print 1 5.' },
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
    { t: 'viz', algo: 'pl-c-obj-hide', caption: 'Now let main write s->n = 0.' },
    { t: 'syntax', id: 'hide', title: 'Half of it in the header' },
    { t: 'project', id: 'stack', title: 'A stack in its own file', say: 'Look for the word struct in each file.' },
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
    { t: 'breakit', id: 'peek', title: 'Just a quick look', say: 'There is one number on the stack, so it should print 1.' },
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
    { t: 'viz', algo: 'pl-c-obj-life' },
    { t: 'syntax', id: 'life', title: 'A pair of functions' },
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
    { t: 'breakit', id: 'gone', title: 'Made, and handed over', say: 'It should print asha is 20.' },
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
    { t: 'viz', algo: 'pl-c-obj-table' },
    { t: 'syntax', id: 'table', title: 'A field you can call' },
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
    { t: 'breakit', id: 'empty', title: 'One animal says nothing', say: 'A fish has no function, so for it, it should print (quiet).' },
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
