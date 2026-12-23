#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    long long S;
    if (scanf("%d %lld", &n, &S) != 2) return 0;
    long long a[20];
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    long long *sum = calloc((size_t)1 << n, sizeof(long long));
    long long cnt = (S == 0);
    for (int mask = 1; mask < (1 << n); mask++) {
        int low = __builtin_ctz(mask);
        sum[mask] = sum[mask & (mask - 1)] + a[low];
        if (sum[mask] == S) cnt++;
    }
    printf("%lld\n", cnt);
    free(sum);
    return 0;
}
