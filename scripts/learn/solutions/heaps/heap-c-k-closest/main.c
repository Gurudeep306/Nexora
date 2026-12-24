#include <stdio.h>

/* A binary min-heap of E: before(x, y) says x comes out first. */
typedef struct { long long d, x, y; } E;

/* max-heap by (d = dist², x, y) */
static int before(E p, E q) {
    if (p.d != q.d) return p.d > q.d;
    if (p.x != q.x) return p.x > q.x;
    return p.y > q.y;
}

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

static E best[200005];

int main(void) {
    int n, k;
    if (scanf("%d %d", &n, &k) != 2) return 0;
    for (int i = 0; i < n; i++) {
        long long x, y;
        scanf("%lld %lld", &x, &y);
        hpush((E){x * x + y * y, x, y});
        if (hn > k) hpop();                          /* drop the farthest */
    }
    int m = 0;
    while (hn) best[m++] = hpop();
    for (int i = m - 1; i >= 0; i--) printf("%lld %lld\n", best[i].x, best[i].y);
    return 0;
}
