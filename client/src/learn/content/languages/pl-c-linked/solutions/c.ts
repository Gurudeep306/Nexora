import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  find: prog`
#include <stdio.h>
#include <stdlib.h>

typedef struct Node { int value; struct Node *next; } Node;

int find(const Node *head, int x) {
    int i = 0;
    for (const Node *p = head; p != NULL; p = p->next) {
        if (p->value == x) return i;
        i++;
    }
    return -1;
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
  append: prog`
#include <stdio.h>
#include <stdlib.h>

typedef struct Node { int value; struct Node *next; } Node;

void append(Node **head, int x) {
    Node *n = malloc(sizeof *n);
    if (n == NULL) return;
    n->value = x;
    n->next = NULL;

    if (*head == NULL) {
        *head = n;
        return;
    }
    Node *p = *head;
    while (p->next != NULL) p = p->next;
    p->next = n;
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
  'remove-all': prog`
#include <stdio.h>
#include <stdlib.h>

typedef struct Node { int value; struct Node *next; } Node;

void remove_all(Node **head, int x) {
    Node **link = head;
    while (*link != NULL) {
        if ((*link)->value == x) {
            Node *dead = *link;
            *link = dead->next;
            free(dead);
        } else {
            link = &(*link)->next;
        }
    }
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
  height: prog`
#include <stdio.h>
#include <stdlib.h>

typedef struct Node { int value; struct Node *left, *right; } Node;

int height(const Node *t) {
    if (t == NULL) return 0;
    int l = height(t->left), r = height(t->right);
    return 1 + (l > r ? l : r);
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
}
export default solutions
