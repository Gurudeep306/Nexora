#include <stdio.h>

static int n;
static long long B1[200005], B2[200005];          /* B1: d[j], B2: d[j] * j */
static void upd(long long *b, int i, long long v) { for (; i <= n + 1; i += i & -i) b[i] += v; }
static long long pre(const long long *b, int i) { long long s = 0; for (; i > 0; i -= i & -i) s += b[i]; return s; }
static void range_add(int l, int r, long long x) {
    upd(B1, l, x); upd(B1, r + 1, -x);
    upd(B2, l, x * l); upd(B2, r + 1, -x * (r + 1));
}
static long long S(int i) { return (i + 1) * pre(B1, i) - pre(B2, i); }   /* a[1] + ... + a[i] */

int main(void) {
    int q;
    if (scanf("%d %d", &n, &q) != 2) return 0;
    for (int i = 1; i <= n; i++) { long long x; scanf("%lld", &x); range_add(i, i, x); }
    while (q--) {
        int t, l, r;
        scanf("%d %d %d", &t, &l, &r);
        if (t == 1) { long long x; scanf("%lld", &x); range_add(l, r, x); }
        else printf("%lld\n", S(r) - S(l - 1));
    }
    return 0;
}
