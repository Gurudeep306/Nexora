#include <stdio.h>
#include <stdlib.h>

typedef struct { long long x, w; } Ev;

int cmp(const void *p, const void *q) {
    const Ev *a = p, *b = q;
    return (a->x > b->x) - (a->x < b->x);
}

int main(void) {
    int n, q;
    if (scanf("%d", &n) != 1) return 0;
    Ev *ev = malloc(sizeof(Ev) * 2 * n);
    for (int i = 0; i < n; i++) {
        long long l, r, w;
        scanf("%lld %lld %lld", &l, &r, &w);
        ev[2 * i].x = l; ev[2 * i].w = w;
        ev[2 * i + 1].x = r + 1; ev[2 * i + 1].w = -w;
    }
    qsort(ev, 2 * n, sizeof(Ev), cmp);
    long long *xs = malloc(sizeof(long long) * 2 * n), *pref = malloc(sizeof(long long) * 2 * n);
    int m = 0;
    long long run = 0;
    for (int i = 0; i < 2 * n; i++) {
        run += ev[i].w;
        if (i + 1 == 2 * n || ev[i + 1].x != ev[i].x) { xs[m] = ev[i].x; pref[m] = run; m++; }
    }
    scanf("%d", &q);
    while (q--) {
        long long x;
        scanf("%lld", &x);
        int lo = 0, hi = m;
        while (lo < hi) { int mid = (lo + hi) / 2; if (xs[mid] <= x) lo = mid + 1; else hi = mid; }
        printf("%lld\n", lo > 0 ? pref[lo - 1] : 0LL);
    }
    free(ev); free(xs); free(pref);
    return 0;
}
