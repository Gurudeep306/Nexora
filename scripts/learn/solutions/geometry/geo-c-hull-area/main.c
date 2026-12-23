#include <stdio.h>
#include <stdlib.h>

typedef struct { long long x, y; } Pt;

long long orient(Pt a, Pt b, Pt c) { return (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x); }
int cmp(const void *pa, const void *pb) {
    const Pt *a = pa, *b = pb;
    if (a->x != b->x) return a->x < b->x ? -1 : 1;
    return (a->y > b->y) - (a->y < b->y);
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    Pt *p = malloc(n * sizeof(Pt)), *h = malloc((2 * n + 1) * sizeof(Pt));
    for (int i = 0; i < n; i++) scanf("%lld %lld", &p[i].x, &p[i].y);
    qsort(p, n, sizeof(Pt), cmp);
    int m = 0;
    for (int i = 0; i < n; i++)
        if (m == 0 || p[m - 1].x != p[i].x || p[m - 1].y != p[i].y) p[m++] = p[i];
    long long s = 0;
    if (m >= 3) {
        int k = 0;
        for (int i = 0; i < m; i++) {                          /* lower hull */
            while (k >= 2 && orient(h[k - 2], h[k - 1], p[i]) <= 0) k--;
            h[k++] = p[i];
        }
        for (int i = m - 2, t = k + 1; i >= 0; i--) {          /* upper hull */
            while (k >= t && orient(h[k - 2], h[k - 1], p[i]) <= 0) k--;
            h[k++] = p[i];
        }
        k--;
        if (k >= 3)
            for (int i = 0; i < k; i++) s += h[i].x * h[(i + 1) % k].y - h[(i + 1) % k].x * h[i].y;
    }
    printf("%lld%s\n", s / 2, s % 2 ? ".5" : "");             /* s >= 0: the hull is counter-clockwise */
    free(p); free(h);
    return 0;
}
