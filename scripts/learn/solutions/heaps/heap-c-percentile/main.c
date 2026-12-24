#include <stdio.h>

/* lo stores the r smallest negated, so both are min-heaps */
static long long lo[200005], hi[200005];
static int nlo = 0, nhi = 0;

static void push(long long *h, int *n, long long x) {
    int i = (*n)++;
    h[i] = x;
    while (i > 0 && h[(i - 1) / 2] > h[i]) {
        int q = (i - 1) / 2;
        long long t = h[i]; h[i] = h[q]; h[q] = t;
        i = q;
    }
}

static long long pop(long long *h, int *n) {
    long long top = h[0];
    h[0] = h[--(*n)];
    for (int i = 0;;) {
        int c = 2 * i + 1;
        if (c >= *n) break;
        if (c + 1 < *n && h[c + 1] < h[c]) c++;
        if (h[i] <= h[c]) break;
        long long t = h[i]; h[i] = h[c]; h[c] = t;
        i = c;
    }
    return top;
}

int main(void) {
    int n;
    long long p;
    if (scanf("%d %lld", &n, &p) != 2) return 0;
    for (int i = 1; i <= n; i++) {
        long long x;
        scanf("%lld", &x);
        if (nlo && x < -lo[0]) { push(lo, &nlo, -x); push(hi, &nhi, -pop(lo, &nlo)); }
        else push(hi, &nhi, x);
        long long r = (p * i + 99) / 100;
        while (nlo < r) push(lo, &nlo, -pop(hi, &nhi));
        printf(i > 1 ? " %lld" : "%lld", -lo[0]);
    }
    printf("\n");
    return 0;
}
