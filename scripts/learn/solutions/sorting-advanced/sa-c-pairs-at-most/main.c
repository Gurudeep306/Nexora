#include <stdio.h>
#include <stdlib.h>

static int cmp(const void *p, const void *q) {
    long long x = *(const long long *)p, y = *(const long long *)q;
    return (x > y) - (x < y);
}

int main(void) {
    int n;
    long long K;
    if (scanf("%d %lld", &n, &K) != 2) return 0;
    long long *a = malloc(sizeof(long long) * n);
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    qsort(a, n, sizeof(long long), cmp);
    long long cnt = 0;
    int i = 0, j = n - 1;
    while (i < j) {
        if (a[i] + a[j] <= K) { cnt += j - i; i++; }
        else j--;
    }
    printf("%lld\n", cnt);
    return 0;
}
