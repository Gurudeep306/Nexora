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
        start[ev[i] + 1]++;
    }
    for (int u = 1; u <= n + 1; u++) start[u] += start[u - 1];
    int *fill = malloc(sizeof(int) * (n + 2));
    for (int u = 0; u <= n + 1; u++) fill[u] = start[u];
    int *nb = malloc(sizeof(int) * (2 * m + 1));
    for (int i = 0; i < m; i++) {
        nb[fill[eu[i]]++] = ev[i];
        nb[fill[ev[i]]++] = eu[i];
    }
    char *seen = calloc(n + 1, 1);
    int *parent = calloc(n + 1, sizeof(int));
    int *q = malloc(sizeof(int) * (n + 1));
    for (int s = 1; s <= n; s++) {
        if (seen[s]) continue;
        int head = 0, tail = 0;
        seen[s] = 1;
        q[tail++] = s;
        while (head < tail) {
            int u = q[head++];
            for (int k = start[u]; k < start[u + 1]; k++) {
                int v = nb[k];
                if (!seen[v]) { seen[v] = 1; parent[v] = u; q[tail++] = v; }
                else if (v != parent[u]) { printf("YES\n"); return 0; } /* seen, and not the edge we came in on */
            }
        }
    }
    printf("NO\n");
    return 0;
}
