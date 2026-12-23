#include <stdio.h>

static long long dp[10005];

int main(void) {
    int n, W;
    scanf("%d %d", &n, &W);
    for (int i = 0; i < n; i++) {
        int w; long long v;
        scanf("%d %lld", &w, &v);
        for (int c = W; c >= w; c--)            /* downwards: each item once */
            if (dp[c - w] + v > dp[c]) dp[c] = dp[c - w] + v;   /* take it */
    }
    printf("%lld\n", dp[W]);
    return 0;
}
