#include <stdio.h>

#define B 30
static int nxt[30 * 100000 + 2][2], cnt[30 * 100000 + 2];

int main(void) {
    int n, K, size = 1;
    long long total = 0;
    scanf("%d %d", &n, &K);
    for (int i = 0; i < n; i++) {
        int x;
        scanf("%d", &x);
        int cur = 0;                            /* count earlier y with x ^ y < K */
        for (int b = B - 1; b >= 0; b--) {
            int xb = x >> b & 1, kb = K >> b & 1;
            if (kb) {
                if (nxt[cur][xb]) total += cnt[nxt[cur][xb]];   /* XOR bit 0 < 1: all smaller */
                cur = nxt[cur][1 - xb];
            } else {
                cur = nxt[cur][xb];
            }
            if (!cur) break;
        }
        cur = 0;                                /* then insert x */
        for (int b = B - 1; b >= 0; b--) {
            int bit = x >> b & 1;
            if (!nxt[cur][bit]) nxt[cur][bit] = size++;
            cur = nxt[cur][bit];
            cnt[cur]++;
        }
    }
    printf("%lld\n", total);
    return 0;
}
