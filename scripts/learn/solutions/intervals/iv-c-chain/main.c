#include <stdio.h>
#include <stdlib.h>

typedef struct { int a, b; } P;

int by_b(const void *p, const void *q) {
    const P *x = p, *y = q;
    return (x->b > y->b) - (x->b < y->b);
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    P *v = malloc(sizeof(P) * n);
    for (int i = 0; i < n; i++) scanf("%d %d", &v[i].a, &v[i].b);
    qsort(v, n, sizeof(P), by_b);
    int len = 0, last = -1;
    for (int i = 0; i < n; i++)
        if (v[i].a > last) { len++; last = v[i].b; }
    printf("%d\n", len);
    free(v);
    return 0;
}
