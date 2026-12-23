#include <stdio.h>
#include <stdlib.h>

typedef struct { int s, e; } Iv;

int cmp(const void *p, const void *q) {
    const Iv *x = p, *y = q;
    if (x->s != y->s) return (x->s > y->s) - (x->s < y->s);
    return (x->e > y->e) - (x->e < y->e);
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    Iv *v = malloc(sizeof(Iv) * n);
    for (int i = 0; i < n; i++) scanf("%d %d", &v[i].s, &v[i].e);
    qsort(v, n, sizeof(Iv), cmp);
    int best = 0, cs = v[0].s, ce = v[0].e;
    for (int i = 1; i < n; i++) {
        if (v[i].s <= ce) { if (v[i].e > ce) ce = v[i].e; }
        else { if (ce - cs > best) best = ce - cs; cs = v[i].s; ce = v[i].e; }
    }
    if (ce - cs > best) best = ce - cs;
    printf("%d\n", best);
    free(v);
    return 0;
}
