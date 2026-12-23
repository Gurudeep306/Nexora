#include <stdio.h>
#include <string.h>

#define MOD 1000000007LL
long long cur[256], nxt[256];

int main(void) {
    int n, m;
    scanf("%d %d", &n, &m);
    int P = 1 << n;
    cur[0] = 1;
    for (int c = 0; c < m; c++)
        for (int r = 0; r < n; r++) {
            memset(nxt, 0, sizeof nxt);
            int bit = 1 << r;
            for (int p = 0; p < P; p++) {
                long long w = cur[p];
                if (!w) continue;
                if (p & bit) { nxt[p ^ bit] = (nxt[p ^ bit] + w) % MOD; continue; }   /* already covered */
                nxt[p | bit] = (nxt[p | bit] + w) % MOD;                           /* lay it flat */
                if (r + 1 < n && !(p & bit << 1))
                    nxt[p | bit << 1] = (nxt[p | bit << 1] + w) % MOD;             /* stand it up */
            }
            memcpy(cur, nxt, sizeof cur);
        }
    printf("%lld\n", cur[0]);
    return 0;
}
