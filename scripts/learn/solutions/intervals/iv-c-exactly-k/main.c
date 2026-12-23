#include <stdio.h>
#include <stdlib.h>

typedef struct { long long x; int d; } Ev;

int cmp(const void *p, const void *q) {
    const Ev *a = p, *b = q;
    return (a->x > b->x) - (a->x < b->x);
}

int main(void) {
    int n, k;
    if (scanf("%d", &n) != 1) return 0;
    Ev *ev = malloc(sizeof(Ev) * 2 * n);
    for (int i = 0; i < n; i++) {
        long long s, e;
        scanf("%lld %lld", &s, &e);
        ev[2 * i].x = s; ev[2 * i].d = 1;
        ev[2 * i + 1].x = e + 1; ev[2 * i + 1].d = -1;
    }
    scanf("%d", &k);
    qsort(ev, 2 * n, sizeof(Ev), cmp);
    long long total = 0;
    int run = 0, i = 0;
    while (i < 2 * n) {
        long long x = ev[i].x;
        while (i < 2 * n && ev[i].x == x) run += ev[i++].d;
        if (i < 2 * n && run == k) total += ev[i].x - x;
    }
    printf("%lld\n", total);
    free(ev);
    return 0;
}
