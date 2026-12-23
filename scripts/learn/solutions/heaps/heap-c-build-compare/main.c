#include <stdio.h>

/* Sift a[i] down inside a[0 .. n-1]; mx = 1 for a max-heap. Returns the swaps made. */
static long long better(long long x, long long y, int mx) { return mx ? x > y : x < y; }

static long long sift_down(long long *a, int i, int n, int mx) {
    long long s = 0;
    for (;;) {
        int c = 2 * i + 1;
        if (c >= n) return s;
        if (c + 1 < n && better(a[c + 1], a[c], mx)) c++;   /* the better child; ties go left */
        if (!better(a[c], a[i], mx)) return s;
        long long t = a[i]; a[i] = a[c]; a[c] = t;
        i = c;
        s++;
    }
}

static long long v[200005], a[200005];

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    for (int i = 0; i < n; i++) scanf("%lld", &v[i]);
    long long up = 0;
    for (int t = 0; t < n; t++) {                    /* method 1: push one by one */
        a[t] = v[t];
        int i = t;
        while (i > 0 && a[(i - 1) / 2] > a[i]) {
            int p = (i - 1) / 2;
            long long tmp = a[i]; a[i] = a[p]; a[p] = tmp;
            i = p;
            up++;
        }
    }
    long long down = 0;
    for (int i = n / 2 - 1; i >= 0; i--) down += sift_down(v, i, n, 0);   /* method 2: build-heap */
    printf("%lld %lld\n", up, down);
    return 0;
}
