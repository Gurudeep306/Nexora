#include <stdio.h>
#include <string.h>

#define WM 10001
long long dp[WM], old[WM], keys[WM];
int qs[WM];

int main(void) {
    int n, W;
    scanf("%d %d", &n, &W);
    for (int t = 0; t < n; t++) {
        long long w, v, c;
        scanf("%lld %lld %lld", &w, &v, &c);
        memcpy(old, dp, sizeof dp);
        for (int r = 0; r < w && r <= W; r++) {      /* one remainder class at a time */
            int head = 0, tail = 0;                   /* deque of (q, old[x] - q*v), keys decreasing */
            for (long long q = 0, x = r; x <= W; q++, x += w) {
                long long key = old[x] - q * v;
                while (tail > head && keys[tail - 1] <= key) tail--;
                qs[tail] = (int)q; keys[tail++] = key;
                while (qs[head] < q - c) head++;      /* more than c copies away */
                dp[x] = keys[head] + q * v;
            }
        }
    }
    printf("%lld\n", dp[W]);
    return 0;
}
