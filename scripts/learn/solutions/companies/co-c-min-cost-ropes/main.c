#include <stdio.h>
#include <stdlib.h>

static long long *h;
static int sz;

static void push(long long x) {               /* sift up */
    int i = sz++;
    h[i] = x;
    while (i > 0 && h[(i - 1) / 2] > h[i]) { long long t = h[i]; h[i] = h[(i - 1) / 2]; h[(i - 1) / 2] = t; i = (i - 1) / 2; }
}

static long long pop(void) {                  /* take the top, sift the last one down */
    long long top = h[0];
    h[0] = h[--sz];
    int i = 0;
    for (;;) {
        int l = 2 * i + 1, r = l + 1, m = i;
        if (l < sz && h[l] < h[m]) m = l;
        if (r < sz && h[r] < h[m]) m = r;
        if (m == i) break;
        long long t = h[i]; h[i] = h[m]; h[m] = t; i = m;
    }
    return top;
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    h = malloc(sizeof(long long) * n);
    for (int i = 0; i < n; i++) { long long x; scanf("%lld", &x); push(x); }
    long long cost = 0;
    while (sz > 1) {
        long long a = pop(), b = pop();       /* the two shortest ropes */
        cost += a + b;
        push(a + b);
    }
    printf("%lld\n", cost);
    free(h);
    return 0;
}
