#include <stdio.h>
#include <stdlib.h>

struct Node { long long val; struct Node *next, *random; };

static struct Node *new_node(long long v) {
    struct Node *n = malloc(sizeof *n);
    n->val = v; n->next = NULL; n->random = NULL;
    return n;
}

/* O(1) extra memory: weave copies in, set randoms, unweave. */
static struct Node *copy_random_list(struct Node *head) {
    for (struct Node *u = head; u; u = u->next->next) {     /* pass 1 */
        struct Node *c = new_node(u->val);
        c->next = u->next;
        u->next = c;
    }
    for (struct Node *u = head; u; u = u->next->next)       /* pass 2: copy of X is X->next */
        u->next->random = u->random ? u->random->next : NULL;
    struct Node dummy = {0, NULL, NULL};
    struct Node *tail = &dummy;
    for (struct Node *u = head; u; u = u->next) {           /* pass 3: unweave */
        struct Node *c = u->next;
        u->next = c->next;
        tail->next = c;
        tail = c;
    }
    return dummy.next;
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    struct Node **orig = malloc(sizeof(struct Node *) * n);
    for (int i = 0; i < n; i++) { long long v; scanf("%lld", &v); orig[i] = new_node(v); }
    for (int i = 0; i + 1 < n; i++) orig[i]->next = orig[i + 1];
    for (int i = 0; i < n; i++) { int r; scanf("%d", &r); orig[i]->random = r < 0 ? NULL : orig[r]; }

    struct Node **cp = malloc(sizeof(struct Node *) * n);
    int k = 0;
    for (struct Node *c = copy_random_list(orig[0]); c; c = c->next) cp[k++] = c;

    int q;
    scanf("%d", &q);
    while (q--) { int i; long long v; scanf("%d %lld", &i, &v); cp[i]->val = v; }

    for (int i = 0; i < n; i++) printf(i ? " %lld" : "%lld", orig[i]->val);
    printf("\n");
    for (int i = 0; i < n; i++) printf(i ? " %lld" : "%lld", cp[i]->val);
    printf("\n");
    for (int i = 0; i < n; i++) {
        if (i) putchar(' ');
        if (cp[i]->random) printf("%lld", cp[i]->random->val); else fputs("null", stdout);
    }
    printf("\n");
    return 0;
}
