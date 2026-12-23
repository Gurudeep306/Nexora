#include <stdio.h>
#include <stdlib.h>

static long long *h;
static int sz;

static void push(long long x) {
    int i = sz++;
    h[i] = x;
    while (i > 0 && h[(i - 1) / 2] > h[i]) { long long t = h[i]; h[i] = h[(i - 1) / 2]; h[(i - 1) / 2] = t; i = (i - 1) / 2; }
}

static void pop_min(void) {
    h[0] = h[--sz];
    int i = 0;
    for (;;) {
        int l = 2 * i + 1, r = l + 1, m = i;
        if (l < sz && h[l] < h[m]) m = l;
        if (r < sz && h[r] < h[m]) m = r;
        if (m == i) break;
        long long t = h[i]; h[i] = h[m]; h[m] = t; i = m;
    }
}

int main(void) {
    int n, k;
    if (scanf("%d %d", &n, &k) != 2) return 0;
    h = malloc(sizeof(long long) * (k + 2));             /* the k largest so far */
    for (int i = 0; i < n; i++) {
        long long x; scanf("%lld", &x);
        push(x);
        if (sz > k) pop_min();                           /* drop the smallest */
        printf("%lld\n", sz == k ? h[0] : -1LL);
    }
    free(h);
    return 0;
}
