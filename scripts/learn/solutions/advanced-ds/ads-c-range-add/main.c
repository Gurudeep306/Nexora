#include <stdio.h>

#define MAXN 20005
long long a[MAXN], bsum[MAXN], lazy[MAXN];        /* lazy[b]: added to every cell of block b */

int main(void) {
    int n, q;
    if (scanf("%d %d", &n, &q) != 2) return 0;
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    int B = 1;
    while (B * B < n) B++;
    for (int i = 0; i < n; i++) bsum[i / B] += a[i];
    while (q--) {
        int t, l, r;
        scanf("%d %d %d", &t, &l, &r);
        l--; r--;
        if (t == 1) {
            long long x;
            scanf("%lld", &x);
            while (l <= r && l % B != 0) { a[l] += x; bsum[l / B] += x; l++; }
            while (l + B - 1 <= r) { lazy[l / B] += x; l += B; }
            while (l <= r) { a[l] += x; bsum[l / B] += x; l++; }
        } else {
            long long s = 0;
            while (l <= r && l % B != 0) { s += a[l] + lazy[l / B]; l++; }
            while (l + B - 1 <= r) { s += bsum[l / B] + lazy[l / B] * B; l += B; }
            while (l <= r) { s += a[l] + lazy[l / B]; l++; }
            printf("%lld\n", s);
        }
    }
    return 0;
}
