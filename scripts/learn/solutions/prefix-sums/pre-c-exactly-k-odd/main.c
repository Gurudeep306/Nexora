#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n, k;
    if (scanf("%d %d", &n, &k) != 2) return 0;
    long long *cnt = calloc(n + 1, sizeof(long long));
    cnt[0] = 1;
    int p = 0;
    long long ans = 0;
    for (int i = 0; i < n; i++) {
        long long x;
        scanf("%lld", &x);
        p += (int)(x & 1);
        if (p >= k) ans += cnt[p - k];
        cnt[p]++;
    }
    printf("%lld\n", ans);
    return 0;
}
