#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    int *par = malloc(sizeof(int) * n), *start = calloc(n + 1, sizeof(int)), *fill = malloc(sizeof(int) * (n + 1));
    int root = 0;
    for (int i = 0; i < n; i++) { scanf("%d", &par[i]); if (par[i] < 0) root = i; else start[par[i] + 1]++; }
    for (int i = 0; i < n; i++) start[i + 1] += start[i];    /* children of p: kids[start[p] .. start[p+1]) */
    for (int i = 0; i <= n; i++) fill[i] = start[i];
    int *kids = malloc(sizeof(int) * n), *depth = calloc(n, sizeof(int)), *q = malloc(sizeof(int) * n);
    for (int i = 0; i < n; i++) if (par[i] >= 0) kids[fill[par[i]]++] = i;
    int head = 0, tail = 0, best = 0;
    q[tail++] = root;                                        /* BFS: a queue, no recursion */
    while (head < tail) {
        int u = q[head++];
        if (depth[u] > best) best = depth[u];
        for (int k = start[u]; k < start[u + 1]; k++) { depth[kids[k]] = depth[u] + 1; q[tail++] = kids[k]; }
    }
    printf("%d\n", best);
    return 0;
}
