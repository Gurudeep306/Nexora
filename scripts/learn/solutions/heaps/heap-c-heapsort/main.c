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

static long long a[200005];

static void print(int n) {
    for (int i = 0; i < n; i++) printf(i ? " %lld" : "%lld", a[i]);
    printf("\n");
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    for (int i = n / 2 - 1; i >= 0; i--) sift_down(a, i, n, 1);   /* build a max-heap */
    print(n);
    for (int end = n - 1; end > 0; end--) {
        long long t = a[0]; a[0] = a[end]; a[end] = t;            /* the maximum goes to its place */
        sift_down(a, 0, end, 1);
    }
    print(n);
    return 0;
}
