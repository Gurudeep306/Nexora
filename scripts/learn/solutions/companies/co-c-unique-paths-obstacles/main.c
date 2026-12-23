#include <stdio.h>

static char row[505];
static long long dp[505];

int main(void) {
    int r, c;
    if (scanf("%d %d", &r, &c) != 2) return 0;
    const long long MOD = 1000000007LL;
    dp[0] = 1;                                           /* the start, if free (checked below) */
    for (int i = 0; i < r; i++) {
        scanf("%504s", row);
        for (int j = 0; j < c; j++) {
            if (row[j] == '#') dp[j] = 0;                /* no path through a block */
            else if (j) dp[j] = (dp[j] + dp[j - 1]) % MOD;   /* from above + from the left */
        }
    }
    printf("%lld\n", dp[c - 1]);
    return 0;
}
