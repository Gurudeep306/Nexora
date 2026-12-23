#include <stdio.h>
#include <stdlib.h>
#include <string.h>

/* key * (n + 2) + (position + 1): sorting groups equal keys, earliest position first */
static int cmp(const void *a, const void *b) {
    long long x = *(const long long *)a, y = *(const long long *)b;
    return (x > y) - (x < y);
}

static char w[200005];

int main(void) {
    if (scanf("%200004s", w) != 1) return 0;
    long long n = strlen(w), W = 2 * n + 1, M = n + 2;
    long long *v = malloc(sizeof(long long) * (n + 1));
    v[0] = (n * W + n) * M + 0;
    int a = 0, b = 0, c = 0;
    for (long long j = 0; j < n; j++) {
        a += w[j] == 'a'; b += w[j] == 'b'; c += w[j] == 'c';
        v[j + 1] = ((a - b + n) * W + (b - c + n)) * M + (j + 1);
    }
    qsort(v, n + 1, sizeof(long long), cmp);
    long long best = 0;
    for (long long i = 0, j; i <= n; i = j) {
        for (j = i; j <= n && v[j] / M == v[i] / M; j++) {}
        long long len = v[j - 1] % M - v[i] % M;
        if (len > best) best = len;
    }
    printf("%lld\n", best);
    return 0;
}
