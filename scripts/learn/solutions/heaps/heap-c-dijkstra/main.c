#include <stdio.h>
#include <stdlib.h>
#include <limits.h>

/* A binary min-heap of E: before(x, y) says x comes out first. */
typedef struct { long long a, b; } E;

static int before(E x, E y) { return x.a < y.a; }   /* a = distance, b = town */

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

static int head[100005], nxt[400005], to[400005];
static long long len[400005], best[100005], dist[100005];

int main(void) {
    int n, m;
    if (scanf("%d %d", &n, &m) != 2) return 0;
    for (int i = 1; i <= n; i++) { head[i] = -1; best[i] = LLONG_MAX; dist[i] = -1; }
    for (int j = 0, e = 0; j < m; j++) {
        int u, v;
        long long w;
        scanf("%d %d %lld", &u, &v, &w);
        to[e] = v; len[e] = w; nxt[e] = head[u]; head[u] = e++;
        to[e] = u; len[e] = w; nxt[e] = head[v]; head[v] = e++;
    }
    best[1] = 0;
    hpush((E){0, 1});
    while (hn) {
        E t = hpop();
        int u = (int)t.b;
        if (dist[u] != -1) continue;                 /* outdated entry: u is already settled */
        dist[u] = t.a;
        for (int e = head[u]; e != -1; e = nxt[e]) {
            int v = to[e];
            if (dist[v] == -1 && t.a + len[e] < best[v]) {
                best[v] = t.a + len[e];
                hpush((E){best[v], v});
            }
        }
    }
    for (int i = 1; i <= n; i++) printf(i < n ? "%lld " : "%lld\n", dist[i]);
    return 0;
}
