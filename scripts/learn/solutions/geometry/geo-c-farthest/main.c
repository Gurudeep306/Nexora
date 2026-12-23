#include <stdio.h>
#include <stdlib.h>

typedef struct { long long x, y; } Pt;

long long orient(Pt a, Pt b, Pt c) { return (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x); }
long long dist2(Pt a, Pt b) { return (a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y); }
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
    int m = 0, k = 0;
    for (int i = 0; i < n; i++)
        if (m == 0 || p[m - 1].x != p[i].x || p[m - 1].y != p[i].y) p[m++] = p[i];
    if (m < 3) { for (int i = 0; i < m; i++) h[k++] = p[i]; }
    else {
        for (int i = 0; i < m; i++) {
            while (k >= 2 && orient(h[k - 2], h[k - 1], p[i]) <= 0) k--;
            h[k++] = p[i];
        }
        for (int i = m - 2, t = k + 1; i >= 0; i--) {
            while (k >= t && orient(h[k - 2], h[k - 1], p[i]) <= 0) k--;
            h[k++] = p[i];
        }
        k--;
    }
    long long best = 0;
    if (k <= 2) best = dist2(h[0], h[k - 1]);
    else
        for (int i = 0, j = 1; i < k; i++) {
            int i2 = (i + 1) % k;
            /* move the caliper while the next corner is farther from edge i -> i2 */
            while (orient(h[i], h[i2], h[(j + 1) % k]) > orient(h[i], h[i2], h[j])) j = (j + 1) % k;
            if (dist2(h[i], h[j]) > best) best = dist2(h[i], h[j]);
            if (dist2(h[i2], h[j]) > best) best = dist2(h[i2], h[j]);
        }
    printf("%lld\n", best);
    free(p); free(h);
    return 0;
}
