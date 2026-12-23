#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    long long x;
    if (scanf("%d %lld", &n, &x) != 2) return 0;
    long long *a = malloc(sizeof(long long) * n), total = 0;
    for (int i = 0; i < n; i++) { scanf("%lld", &a[i]); total += a[i]; }
    long long target = total - x;
    if (target < 0) { printf("-1\n"); return 0; }
    long long s = 0;
    int l = 0, best = target == 0 ? 0 : -1;
    for (int r = 0; r < n; r++) {
        s += a[r];
        while (s > target && l <= r) s -= a[l++];
        if (s == target && r - l + 1 > best) best = r - l + 1;
    }
    printf("%d\n", best < 0 ? -1 : n - best);
    return 0;
}
