#include <stdio.h>
#include <stdlib.h>

/* A binary min-heap of E: before(x, y) says x comes out first. */
typedef struct { long long a, b; } E;

static int before(E x, E y) { return x.a > y.a; }   /* max-heap of profits */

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

static E proj[100005];                               /* a = capital needed, b = profit */

static int by_capital(const void *x, const void *y) {
    long long p = ((const E *)x)->a, q = ((const E *)y)->a;
    return (p > q) - (p < q);
}

int main(void) {
    int n, k;
    long long w;
    if (scanf("%d %d %lld", &n, &k, &w) != 3) return 0;
    for (int i = 0; i < n; i++) scanf("%lld", &proj[i].b);
    for (int i = 0; i < n; i++) scanf("%lld", &proj[i].a);
    qsort(proj, n, sizeof proj[0], by_capital);
    for (int j = 0, t = 0; t < k; t++) {
        while (j < n && proj[j].a <= w) { hpush((E){proj[j].b, 0}); j++; }
        if (hn == 0) break;                          /* nothing affordable is left */
        w += hpop().a;
    }
    printf("%lld\n", w);
    return 0;
}
