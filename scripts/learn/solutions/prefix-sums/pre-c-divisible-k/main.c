#include <stdio.h>
#include <stdlib.h>

static int cmp(const void *a, const void *b) {
    long long x = *(const long long *)a, y = *(const long long *)b;
    return (x > y) - (x < y);
}

int main(void) {
    int n;
    long long k;
    if (scanf("%d %lld", &n, &k) != 2) return 0;
    long long *R = malloc(sizeof(long long) * (n + 1)), p = 0;
    R[0] = 0;
    for (int i = 0; i < n; i++) {
        long long x;
        scanf("%lld", &x);
        p += x;
        R[i + 1] = ((p % k) + k) % k;
    }
    qsort(R, n + 1, sizeof(long long), cmp);
    long long pairs = 0;
    for (int i = 0, j; i <= n; i = j) {
        for (j = i; j <= n && R[j] == R[i]; j++) {}
        long long c = j - i;
        pairs += c * (c - 1) / 2;
    }
    printf("%lld\n", pairs);
    return 0;
}
