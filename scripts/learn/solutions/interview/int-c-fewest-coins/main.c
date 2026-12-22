#include <stdio.h>
#include <limits.h>

static int dp[10005];

int main(void) {
    int m, A, coins[55];
    if (scanf("%d %d", &m, &A) != 2) return 0;
    for (int i = 0; i < m; i++) scanf("%d", &coins[i]);
    const int INF = INT_MAX / 2;
    dp[0] = 0;                                   /* dp[x] = fewest coins for amount x */
    for (int x = 1; x <= A; x++) {
        dp[x] = INF;
        for (int i = 0; i < m; i++)
            if (coins[i] <= x && dp[x - coins[i]] + 1 < dp[x]) dp[x] = dp[x - coins[i]] + 1;   /* last coin */
    }
    printf("%d\n", dp[A] >= INF ? -1 : dp[A]);
    return 0;
}
