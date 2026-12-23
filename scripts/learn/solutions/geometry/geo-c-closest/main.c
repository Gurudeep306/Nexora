#include <stdio.h>
#include <stdlib.h>
#include <string.h>

typedef struct { long long x, y; } Pt;

long long dist2(Pt a, Pt b) { return (a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y); }
int by_x(const void *pa, const void *pb) {
    const Pt *a = pa, *b = pb;
    if (a->x != b->x) return a->x < b->x ? -1 : 1;
    return (a->y > b->y) - (a->y < b->y);
}
int by_y(const void *pa, const void *pb) {
    const Pt *a = pa, *b = pb;
    return (a->y > b->y) - (a->y < b->y);
}

Pt *p, *tmp, *buf;
long long best = 0x7fffffffffffffffLL;

/* p[l..r) is sorted by x; on return it is sorted by y. */
void rec(int l, int r) {
    if (r - l <= 3) {
        for (int i = l; i < r; i++)
            for (int j = i + 1; j < r; j++) if (dist2(p[i], p[j]) < best) best = dist2(p[i], p[j]);
        qsort(p + l, r - l, sizeof(Pt), by_y);
        return;
    }
    int m = (l + r) / 2;
    long long midx = p[m].x;
    rec(l, m);
    rec(m, r);
    for (int i = l, j = m, t = 0; t < r - l; t++)                  /* merge the halves by y */
        buf[t] = (j >= r || (i < m && p[i].y <= p[j].y)) ? p[i++] : p[j++];
    memcpy(p + l, buf, (r - l) * sizeof(Pt));
    int k = 0;
    for (int i = l; i < r; i++) {
        if ((p[i].x - midx) * (p[i].x - midx) >= best) continue;  /* too far from the split line */
        for (int j = k - 1; j >= 0 && (p[i].y - tmp[j].y) * (p[i].y - tmp[j].y) < best; j--)
            if (dist2(p[i], tmp[j]) < best) best = dist2(p[i], tmp[j]);
        tmp[k++] = p[i];
    }
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    p = malloc(n * sizeof(Pt));
    tmp = malloc(n * sizeof(Pt));
    buf = malloc(n * sizeof(Pt));
    for (int i = 0; i < n; i++) scanf("%lld %lld", &p[i].x, &p[i].y);
    qsort(p, n, sizeof(Pt), by_x);
    rec(0, n);
    printf("%lld\n", best);
    free(p); free(tmp); free(buf);
    return 0;
}
