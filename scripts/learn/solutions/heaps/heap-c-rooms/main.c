#include <stdio.h>
#include <stdlib.h>

/* A binary min-heap of E: before(x, y) says x comes out first. */
typedef struct { long long a, b; } E;

static int before(E x, E y) { return x.a < y.a; }

static E heap[200005];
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

static E iv[200005];

static int by_start(const void *x, const void *y) {
    long long p = ((const E *)x)->a, q = ((const E *)y)->a;
    return (p > q) - (p < q);
}

int main(void) {
    int n, best = 0;
    if (scanf("%d", &n) != 1) return 0;
    for (int i = 0; i < n; i++) scanf("%lld %lld", &iv[i].a, &iv[i].b);
    qsort(iv, n, sizeof iv[0], by_start);
    for (int i = 0; i < n; i++) {
        while (hn && heap[0].a <= iv[i].a) hpop();   /* these rooms are free again */
        hpush((E){iv[i].b, 0});                      /* heap of end times */
        if (hn > best) best = hn;
    }
    printf("%d\n", best);
    return 0;
}
