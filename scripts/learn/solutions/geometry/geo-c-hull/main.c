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
    int k = 0;
    if (m < 3) { for (int i = 0; i < m; i++) h[k++] = p[i]; }
    else {
        for (int i = 0; i < m; i++) {                          /* lower hull, left to right */
            while (k >= 2 && orient(h[k - 2], h[k - 1], p[i]) <= 0) k--;
            h[k++] = p[i];
        }
        for (int i = m - 2, t = k + 1; i >= 0; i--) {          /* upper hull, right to left */
            while (k >= t && orient(h[k - 2], h[k - 1], p[i]) <= 0) k--;
            h[k++] = p[i];
        }
        k--;                                                   /* the last point repeats the first */
    }
    printf("%d\n", k);
    for (int i = 0; i < k; i++) printf("%lld %lld\n", h[i].x, h[i].y);
    free(p); free(h);
    return 0;
}
