#include <stdio.h>
#include <stdlib.h>

typedef struct { int s, e; } Iv;

int cmp(const void *p, const void *q) {
    const Iv *x = p, *y = q;
    if (x->s != y->s) return (x->s > y->s) - (x->s < y->s);
    return (x->e < y->e) - (x->e > y->e);       /* longer first */
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    Iv *v = malloc(sizeof(Iv) * n);
    for (int i = 0; i < n; i++) scanf("%d %d", &v[i].s, &v[i].e);
    qsort(v, n, sizeof(Iv), cmp);
    int far = -1, kept = 0;
    for (int i = 0; i < n; i++)
        if (v[i].e > far) { kept++; far = v[i].e; }
    printf("%d\n", kept);
    free(v);
    return 0;
}
