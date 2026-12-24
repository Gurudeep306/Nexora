#include <stdio.h>
#include <stdlib.h>

/* Prefix sums are at most 2*10^9 in size, so an open-addressing table of long long keys. */
#define CAP (1 << 19)
static long long key[CAP];
static long long cnt[CAP];
static char used[CAP];

static unsigned slot(long long x) {
    unsigned long long h = (unsigned long long)x * 0x9E3779B97F4A7C15ULL;
    unsigned s = (unsigned)(h >> 45);
    while (used[s] && key[s] != x) s = (s + 1) & (CAP - 1);
    return s;
}

int main(void) {
    int n;
    long long k;
    if (scanf("%d %lld", &n, &k) != 2) return 0;
    unsigned s = slot(0);
    used[s] = 1, key[s] = 0, cnt[s] = 1;
    long long p = 0, ans = 0;
    for (int i = 0; i < n; i++) {
        long long x;
        scanf("%lld", &x);
        p += x;
        unsigned f = slot(p - k);
        if (used[f]) ans += cnt[f];               /* count first, */
        s = slot(p);                              /* then add this prefix */
        used[s] = 1, key[s] = p, cnt[s]++;
    }
    printf("%lld\n", ans);
    return 0;
}
