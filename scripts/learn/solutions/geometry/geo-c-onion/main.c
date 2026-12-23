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
    Pt *p = malloc(n * sizeof(Pt));
    int *h = malloc(n * sizeof(int));
    char *on = malloc(n);
    for (int i = 0; i < n; i++) scanf("%lld %lld", &p[i].x, &p[i].y);
    qsort(p, n, sizeof(Pt), cmp);
    int m = 0;
    for (int i = 0; i < n; i++)
        if (m == 0 || p[m - 1].x != p[i].x || p[m - 1].y != p[i].y) p[m++] = p[i];
    int layers = 0;
    while (m > 0) {
        layers++;
        int line = 1;
        for (int i = 0; i < m; i++) if (orient(p[0], p[m - 1], p[i]) != 0) line = 0;
        if (m <= 2 || line) break;                             /* one line: the last layer */
        for (int i = 0; i < m; i++) on[i] = 0;
        for (int pass = 0; pass < 2; pass++) {                 /* lower chain, then upper chain */
            int k = 0;
            for (int s = 0; s < m; s++) {
                int i = pass == 0 ? s : m - 1 - s;
                while (k >= 2 && orient(p[h[k - 2]], p[h[k - 1]], p[i]) < 0) k--;   /* pop only on a right turn */
                h[k++] = i;
            }
            for (int j = 0; j < k; j++) on[h[j]] = 1;
        }
        int r = 0;
        for (int i = 0; i < m; i++) if (!on[i]) p[r++] = p[i];   /* stays sorted */
        m = r;
    }
    printf("%d\n", layers);
    free(p); free(h); free(on);
    return 0;
}
