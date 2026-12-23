import type { Page } from '@/learn/types'

/* Linked lists and trees from structs and pointers. The C is in in/c.ts. */

const walk: Page = {
  id: 'walk',
  title: 'One leads to the next',
  summary: 'A struct that holds the address of another.',
  blocks: [
    { t: 'viz', algo: 'pl-c-lnk-walk' },
    { t: 'syntax', id: 'walk', title: 'A node, and the walk' },
    {
      t: 'lab',
      id: 'three',
      title: 'Linked by hand',
      ask: {
        q: 'a points to c, and c points to b. What does a walk from a print?',
        options: ['4 7 2', '4 2 7', '4 7'],
        miss: ['That is the order in which they were made.', '', 'All three are linked.'],
        answer: 1,
        why: 'Only the pointers count, not the place in memory or in the program.',
      },
    },
    { t: 'breakit', id: 'last', title: 'Print them all', say: 'It should print 4, 7 and 2.' },
    {
      t: 'make',
      id: 'find',
      title: 'Where is it?',
      task: 'Write `find`: at which place, from 0, is x in the list? If it is not there, −1. The first number of the input is x.',
      tests: [
        { input: '7 4 7 2\n', output: '1\n' },
        { input: '2 4 7 2\n', output: '2\n' },
        { input: '9 4 7\n', output: '-1\n' },
      ],
      hints: ['Walk with p from the head, and count the steps in i.', '`for (const Node *p = head; p != NULL; p = p->next, i++)`', 'Return i as soon as `p->value == x`. After the loop, return −1.'],
      slips: [
        { id: 'stops', out: ['1\n', '-1\n', '-1\n'], say: '2 is the last one, and you did not see it. When does your loop end?' },
        { id: 'length', out: ['1\n', '2\n', '2\n'], say: '9 is not there, and you answer with the length of the list.' },
      ],
    },
    { t: 'check', ids: ['cli-wa-self', 'cli-wa-index', 'cli-wa-null'] },
    {
      t: 'deeper',
      title: 'List or array?',
      blocks: [
        {
          t: 'md',
          md: `An array lies in one piece, and \`a[i]\` is one step. A list needs i steps, and each may lead to a far corner of memory, which is slow for a processor. So arrays win more often than old books say.

A list is right when nodes come and go in the middle all the time and you already hold a pointer to the place, or when one record is in several lists at once. The Linux kernel is full of such lists.

Read more: Kernighan and Ritchie, *The C Programming Language*, 6.5. King, *C Programming: A Modern Approach*, 17.5. [Linked lists](/courses/dsa/linked-lists) in the DSA course.`,
        },
      ],
    },
  ],
}

const push: Page = {
  id: 'push',
  title: 'Add a node',
  summary: 'Two pointers, in the right order.',
  blocks: [
    { t: 'viz', algo: 'pl-c-lnk-push' },
    { t: 'syntax', id: 'push', title: 'Change the head from inside a function' },
    {
      t: 'lab',
      id: 'order',
      title: 'In front, every time',
      ask: {
        q: '1, 2 and 3 are pushed to the front, one after the other. What does the list say?',
        options: ['1 2 3', '3 2 1', '3 1 2'],
        miss: ['Each new one goes in front of the others.', '', '2 went in front of 1.'],
        answer: 1,
        why: 'The last one in is the first one now. That is a stack.',
      },
    },
    { t: 'breakit', id: 'lost', title: 'Where did it go?', say: 'Two numbers are pushed, so it should print 2 1.' },
    {
      t: 'make',
      id: 'append',
      title: 'At the end',
      task: 'Write `append`: it adds a node at the end of the list. The list may be empty.',
      tests: [
        { input: '1 2 3\n', output: '1 2 3\n' },
        { input: '5\n', output: '5\n' },
        { input: '9 9 1 4\n', output: '9 9 1 4\n' },
      ],
      hints: ['Make the node, with next = NULL.', 'Empty list: `*head` itself must point to it.', 'Otherwise walk to the node whose next is NULL, and set that next.'],
      slips: [
        { id: 'front', out: ['3 2 1\n', '5\n', '4 1 9 9\n'], say: 'All there, but turned round. Your new node goes in front.' },
        { id: 'empty', out: [{ stops: 'Segmentation' }, { stops: 'Segmentation' }, { stops: 'Segmentation' }], say: 'It crashes at the very first number. Which node does head point to then?' },
      ],
    },
    { t: 'check', ids: ['cli-pu-star', 'cli-pu-order', 'cli-pu-tail'] },
    {
      t: 'deeper',
      title: 'A pointer to a pointer',
      blocks: [
        {
          t: 'md',
          md: `\`Node **\` looks hard, but it is the old rule: to change something of the caller, take its address. The caller's thing is a \`Node *\`, so its address is a \`Node **\`.

With it, append needs no special case. Let \`Node **link = head;\` walk with \`while (*link != NULL) link = &(*link)->next;\` and then \`*link = n;\`. link always points to the pointer that has to change, be it head or some next. Linus Torvalds likes to show this as good taste in code.

If you often add at the end, keep a second pointer to the last node.

Read more: Kernighan and Ritchie, 6.5. King, 17.5 and 17.6. [Linked lists](/courses/dsa/linked-lists) in the DSA course.`,
        },
      ],
    },
  ],
}

const remove: Page = {
  id: 'remove',
  title: 'Take one out, free them all',
  summary: 'Point past it, then free it.',
  blocks: [
    { t: 'viz', algo: 'pl-c-lnk-remove', caption: 'Try to remove the first one, 4.' },
    { t: 'syntax', id: 'remove', title: 'The first node is special' },
    {
      t: 'lab',
      id: 'after',
      title: 'Point past it',
      ask: {
        q: 'The list is 4, 7, 2. a.next = a.next->next, and then a walk. What is printed?',
        options: ['4 7', '7 2', '4 2'],
        miss: ['The 2 is still linked.', 'a itself stays.', ''],
        answer: 2,
        why: 'a now points past 7. The node with 7 is still there, but no one leads to it.',
      },
    },
    { t: 'breakit', id: 'first', title: 'Remove the 4', say: 'It should print 7 2.' },
    { t: 'arrange', id: 'free-all', title: 'Give it all back', goal: 'Free every node. Say each number before it goes: 4, 7, 2.' },
    {
      t: 'make',
      id: 'remove-all',
      title: 'Remove every one',
      task: 'Write `remove_all`: take every node with the value x out of the list, and free it. The first number of the input is x.',
      tests: [
        { input: '1 1 2 1 3\n', output: '2 3\n' },
        { input: '7 4 7 7 2\n', output: '4 2\n' },
        { input: '5 1 2\n', output: '1 2\n' },
      ],
      hints: ['Let `link` be the address of the pointer that leads to the node: at first `head`.', 'If `(*link)->value == x`: keep the node in `dead`, set `*link = dead->next`, free it, and do not move on.', 'Otherwise `link = &(*link)->next;`'],
      slips: [
        { id: 'only-one', out: ['2 1 3\n', '4 7 2\n', '1 2\n'], say: 'One is gone, and its twin is still there. Did you stop after the first?' },
        { id: 'jumps', out: ['2 3\n', '4 7 2\n', '1 2\n'], say: 'Two 7s side by side, and one is left. After removing, you moved on past the next one.' },
      ],
    },
    { t: 'check', ids: ['cli-re-save', 'cli-re-order', 'cli-re-leak'] },
    {
      t: 'deeper',
      title: 'Both ways',
      blocks: [
        {
          t: 'md',
          md: `To take out a node, you need the one before it, and in a simple list there is no way back. A **doubly linked** list keeps \`prev\` in every node as well. Then a node can take itself out in one step, for one more pointer per node.

The usual mistakes: reading \`p->next\` after \`free(p)\`, and forgetting that head may change. \`-fsanitize=address\` finds the first at once.

Read more: King, 17.5. Kernighan and Ritchie, 6.5 and 8.7, where malloc itself keeps a list. SEI CERT C, [MEM30-C](https://wiki.sei.cmu.edu/confluence/display/c/MEM30-C.+Do+not+access+freed+memory).`,
        },
      ],
    },
  ],
}

const tree: Page = {
  id: 'tree',
  title: 'Two pointers: a tree',
  summary: 'Smaller left, larger right.',
  blocks: [
    { t: 'viz', algo: 'pl-c-lnk-tree' },
    { t: 'syntax', id: 'tree', title: 'A tree is a node with two trees' },
    {
      t: 'lab',
      id: 'sorted',
      title: 'Left, me, right',
      ask: {
        q: '5, 3, 8 and 4 go into the tree. show prints left, then itself, then right. What comes out?',
        options: ['5 3 8 4', '3 4 5 8', '5 3 4 8'],
        miss: ['That is the order in which they went in.', '', 'It prints itself only after its left side.'],
        answer: 1,
        why: 'Everything on the left is smaller, so it comes first. That holds at every node.',
      },
    },
    { t: 'breakit', id: 'grow', title: 'It does not grow', say: 'It should print 3 5 8.' },
    { t: 'arrange', id: 'has', title: 'Is it in there?', goal: 'Write the search: go left or right until it is found or there is no way on. It prints yes, then no.' },
    {
      t: 'make',
      id: 'height',
      title: 'How deep is it?',
      task: 'Write `height`: the number of nodes on the longest way from the root down. An empty tree has 0.',
      tests: [
        { input: '5 3 8 4\n', output: '3\n' },
        { input: '1 2 3 4\n', output: '4\n' },
        { input: '7\n', output: '1\n' },
      ],
      hints: ['If t is NULL, the answer is 0.', 'Ask both sides: `int l = height(t->left), r = height(t->right);`', 'The larger one, plus 1 for this node.'],
      slips: [
        { id: 'count', out: ['4\n', '4\n', '1\n'], say: 'Those are all the nodes. Only one way down counts, the longest.' },
        { id: 'shorter', out: ['2\n', '1\n', '1\n'], say: 'You took the shorter side each time.' },
      ],
    },
    { t: 'check', ids: ['cli-tr-steps', 'cli-tr-worst', 'cli-tr-free'] },
    {
      t: 'deeper',
      title: 'When the tree is a list',
      blocks: [
        {
          t: 'md',
          md: `If the numbers come in order, 1, 2, 3, 4, each goes to the right, and the tree is a list. Then a search is no faster than in a list. Real libraries keep their trees in balance: a red-black tree turns a few nodes after an insert, and the height stays near log n.

Files on a disk are kept in B-trees, with hundreds of children per node, so that three or four steps are enough for millions of names.

Read more: Kernighan and Ritchie, 6.5, whose word count is this very tree. Cormen and others, *Introduction to Algorithms*, chapters 12 and 13. [Binary search trees](/courses/dsa/bst) in the DSA course.`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [walk, push, remove, tree]
