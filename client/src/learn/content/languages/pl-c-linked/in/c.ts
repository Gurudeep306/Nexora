import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Linked lists and trees. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'c',
  animations: {
    'pl-c-lnk-walk': prog`
struct Node {
    int value;
    struct Node *next;
};
int sum = 0;               // @start
struct Node *p = head;
while (p != NULL) {
    sum += p->value;       // @visit
    p = p->next;           // @move
}
printf("%d\n", sum);       // @after
`,
    'pl-c-lnk-push': prog`
void push(Node **head, int x) { // @start
    Node *n = malloc(sizeof *n);
    n->value = x;          // @make
    n->next = *head;       // @link
    *head = n;             // @head
}
push(&head, {=x});         // @after
`,
    'pl-c-lnk-remove': prog`
Node *p = head;
Node *prev = NULL;         // @start
while (p != NULL &&
       p->value != {=x}) { // @look
    prev = p;
    p = p->next;
}
if (p != NULL) {
    if (prev == NULL)
        head = p->next;    // @first
    else
        prev->next = p->next; // @skip
    free(p);               // @free
}
// p is not used any more  @after
`,
    'pl-c-lnk-tree': prog`
Node *insert(Node *t, int x) {
    if (t == NULL)
        return new_node(x); // @new
    if (x < t->value)
        t->left =
          insert(t->left, x);  // @left
    else
        t->right =
          insert(t->right, x); // @right
    return t;
}
// root = insert(root, x)  @after
`,
  },
  syntax: {
    walk: [
      'typedef struct ',
      ['Node', 'the name is needed inside already'],
      ' {\n    int value;\n    ',
      ['struct Node *next', 'the address of the next one'],
      ';\n} Node;\n\nfor (Node *p = head; ',
      ['p != NULL', 'NULL: behind the last one'],
      '; ',
      ['p = p->next', 'on to the next one'],
      ')\n    printf("%d ", ',
      ['p->value', 'what this one holds'],
      ');',
    ],
    push: [
      'void push(',
      ['Node **head', 'the address of the pointer to change'],
      ', int x) {\n    Node *n = ',
      ['malloc(sizeof *n)', 'room for one node that stays'],
      ';\n    if (n == NULL) return;\n    n->value = x;\n    n->next = ',
      ['*head', 'the old first node'],
      ';\n    ',
      ['*head = n', 'changes head in main'],
      ';\n}\nNode *head = NULL;\npush(',
      ['&head', 'hand over its address'],
      ', 4);',
    ],
    remove: [
      'if (',
      ['prev == NULL', 'p is the first node'],
      ')\n    ',
      ['head = p->next', 'the list starts later now'],
      ';\nelse\n    ',
      ['prev->next = p->next', 'the one before points past p'],
      ';\n',
      ['free(p);', 'only now, when nobody needs it'],
      '\n\nNode ',
      ['*next = p->next', 'freeing them all: save this first'],
      ';\nfree(p);\np = next;',
    ],
    tree: [
      'typedef struct Node {\n    int value;\n    struct Node ',
      ['*left', 'all smaller ones'],
      ', ',
      ['*right', 'all others'],
      ';\n} Node;\n\nvoid show(const Node *t) {\n    if (',
      ['t == NULL', 'an empty tree: nothing to do'],
      ') return;\n    ',
      ['show(t->left)', 'the same function, for a smaller tree'],
      ';\n    printf("%d ", t->value);\n    show(t->right);\n}',
    ],
  },
  bridge: {},
  labs: {
    three: {
      code: prog`
#include <stdio.h>

typedef struct Node { int value; struct Node *next; } Node;

int main(void) {
    Node a = {4, NULL}, b = {7, NULL}, c = {2, NULL};
    a.next = &c;
    c.next = &b;
    for (Node *p = &a; p != NULL; p = p->next) printf("%d ", p->value);
    printf("\n");
    return 0;
}
`,
      out: '4 2 7 \n',
    },
    order: {
      code: prog`
#include <stdio.h>
#include <stdlib.h>

typedef struct Node { int value; struct Node *next; } Node;

void push(Node **head, int x) {
    Node *n = malloc(sizeof *n);
    if (n == NULL) return;
    n->value = x;
    n->next = *head;
    *head = n;
}

int main(void) {
    Node *head = NULL;
    for (int i = 1; i <= 3; i++) push(&head, i);
    for (Node *p = head; p != NULL; p = p->next) printf("%d ", p->value);
    printf("\n");
    return 0;
}
`,
      out: '3 2 1 \n',
    },
    after: {
      code: prog`
#include <stdio.h>

typedef struct Node { int value; struct Node *next; } Node;

int main(void) {
    Node c = {2, NULL}, b = {7, &c}, a = {4, &b};
    a.next = a.next->next;
    for (Node *p = &a; p != NULL; p = p->next) printf("%d ", p->value);
    printf("\n");
    return 0;
}
`,
      out: '4 2 \n',
    },
    sorted: {
      code: prog`
#include <stdio.h>
#include <stdlib.h>

typedef struct Node { int value; struct Node *left, *right; } Node;

Node *insert(Node *t, int x) {
    if (t == NULL) {
        t = calloc(1, sizeof *t);    // left and right are NULL
        if (t != NULL) t->value = x;
    } else if (x < t->value) {
        t->left = insert(t->left, x);
    } else {
        t->right = insert(t->right, x);
    }
    return t;
}

void show(const Node *t) {
    if (t == NULL) return;
    show(t->left);
    printf("%d ", t->value);
    show(t->right);
}

int main(void) {
    int xs[] = {5, 3, 8, 4};
    Node *root = NULL;
    for (int i = 0; i < 4; i++) root = insert(root, xs[i]);
    show(root);
    printf("\n");
    return 0;
}
`,
      out: '3 4 5 8 \n',
    },
  },
  breaks: {
    last: {
      code: prog`
#include <stdio.h>

typedef struct Node { int value; struct Node *next; } Node;

int main(void) {
    Node c = {2, NULL}, b = {7, &c}, a = {4, &b};
    Node *p = &a;
    while (p->next != NULL) {
        printf("%d\n", p->value);
        p = p->next;
    }
    return 0;
}
`,
      line: 8,
      kind: 'wrong',
      shows: '4\n7\n',
      why: 'At the last node, next is already NULL, so the loop ends before it is printed. Ask about p itself.',
      fix: prog`
#include <stdio.h>

typedef struct Node { int value; struct Node *next; } Node;

int main(void) {
    Node c = {2, NULL}, b = {7, &c}, a = {4, &b};
    Node *p = &a;
    while (p != NULL) {
        printf("%d\n", p->value);
        p = p->next;
    }
    return 0;
}
`,
      out: '4\n7\n2\n',
    },
    lost: {
      code: prog`
#include <stdio.h>
#include <stdlib.h>

typedef struct Node { int value; struct Node *next; } Node;

void push(Node *head, int x) {
    Node *n = malloc(sizeof *n);
    if (n == NULL) return;
    n->value = x;
    n->next = head;
    head = n;
}

int main(void) {
    Node *head = NULL;
    push(head, 1);
    push(head, 2);
    if (head == NULL) printf("empty\n");
    for (Node *p = head; p != NULL; p = p->next) printf("%d ", p->value);
    return 0;
}
`,
      line: [6, 11, 16, 17],
      kind: 'wrong',
      shows: 'empty\n',
      why: 'push changed its own copy of head. main still has NULL. Hand over the address of head.',
      fix: prog`
#include <stdio.h>
#include <stdlib.h>

typedef struct Node { int value; struct Node *next; } Node;

void push(Node **head, int x) {
    Node *n = malloc(sizeof *n);
    if (n == NULL) return;
    n->value = x;
    n->next = *head;
    *head = n;
}

int main(void) {
    Node *head = NULL;
    push(&head, 1);
    push(&head, 2);
    if (head == NULL) printf("empty\n");
    for (Node *p = head; p != NULL; p = p->next) printf("%d ", p->value);
    return 0;
}
`,
      out: '2 1 ',
    },
    first: {
      code: prog`
#include <stdio.h>

typedef struct Node { int value; struct Node *next; } Node;

int main(void) {
    Node c = {2, NULL}, b = {7, &c}, a = {4, &b};
    Node *head = &a;

    for (Node *p = head; p->next != NULL; p = p->next) {
        if (p->next->value == 4) {
            p->next = p->next->next;
            break;
        }
    }

    for (Node *p = head; p != NULL; p = p->next) printf("%d ", p->value);
    printf("\n");
    return 0;
}
`,
      line: [9, 10],
      kind: 'wrong',
      shows: '4 7 2 \n',
      why: 'It only looks at nodes that have one before them. The first has none, so look at head itself as well.',
      fix: prog`
#include <stdio.h>

typedef struct Node { int value; struct Node *next; } Node;

int main(void) {
    Node c = {2, NULL}, b = {7, &c}, a = {4, &b};
    Node *head = &a;

    if (head->value == 4) head = head->next;
    else for (Node *p = head; p->next != NULL; p = p->next) {
        if (p->next->value == 4) {
            p->next = p->next->next;
            break;
        }
    }

    for (Node *p = head; p != NULL; p = p->next) printf("%d ", p->value);
    printf("\n");
    return 0;
}
`,
      out: '7 2 \n',
    },
    grow: {
      code: prog`
#include <stdio.h>
#include <stdlib.h>

typedef struct Node { int value; struct Node *left, *right; } Node;

Node *insert(Node *t, int x) {
    if (t == NULL) {
        t = calloc(1, sizeof *t);
        if (t != NULL) t->value = x;
    } else if (x < t->value) {
        insert(t->left, x);
    } else {
        insert(t->right, x);
    }
    return t;
}

void show(const Node *t) {
    if (t == NULL) return;
    show(t->left);
    printf("%d ", t->value);
    show(t->right);
}

int main(void) {
    Node *root = insert(NULL, 5);
    insert(root, 3);
    insert(root, 8);
    show(root);
    return 0;
}
`,
      line: [11, 13],
      kind: 'wrong',
      shows: '5 ',
      why: 'insert hands back the new node, and nobody keeps it. Store it: t->left = insert(t->left, x).',
      fix: prog`
#include <stdio.h>
#include <stdlib.h>

typedef struct Node { int value; struct Node *left, *right; } Node;

Node *insert(Node *t, int x) {
    if (t == NULL) {
        t = calloc(1, sizeof *t);
        if (t != NULL) t->value = x;
    } else if (x < t->value) {
        t->left = insert(t->left, x);
    } else {
        t->right = insert(t->right, x);
    }
    return t;
}

void show(const Node *t) {
    if (t == NULL) return;
    show(t->left);
    printf("%d ", t->value);
    show(t->right);
}

int main(void) {
    Node *root = insert(NULL, 5);
    insert(root, 3);
    insert(root, 8);
    show(root);
    return 0;
}
`,
      out: '3 5 8 ',
    },
  },
  arrange: {
    'free-all': {
      before: '#include <stdio.h>\n#include <stdlib.h>\n\ntypedef struct Node { int value; struct Node *next; } Node;\n\nvoid free_all(Node *p) {',
      lines: ['    while (p != NULL) {', '        printf("%d\\n", p->value);', '        Node *next = {{p->next|p}};', '        free(p);', '        p = {{next|p->next}};', '    }'],
      after:
        '}\n\nint main(void) {\n    int xs[] = {2, 7, 4};\n    Node *head = NULL;\n    for (int i = 0; i < 3; i++) {\n        Node *n = malloc(sizeof *n);\n        if (n == NULL) return 1;\n        *n = (Node){xs[i], head};\n        head = n;\n    }\n    free_all(head);\n    return 0;\n}',
      out: '4\n7\n2\n',
      free: [[1, 2]],
    },
    has: {
      before: '#include <stdbool.h>\n#include <stdio.h>\n\ntypedef struct Node { int value; struct Node *left, *right; } Node;\n\nbool has(const Node *t, int x) {',
      lines: ['    while (t != NULL) {', '        if (x == t->value) return true;', '        if (x {{<|>}} t->value) t = t->left;', '        else t = {{t->right|t->left}};', '    }', '    return false;'],
      after:
        '}\n\nint main(void) {\nNode low = {1, NULL, NULL}, a = {3, &low, NULL}, b = {8, NULL, NULL}, root = {5, &a, &b};\n    int xs[] = {8, 1, 9};\n    for (int i = 0; i < 3; i++) printf("%s\\n", has(&root, xs[i]) ? "yes" : "no");\n    return 0;\n}',
      out: 'yes\nyes\nno\n',
    },
  },
  makes: {
    find: {
      starter: prog`
#include <stdio.h>
#include <stdlib.h>

typedef struct Node { int value; struct Node *next; } Node;

int find(const Node *head, int x) {
    // your code here
    return head == NULL ? x : 0;
}

int main(void) {
    Node nodes[50], *head = NULL, **end = &head;
    int x, n = 0;
    if (scanf("%d", &x) != 1) return 1;
    while (n < 50 && scanf("%d", &nodes[n].value) == 1) {
        nodes[n].next = NULL;
        *end = &nodes[n];
        end = &nodes[n].next;
        n++;
    }
    printf("%d\n", find(head, x));
    return 0;
}
`,
      idiom: 'Often you hand back the node itself, or NULL. The caller can then use it at once.',
    },
    append: {
      starter: prog`
#include <stdio.h>
#include <stdlib.h>

typedef struct Node { int value; struct Node *next; } Node;

void append(Node **head, int x) {
    Node *n = malloc(sizeof *n);
    if (n == NULL) return;
    n->value = x;
    n->next = NULL;
    // your code here
    if (head == NULL) printf("no head\n");
}

int main(void) {
    Node *head = NULL;
    int x;
    while (scanf("%d", &x) == 1) append(&head, x);
    for (Node *p = head; p != NULL; p = p->next) {
        printf("%d%s", p->value, p->next ? " " : "\n");
    }
    return 0;
}
`,
      idiom: '`while (*head != NULL) head = &(*head)->next;` then `*head = n;` needs no special case.',
    },
    'remove-all': {
      starter: prog`
#include <stdio.h>
#include <stdlib.h>

typedef struct Node { int value; struct Node *next; } Node;

void remove_all(Node **head, int x) {
    // your code here
    if (*head == NULL) printf("no %d here\n", x);
}

int main(void) {
    Node *head = NULL, **end = &head;
    int x, v;
    if (scanf("%d", &x) != 1) return 1;
    while (scanf("%d", &v) == 1) {
        Node *n = malloc(sizeof *n);
        if (n == NULL) return 1;
        *n = (Node){v, NULL};
        *end = n;
        end = &n->next;
    }
    remove_all(&head, x);
    for (Node *p = head; p != NULL; p = p->next) {
        printf("%d%s", p->value, p->next ? " " : "\n");
    }
    return 0;
}
`,
      idiom: 'With `prev` and `p` it works as well, but then the first node needs its own case.',
    },
    height: {
      starter: prog`
#include <stdio.h>
#include <stdlib.h>

typedef struct Node { int value; struct Node *left, *right; } Node;

int height(const Node *t) {
    // your code here
    return t == NULL;
}

Node *insert(Node *t, int x) {
    if (t == NULL) {
        t = calloc(1, sizeof *t);
        if (t != NULL) t->value = x;
    } else if (x < t->value) {
        t->left = insert(t->left, x);
    } else {
        t->right = insert(t->right, x);
    }
    return t;
}

int main(void) {
    Node *root = NULL;
    int x;
    while (scanf("%d", &x) == 1) root = insert(root, x);
    printf("%d\n", height(root));
    return 0;
}
`,
      idiom: 'Most functions on trees have this shape: the empty tree first, then left and right.',
    },
  },
}
export default pack
