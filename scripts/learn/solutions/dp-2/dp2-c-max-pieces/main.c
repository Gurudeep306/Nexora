#include <stdio.h>

long long a[20005], best[20005];

int main(void) {
    int n, k;
    scanf("%d %d", &n, &k);
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    for (int j = 1; j <= n; j++) {
        long long mx = 0;
        for (int L = 1; L <= k && L <= j; L++) {        /* last block a[j-L .. j-1] */
            if (a[j - L] > mx) mx = a[j - L];
            long long c = best[j - L] + mx * L;
            if (c > best[j]) best[j] = c;
        }
    }
    printf("%lld\n", best[n]);
    return 0;
}
