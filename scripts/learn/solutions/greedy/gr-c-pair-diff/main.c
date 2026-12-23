#include <stdio.h>
#include <stdlib.h>

static int cmp(const void *a, const void *b) {
    long long x = *(const long long *)a, y = *(const long long *)b;
    return (x > y) - (x < y);
}

int main(void) {
    int n;
    scanf("%d", &n);
    long long *a = malloc(sizeof(long long) * n), *b = malloc(sizeof(long long) * n);
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    for (int i = 0; i < n; i++) scanf("%lld", &b[i]);
    qsort(a, n, sizeof(long long), cmp);
    qsort(b, n, sizeof(long long), cmp);
    long long cost = 0;
    for (int i = 0; i < n; i++) cost += a[i] > b[i] ? a[i] - b[i] : b[i] - a[i];
    printf("%lld\n", cost);
    return 0;
}
