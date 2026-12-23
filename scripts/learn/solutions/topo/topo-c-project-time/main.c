#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n, m;
    if (scanf("%d %d", &n, &m) != 2) return 0;
    long long *d = malloc(sizeof(long long) * (n + 1));
    for (int i = 1; i <= n; i++) scanf("%lld", &d[i]);
    int *eu = malloc(sizeof(int) * (m + 1)), *ev = malloc(sizeof(int) * (m + 1));
    int *start = calloc(n + 2, sizeof(int));
    for (int i = 0; i < m; i++) {
        scanf("%d %d", &eu[i], &ev[i]);
        start[eu[i] + 1]++;
    }
    for (int u = 1; u <= n + 1; u++) start[u] += start[u - 1];
    int *fill = malloc(sizeof(int) * (n + 2));
    for (int u = 0; u <= n + 1; u++) fill[u] = start[u];
    int *nb = malloc(sizeof(int) * (2 * m + 1));
    for (int i = 0; i < m; i++) {
        nb[fill[eu[i]]++] = ev[i];
    }
    int *ind = calloc(n + 1, sizeof(int));
    for (int i = 0; i < m; i++) ind[ev[i]]++;
    long long *begin = calloc(n + 1, sizeof(long long)), best = 0;
    int *q = malloc(sizeof(int) * (n + 1));
    int head = 0, tail = 0;
    for (int x = 1; x <= n; x++) if (ind[x] == 0) q[tail++] = x;
    while (head < tail) {
        int u = q[head++];
        long long f = begin[u] + d[u]; // u finishes here
        if (f > best) best = f;
        for (int j = start[u]; j < start[u + 1]; j++) {
            int v = nb[j];
            if (f > begin[v]) begin[v] = f; // v waits for its slowest requirement
            if (--ind[v] == 0) q[tail++] = v;
        }
    }
    printf("%lld\n", best);
    return 0;
}
