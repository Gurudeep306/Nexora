#include <stdio.h>

static long long h[400005]; static int hn = 0;   /* min-heap */
static void push(long long x) {
    int i = hn++; h[i] = x;
    while (i > 0 && h[(i - 1) / 2] > h[i]) { long long t = h[i]; h[i] = h[(i - 1) / 2]; h[(i - 1) / 2] = t; i = (i - 1) / 2; }
}
static long long pop(void) {
    long long top = h[0]; h[0] = h[--hn]; int i = 0;
    for (;;) {
        int l = 2 * i + 1, r = l + 1, m = i;
        if (l < hn && h[l] < h[m]) m = l;
        if (r < hn && h[r] < h[m]) m = r;
        if (m == i) break;
        long long t = h[i]; h[i] = h[m]; h[m] = t; i = m;
    }
    return top;
}

int main(void) {
    int n; long long x, cost = 0;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) { scanf("%lld", &x); push(x); }
    while (hn > 1) {
        long long a = pop(), b = pop();         /* the two shortest ropes */
        cost += a + b;
        push(a + b);
    }
    printf("%lld\n", cost);
    return 0;
}
