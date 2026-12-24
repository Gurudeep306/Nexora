#include <stdio.h>

/* A binary min-heap of E: before(x, y) says x comes out first. */
typedef struct { long long s; int i, j; } E;

static int before(E x, E y) { return x.s < y.s; }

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

static long long a[100005], b[100005];

int main(void) {
    int n, m, k;
    if (scanf("%d %d %d", &n, &m, &k) != 3) return 0;
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    for (int j = 0; j < m; j++) scanf("%lld", &b[j]);
    for (int i = 0; i < n; i++) hpush((E){a[i] + b[0], i, 0});   /* one front per row */
    for (int t = 0; t < k; t++) {
        E e = hpop();
        printf(t ? " %lld" : "%lld", e.s);
        if (e.j + 1 < m) hpush((E){a[e.i] + b[e.j + 1], e.i, e.j + 1});
    }
    printf("\n");
    return 0;
}
