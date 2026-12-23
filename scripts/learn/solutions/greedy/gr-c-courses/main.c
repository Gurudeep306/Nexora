#include <stdio.h>
#include <stdlib.h>

static long long h[400005]; static int hn = 0;   /* max-heap */
static void push(long long x) {
    int i = hn++; h[i] = x;
    while (i > 0 && h[(i - 1) / 2] < h[i]) { long long t = h[i]; h[i] = h[(i - 1) / 2]; h[(i - 1) / 2] = t; i = (i - 1) / 2; }
}
static long long pop(void) {
    long long top = h[0]; h[0] = h[--hn]; int i = 0;
    for (;;) {
        int l = 2 * i + 1, r = l + 1, m = i;
        if (l < hn && h[l] > h[m]) m = l;
        if (r < hn && h[r] > h[m]) m = r;
        if (m == i) break;
        long long t = h[i]; h[i] = h[m]; h[m] = t; i = m;
    }
    return top;
}

typedef struct { long long d, last; } Course;
static Course cs[200005];

static int byLast(const void* a, const void* b) {
    long long x = ((const Course*)a)->last, y = ((const Course*)b)->last;
    return (x > y) - (x < y);
}

int main(void) {
    int n; long long t = 0;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) scanf("%lld %lld", &cs[i].d, &cs[i].last);
    qsort(cs, n, sizeof(Course), byLast);
    for (int i = 0; i < n; i++) {
        t += cs[i].d; push(cs[i].d);
        if (t > cs[i].last) t -= pop();         /* drop the longest course */
    }
    printf("%d\n", hn);
    return 0;
}
