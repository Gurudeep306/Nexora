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

static int lit(int x) { return x > 0 ? 2 * x - 1 : -2 * x; }   /* x -> 2x-1, not x -> 2x */
static int neg(int a) { return a % 2 ? a + 1 : a - 1; }

int main(void) {
    int n, m;
    if (scanf("%d %d", &n, &m) != 2) return 0;
    int *eu = malloc((2 * m + 1) * sizeof(int)), *ev = malloc((2 * m + 1) * sizeof(int));
    for (int i = 0; i < m; i++) {
        int a, b;
        if (scanf("%d %d", &a, &b) != 2) return 0;
        a = lit(a); b = lit(b);
        eu[2 * i] = neg(a); ev[2 * i] = b;
        eu[2 * i + 1] = neg(b); ev[2 * i + 1] = a;
    }
    int *start, *to, *comp = malloc((2 * n + 1) * sizeof(int));
    buildCsr(2 * n, 2 * m, eu, ev, &start, &to);
    sccLabels(2 * n, start, to, comp);
    for (int x = 1; x <= n; x++)
        if (comp[2 * x - 1] == comp[2 * x]) { puts("NO"); return 0; }
    puts("YES");
    return 0;
}
