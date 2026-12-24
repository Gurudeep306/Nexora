#include <stdio.h>
#include <stdlib.h>

/* A binary min-heap of E: before(x, y) says x comes out first. */
typedef struct { long long a, b; } E;

static int before(E x, E y) { return x.a != y.a ? x.a < y.a : x.b < y.b; }   /* (duration, index) */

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

static long long s[200005], d[200005];
static int order[200005];

static int by_arrival(const void *x, const void *y) {
    long long p = s[*(const int *)x], q = s[*(const int *)y];
    return (p > q) - (p < q);
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    for (int i = 0; i < n; i++) { scanf("%lld %lld", &s[i], &d[i]); order[i] = i; }
    qsort(order, n, sizeof order[0], by_arrival);
    long long t = 0;
    int j = 0;
    for (int done = 0; done < n; done++) {
        if (hn == 0 && t < s[order[j]]) t = s[order[j]];   /* idle until the next arrival */
        while (j < n && s[order[j]] <= t) { hpush((E){d[order[j]], order[j]}); j++; }
        E e = hpop();
        printf(done ? " %lld" : "%lld", e.b);
        t += e.a;
    }
    printf("\n");
    return 0;
}
