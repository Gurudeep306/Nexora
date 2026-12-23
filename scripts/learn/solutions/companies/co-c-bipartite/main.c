#include <stdio.h>
#include <stdlib.h>

/* adjacency in compressed form: neighbours of u are adj[start[u] .. start[u+1]) */
static int *start, *adj;
static void build(int n, int m, const int *eu, const int *ev, int undirected) {
    start = calloc(n + 2, sizeof(int));
    for (int i = 0; i < m; i++) { start[eu[i] + 1]++; if (undirected) start[ev[i] + 1]++; }
    for (int u = 1; u <= n + 1; u++) start[u] += start[u - 1];
    int *fill = malloc(sizeof(int) * (n + 2));
    for (int u = 0; u <= n + 1; u++) fill[u] = start[u];
    adj = malloc(sizeof(int) * (undirected ? 2 * m + 1 : m + 1));
    for (int i = 0; i < m; i++) { adj[fill[eu[i]]++] = ev[i]; if (undirected) adj[fill[ev[i]]++] = eu[i]; }
    free(fill);
}

int main(void) {
    int n, m;
    if (scanf("%d %d", &n, &m) != 2) return 0;
    int *eu = malloc(sizeof(int) * (m + 1)), *ev = malloc(sizeof(int) * (m + 1));
    for (int i = 0; i < m; i++) scanf("%d %d", &eu[i], &ev[i]);
    build(n, m, eu, ev, 1);
    int *col = malloc(sizeof(int) * (n + 1)), *q = malloc(sizeof(int) * (n + 1));
    for (int u = 0; u <= n; u++) col[u] = -1;
    for (int s = 1; s <= n; s++) {
        if (col[s] >= 0) continue;                               /* every part of the graph */
        int head = 0, tail = 0;
        col[s] = 0; q[tail++] = s;
        while (head < tail) {
            int u = q[head++];
            for (int k = start[u]; k < start[u + 1]; k++) {
                int w = adj[k];
                if (col[w] < 0) { col[w] = col[u] ^ 1; q[tail++] = w; }     /* the other team */
                else if (col[w] == col[u]) { printf("NO\n"); return 0; }    /* a clash */
            }
        }
    }
    printf("YES\n");
    return 0;
}
