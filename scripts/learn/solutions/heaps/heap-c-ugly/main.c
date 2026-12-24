#include <stdio.h>

/* A binary min-heap of E: before(x, y) says x comes out first. */
typedef struct { long long a, b; } E;

static int before(E x, E y) { return x.a < y.a; }

static E heap[100015];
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

int main(void) {
    int n, k;
    long long ps[10];
    const long long LIM = 1000000000000000000LL;
    if (scanf("%d %d", &n, &k) != 2) return 0;
    for (int i = 0; i < k; i++) scanf("%lld", &ps[i]);
    hpush((E){1, 0});
    long long x = 1;
    for (int t = 0; t < n; t++) {
        x = hpop().a;
        while (hn && heap[0].a == x) hpop();         /* the same number can arrive several ways */
        for (int i = 0; i < k; i++)
            if (x <= LIM / ps[i]) hpush((E){x * ps[i], 0});
    }
    printf("%lld\n", x);
    return 0;
}
