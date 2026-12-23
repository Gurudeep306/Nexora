#include <stdio.h>
#include <stdlib.h>

/* a binary min-heap holding the k highest so far */
static long long *h;
static int sz;

static void down(int i) {
    for (;;) {
        int m = i, l = 2 * i + 1, r = l + 1;
        if (l < sz && h[l] < h[m]) m = l;
        if (r < sz && h[r] < h[m]) m = r;
        if (m == i) return;
        long long t = h[m]; h[m] = h[i]; h[i] = t; i = m;
    }
}
static void up(int i) {
    while (i > 0) {
        int p = (i - 1) / 2;
        if (h[p] <= h[i]) return;
        long long t = h[p]; h[p] = h[i]; h[i] = t; i = p;
    }
}

int main(void) {
    int n, k;
    if (scanf("%d %d", &n, &k) != 2) return 0;
    h = malloc((k + 1) * sizeof *h);
    for (int i = 0; i < n; i++) {
        long long x;
        scanf("%lld", &x);
        if (sz < k) { h[sz] = x; up(sz++); }
        else if (x > h[0]) { h[0] = x; down(0); }   /* replace the smallest */
    }
    printf("%lld\n", h[0]);
    free(h);
    return 0;
}
