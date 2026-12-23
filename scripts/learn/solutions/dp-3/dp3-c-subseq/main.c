#include <stdio.h>

#define N 100000
long long a[N], dp[N];
int dq[N];

int main(void) {
    int n, k, head = 0, tail = 0;
    scanf("%d %d", &n, &k);
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    long long best = 0;
    for (int i = 0; i < n; i++) {
        while (tail > head && dq[head] < i - k) head++;
        long long top = tail > head ? dp[dq[head]] : 0;
        dp[i] = a[i] + (top > 0 ? top : 0);           /* extend the best, or start at i */
        while (tail > head && dp[dq[tail - 1]] <= dp[i]) tail--;
        dq[tail++] = i;
        if (i == 0 || dp[i] > best) best = dp[i];
    }
    printf("%lld\n", best);
    return 0;
}
