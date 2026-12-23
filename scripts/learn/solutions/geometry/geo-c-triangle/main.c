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
    int m0 = 0, k = 0;
    for (int i = 0; i < n; i++)
        if (m0 == 0 || p[m0 - 1].x != p[i].x || p[m0 - 1].y != p[i].y) p[m0++] = p[i];
    if (m0 >= 3) {
        for (int i = 0; i < m0; i++) {
            while (k >= 2 && orient(h[k - 2], h[k - 1], p[i]) <= 0) k--;
            h[k++] = p[i];
        }
        for (int i = m0 - 2, t = k + 1; i >= 0; i--) {
            while (k >= t && orient(h[k - 2], h[k - 1], p[i]) <= 0) k--;
            h[k++] = p[i];
        }
        k--;
    }
    long long best = 0;
    if (k >= 3)
        for (int i = 0; i < k; i++) {
            int m = (i + 2) % k;
            for (int step = 1; step < k - 1; step++) {
                int j = (i + step) % k;
                if (m == j) m = (m + 1) % k;
                /* for the chord i-j, move m forward while the triangle grows */
                while ((m + 1) % k != i && orient(h[i], h[j], h[(m + 1) % k]) >= orient(h[i], h[j], h[m])) m = (m + 1) % k;
                if (orient(h[i], h[j], h[m]) > best) best = orient(h[i], h[j], h[m]);
            }
        }
    printf("%lld\n", best);
    free(p); free(h);
    return 0;
}
