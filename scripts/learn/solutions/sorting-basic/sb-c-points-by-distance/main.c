#include <stdio.h>
#include <stdlib.h>

struct pt { long long d, x, y; };

static int cmp(const void *p, const void *q) {
    const struct pt *a = p, *b = q;
    if (a->d != b->d) return (a->d > b->d) - (a->d < b->d);
    if (a->x != b->x) return (a->x > b->x) - (a->x < b->x);
    return (a->y > b->y) - (a->y < b->y);
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    struct pt *p = malloc(sizeof(struct pt) * n);
    for (int i = 0; i < n; i++) {
        scanf("%lld %lld", &p[i].x, &p[i].y);
        p[i].d = p[i].x * p[i].x + p[i].y * p[i].y;
    }
    qsort(p, n, sizeof(struct pt), cmp);
    for (int i = 0; i < n; i++) printf("%lld %lld\n", p[i].x, p[i].y);
    return 0;
}
