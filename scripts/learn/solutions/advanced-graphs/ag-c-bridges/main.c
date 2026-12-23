#include <stdio.h>
#include <stdlib.h>

/* Undirected low-links, iterative (a recursive DFS can be 10^5 calls deep).
   Fills bridge[i] per road, cut[v] per town, sub[v] = towns in v's DFS subtree,
   and pe[v] = the road to v's DFS parent (-1 at a root). */
static char *bridge, *cut;
static int *sub, *pe;

static void lowLinks(int n, int m, const int *eu, const int *ev) {
    int *start = calloc(n + 2, sizeof(int)), *fill = malloc((n + 2) * sizeof(int));
    int *nb = malloc((2 * m + 1) * sizeof(int)), *id = malloc((2 * m + 1) * sizeof(int));
    for (int i = 0; i < m; i++) { start[eu[i] + 1]++; start[ev[i] + 1]++; }
    for (int u = 1; u <= n + 1; u++) start[u] += start[u - 1];
    for (int u = 0; u <= n + 1; u++) fill[u] = start[u];
    for (int i = 0; i < m; i++) {
        nb[fill[eu[i]]] = ev[i]; id[fill[eu[i]]++] = i;
        nb[fill[ev[i]]] = eu[i]; id[fill[ev[i]]++] = i;
    }
    int *tin = calloc(n + 1, sizeof(int)), *low = calloc(n + 1, sizeof(int)), *it = calloc(n + 1, sizeof(int));
    int *kids = calloc(n + 1, sizeof(int)), *cs = malloc((n + 1) * sizeof(int));
    bridge = calloc(m + 1, 1); cut = calloc(n + 1, 1);
    sub = malloc((n + 1) * sizeof(int)); pe = malloc((n + 1) * sizeof(int));
    for (int v = 0; v <= n; v++) { sub[v] = 1; pe[v] = -1; }
    int timer = 0;
    for (int s = 1; s <= n; s++) {
        if (tin[s]) continue;
        int cp = 0;
        tin[s] = low[s] = ++timer; it[s] = start[s]; cs[cp++] = s;
        while (cp > 0) {
            int u = cs[cp - 1];
            if (it[u] < start[u + 1]) {
                int v = nb[it[u]], i = id[it[u]++];
                if (i == pe[u]) continue;                           /* the road we came in on */
                if (tin[v]) { if (tin[v] < low[u]) low[u] = tin[v]; }   /* back edge */
                else { tin[v] = low[v] = ++timer; it[v] = start[v]; pe[v] = i; cs[cp++] = v; }
            } else {
                cp--;
                if (cp == 0) break;
                int p = cs[cp - 1];
                if (low[u] < low[p]) low[p] = low[u];
                sub[p] += sub[u]; kids[p]++;
                if (low[u] > tin[p]) bridge[pe[u]] = 1;
                if (low[u] >= tin[p] && pe[p] != -1) cut[p] = 1;
            }
        }
        if (kids[s] >= 2) cut[s] = 1;
    }
    free(start); free(fill); free(nb); free(id); free(tin); free(low); free(it); free(kids); free(cs);
}

static int byPair(const void *x, const void *y) {
    const int *a = x, *b = y;
    return a[0] != b[0] ? (a[0] > b[0]) - (a[0] < b[0]) : (a[1] > b[1]) - (a[1] < b[1]);
}

int main(void) {
    int n, m;
    if (scanf("%d %d", &n, &m) != 2) return 0;
    int *eu = malloc((m + 1) * sizeof(int)), *ev = malloc((m + 1) * sizeof(int));
    for (int i = 0; i < m; i++) if (scanf("%d %d", &eu[i], &ev[i]) != 2) return 0;
    lowLinks(n, m, eu, ev);
    int *out = malloc((2 * m + 2) * sizeof(int)), k = 0;
    for (int i = 0; i < m; i++)
        if (bridge[i]) {
            out[2 * k] = eu[i] < ev[i] ? eu[i] : ev[i];
            out[2 * k + 1] = eu[i] < ev[i] ? ev[i] : eu[i];
            k++;
        }
    qsort(out, k, 2 * sizeof(int), byPair);
    printf("%d\n", k);
    for (int j = 0; j < k; j++) printf("%d %d\n", out[2 * j], out[2 * j + 1]);
    return 0;
}
