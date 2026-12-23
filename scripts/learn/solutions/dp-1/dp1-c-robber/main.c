#include <stdio.h>

int main(void) {
    int n;
    scanf("%d", &n);
    long long prev2 = 0, prev1 = 0;            /* best[i - 2], best[i - 1] */
    for (int i = 0; i < n; i++) {
        long long x;
        scanf("%lld", &x);
        long long take = prev2 + x;            /* take house i, or skip it */
        long long cur = take > prev1 ? take : prev1;
        prev2 = prev1; prev1 = cur;
    }
    printf("%lld\n", prev1);
    return 0;
}
