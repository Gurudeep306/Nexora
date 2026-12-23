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
    int k = 0;
    for (int i = 0; i < n; i++) {
        if (k > 0 && v[i].s <= v[k - 1].e) {
            if (v[i].e > v[k - 1].e) v[k - 1].e = v[i].e;
        } else {
            v[k++] = v[i];
        }
    }
    printf("%d\n", k);
    for (int i = 0; i < k; i++) printf("%d %d\n", v[i].s, v[i].e);
    free(v);
    return 0;
}
