#include <stdio.h>
#include <stdlib.h>

typedef struct { int s, e; } Iv;

int by_end(const void *p, const void *q) {
    const Iv *x = p, *y = q;
    return (x->e > y->e) - (x->e < y->e);
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    Iv *v = malloc(sizeof(Iv) * n);
    for (int i = 0; i < n; i++) scanf("%d %d", &v[i].s, &v[i].e);
    qsort(v, n, sizeof(Iv), by_end);
    int kept = 0, last = -1;
    for (int i = 0; i < n; i++)
        if (v[i].s >= last) { kept++; last = v[i].e; }
    printf("%d\n", n - kept);
    free(v);
    return 0;
}
