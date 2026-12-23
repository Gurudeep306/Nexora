#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n, m;
    if (scanf("%d %d", &n, &m) != 2) return 0;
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
    int *order = malloc(sizeof(int) * (n + 1));
    int head = 0, tail = 0;
    for (int x = 1; x <= n; x++) if (ind[x] == 0) order[tail++] = x;
    while (head < tail) {
        int u = order[head++];
        for (int j = start[u]; j < start[u + 1]; j++) if (--ind[nb[j]] == 0) order[tail++] = nb[j];
    }
    int *best = malloc(sizeof(int) * (n + 1)); // most flights from u to n; -1: n can't be reached
    for (int i = 0; i <= n; i++) best[i] = -1;
    best[n] = 0;
    for (int k = tail - 1; k >= 0; k--) {
        int u = order[k];
        if (u == n) continue;
        for (int j = start[u]; j < start[u + 1]; j++) {
            int v = nb[j];
            if (best[v] >= 0 && best[v] + 1 > best[u]) best[u] = best[v] + 1;
        }
    }
    if (best[1] < 0) {
        printf("IMPOSSIBLE\n");
        return 0;
    }
    int *route = malloc(sizeof(int) * (n + 1)), cnt = 0, u = 1;
    route[cnt++] = 1;
    while (u != n) { // the smallest next city that keeps the route longest
        int pick = n + 1;
        for (int j = start[u]; j < start[u + 1]; j++) {
            int v = nb[j];
            if (best[v] == best[u] - 1 && v < pick) pick = v;
        }
        u = pick;
        route[cnt++] = u;
    }
    printf("%d\n", cnt);
    for (int i = 0; i < cnt; i++) printf(i ? " %d" : "%d", route[i]);
    printf("\n");
    return 0;
}
