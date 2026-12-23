#include <stdio.h>
#include <stdlib.h>

static int cmp(const void *a, const void *b) {
    long long x = *(const long long *)a, y = *(const long long *)b;
    return (x > y) - (x < y);
}

int main(void) {
    int n;
    scanf("%d", &n);
    long long *d = malloc(sizeof(long long) * n);
    for (int i = 0; i < n; i++) scanf("%lld", &d[i]);
    qsort(d, n, sizeof(long long), cmp);        /* shortest first */
    long long wait = 0, clock = 0;
    for (int i = 0; i < n; i++) { wait += clock; clock += d[i]; }
    printf("%lld\n", wait);
    return 0;
}
