import type { Page } from '@/learn/types'

/* Linked lists and trees from structs and pointers. The C is in in/c.ts. */

const walk: Page = {
  id: 'walk',
  title: 'One leads to the next',
  summary: 'A struct that holds the address of another.',
  blocks: [
    {
      t: 'start',
      title: 'A treasure hunt',
      scene: 'The first note says “look under the mat”. There lies a second note: “behind the clock”. The last one says “the end”. You only need the first.',
      before: 'In an array, all items stand side by side. To put one in the middle, all behind it have to move.',
      trouble: 'With a million items, one new one in front means a million moves.',
      idea: 'Each item holds its value **and the address of the next**. Keep the address of the first, and you can reach them all.',
      like: [
        ['note', 'One note', 'a **node**'],
        ['place', '“Look behind the clock”', '`next`'],
        ['flag', '“The end”', '`NULL`'],
      ],
      terms: [
        ['Node', 'One item of the list: a value and an address.'],
        ['Head', 'The address of the first node.'],
        ['Linked list', 'Nodes, each of which leads to the next.'],
      ],
    },
    { t: 'viz', algo: 'pl-c-lnk-story-hunt', caption: 'You only ever need one place at a time.' },
    {
      t: 'reason',
      steps: [
        ['Why do I know where item 5 of an array is?', 'Because all lie side by side. The place follows from the number.'],
        ['What if they do not lie side by side?', 'Then no sum helps. Somebody has to tell me where each one is.'],
        ['Do I need a list of all the places?', 'That would be an array again. It is enough if each item knows where the next one is.'],
        ['What does one item look like, then?', 'The value, and an address. In C: a struct with a field that points to the same kind of struct.'],
        ['How do I know that I have reached the last one?', 'Its address says so: it holds `NULL`, which leads nowhere.'],
        ['What do I keep, and what is it called?', 'Only the address of the first, the head. The whole is a **linked list**, and each item is a **node**.'],
      ],
    },
    { t: 'viz', algo: 'pl-c-lnk-walk' },
    { t: 'syntax', id: 'walk', title: 'A node, and the walk' },
    {
      t: 'recipe',
      title: 'How to walk along a list, and why',
      steps: [
        ['Start with `p = head`.', 'Keep head as it is. Without it, the list is lost.'],
        ['Go on while `p != NULL`.', 'NULL stands behind the last node. An empty list is only NULL.'],
        ['Use `p->value`.', 'p is an address, so follow it.'],
        ['Move with `p = p->next`.', '`p++` would go to whatever lies next in memory.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Four nodes, step by step',
      goal: 'Walk along 6, 1, 8 and 3. When does the loop stop?',
      algo: 'pl-c-lnk-walk',
      input: { a: '6 1 8 3' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'The next song',
          ask: 'A playlist is a linked list: Dawn, Rain, Home. Rain is playing. What does “next” do?',
          work: [
            'p points to the node of Rain.',
            'Its `next` holds the address of Home.',
            '`p = p->next`.',
          ],
          answer: 'p points to Home. The player needs no numbers and no count.',
        },
        {
          title: 'Number 1000',
          ask: 'You want item 1000 of a list, and item 1000 of an array. What does each cost?',
          work: [
            'The array works out the place: one step.',
            'The list knows only its head, and must follow one address after the other.',
          ],
          answer: 'One step against a thousand. A list is for walking and changing, not for jumping.',
        },
        {
          title: 'All alone',
          ask: 'What does the walk do with a list of one node?',
          algo: 'pl-c-lnk-walk',
          input: { a: '7' },
          answer: 'It visits 7, finds NULL and stops. An empty list would not even start: head is NULL.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['The kernel of Linux', 'It has one list type, `list_head`, for the lists of all its parts.'],
        ['Free memory', 'Some versions of malloc keep the free blocks as a list.'],
        ['Chains in a hash table', 'Items with the same place hang on one list.'],
      ],
      avoid: [
        'You want item number 500: an array has it in one step, a list in 500.',
        'You mostly walk from front to back: an array is quicker, since its items lie side by side.',
      ],
    },
    { t: 'breakit', id: 'last', title: 'Print them all', say: 'It should print 4, 7 and 2.' },
    {
      t: 'recap',
      mistakes: [
        ['Searching with `while (p->value != x)`.', 'If x is not there, p becomes NULL and is followed: a crash.', '`while (p != NULL && p->value != x)`'],
        ['Moving head to walk.', 'The front of the list is lost.', 'A second pointer does the walking.'],
      ],
      points: [
        'Value and address, over and over.',
        'NULL ends it.',
        'Place i costs i steps.',
        'An empty list is a head that is NULL.',
      ],
    },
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
    {
      t: 'start',
      title: 'One more in front of the chain',
      scene: 'Children stand in a line, each with a hand on the shoulder of the next one. A new child wants to lead. First the new hand, then the flag.',
      before: 'In an array, you would move every item one place back to make room in front.',
      trouble: 'The more items there are, the longer it takes. And one day the array is full.',
      idea: 'Let the new node point to the old first one. **Then** let head point to the new node.',
      like: [
        ['person', 'The new child', '`malloc` gives a node'],
        ['hand', 'A hand on the old first one', '`n->next = *head`'],
        ['flag', 'The flag goes to the new one', '`*head = n`'],
      ],
      terms: [
        ['`Node **`', 'The address of a pointer. With it, a function can change the caller’s head.'],
      ],
    },
    { t: 'viz', algo: 'pl-c-lnk-story-bench', caption: 'Count who has to move.' },
    {
      t: 'reason',
      steps: [
        ['What should be different afterwards?', 'The new node is the first, and all the old ones follow as before.'],
        ['Which pointers must change for that?', 'Two: the `next` of the new node, and head. The old nodes know nothing about it.'],
        ['Does it matter which one I set first?', 'Yes. Only head knows where the old list begins. If I write over it first, the list is lost.'],
        ['So what is the order?', 'First copy that address into the new node. Then head may change.'],
        ['How can a function change the head that belongs to main?', 'As with every variable of main: it needs its address. head is a `Node *`, so that is a `Node **`.'],
        ['What does it cost?', 'Two pointers, for ten nodes or ten million. This is **inserting at the head**.'],
      ],
    },
    { t: 'viz', algo: 'pl-c-lnk-push' },
    { t: 'syntax', id: 'push', title: 'Change the head from inside a function' },
    {
      t: 'recipe',
      title: 'How to add a node, and why this order',
      steps: [
        ['Ask for a node, and check for NULL.', 'It must stay when the function ends.'],
        ['Fill in the value.', 'New memory holds anything.'],
        ['Set `n->next = *head`.', 'Now the old list hangs on the new node.'],
        ['Only then set `*head = n`.', 'The other way round, nobody knows where the old list is.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Into an almost empty list',
      goal: 'The list is only 9. Put a 1 in front.',
      algo: 'pl-c-lnk-push',
      input: { a: '9', x: '1' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Undo',
          ask: 'An editor pushes each step to the front of a list: type, bold, delete. Which one does “undo” take?',
          work: [
            'The last one pushed is the head.',
            'That is delete.',
          ],
          answer: 'delete, then bold, then type. Pushing and taking in front makes a list a stack.',
        },
        {
          title: 'In the middle',
          ask: 'Put 5 between 4 and 7. `p` points to the 4. Which two lines?',
          work: [
            'First the new node points on: `n->next = p->next;`',
            'Then 4 points to it: `p->next = n;`',
          ],
          answer: 'The same order as in front: first the new one, then the old one.',
        },
        {
          title: 'A number that is there already',
          ask: 'May a list hold the same number twice?',
          algo: 'pl-c-lnk-push',
          input: { a: '3 8', x: '3' },
          answer: 'Yes. push never looks at the values.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Undo', 'The last change is the first to be taken back.'],
        ['A stack', 'Put on top, take from the top: one step each, however long it is.'],
        ['Items of unknown number', 'Read, push, read, push. No size is needed.'],
      ],
      avoid: [
        'Order of arrival matters: pushing in front turns it round. Keep a pointer to the last node, too.',
      ],
    },
    { t: 'breakit', id: 'lost', title: 'Where did it go?', say: 'Two numbers are pushed, so it should print 2 1.' },
    {
      t: 'recap',
      mistakes: [
        ['Swapping the two steps.', 'The new node points to itself, and a walk never ends.', 'First n->next, then head.'],
        ['Making the node with `Node n;` in push.', 'It is gone when push returns, and head leads nowhere.', '`malloc` makes one that stays.'],
      ],
      points: [
        'Two pointers change, nothing moves.',
        'The last one pushed is the first in the list.',
        'One malloc for each node.',
        'An empty list needs no special case.',
      ],
    },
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
    {
      t: 'start',
      title: 'One leaves the chain',
      scene: 'In a line of children, one wants to go. The child behind first takes the next shoulder, and then the one between can leave. Nobody else moves.',
      before: 'You could mark an item as deleted, and leave it where it is.',
      trouble: 'Its memory never comes back, and every walk has to step over it.',
      idea: 'Let the node before it point **past** it. Then give its memory back.',
      like: [
        ['person', 'The one who leaves', '`p`'],
        ['hand', 'The hand takes the next shoulder', '`prev->next = p->next`'],
        ['door', 'Now they can go', '`free(p)`'],
      ],
      terms: [
        ['prev', 'The node before the one you look at.'],
        ['Dangling', 'A pointer to memory that was given back.'],
      ],
    },
    { t: 'viz', algo: 'pl-c-lnk-story-leave', caption: 'Then let the first one go. Whose hand moves?' },
    {
      t: 'reason',
      steps: [
        ['What keeps a node in the list?', 'One thing only: the node before it holds its address.'],
        ['So how do I take it out?', 'I change that address. The node before it has to lead to the one behind it.'],
        ['Do I have the node before it?', 'Not when I stand on the node itself. A node knows only what follows. So I remember the last one while I walk.'],
        ['What if there is none before it?', 'Then it is the first, and head holds its address. So head is what changes.'],
        ['When may I free it?', 'Last of all. As long as I still read its `next`, it must be there.'],
        ['What are the two steps called?', '**Unlink, then free**: first nobody points to it any more, then its memory goes back.'],
      ],
    },
    { t: 'viz', algo: 'pl-c-lnk-remove', caption: 'Try to remove the first one, 4.' },
    { t: 'syntax', id: 'remove', title: 'The first node is special' },
    {
      t: 'recipe',
      title: 'How to take one out, and why',
      steps: [
        ['Walk with two pointers, `prev` and `p`.', 'The change happens in the node before.'],
        ['Is it the first? Then change head.', 'There is no node before it.'],
        ['Else set `prev->next = p->next`.', 'The list is whole again, without p.'],
        ['Now `free(p)`.', 'After that, `p->next` may not be read any more.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'The first one goes',
      goal: 'Take 5 out of 5, 8 and 2. What changes: a next, or head?',
      algo: 'pl-c-lnk-remove',
      input: { a: '5 8 2', x: '5' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Free the whole list',
          ask: 'Why is `for (p = head; p; p = p->next) free(p);` wrong?',
          work: [
            'free(p) gives the node back.',
            'Then `p->next` is read from memory that is gone.',
            'So take the next address first, and keep it in a variable.',
          ],
          answer: 'It reads after the free. `next = p->next; free(p); p = next;`',
        },
        {
          title: 'A song leaves the playlist',
          ask: 'Dawn, Rain, Home, Rain. You remove the first Rain. What does the list say, and what changed?',
          work: [
            'Dawn is the node before it.',
            'Its next now leads to Home.',
          ],
          answer: 'Dawn, Home, Rain. One pointer changed, and the second Rain was never looked at.',
        },
        {
          title: 'Nobody by that name',
          ask: 'What happens when the number is not in the list?',
          algo: 'pl-c-lnk-remove',
          input: { a: '4 7 2', x: '5' },
          answer: 'The walk ends at NULL, and nothing changes. There is nothing to free either.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Programs that end', 'A finished task is taken out of the lists of the system.'],
        ['A cache', 'What was not used for longest goes out first.'],
        ['Cleaning up', 'At the end, free the whole list, node by node.'],
      ],
      avoid: [
        'You have only the node, not the one before: a list with `prev` in every node does it in one step.',
      ],
    },
    { t: 'breakit', id: 'first', title: 'Remove the 4', say: 'It should print 7 2.' },
    {
      t: 'recap',
      mistakes: [
        ['Writing `free(p); p = p->next;`.', 'It may work for months, and then crash.', 'Save next first, then free.'],
        ['Calling only `free(head)`.', 'One node goes back, the others leak.', 'Walk, and free each.'],
      ],
      points: [
        'Point past it, then free it.',
        'The first node is a case of its own.',
        'Save next before every free.',
        'As many frees as mallocs.',
      ],
    },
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
    {
      t: 'start',
      title: 'Higher or lower?',
      scene: 'Someone thinks of a number. You ask: “Is it below 50?” Every answer throws away one side. After a few questions you have it.',
      before: 'In a sorted array, a new number needs room: all larger ones move.',
      trouble: 'In a list nothing moves, but to find the place you walk past half of it.',
      idea: 'Give each node **two** addresses: smaller values hang on the left, larger ones on the right.',
      like: [
        ['question', '“Below 50?”', 'one comparison in a node'],
        ['fork', 'Left or right', '`left` or `right`'],
        ['flag', 'No more questions', '`NULL`'],
      ],
      but: 'You choose a good middle when you guess. The tree takes the numbers as they come.',
      terms: [
        ['Root', 'The node at the top. It is all you keep.'],
        ['Child', 'A node that hangs on another.'],
        ['Search tree', 'A tree in which smaller is left and larger is right, everywhere.'],
      ],
    },
    { t: 'viz', algo: 'pl-c-lnk-story-guess', caption: '64 numbers, and never more than 6 questions.' },
    {
      t: 'reason',
      steps: [
        ['What is slow about a linked list?', 'Finding. Each node leads to one other, so one step rules out one item.'],
        ['How did the guessing game get on faster?', 'Every answer ruled out a whole side.'],
        ['What would a node need for that?', 'Two ways on: one to the smaller values, one to the larger.'],
        ['Where does a new value go, then?', 'I ask at each node: smaller or larger? I follow that way until there is no node. That is its place.'],
        ['Does anything have to move?', 'No. Only one address changes: the empty one becomes the address of the new node.'],
        ['What have I built?', 'A **binary search tree**: smaller left, larger right, and that holds at every node.'],
      ],
    },
    { t: 'viz', algo: 'pl-c-lnk-tree' },
    { t: 'syntax', id: 'tree', title: 'A tree is a node with two trees' },
    {
      t: 'recipe',
      title: 'How to put a value in, and why',
      steps: [
        ['Is there no node here? Make one.', 'The free place has been found.'],
        ['Smaller? Do the same in the left part.', 'A part of a tree is a tree, so the function can call itself.'],
        ['Else do the same in the right part.', 'Equal values need one fixed side.'],
        ['Store what comes back: `t->left = insert(…)`.', 'A new node must be hung on somewhere.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Another tree, step by step',
      goal: 'Put in 4, 6, 2 and 5. Where does the 5 end up?',
      algo: 'pl-c-lnk-tree',
      input: { a: '4 6 2 5' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Is 6 in it?',
          ask: 'The tree has 5 on top, 3 and 8 below it, 4 under the 3. Look for 6.',
          work: [
            '6 is larger than 5: right, to the 8.',
            '6 is smaller than 8: left.',
            'There is nobody.',
          ],
          answer: 'No, after two comparisons. The 3 and the 4 were never looked at.',
        },
        {
          title: 'The smallest one',
          ask: 'How do you find the smallest value in such a tree?',
          work: [
            'Smaller always hangs on the left.',
            'So go left, and left again, until there is no left any more.',
          ],
          answer: 'The last node on the way to the left. In the tree above: 3.',
        },
        {
          title: 'In order already',
          ask: 'What becomes of the tree when 1, 2, 3, 4 come in this order?',
          algo: 'pl-c-lnk-tree',
          input: { a: '1 2 3 4' },
          answer: 'A chain to the right: a list again, and just as slow. Trees that keep themselves balanced solve that.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Sorted data that changes', 'New items go in quickly, and a walk gives them in order.'],
        ['Sums', '`2 + 3 * 4` is a tree: the plus on top, the times below.'],
        ['Folders', 'Each one holds others, down to the files.'],
      ],
      avoid: [
        'The values come in order: the tree becomes a list. Use one that keeps its balance.',
        'You only ask “is it there?”: a hash table is usually quicker.',
      ],
    },
    { t: 'breakit', id: 'grow', title: 'It does not grow', say: 'It should print 3 5 8.' },
    {
      t: 'recap',
      mistakes: [
        ['Freeing a node before its children.', 'You can’t reach them any more.', 'Left, right, then the node itself.'],
        ['Forgetting the case NULL.', 'A crash at the first empty side.', 'It is the first line of every function on trees.'],
      ],
      points: [
        'Smaller left, larger right, everywhere.',
        'Left, node, right: that gives sorted order.',
        'Few steps if it is bushy, many if it is a line.',
        'What works for the part works for the whole.',
      ],
    },
    { t: 'arrange', id: 'has', title: 'Is it in there?', goal: 'Write the search: go left or right until it is found or there is no way on. It prints yes, yes, no.' },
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
