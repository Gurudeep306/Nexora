#include <stdio.h>

/* lo stores the smaller half negated, so both are min-heaps */
static long long lo[200005], hi[200005];
static int nlo = 0, nhi = 0;

static void push(long long *h, int *n, long long x) {
    int i = (*n)++;
    h[i] = x;
    while (i > 0 && h[(i - 1) / 2] > h[i]) {
        int p = (i - 1) / 2;
        long long t = h[i]; h[i] = h[p]; h[p] = t;
        i = p;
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
    if (scanf("%d", &n) != 1) return 0;
    for (int i = 0; i < n; i++) {
        long long x;
        scanf("%lld", &x);
        if (nlo == 0 || x <= -lo[0]) push(lo, &nlo, -x); else push(hi, &nhi, x);
        if (nlo > nhi + 1) push(hi, &nhi, -pop(lo, &nlo));
        else if (nhi > nlo) push(lo, &nlo, -pop(hi, &nhi));
        if (nlo > nhi) printf("%lld\n", -lo[0]);
        else {
            long long s = -lo[0] + hi[0];
            printf(s % 2 ? "%lld.5\n" : "%lld\n", s / 2);
        }
    }
    return 0;
}
