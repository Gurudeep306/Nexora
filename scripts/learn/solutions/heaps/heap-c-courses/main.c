#include <stdio.h>
#include <stdlib.h>

/* A binary min-heap of E: before(x, y) says x comes out first. */
typedef struct { long long a, b; } E;

static int before(E x, E y) { return x.a > y.a; }   /* longest duration first */

static E heap[100005];
static int hn = 0;

static void hpush(E x) {
    int i = hn++;
    heap[i] = x;
    while (i > 0 && before(heap[i], heap[(i - 1) / 2])) {
        int p = (i - 1) / 2;
        E t = heap[i]; heap[i] = heap[p]; heap[p] = t;
        i = p;
    }
}

static E hpop(void) {
    E top = heap[0];
    heap[0] = heap[--hn];
    for (int i = 0;;) {
        int c = 2 * i + 1;
        if (c >= hn) break;
        if (c + 1 < hn && before(heap[c + 1], heap[c])) c++;
        if (!before(heap[c], heap[i])) break;
        E t = heap[i]; heap[i] = heap[c]; heap[c] = t;
        i = c;
    }
    return top;
}

static E cs[100005];                                 /* a = duration, b = last day */

static int by_deadline(const void *x, const void *y) {
    long long p = ((const E *)x)->b, q = ((const E *)y)->b;
    return (p > q) - (p < q);
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    for (int i = 0; i < n; i++) scanf("%lld %lld", &cs[i].a, &cs[i].b);
    qsort(cs, n, sizeof cs[0], by_deadline);
    long long time = 0;
    for (int i = 0; i < n; i++) {
        hpush((E){cs[i].a, 0});
        time += cs[i].a;
        if (time > cs[i].b) time -= hpop().a;        /* drop the longest */
    }
    printf("%d\n", hn);
    return 0;
}
