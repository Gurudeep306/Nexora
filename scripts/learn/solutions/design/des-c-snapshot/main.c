#include <stdio.h>
#include <stdlib.h>
#include <string.h>

typedef struct { int *id; long long *v; int n, cap; } Hist;

int main(void) {
    int n, q, snap = 0, printed = 0;
    scanf("%d %d", &n, &q);
    Hist *h = malloc(sizeof(Hist) * n);
    for (int i = 0; i < n; i++) {                      /* every cell starts as (-1, 0) */
        h[i].cap = 2; h[i].n = 1;
        h[i].id = malloc(sizeof(int) * 2); h[i].v = malloc(sizeof(long long) * 2);
        h[i].id[0] = -1; h[i].v[0] = 0;
    }
    char op[8];
    while (q--) {
        scanf("%7s", op);
        if (op[1] == 'e' && op[0] == 's') {            /* set */
            int i; long long v; scanf("%d %lld", &i, &v);
            Hist *c = &h[i];
            if (c->id[c->n - 1] == snap) { c->v[c->n - 1] = v; continue; }   /* overwrite */
            if (c->n == c->cap) {
                c->cap *= 2;
                c->id = realloc(c->id, sizeof(int) * c->cap);
                c->v = realloc(c->v, sizeof(long long) * c->cap);
            }
            c->id[c->n] = snap; c->v[c->n++] = v;
        } else if (op[0] == 's') {                     /* snap */
            printf("%d\n", snap++);
            printed = 1;
        } else {
            int i, s; scanf("%d %d", &i, &s);
            Hist *c = &h[i];
            int lo = 0, hi = c->n;                     /* first change with id > s */
            while (lo < hi) { int mid = (lo + hi) / 2; if (c->id[mid] <= s) lo = mid + 1; else hi = mid; }
            printf("%lld\n", c->v[lo - 1]);
            printed = 1;
        }
    }
    if (!printed) puts("NONE");
    return 0;
}
