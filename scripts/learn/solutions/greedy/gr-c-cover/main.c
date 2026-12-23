#include <stdio.h>
#include <stdlib.h>

typedef struct { long long s, e; } Clip;
static int byStart(const void *a, const void *b) {
    long long x = ((const Clip *)a)->s, y = ((const Clip *)b)->s;
    return (x > y) - (x < y);
}

int main(void) {
    int n; long long T;
    scanf("%d %lld", &n, &T);
    Clip *c = malloc(sizeof(Clip) * n);
    for (int i = 0; i < n; i++) scanf("%lld %lld", &c[i].s, &c[i].e);
    qsort(c, n, sizeof(Clip), byStart);
    long long covered = 0; int used = 0, k = 0;
    while (covered < T) {
        long long best = covered;
        while (k < n && c[k].s <= covered) { if (c[k].e > best) best = c[k].e; k++; }
        if (best == covered) { puts("-1"); return 0; }   /* nothing crosses covered */
        covered = best; used++;
    }
    printf("%d\n", used);
    return 0;
}
