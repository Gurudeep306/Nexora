#include <stdio.h>
#include <stdlib.h>

static int cmp(const void *p, const void *q) {
    long long x = *(const long long *)p, y = *(const long long *)q;
    return (x > y) - (x < y);
}

int main(void) {
    int n;
    scanf("%d", &n);
    long long *a = malloc(n * sizeof(long long));
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    qsort(a, n, sizeof(long long), cmp);
    int distinct = 0;
    for (int i = 0; i < n; i++)
        if (i == 0 || a[i] != a[i - 1]) distinct++;   /* the first of each run */
    printf("%d\n", distinct);
    free(a);
    return 0;
}
