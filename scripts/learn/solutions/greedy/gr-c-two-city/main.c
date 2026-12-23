#include <stdio.h>
#include <stdlib.h>

typedef struct { long long a, b; } P;
static int byDiff(const void *x, const void *y) {
    long long l = ((const P *)x)->a - ((const P *)x)->b, r = ((const P *)y)->a - ((const P *)y)->b;
    return (l > r) - (l < r);
}

int main(void) {
    int n;
    scanf("%d", &n);
    P *p = malloc(sizeof(P) * 2 * n);
    for (int i = 0; i < 2 * n; i++) scanf("%lld %lld", &p[i].a, &p[i].b);
    qsort(p, 2 * n, sizeof(P), byDiff);
    long long total = 0;
    for (int i = 0; i < 2 * n; i++) total += i < n ? p[i].a : p[i].b;   /* cheapest switches go to A */
    printf("%lld\n", total);
    return 0;
}
