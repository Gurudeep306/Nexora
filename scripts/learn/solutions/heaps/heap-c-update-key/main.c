#include <stdio.h>
#include <string.h>

/* A binary min-heap of E: before(x, y) says x comes out first. */
typedef struct { long long a, b; } E;

/* a = key, b = item: smallest key first, then smallest item */
static int before(E x, E y) { return x.a != y.a ? x.a < y.a : x.b < y.b; }

static E heap[400005];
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

static long long key[200005];

int main(void) {
    int n, q;
    char op[8];
    if (scanf("%d %d", &n, &q) != 2) return 0;
    for (int i = 0; i < n; i++) {
        scanf("%lld", &key[i]);
        hpush((E){key[i], i});
    }
    while (q--) {
        scanf("%7s", op);
        if (strcmp(op, "set") == 0) {
            int i;
            long long v;
            scanf("%d %lld", &i, &v);
            key[i] = v;
            hpush((E){v, i});                        /* the old entry becomes outdated */
        } else {
            while (heap[0].a != key[heap[0].b]) hpop();   /* skip outdated entries */
            printf("%lld %lld\n", heap[0].b, heap[0].a);
        }
    }
    return 0;
}
