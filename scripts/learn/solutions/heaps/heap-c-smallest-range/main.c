#include <stdio.h>

/* A binary min-heap of E: before(x, y) says x comes out first. */
typedef struct { long long v; int list, pos; } E;

static int before(E x, E y) { return x.v < y.v; }

static E heap[3505];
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

static long long vals[200005];
static int start[3505], len[3505];

int main(void) {
    int k, p = 0;
    if (scanf("%d", &k) != 1) return 0;
    long long hi = -(1LL << 62);
    for (int i = 0; i < k; i++) {
        scanf("%d", &len[i]);
        start[i] = p;
        for (int j = 0; j < len[i]; j++) scanf("%lld", &vals[p++]);
        hpush((E){vals[start[i]], i, 0});
        if (vals[start[i]] > hi) hi = vals[start[i]];
    }
    long long bl = 0, bh = 0;
    int have = 0;
    for (;;) {
        E e = hpop();
        long long lo = e.v;
        if (!have || hi - lo < bh - bl || (hi - lo == bh - bl && lo < bl)) { bl = lo; bh = hi; have = 1; }
        if (e.pos + 1 == len[e.list]) break;         /* the bottom cannot rise any more */
        long long nxt = vals[start[e.list] + e.pos + 1];
        hpush((E){nxt, e.list, e.pos + 1});
        if (nxt > hi) hi = nxt;
    }
    printf("%lld %lld\n", bl, bh);
    return 0;
}
