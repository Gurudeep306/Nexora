#include <stdio.h>

#define N 100000
long long c[N], dp[N];
int dq[N];

int main(void) {
    int n, k, head = 0, tail = 0;
    scanf("%d %d", &n, &k);
    for (int i = 0; i < n; i++) scanf("%lld", &c[i]);
    for (int i = 0; i < n; i++) {                     /* dq: dp values increase front to back */
        while (tail > head && dq[head] < i - k) head++;
        dp[i] = c[i] + (i < k ? 0 : dp[dq[head]]);    /* first tower, or after the cheapest in reach */
        while (tail > head && dp[dq[tail - 1]] >= dp[i]) tail--;
        dq[tail++] = i;
    }
    long long ans = dp[n - k];
    for (int i = n - k + 1; i < n; i++) if (dp[i] < ans) ans = dp[i];   /* the last tower is in the last k */
    printf("%lld\n", ans);
    return 0;
}
