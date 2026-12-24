#include <stdio.h>

#define B 30                                  /* bits per number, highest first */
static int nxt[6000062][2], size = 1;             /* node 0 is the root; 0 also means "no child" */

static void insert(long long x) {
    int cur = 0;
    for (int b = B - 1; b >= 0; b--) {
        int bit = x >> b & 1;
        if (!nxt[cur][bit]) nxt[cur][bit] = size++;
        cur = nxt[cur][bit];
    }
}

static long long best(long long x) {            /* largest x ^ y over the inserted y */
    int cur = 0;
    long long r = 0;
    for (int b = B - 1; b >= 0; b--) {
        int want = !(x >> b & 1);               /* the opposite bit makes this XOR bit 1 */
        if (nxt[cur][want]) { cur = nxt[cur][want]; r |= 1LL << b; }
        else cur = nxt[cur][!want];
    }
    return r;
}

int main(void) {
    int n;
    long long p = 0, ans = 0, x;
    scanf("%d", &n);
    insert(0);                                  /* the empty prefix P[0] */
    for (int i = 0; i < n; i++) {
        scanf("%lld", &x);
        p ^= x;                                 /* P[i + 1] */
        long long r = best(p);                  /* best subarray ending here */
        if (r > ans) ans = r;
        insert(p);
    }
    printf("%lld\n", ans);
    return 0;
}
