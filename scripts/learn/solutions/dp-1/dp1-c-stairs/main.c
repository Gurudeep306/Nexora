#include <stdio.h>

int main(void) {
    const long long MOD = 1000000007LL;
    int n;
    scanf("%d", &n);
    long long prev2 = 1, prev1 = 1;          /* ways[0], ways[1] */
    for (int i = 2; i <= n; i++) {
        long long cur = (prev1 + prev2) % MOD;   /* last move was 1 or 2 steps */
        prev2 = prev1; prev1 = cur;
    }
    printf("%lld\n", prev1);
    return 0;
}
