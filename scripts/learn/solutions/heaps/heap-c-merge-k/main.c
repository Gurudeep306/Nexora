#include <stdio.h>
#include <stdlib.h>

/* A binary min-heap of E: before(x, y) says x comes out first. */
typedef struct { long long v; int list, pos; } E;

static int before(E x, E y) { return x.v < y.v; }

static E heap[10005];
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
static int start[10005], len[10005];

int main(void) {
    int k, p = 0, first = 1;
    if (scanf("%d", &k) != 1) return 0;
    for (int i = 0; i < k; i++) {
        scanf("%d", &len[i]);
        start[i] = p;                                /* list i is vals[start[i] .. start[i] + len[i] - 1] */
        for (int j = 0; j < len[i]; j++) scanf("%lld", &vals[p++]);
    }
    for (int i = 0; i < k; i++)
        if (len[i]) hpush((E){vals[start[i]], i, 0});
    while (hn) {
        E e = hpop();
        printf(first ? "%lld" : " %lld", e.v);
        first = 0;
        if (e.pos + 1 < len[e.list])                 /* the same list moves on */
            hpush((E){vals[start[e.list] + e.pos + 1], e.list, e.pos + 1});
    }
    printf("\n");
    return 0;
}
