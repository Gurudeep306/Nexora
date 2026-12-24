#include <stdio.h>

/* A binary min-heap of E: before(x, y) says x comes out first. */
typedef struct { long long v; int i, j; } E;

static int before(E x, E y) { return x.v < y.v; }

static E heap[305];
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

static long long mat[300][300];

int main(void) {
    int n, k;
    if (scanf("%d %d", &n, &k) != 2) return 0;
    for (int i = 0; i < n; i++) for (int j = 0; j < n; j++) scanf("%lld", &mat[i][j]);
    for (int i = 0; i < n; i++) hpush((E){mat[i][0], i, 0});   /* one front per row */
    for (int t = 1; t < k; t++) {
        E e = hpop();
        if (e.j + 1 < n) hpush((E){mat[e.i][e.j + 1], e.i, e.j + 1});
    }
    printf("%lld\n", heap[0].v);
    return 0;
}
