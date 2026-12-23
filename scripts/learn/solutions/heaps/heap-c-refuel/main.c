#include <stdio.h>

/* A binary min-heap of E: before(x, y) says x comes out first. */
typedef struct { long long a, b; } E;

static int before(E x, E y) { return x.a > y.a; }   /* the most fuel first */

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

int main(void) {
    long long target, fuel;
    int n, stops = 0;
    if (scanf("%lld %lld %d", &target, &fuel, &n) != 3) return 0;
    for (int i = 0; i <= n; i++) {
        long long p = target, f = 0;                 /* the target is the last stop to reach */
        if (i < n) scanf("%lld %lld", &p, &f);
        while (fuel < p && hn) { fuel += hpop().a; stops++; }
        if (fuel < p) { printf("-1\n"); return 0; }
        hpush((E){f, 0});
    }
    printf("%d\n", stops);
    return 0;
}
