#include <stdio.h>
#include <stdlib.h>

/* Tarjan, iterative: comp[v] = group number, numbered in the order groups close
   (so an arrow between groups always goes from a higher number to a lower one). */
static int sccLabels(int n, const int *start, const int *to, int *comp) {
    int *disc = calloc(n + 1, sizeof(int)), *low = calloc(n + 1, sizeof(int)), *it = calloc(n + 1, sizeof(int));
    int *st = malloc((n + 1) * sizeof(int)), *cs = malloc((n + 1) * sizeof(int));
    char *on = calloc(n + 1, 1);
    int timer = 0, k = 0, sp = 0, cp = 0;
    for (int v = 0; v <= n; v++) comp[v] = -1;
    for (int s = 1; s <= n; s++) {
        if (disc[s]) continue;
        disc[s] = low[s] = ++timer; it[s] = start[s];
        st[sp++] = s; on[s] = 1; cs[cp++] = s;
        while (cp > 0) {
            int u = cs[cp - 1];
            if (it[u] < start[u + 1]) {
                int v = to[it[u]++];
                if (!disc[v]) {
                    disc[v] = low[v] = ++timer; it[v] = start[v];
                    st[sp++] = v; on[v] = 1; cs[cp++] = v;
                } else if (on[v] && disc[v] < low[u]) low[u] = disc[v];
            } else {
                cp--;
                if (cp > 0 && low[u] < low[cs[cp - 1]]) low[cs[cp - 1]] = low[u];
                if (low[u] == disc[u]) {
                    int x;
                    do { x = st[--sp]; on[x] = 0; comp[x] = k; } while (x != u);
                    k++;
                }
            }
        }
    }
    free(disc); free(low); free(it); free(st); free(cs); free(on);
    return k;
}

/* Arrows u -> v as a compressed list: the targets of u are to[start[u] .. start[u+1]-1]. */
static void buildCsr(int n, int m, const int *eu, const int *ev, int **startOut, int **toOut) {
    int *start = calloc(n + 2, sizeof(int)), *fill = malloc((n + 2) * sizeof(int)), *to = malloc((m + 1) * sizeof(int));
    for (int i = 0; i < m; i++) start[eu[i] + 1]++;
    for (int u = 1; u <= n + 1; u++) start[u] += start[u - 1];
    for (int u = 0; u <= n + 1; u++) fill[u] = start[u];
    for (int i = 0; i < m; i++) to[fill[eu[i]]++] = ev[i];
    free(fill);
    *startOut = start; *toOut = to;
}

int main(void) {
    int n, m;
    if (scanf("%d %d", &n, &m) != 2) return 0;
    int *eu = malloc((m + 1) * sizeof(int)), *ev = malloc((m + 1) * sizeof(int));
    for (int i = 0; i < m; i++) if (scanf("%d %d", &eu[i], &ev[i]) != 2) return 0;
    int *start, *to, *comp = malloc((n + 1) * sizeof(int));
    buildCsr(n, m, eu, ev, &start, &to);
    int k = sccLabels(n, start, to, comp);
    if (k == 1) { puts("0"); return 0; }
    char *hasIn = calloc(k, 1), *hasOut = calloc(k, 1);
    for (int i = 0; i < m; i++)
        if (comp[eu[i]] != comp[ev[i]]) { hasOut[comp[eu[i]]] = 1; hasIn[comp[ev[i]]] = 1; }
    int src = 0, snk = 0;
    for (int c = 0; c < k; c++) { src += !hasIn[c]; snk += !hasOut[c]; }
    printf("%d\n", src > snk ? src : snk);
    return 0;
}
