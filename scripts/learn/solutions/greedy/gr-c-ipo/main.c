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

typedef struct { long long c, p; } Proj;
static Proj pr[200005];

static int byCap(const void* a, const void* b) {
    long long x = ((const Proj*)a)->c, y = ((const Proj*)b)->c;
    return (x > y) - (x < y);
}

int main(void) {
    int n, k; long long w;
    scanf("%d %d %lld", &n, &k, &w);
    for (int i = 0; i < n; i++) scanf("%lld %lld", &pr[i].c, &pr[i].p);
    qsort(pr, n, sizeof(Proj), byCap);
    int i = 0;
    for (int step = 0; step < k; step++) {
        while (i < n && pr[i].c <= w) push(pr[i++].p);
        if (hn == 0) break;                     /* nothing affordable */
        w += pop();                             /* the biggest profit */
    }
    printf("%lld\n", w);
    return 0;
}
