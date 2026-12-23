#include <stdio.h>
#include <stdlib.h>

/* A binary min-heap of E: before(x, y) says x comes out first. */
typedef struct { long long a, b; } E;

static int before(E x, E y) { return x.a < y.a; }   /* the k fastest so far */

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

typedef struct { long long e, s; } Eng;
static Eng eng[100005];

static int by_eff_desc(const void *x, const void *y) {
    long long p = ((const Eng *)x)->e, q = ((const Eng *)y)->e;
    return (q > p) - (q < p);
}

int main(void) {
    int n, k;
    if (scanf("%d %d", &n, &k) != 2) return 0;
    for (int i = 0; i < n; i++) scanf("%lld", &eng[i].s);
    for (int i = 0; i < n; i++) scanf("%lld", &eng[i].e);
    qsort(eng, n, sizeof eng[0], by_eff_desc);       /* highest efficiency first */
    long long total = 0, best = 0;
    for (int i = 0; i < n; i++) {
        hpush((E){eng[i].s, 0});
        total += eng[i].s;
        if (hn > k) total -= hpop().a;
        if (total * eng[i].e > best) best = total * eng[i].e;   /* the smallest efficiency so far */
    }
    printf("%lld\n", best);
    return 0;
}
