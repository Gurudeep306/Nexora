#include <stdio.h>
#include <stdlib.h>

static int n, m, *U, *V, *Wt, *order, *parent;

static int find(int x) {
    while (parent[x] != x) { parent[x] = parent[parent[x]]; x = parent[x]; }
    return x;
}

static int by_w(const void *a, const void *b) {
    int x = Wt[*(const int *)a], y = Wt[*(const int *)b];
    return (x > y) - (x < y);
}

/* the best cost with edge `skip` left out and edge `force` taken first; -1 if not connected */
static long long kruskal(int skip, int force) {
    for (int i = 0; i <= n; i++) parent[i] = i;
    long long total = 0;
    int taken = 0;
    if (force >= 0) { parent[find(U[force])] = find(V[force]); total = Wt[force]; taken = 1; }
    for (int k = 0; k < m; k++) {
        int i = order[k];
        if (i == skip || i == force) continue;
        int a = find(U[i]), b = find(V[i]);
        if (a == b) continue;
        parent[a] = b;
        total += Wt[i];
        taken++;
    }
    return taken == n - 1 ? total : -1;
}

int main(void) {
    if (scanf("%d %d", &n, &m) != 2) return 0;
    U = malloc(m * sizeof(int)); V = malloc(m * sizeof(int)); Wt = malloc(m * sizeof(int));
    order = malloc(m * sizeof(int)); parent = malloc((n + 1) * sizeof(int));
    for (int i = 0; i < m; i++) {
        if (scanf("%d %d %d", &U[i], &V[i], &Wt[i]) != 3) return 0;
        order[i] = i;
    }
    qsort(order, m, sizeof(int), by_w);
    long long best = kruskal(-1, -1);
    char *out = malloc(m + 1);
    for (int i = 0; i < m; i++) {
        if (U[i] == V[i]) { out[i] = 'N'; continue; }
        long long without = kruskal(i, -1);
        if (without < 0 || without > best) out[i] = 'C';
        else if (kruskal(-1, i) == best) out[i] = 'P';
        else out[i] = 'N';
    }
    out[m] = 0;
    puts(out);
    return 0;
}
