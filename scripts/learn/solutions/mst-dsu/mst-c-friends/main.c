#include <stdio.h>
#include <stdlib.h>

static int *parent, *sz;

static int find(int x) {
    while (parent[x] != x) {
        parent[x] = parent[parent[x]]; /* path halving */
        x = parent[x];
    }
    return x;
}

int main(void) {
    int n, q;
    if (scanf("%d %d", &n, &q) != 2) return 0;
    parent = malloc((n + 1) * sizeof(int));
    sz = malloc((n + 1) * sizeof(int));
    for (int i = 0; i <= n; i++) { parent[i] = i; sz[i] = 1; }
    while (q--) {
        int k, a, b;
        if (scanf("%d %d %d", &k, &a, &b) != 3) break;
        int ra = find(a), rb = find(b);
        if (k == 1) {
            if (ra != rb) {
                if (sz[ra] < sz[rb]) { int t = ra; ra = rb; rb = t; }
                parent[rb] = ra;
                sz[ra] += sz[rb];
            }
        } else {
            puts(ra == rb ? "YES" : "NO");
        }
    }
    return 0;
}
