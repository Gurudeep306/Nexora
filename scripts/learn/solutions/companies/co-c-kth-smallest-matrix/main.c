#include <stdio.h>

static long long g[300][300];
static int n;

static long long count(long long v) {                /* how many values are <= v (staircase walk) */
    long long cnt = 0; int i = n - 1, j = 0;
    while (i >= 0 && j < n) {
        if (g[i][j] <= v) { cnt += i + 1; j++; }     /* the whole column up to row i counts */
        else i--;
    }
    return cnt;
}

int main(void) {
    long long k;
    if (scanf("%d %lld", &n, &k) != 2) return 0;
    for (int i = 0; i < n; i++) for (int j = 0; j < n; j++) scanf("%lld", &g[i][j]);
    long long lo = g[0][0], hi = g[n - 1][n - 1];
    while (lo < hi) {
        long long mid = lo + (hi - lo) / 2;          /* floor, also for negative values */
        if (count(mid) >= k) hi = mid; else lo = mid + 1;
    }
    printf("%lld\n", lo);
    return 0;
}
