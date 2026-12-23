#include <stdio.h>
#include <stdlib.h>

static int r, c;
static long long *M;

static long long count_le(long long x) {
    int i = r - 1, j = 0;
    long long cnt = 0;
    while (i >= 0 && j < c) {
        if (M[(long long)i * c + j] <= x) { cnt += i + 1; j++; }
        else i--;
    }
    return cnt;
}

int main(void) {
    long long k;
    if (scanf("%d %d %lld", &r, &c, &k) != 3) return 0;
    M = malloc(sizeof(long long) * r * c);
    for (long long i = 0; i < (long long)r * c; i++) scanf("%lld", &M[i]);
    long long lo = M[0], hi = M[(long long)r * c - 1];
    while (lo < hi) {
        long long mid = lo + (hi - lo) / 2;
        if (count_le(mid) >= k) hi = mid; else lo = mid + 1;
    }
    printf("%lld\n", lo);
    free(M);
    return 0;
}
