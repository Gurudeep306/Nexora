#include <stdio.h>
#include <stdlib.h>

typedef struct { int s, e; } Iv;

int cmp(const void *p, const void *q) {
    const Iv *x = p, *y = q;
    if (x->s != y->s) return (x->s > y->s) - (x->s < y->s);
    return (x->e > y->e) - (x->e < y->e);
}

int main(void) {
    int n, L;
    if (scanf("%d", &n) != 1) return 0;
    Iv *v = malloc(sizeof(Iv) * n);
    for (int i = 0; i < n; i++) scanf("%d %d", &v[i].s, &v[i].e);
    scanf("%d", &L);
    qsort(v, n, sizeof(Iv), cmp);
    int reach = 0, used = 0, i = 0;
    while (reach < L) {
        int best = reach;
        while (i < n && v[i].s <= reach) { if (v[i].e > best) best = v[i].e; i++; }
        if (best == reach) { puts("-1"); free(v); return 0; }
        reach = best;
        used++;
    }
    printf("%d\n", used);
    free(v);
    return 0;
}
