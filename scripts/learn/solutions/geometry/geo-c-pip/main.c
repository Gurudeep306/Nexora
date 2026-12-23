#include <stdio.h>
#include <stdlib.h>

int n;
long long *xs, *ys;

long long mn(long long a, long long b) { return a < b ? a : b; }
long long mx(long long a, long long b) { return a > b ? a : b; }

const char *locate(long long qx, long long qy) {
    int inside = 0;
    for (int i = 0; i < n; i++) {
        long long ax = xs[i], ay = ys[i], bx = xs[(i + 1) % n], by = ys[(i + 1) % n];
        long long o = (bx - ax) * (qy - ay) - (by - ay) * (qx - ax);
        if (o == 0 && mn(ax, bx) <= qx && qx <= mx(ax, bx) && mn(ay, by) <= qy && qy <= mx(ay, by)) return "BOUNDARY";
        /* exactly one end strictly above Q, and the edge passes to the right of Q */
        if ((ay > qy) != (by > qy) && (o > 0) == (by > ay)) inside = !inside;
    }
    return inside ? "INSIDE" : "OUTSIDE";
}

int main(void) {
    if (scanf("%d", &n) != 1) return 0;
    xs = malloc(n * sizeof(long long));
    ys = malloc(n * sizeof(long long));
    for (int i = 0; i < n; i++) scanf("%lld %lld", &xs[i], &ys[i]);
    int q;
    scanf("%d", &q);
    while (q--) {
        long long qx, qy;
        scanf("%lld %lld", &qx, &qy);
        puts(locate(qx, qy));
    }
    free(xs); free(ys);
    return 0;
}
