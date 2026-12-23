#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define MAXN 20005
int a[MAXN], sorted_[MAXN];       /* sorted_ holds every block sorted, block b at b*B */
int n, B;

static int cmp(const void *x, const void *y) {
    int p = *(const int *)x, q = *(const int *)y;
    return (p > q) - (p < q);
}
/* first index k in s[0..len) with s[k] >= x */
static int lower_bound(const int *s, int len, int x) {
    int lo = 0, hi = len;
    while (lo < hi) { int m = (lo + hi) / 2; if (s[m] < x) lo = m + 1; else hi = m; }
    return lo;
}

int main(void) {
    int q;
    if (scanf("%d %d", &n, &q) != 2) return 0;
    for (int i = 0; i < n; i++) scanf("%d", &a[i]);
    B = 1;
    while (B * B < n) B++;
    memcpy(sorted_, a, sizeof(int) * n);
    for (int s = 0; s < n; s += B) qsort(sorted_ + s, (s + B <= n ? B : n - s), sizeof(int), cmp);
    while (q--) {
        int t;
        scanf("%d", &t);
        if (t == 1) {
            int i, x;
            scanf("%d %d", &i, &x);
            i--;
            int start = i / B * B, len = (start + B <= n ? B : n - start);
            int *s = sorted_ + start;
            int k = lower_bound(s, len, a[i]);
            memmove(s + k, s + k + 1, sizeof(int) * (len - 1 - k));       /* remove the old value */
            int j = lower_bound(s, len - 1, x);
            memmove(s + j + 1, s + j, sizeof(int) * (len - 1 - j));       /* insert the new one */
            s[j] = x;
            a[i] = x;
        } else {
            int l, r, x, c = 0;
            scanf("%d %d %d", &l, &r, &x);
            l--; r--;
            while (l <= r && l % B != 0) c += a[l++] >= x;
            while (l + B - 1 <= r) {                                      /* values >= x in a whole block */
                c += B - lower_bound(sorted_ + l, B, x);
                l += B;
            }
            while (l <= r) c += a[l++] >= x;
            printf("%d\n", c);
        }
    }
    return 0;
}
