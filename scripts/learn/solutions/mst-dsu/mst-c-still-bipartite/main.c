#include <stdio.h>
#include <stdlib.h>

static int *p, *x; /* x: colour relative to the parent (to the root after find) */

static int find(int a) {
    int r = a, acc = 0;
    while (p[r] != r) { acc ^= x[r]; r = p[r]; }
    while (p[a] != a) {
        int nxt = p[a], old = x[a];
        x[a] = acc; p[a] = r;
        acc ^= old;
        a = nxt;
    }
    return r;
}

int main(void) {
    int n, m;
    if (scanf("%d %d", &n, &m) != 2) return 0;
    p = malloc((n + 1) * sizeof(int));
    x = calloc(n + 1, sizeof(int));
    for (int i = 0; i <= n; i++) p[i] = i;
    char *out = malloc(m + 1);
    int ok = 1;
    for (int i = 0; i < m; i++) {
        int u, v;
        if (scanf("%d %d", &u, &v) != 2) return 0;
        if (ok) {
            int ru = find(u), rv = find(v);
            if (ru == rv) {
                if (x[u] == x[v]) ok = 0; /* an odd cycle: no split from now on */
            } else {
                p[ru] = rv;
                x[ru] = x[u] ^ x[v] ^ 1;
            }
        }
        out[i] = ok ? '1' : '0';
    }
    out[m] = 0;
    puts(out);
    return 0;
}
