#include <stdio.h>
#include <stdlib.h>

typedef struct { long long x, y; } P;
int cmp(const void *a, const void *b) {
    const P *p = a, *q = b;
    if (p->x != q->x) return (p->x > q->x) - (p->x < q->x);
    return (p->y > q->y) - (p->y < q->y);
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    P *a = malloc(sizeof(P) * n);
    for (int i = 0; i < n; i++) scanf("%lld %lld", &a[i].x, &a[i].y);
    qsort(a, n, sizeof(P), cmp);                       /* equal points become neighbours */
    long long pairs = 0;
    for (int i = 0; i < n;) {
        int j = i;
        while (j < n && a[j].x == a[i].x && a[j].y == a[i].y) j++;
        long long c = j - i;
        pairs += c * (c - 1) / 2;
        i = j;
    }
    printf("%lld\n", pairs);
    return 0;
}
