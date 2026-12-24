#include <stdio.h>
#include <stdlib.h>

/* A binary min-heap of E: before(x, y) says x comes out first. */
typedef struct { long long a, b; } E;

/* a = count, b = value; the root is the worst: smaller count, or same count and larger value */
static int before(E x, E y) { return x.a != y.a ? x.a < y.a : x.b > y.b; }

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

static long long a[200005];
static E best[200005];

static int cmp_ll(const void *x, const void *y) {
    long long p = *(const long long *)x, q = *(const long long *)y;
    return (p > q) - (p < q);
}

int main(void) {
    int n, k;
    if (scanf("%d %d", &n, &k) != 2) return 0;
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    qsort(a, n, sizeof a[0], cmp_ll);                /* equal values become neighbours: count runs */
    for (int i = 0; i < n;) {
        int j = i;
        while (j < n && a[j] == a[i]) j++;
        hpush((E){j - i, a[i]});
        if (hn > k) hpop();                          /* evict the weakest */
        i = j;
    }
    int m = 0;
    while (hn) best[m++] = hpop();
    for (int i = m - 1; i >= 0; i--) printf("%lld %lld\n", best[i].b, best[i].a);
    return 0;
}
