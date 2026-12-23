#include <stdio.h>
#include <stdlib.h>
#include <limits.h>

static int cmp(const void *a, const void *b) {
    long long x = *(const long long *)a, y = *(const long long *)b;
    return (x > y) - (x < y);
}

static long long *keys;
static int K;

static int find(long long key) { /* index of key in the sorted, distinct keys */
    int lo = 0, hi = K - 1;
    while (lo < hi) {
        int mid = (lo + hi) / 2;
        if (keys[mid] < key) lo = mid + 1;
        else hi = mid;
    }
    return lo;
}

int main(void) {
    int n, m;
    if (scanf("%d %d", &n, &m) != 2) return 0;
    int *eu = malloc(sizeof(int) * (m + 1)), *ev = malloc(sizeof(int) * (m + 1)), *ec = malloc(sizeof(int) * (m + 1));
    keys = malloc(sizeof(long long) * (2 * m + 1));
    for (int i = 0; i < m; i++) {
        scanf("%d %d %d", &eu[i], &ev[i], &ec[i]);
        keys[2 * i] = (long long)eu[i] << 20 | ec[i]; /* the pair (station, line) */
        keys[2 * i + 1] = (long long)ev[i] << 20 | ec[i];
    }
    qsort(keys, 2 * m, sizeof(long long), cmp);
    K = 0;
    for (int i = 0; i < 2 * m; i++) if (i == 0 || keys[i] != keys[i - 1]) keys[K++] = keys[i];
    int N = n + 1 + K, E = 2 * m + 2 * K; /* nodes: platforms 1..n, then one per (station, line) */
    int *from = malloc(sizeof(int) * (E + 1)), *to = malloc(sizeof(int) * (E + 1)), *cost = malloc(sizeof(int) * (E + 1)), cnt = 0;
    for (int i = 0; i < m; i++) { /* ride along the line: free */
        int a = n + 1 + find((long long)eu[i] << 20 | ec[i]), b = n + 1 + find((long long)ev[i] << 20 | ec[i]);
        from[cnt] = a; to[cnt] = b; cost[cnt++] = 0;
        from[cnt] = b; to[cnt] = a; cost[cnt++] = 0;
    }
    for (int j = 0; j < K; j++) {
        int s = (int)(keys[j] >> 20);
        from[cnt] = n + 1 + j; to[cnt] = s; cost[cnt++] = 0; /* get off: free */
        from[cnt] = s; to[cnt] = n + 1 + j; cost[cnt++] = 1; /* board: one ticket */
    }
    int *start = calloc(N + 1, sizeof(int));
    for (int i = 0; i < E; i++) start[from[i] + 1]++;
    for (int u = 1; u <= N; u++) start[u] += start[u - 1];
    int *fill = malloc(sizeof(int) * (N + 1)), *nb = malloc(sizeof(int) * (E + 1)), *nw = malloc(sizeof(int) * (E + 1));
    for (int u = 0; u <= N; u++) fill[u] = start[u];
    for (int i = 0; i < E; i++) { nb[fill[from[i]]] = to[i]; nw[fill[from[i]]++] = cost[i]; }
    int *d = malloc(sizeof(int) * N);
    for (int u = 0; u < N; u++) d[u] = INT_MAX;
    int cap = 2 * E + 2, *dq = malloc(sizeof(int) * cap), head = 0, size = 1;
    d[1] = 0;
    dq[0] = 1;
    while (size > 0) {
        int u = dq[head];
        head = (head + 1) % cap;
        size--;
        for (int e = start[u]; e < start[u + 1]; e++) {
            int v = nb[e];
            if (d[u] + nw[e] < d[v]) {
                d[v] = d[u] + nw[e];
                if (nw[e] == 0) { head = (head - 1 + cap) % cap; dq[head] = v; }
                else dq[(head + size) % cap] = v;
                size++;
            }
        }
    }
    printf("%d\n", d[n] == INT_MAX ? -1 : d[n]);
    return 0;
}
