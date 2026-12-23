#include <stdio.h>

#define N 100000
long long a[N], dp[N];
int dq[N];

int main(void) {
    int n, k, head = 0, tail = 0;
    scanf("%d %d", &n, &k);
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    dp[0] = a[0];                                     /* dq: dp values decrease front to back */
    dq[tail++] = 0;
    for (int i = 1; i < n; i++) {
        while (dq[head] < i - k) head++;              /* too far back to reach i */
        dp[i] = a[i] + dp[dq[head]];
        while (tail > head && dp[dq[tail - 1]] <= dp[i]) tail--;   /* i is newer and as good */
        dq[tail++] = i;
    }
    printf("%lld\n", dp[n - 1]);
    return 0;
}
