#include <stdio.h>
#include <stdlib.h>

static int cmp(const void *x, const void *y) {
    long long a = *(const long long *)x, b = *(const long long *)y;
    return (a > b) - (a < b);
}

int main(void) {
    int n; long long T;
    if (scanf("%d %lld", &n, &T) != 2) return 0;
    long long *a = malloc(sizeof(long long) * n);
    for (int k = 0; k < n; k++) scanf("%lld", &a[k]);
    qsort(a, n, sizeof(long long), cmp);
    int i = 0, j = n - 1;
    long long cnt = 0;
    while (i < j) {
        if (a[i] + a[j] <= T) { cnt += j - i; i++; }   /* a[i] fits with all of a[i+1..j] */
        else j--;                                      /* a[j] fits with nobody left */
    }
    printf("%lld\n", cnt);
    free(a);
    return 0;
}
