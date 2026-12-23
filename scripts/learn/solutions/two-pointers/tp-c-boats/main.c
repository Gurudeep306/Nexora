#include <stdio.h>
#include <stdlib.h>

static int cmp(const void *x, const void *y) {
    long long a = *(const long long *)x, b = *(const long long *)y;
    return (a > b) - (a < b);
}

int main(void) {
    int n;
    long long L;
    if (scanf("%d %lld", &n, &L) != 2) return 0;
    long long *a = malloc(sizeof(long long) * n);
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    qsort(a, n, sizeof(long long), cmp);
    int lo = 0, hi = n - 1, boats = 0;
    while (lo <= hi) {
        if (a[lo] + a[hi] <= L) lo++;
        hi--;
        boats++;
    }
    printf("%d\n", boats);
    return 0;
}
