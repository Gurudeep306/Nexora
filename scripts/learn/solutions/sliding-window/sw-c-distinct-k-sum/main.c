#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n, k;
    if (scanf("%d %d", &n, &k) != 2) return 0;
    int *a = malloc(sizeof(int) * n), *cnt = calloc(100001, sizeof(int));
    for (int i = 0; i < n; i++) scanf("%d", &a[i]);
    int distinct = 0;
    long long s = 0, best = -1;
    for (int r = 0; r < n; r++) {
        if (cnt[a[r]]++ == 0) distinct++;
        s += a[r];
        if (r >= k) {
            if (--cnt[a[r - k]] == 0) distinct--;
            s -= a[r - k];
        }
        if (r >= k - 1 && distinct == k && s > best) best = s;
    }
    printf("%lld\n", best);
    return 0;
}
