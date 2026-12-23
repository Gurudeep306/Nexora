#include <stdio.h>

#define MAXN 20005
long long a[MAXN], block[MAXN];

int main(void) {
    int n, q;
    if (scanf("%d %d", &n, &q) != 2) return 0;
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    int B = 1;
    while (B * B < n) B++;
    for (int i = 0; i < n; i++) block[i / B] += a[i];
    while (q--) {
        int t;
        scanf("%d", &t);
        if (t == 1) {
            int i; long long x;
            scanf("%d %lld", &i, &x);
            i--;
            block[i / B] += x - a[i];
            a[i] = x;
        } else {
            int l, r;
            scanf("%d %d", &l, &r);
            l--; r--;
            long long s = 0;
            while (l <= r && l % B != 0) s += a[l++];               /* loose cells, left */
            while (l + B - 1 <= r) { s += block[l / B]; l += B; }   /* whole blocks */
            while (l <= r) s += a[l++];                             /* loose cells, right */
            printf("%lld\n", s);
        }
    }
    return 0;
}
